import { prisma } from "./prisma";

export interface AiSettings {
  temperature: number;
  topP: number;
}

export interface SystemPromptContext {
  name: string;
  content: string;
}

export interface AiContext {
  systemPrompt?: SystemPromptContext | null;
}

export interface AiProvider {
  sendMessage(
    text: string,
    model: string,
    settings: AiSettings,
    context?: AiContext
  ): Promise<string>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatEur(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}

type ProductRow = {
  name: string;
  description: string;
  priceCents: number;
  inStock: boolean;
};

const STOP_WORDS = new Set([
  "find", "show", "give", "need", "want", "have", "some", "with", "that", "this",
  "what", "which", "your", "about", "please", "looking", "sauna", "saunas", "best", "good",
]);

// Matches products whose name, description or category contains any meaningful word of the message.
async function findProductsByWords(lowerText: string): Promise<ProductRow[]> {
  const words = Array.from(
    new Set(
      lowerText
        .split(/[^a-zäöüõ0-9]+/)
        .map((w) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w))
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
    )
  );
  if (words.length === 0) return [];
  try {
    return await prisma.product.findMany({
      where: {
        OR: words.flatMap((w) => [
          { name: { contains: w, mode: "insensitive" as const } },
          { description: { contains: w, mode: "insensitive" as const } },
          { category: { contains: w, mode: "insensitive" as const } },
        ]),
      },
      take: 3,
    });
  } catch (err) {
    console.error("Error searching products:", err);
    return [];
  }
}

function formatProducts(products: ProductRow[]): string {
  return (
    "Here are top recommended products from our store:\n\n" +
    products
      .map(
        (p) =>
          `- **${p.name}** (${formatEur(p.priceCents)})\n  *${p.description}*\n  Status: ${p.inStock ? "✅ In Stock" : "⚠️ Out of Stock"}`
      )
      .join("\n\n")
  );
}

export class MockProvider implements AiProvider {
  async sendMessage(
    text: string,
    model: string,
    settings: AiSettings,
    context?: AiContext
  ): Promise<string> {
    // Simulate natural AI response delay
    await sleep(1500);

    const lowerText = text.toLowerCase();
    const systemPromptName = context?.systemPrompt?.name || "";
    const isSafetyPrompt = systemPromptName.includes("Safety First");
    const isOrderPrompt = systemPromptName.includes("Order Support");

    let response = "";
    let requiresSafetyDisclaimer = false;
    let productMatches: ProductRow[] = [];

    // 1. Check for specific order number pattern (e.g. SA-1001 to SA-9999)
    const orderMatch = text.match(/SA-\d{4}/i);
    if (orderMatch) {
      const orderNum = orderMatch[0].toUpperCase();
      try {
        const order = await prisma.order.findUnique({
          where: { orderNumber: orderNum },
        });

        if (order) {
          const itemsList = Array.isArray(order.items)
            ? (order.items as Array<{ name: string; quantity: number; priceCents: number }>)
                .map((i) => `- ${i.quantity}x ${i.name} (${formatEur(i.priceCents)})`)
                .join("\n")
            : "";

          response = `Here is the status for order **${order.orderNumber}**:\n\n` +
            `- **Customer:** ${order.customerName}\n` +
            `- **Status:** ${order.status}\n` +
            `- **Total:** ${formatEur(order.totalCents)}\n` +
            (order.trackingNumber ? `- **Tracking Number:** ${order.trackingNumber}\n` : "") +
            (order.eta ? `- **Estimated Delivery / Info:** ${order.eta}\n` : "") +
            `\n**Items:**\n${itemsList}`;
        } else {
          response = `I searched for order **${orderNum}**, but could not find it in our system. Please double-check the order number (e.g., SA-1002) and try again.`;
        }
      } catch (err) {
        console.error("Error querying order:", err);
        response = `I attempted to look up order **${orderNum}**, but encountered a database connection issue. Please try again shortly.`;
      }
      return response;
    }

    // Check if user is asking generally about an order without providing the number
    if (
      lowerText.includes("order") ||
      lowerText.includes("where is my") ||
      lowerText.includes("track") ||
      lowerText.includes("delivery status") ||
      lowerText.includes("package")
    ) {
      response =
        "To check your order status, please provide your order number (for example, **SA-1002**).";
      return response;
    }

    // 2. Check for Sauna Building / Advice Topics
    if (lowerText.includes("stove") || lowerText.includes("heater") || lowerText.includes("kw") || lowerText.includes("size") || lowerText.includes("m³") || lowerText.includes("m3") || lowerText.includes("volume")) {
      response =
        "### Sauna Stove Sizing Guide\n\n" +
        "Selecting the correct stove capacity is key to efficient heating:\n" +
        "- **General rule:** Calculate **1 kW of stove power per 1 m³** of sauna room volume.\n" +
        "- **Uninsulated surfaces & glass:** For every 1 m² of uninsulated stone, tile, or glass door, add approximately **1.2 m³** to your calculated room volume.\n" +
        "- *Example:* An 8 m³ room with a glass door (approx. 2 m²) behaves like a 10.4 m³ room and needs a **9 kW stove**.\n\n" +
        "We recommend our **NordicHeat Pro 9kW Electric Stove** (€549.00) or **Harvia Legend 150 Wood-Burning Stove** (€699.00).";
      requiresSafetyDisclaimer = true;
    } else if (lowerText.includes("clearance") || lowerText.includes("safety distance") || lowerText.includes("combustible")) {
      response =
        "### Safe Clearances Around Sauna Stoves\n\n" +
        "Safety distances prevent heat from scorching surrounding wooden structures:\n" +
        "- **Electric Stoves:** Minimum clearance to wooden benches and walls is typically **50 mm to 150 mm** depending on stove specs.\n" +
        "- **Wood-Burning Stoves:** Usually require **250 mm to 500 mm** clearance to combustible walls, or protective heat shields.\n" +
        "- Always install a protective railing around electric heaters to prevent accidental contact.";
      requiresSafetyDisclaimer = true;
    } else if (lowerText.includes("ventilation") || lowerText.includes("airflow") || lowerText.includes("air intake")) {
      response =
        "### Proper Sauna Ventilation\n\n" +
        "Good airflow ensures fresh oxygen and uniform temperature distribution:\n" +
        "- **Fresh air inlet:** Positioned low near or directly behind/below the stove.\n" +
        "- **Exhaust outlet:** Placed diagonally opposite on the wall, under the upper bench or near the ceiling.\n" +
        "- Natural gravitational ventilation works well for wood-burning saunas, while electric saunas often benefit from mechanical exhaust.";
      requiresSafetyDisclaimer = true;
    } else if (lowerText.includes("wood") || lowerText.includes("aspen") || lowerText.includes("alder") || lowerText.includes("cedar") || lowerText.includes("panelling") || lowerText.includes("cladding")) {
      response =
        "### Recommended Sauna Woods\n\n" +
        "Selecting the right timber for wall panelling and benches:\n" +
        "- **Thermo-Aspen:** Resin-free, beautifully golden brown, highly dimensionally stable, and stays comfortable to touch.\n" +
        "- **Black Alder:** Elegant reddish hue, moisture-resistant, smooth grain, ideal for classic Nordic saunas.\n" +
        "- **Western Red Cedar:** Luxury aromatic wood with natural thermal insulation and rich color variations.";
    } else if (lowerText.includes("bench") || lowerText.includes("benches") || lowerText.includes("height") || lowerText.includes("tier")) {
      response =
        "### Sauna Bench Recommendations & Heights\n\n" +
        "- **Upper bench height:** Position approx. **105-110 cm below the ceiling** so bathers sit in the optimal steam zone ('löyly').\n" +
        "- **Lower bench height:** Position approx. **40-45 cm below the upper bench** for comfortable seating and leg rest.\n" +
        "- **Recommended products:** Ergonomic Thermo-Aspen Bench Module 180cm (€219.00) or Classic Alder Two-Tier Bench Set (€389.00).";
    } else if (lowerText.includes("temp") || lowerText.includes("temperature") || lowerText.includes("heat") || lowerText.includes("heating time")) {
      response =
        "### Sauna Temperature & Heating Basics\n\n" +
        "- **Optimal temperature:** Standard Finnish sauna temperature is **70°C to 90°C** (160°F–195°F).\n" +
        "- **Heating time:** Takes **45 to 60 minutes** to reach full temperature.\n" +
        "- **Humidity:** Pouring water on heated stones creates refreshing steam ('löyly'), temporarily increasing humidity to 20–40%.";
    } else if (
      lowerText.includes("product") ||
      lowerText.includes("recommend") ||
      lowerText.includes("catalogue") ||
      lowerText.includes("shop") ||
      lowerText.includes("buy") ||
      lowerText.includes("light") ||
      lowerText.includes("door") ||
      lowerText.includes("bucket") ||
      lowerText.includes("ladle") ||
      lowerText.includes("stone")
    ) {
      // 3. Product Queries
      try {
        let categoryFilter: string | undefined;
        if (lowerText.includes("stove") || lowerText.includes("heater")) categoryFilter = "stoves";
        else if (lowerText.includes("bench")) categoryFilter = "benches";
        else if (lowerText.includes("light") || lowerText.includes("lamp")) categoryFilter = "lighting";
        else if (lowerText.includes("bucket") || lowerText.includes("ladle")) categoryFilter = "buckets";
        else if (lowerText.includes("stone")) categoryFilter = "stones";
        else if (lowerText.includes("panel") || lowerText.includes("wood")) categoryFilter = "panelling";
        else if (lowerText.includes("door")) categoryFilter = "doors";
        else if (lowerText.includes("thermometer") || lowerText.includes("hygrometer")) categoryFilter = "thermometers";

        const products = await prisma.product.findMany({
          where: categoryFilter ? { category: categoryFilter } : undefined,
          take: 3,
        });

        if (products.length > 0) {
          response = formatProducts(products);
        } else {
          response = "We offer a full range of sauna stoves, Thermo-Aspen benches, glass doors, LED lighting, and accessories. What specific sauna items are you looking for?";
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        response = "We offer premium electric and wood stoves, Thermo-Aspen benches, tempered glass doors, LED lighting kits, and accessories.";
      }
    } else if ((productMatches = await findProductsByWords(lowerText)).length > 0) {
      // 4. Free-text product search (e.g. "scent", "towel")
      response = formatProducts(productMatches);
    } else {
      // 5. Default Fallback response
      response =
        "Hello! I am **Saunamees**, your expert assistant for all things sauna.\n\n" +
        "Here are a few popular topics I can assist you with:\n" +
        "- 📦 **Order Tracking:** Ask *'Where is my order SA-1002?'*\n" +
        "- ⚡ **Stove Sizing:** Ask *'Which stove size do I need for an 8 m³ room?'*\n" +
        "- 🪵 **Wood & Benches:** Ask *'Recommend a bench set or wood panelling'*\n" +
        "- 🛡️ **Safety & Clearances:** Ask *'What are the safe clearances around a stove?'*\n\n" +
        "How can I help you today?";
    }

    // Apply safety disclaimer if prompt is safety prompt or topic is safety-related
    if (isSafetyPrompt || requiresSafetyDisclaimer || lowerText.includes("install") || lowerText.includes("chimney") || lowerText.includes("electrical")) {
      response +=
        "\n\n*Safety note: Always follow local building & electrical regulations and have the installation checked by a certified professional.*";
    }

    if (isOrderPrompt && !orderMatch && !lowerText.includes("order")) {
      response = `*(Note: Saunamees Order Support is active)*\n\n` + response;
    }

    return response;
  }
}

// Swappable AiProvider default instance
export const aiProvider: AiProvider = new MockProvider();

export async function sendMessage(
  text: string,
  model: string,
  settings: AiSettings,
  context?: AiContext
): Promise<string> {
  return aiProvider.sendMessage(text, model, settings, context);
}
