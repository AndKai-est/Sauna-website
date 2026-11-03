# Sauna! – Master prompt for vibe-coding

## Role
You are a senior full-stack engineer. Build a complete, responsive AI chatbot web app called **Sauna!** for an online store selling sauna furnishings and accessories. The assistant is **"Saunamees"**. It helps customers choose right and safe solutions for building and furnishing a sauna, answers enquiries, and gives order status updates. Target users are B2C customers and potential buyers. Everything runs on **Railway** (hosting and PostgreSQL). Nothing runs on the developer's computer: no local database, no local server setup.

## Tech stack
- Next.js (App Router) + TypeScript
- Tailwind CSS, shadcn/ui (dialog, accordion, slider, dropdown-menu, button, input, scroll-area, sheet), Lucide-React icons
- PostgreSQL via Prisma ORM. Read the connection string only from `DATABASE_URL`. Never hard-code credentials. Provide `.env.example` and keep `.env` in `.gitignore`.
- package.json: `"build": "prisma generate && next build"`, `"start": "prisma migrate deploy && next start -p $PORT"` (server must listen on `PORT`). Add `"prisma": {"seed": "..."}` and a `db:seed` script.
- Deploys automatically from `main` on GitHub. Run `npm run build` before every push. Commit and push after each finished task.

## Layout
- **Left sidebar, fixed ~260px**, visible on desktop. On mobile it collapses behind a hamburger button (shadcn Sheet).
- **Right main panel, flex-grow**: top bar, chat area, input footer (footer fixed at the bottom).

## Sidebar (Chat History)
- Header: "Chat History".
- List of previous chats from the DB, each with title and timestamp (most recent first). Clicking loads that chat. Hovering shows a Trash icon that deletes the chat (with its messages) from the DB after a confirm dialog. The active chat is highlighted.
- Sticky footer: "New Chat" button that creates a ChatSession in the DB and opens it.
- Chat title: "New chat" until the first user message, then the first ~40 characters of that message.

## Main panel
**Top bar:** an "LLM Model" dropdown (single option "ChatGPT" for now, stored on the chat), a "Manage Prompts" button, and an "Advanced Settings" button.
- **Manage Prompts modal:** list, add, edit and delete SystemPrompts (name + content). Selecting one applies it to the current chat. Seed the three defaults below.
- **Advanced Settings (modal or collapsible):** shadcn Sliders for **Temperature** and **Top-P**, 0.0 to 1.0, step 0.1, with live numeric values. Saved per chat in the DB (PATCH on change, debounced).

**Chat window:**
- User messages aligned right, amber/wood background with white text. Assistant messages aligned left, light gray background with dark text. Rounded-lg bubbles, small timestamps under each bubble.
- "Typing..." indicator (animated dots) while waiting for the answer. Auto-scroll to the newest message.
- **Empty-chat welcome:** a Saunamees greeting plus clickable suggestion chips: "Where is my order?", "Which sauna stove do I need?", "What are the safe clearances around a stove?", "Recommend a bench set". Clicking a chip sends it.

**Input area (bottom, fixed):**
- Auto-expanding multiline textarea, placeholder "Type your message...". Enter sends, Shift+Enter adds a newline.
- "Attach File" paperclip button that shows the selected filename with a remove (x) option. Mock behavior: nothing is uploaded or stored. The message sent includes a note `[Attached: filename]`.
- "Clear Chat" (secondary): confirm, then delete that chat's messages in the DB.
- "Send" (primary, amber). Disabled while waiting or when empty.

## Data model (Prisma)
```
ChatSession { id, deviceId, title, model, temperature (default 0.7), topP (default 1.0),
              systemPromptId?, createdAt, updatedAt, messages[] }
Message     { id, sessionId, role ('user'|'assistant'), content, createdAt }   // onDelete: Cascade
SystemPrompt{ id, name, content, createdAt }
Product     { id, sku, name, category, description, priceCents, inStock, createdAt }
Order       { id, orderNumber (unique, e.g. SA-1001), customerName, status
              ('PROCESSING'|'SHIPPED'|'DELIVERED'|'CANCELLED'), items (Json), totalCents,
              trackingNumber?, eta?, createdAt }
```
Create Prisma migrations (committed). Seed script (idempotent, upsert):
- **3 system prompts:** (1) "Saunamees – Sales & Advice" (friendly helper for choosing sauna equipment), (2) "Saunamees – Safety First" (stresses clearances, ventilation, electrical safety, certified installers), (3) "Saunamees – Order Support" (concise order-status focus).
- **~15 products** across stoves (electric and wood-burning), benches, backrests, lighting, thermometers/hygrometers, buckets and ladles, sauna stones, wood panelling, doors. Realistic prices in EUR.
- **~5 orders** SA-1001..SA-1005 covering all statuses.

## API routes
- `GET /api/chats` (list for the current device), `POST /api/chats` (create)
- `GET /api/chats/[id]`, `PATCH /api/chats/[id]` (title, model, temperature, topP, systemPromptId), `DELETE /api/chats/[id]`, `DELETE /api/chats/[id]/messages` (Clear Chat)
- `POST /api/chats/[id]/messages`: saves the user message, calls `sendMessage`, saves and returns the assistant message
- `GET/POST/PUT/DELETE /api/prompts`
- **Device scoping:** middleware or helper sets a random `deviceId` cookie (httpOnly, 1 year). All chat routes filter by it and return 404 for other devices' chats. Chats persist in the DB across reloads, but are tied to the browser that created them.

## Mock AI (swappable)
Put it in `lib/ai.ts`: `sendMessage(text, model, settings, context)` behind an `AiProvider` interface. A `MockProvider` is the default, and the code is structured so an `OpenAIProvider` can be added later without touching the UI or routes. Do not add real API calls now.
- Simulates a 1.5s delay (`await sleep(1500)`).
- Rule-based answers, English only:
  - **Order number** matching `/SA-\d{4}/i`: look up the Order and reply with status, items, tracking number and ETA. If not found, say so and ask them to double-check the number. If the user asks about an order without a number, ask for it.
  - **Product questions** (stove, bench, lighting, thermometer, panelling, etc.): query matching Products and recommend up to 3 with price and stock.
  - **Sauna advice topics:** stove sizing (about 1 kW per m³ of room volume, add for glass or uninsulated walls), clearances, ventilation, wood types (aspen, alder, cedar), heating-time and temperature basics, bench height.
  - **Fallback:** a polite answer with example things the bot can help with.
  - **Safety disclaimer:** appended to answers about electrical work, stove installation, clearances or chimneys: "Always follow local regulations and have the installation checked by a certified professional."
- Respect the selected system prompt as a tone modifier (e.g. Safety First adds the disclaimer to more answers).

## Error handling
If the database is unreachable or a request fails, show a friendly inline error or toast ("We can't reach the server right now. Please try again in a moment.") with a Retry button. Never crash or show a stack trace. Every API route returns JSON errors with sensible status codes. The UI shows loading skeletons for the sidebar and chat.

## Design
Modern, minimal, professional. Neutral white and Slate/Zinc surfaces with a **warm wood/amber** primary accent (about amber-600 / #B45309 for buttons and user bubbles, readable with white text). Rounded-lg corners, soft borders, subtle shadows, generous spacing, clear focus states. Fully responsive from 360px up. UI language is **English**. Name "Sauna!" with a small flame/thermometer Lucide icon in the sidebar and header.

## Acceptance criteria
1. Create, open and delete chats; they persist after reload and appear in the sidebar with title and timestamp.
2. Messages persist; the assistant replies after about 1.5s with the "Typing..." indicator shown.
3. "Where is my order SA-1002?" returns that seeded order's status. "Which stove for 8 m³?" returns a recommendation with products and a safety note.
4. Temperature and Top-P changes persist per chat after reload.
5. Prompts can be added, edited and deleted in the modal; the 3 defaults exist after a fresh migrate and seed.
6. Sidebar collapses on mobile; the layout has no horizontal scroll at 360px.
7. A second browser sees none of the first browser's chats.
8. `npm run build` passes with no type errors. No secrets in git.
