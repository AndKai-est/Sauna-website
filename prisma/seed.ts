import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Seed System Prompts
  const systemPrompts = [
    {
      name: "Saunamees – Sales & Advice",
      content:
        "You are Saunamees, a friendly and knowledgeable expert on sauna furnishings and accessories. Help customers choose the right, safe solutions for building and outfitting their sauna. Recommend relevant products from our store, suggest appropriate sizes, materials, and accessories, and provide warm, expert guidance.",
    },
    {
      name: "Saunamees – Safety First",
      content:
        "You are Saunamees focusing strongly on safety. Always stress mandatory safety clearances from combustible walls, proper ventilation, electrical safety, and hiring certified installers. Prioritize user safety above all when answering stove, heater, or sauna construction inquiries.",
    },
    {
      name: "Saunamees – Order Support",
      content:
        "You are Saunamees focusing on quick, concise order and delivery assistance. Help customers look up order status, tracking numbers, estimated delivery dates, and return policies efficiently.",
    },
  ];

  for (const prompt of systemPrompts) {
    const existing = await prisma.systemPrompt.findFirst({
      where: { name: prompt.name },
    });
    if (!existing) {
      await prisma.systemPrompt.create({ data: prompt });
    }
  }

  // Seed Products
  const products = [
    {
      sku: "STV-ELE-01",
      name: "NordicHeat Pro 9kW Electric Stove",
      category: "stoves",
      description:
        "Premium wall-mounted electric sauna heater suitable for 8-14 m³ saunas. Digital control panel included.",
      priceCents: 54900, // 549.00 EUR
      inStock: true,
    },
    {
      sku: "STV-ELE-02",
      name: "MiniSteam 4.5kW Compact Heater",
      category: "stoves",
      description:
        "Space-saving electric heater designed for small urban saunas (3-6 m³). Stainless steel housing.",
      priceCents: 32900, // 329.00 EUR
      inStock: true,
    },
    {
      sku: "STV-WOOD-01",
      name: "Harvia Legend 150 Wood-Burning Stove",
      category: "stoves",
      description:
        "Classic steel frame wood-burning sauna stove for 6-13 m³ saunas. Holds up to 120 kg of sauna stones.",
      priceCents: 69900, // 699.00 EUR
      inStock: true,
    },
    {
      sku: "BNC-ASP-01",
      name: "Ergonomic Thermo-Aspen Bench Module (180cm)",
      category: "benches",
      description:
        "Pre-assembled 180cm upper bench module made from non-heating thermo-treated aspen wood.",
      priceCents: 21900, // 219.00 EUR
      inStock: true,
    },
    {
      sku: "BNC-ALD-02",
      name: "Classic Alder Two-Tier Bench Set (200cm)",
      category: "benches",
      description:
        "Complete 200cm upper and lower bench set made from smooth, splinter-free black alder.",
      priceCents: 38900, // 389.00 EUR
      inStock: true,
    },
    {
      sku: "ACC-BCK-01",
      name: "Curved Wooden Backrest - Thermo-Aspen",
      category: "backrests",
      description:
        "Anatomically shaped backrest for maximum comfort while sitting on the sauna bench.",
      priceCents: 4500, // 45.00 EUR
      inStock: true,
    },
    {
      sku: "LGT-LED-01",
      name: "SaunaLux Under-Bench LED Strip Light Kit",
      category: "lighting",
      description:
        "Heat-resistant (up to 120°C) IP67 warm white LED strip kit with transformer and mounting clips.",
      priceCents: 8900, // 89.00 EUR
      inStock: true,
    },
    {
      sku: "LGT-SHD-02",
      name: "Wooden Corner Lamp Shade - Cedar",
      category: "lighting",
      description:
        "Handcrafted western red cedar corner light shade providing soft ambient illumination.",
      priceCents: 3500, // 35.00 EUR
      inStock: true,
    },
    {
      sku: "ACC-THM-01",
      name: "2-in-1 Wooden Thermometer & Hygrometer",
      category: "thermometers",
      description:
        "Precision gauge mounted on a natural birch wood panel. Measures up to 140°C and 100% humidity.",
      priceCents: 2800, // 28.00 EUR
      inStock: true,
    },
    {
      sku: "ACC-SET-01",
      name: "Stainless Steel & Birch Bucket + Ladle Set",
      category: "buckets",
      description:
        "4-liter matte black stainless steel bucket with wooden handle and matching 40cm ladle.",
      priceCents: 5900, // 59.00 EUR
      inStock: true,
    },
    {
      sku: "ACC-LAD-02",
      name: "Long Wooden Water Ladle (50cm)",
      category: "buckets",
      description:
        "Extra-long carved aspen ladle for safely pouring water over stove stones.",
      priceCents: 1900, // 19.00 EUR
      inStock: true,
    },
    {
      sku: "MAT-STN-01",
      name: "Olivine Diabase Sauna Stones (20 kg)",
      category: "stones",
      description:
        "Durable, split-face natural olivine stones designed for high heat retention and soft steam.",
      priceCents: 2400, // 24.00 EUR
      inStock: true,
    },
    {
      sku: "PAN-ASP-01",
      name: "Thermo-Aspen STP Panelling Boards (6 pcs / pack)",
      category: "panelling",
      description:
        "15x90mm thermo-treated aspen wall cladding boards (length 2.1m). Warm golden brown color.",
      priceCents: 7400, // 74.00 EUR
      inStock: true,
    },
    {
      sku: "PAN-ALD-02",
      name: "Black Alder Wall Panelling (6 pcs / pack)",
      category: "panelling",
      description:
        "15x90mm natural black alder panelling boards (length 2.4m). Beautiful reddish tone.",
      priceCents: 6800, // 68.00 EUR
      inStock: false,
    },
    {
      sku: "DOR-GLS-01",
      name: "Bronze Tempered Glass Sauna Door (8x21 dm)",
      category: "doors",
      description:
        "8mm safety glass door with knotless pine frame, roller latch, and wooden handle.",
      priceCents: 24900, // 249.00 EUR
      inStock: true,
    },
    {
      sku: "WEL-TWL-01",
      name: "Organic Linen Sauna Towel (100x150 cm)",
      category: "towels",
      description:
        "Quick-drying, heat-tolerant linen towel for sitting or wrapping. Machine washable at 60°C.",
      priceCents: 3900, // 39.00 EUR
      inStock: true,
    },
    {
      sku: "WEL-SCN-01",
      name: "Birch & Pine Sauna Scent Concentrate (250 ml)",
      category: "scents",
      description:
        "Natural essential-oil scent for the sauna water bucket. Fresh Nordic forest aroma.",
      priceCents: 1490, // 14.90 EUR
      inStock: true,
    },
    {
      sku: "WEL-SCN-02",
      name: "Eucalyptus & Mint Sauna Scent Set (3 x 50 ml)",
      category: "scents",
      description:
        "Three essential-oil aromas for steam: eucalyptus, mint and lavender. Dilute in water before use.",
      priceCents: 2290, // 22.90 EUR
      inStock: true,
    },
    {
      sku: "WEL-HAT-01",
      name: "Wool Felt Sauna Hat",
      category: "textiles",
      description:
        "Protects head and hair from heat in the upper bench zone. One size, natural wool felt.",
      priceCents: 1990, // 19.90 EUR
      inStock: true,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: product,
      create: product,
    });
  }

  // Seed Orders (SA-1001 to SA-1005)
  const orders = [
    {
      orderNumber: "SA-1001",
      customerName: "Marek Tamm",
      status: "PROCESSING",
      items: [
        { sku: "STV-ELE-01", name: "NordicHeat Pro 9kW Electric Stove", quantity: 1, priceCents: 54900 },
        { sku: "MAT-STN-01", name: "Olivine Diabase Sauna Stones (20 kg)", quantity: 2, priceCents: 2400 },
      ],
      totalCents: 59700,
      trackingNumber: null,
      eta: "Expected dispatch within 2 business days",
    },
    {
      orderNumber: "SA-1002",
      customerName: "Katrin Kask",
      status: "SHIPPED",
      items: [
        { sku: "ACC-SET-01", name: "Stainless Steel & Birch Bucket + Ladle Set", quantity: 1, priceCents: 5900 },
        { sku: "ACC-THM-01", name: "2-in-1 Wooden Thermometer & Hygrometer", quantity: 1, priceCents: 2800 },
        { sku: "LGT-LED-01", name: "SaunaLux Under-Bench LED Strip Light Kit", quantity: 1, priceCents: 8900 },
      ],
      totalCents: 17600,
      trackingNumber: "EE-DPD-889123401",
      eta: "Tomorrow by 16:00",
    },
    {
      orderNumber: "SA-1003",
      customerName: "Jaanus Saar",
      status: "DELIVERED",
      items: [
        { sku: "STV-WOOD-01", name: "Harvia Legend 150 Wood-Burning Stove", quantity: 1, priceCents: 69900 },
        { sku: "MAT-STN-01", name: "Olivine Diabase Sauna Stones (20 kg)", quantity: 6, priceCents: 2400 },
        { sku: "DOR-GLS-01", name: "Bronze Tempered Glass Sauna Door (8x21 dm)", quantity: 1, priceCents: 24900 },
      ],
      totalCents: 109200,
      trackingNumber: "EE-CARGO-9921102",
      eta: "Delivered on Oct 28",
    },
    {
      orderNumber: "SA-1004",
      customerName: "Laura Kuusk",
      status: "PROCESSING",
      items: [
        { sku: "BNC-ASP-01", name: "Ergonomic Thermo-Aspen Bench Module (180cm)", quantity: 2, priceCents: 21900 },
        { sku: "ACC-BCK-01", name: "Curved Wooden Backrest - Thermo-Aspen", quantity: 2, priceCents: 4500 },
      ],
      totalCents: 52800,
      trackingNumber: null,
      eta: "Preparing for shipment",
    },
    {
      orderNumber: "SA-1005",
      customerName: "Peeter Sepp",
      status: "CANCELLED",
      items: [
        { sku: "STV-ELE-02", name: "MiniSteam 4.5kW Compact Heater", quantity: 1, priceCents: 32900 },
      ],
      totalCents: 32900,
      trackingNumber: null,
      eta: "Order cancelled by customer",
    },
  ];

  for (const order of orders) {
    await prisma.order.upsert({
      where: { orderNumber: order.orderNumber },
      update: order,
      create: order,
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
