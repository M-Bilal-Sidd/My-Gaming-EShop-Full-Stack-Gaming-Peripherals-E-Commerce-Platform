# Esports Core Store

**Full-stack e-commerce prototype · Designed and developed by Muhammad Bilal Siddiqui (MBS)**

Esports Core Store demonstrates a gaming-peripherals catalog, cart, order history, and an inventory workspace in a React interface. The same Express and SQLite backend serves the web app and the Electron desktop shell.

> **Learning prototype.** Run it on a trusted development machine with fictional data. The current API and Electron security controls are incomplete. Do not expose the app to the internet or use it for real accounts, orders, or payments.

[Getting started](#getting-started) · [Desktop and Windows packaging](#desktop-and-windows-packaging) · [Architecture](#architecture) · [Interface gallery](#interface-gallery)

## Getting started

You’ll need Git, npm, and **Node.js 22.12.0 or newer**. Node.js 24 LTS is recommended; the web setup was verified on Windows with Node.js 24.22.3. The checked-in lockfile includes Electron tooling and the Vite React plugin that require at least 22.12.0 for a full install. Installation may need your OS’s native build tools if a prebuilt `sqlite3` binary is unavailable.

```bash
git clone https://github.com/M-Bilal-Sidd/My-Gaming-EShop-Full-Stack-Gaming-Peripherals-E-Commerce-Platform.git
cd My-Gaming-EShop-Full-Stack-Gaming-Peripherals-E-Commerce-Platform
npm ci
npm run dev
```

If Windows PowerShell blocks `npm.ps1`, use `npm.cmd` in place of `npm`.

Open `http://localhost:3000` and create a disposable local account to explore the catalog and cart. The server creates `database.sqlite` in the current working directory and seeds sample categories and products on first run. The app listens on all network interfaces on a fixed port (`3000`); use an isolated dev environment or block inbound connections with your local firewall.

`npm run lint` runs the TypeScript checker. `npm run build` generates the frontend and `dist/server.cjs`. To serve both build outputs together locally, set `NODE_ENV=production` before `npm start`:

| Shell | Command |
| --- | --- |
| Windows PowerShell | `$env:NODE_ENV = 'production'; npm start` |
| macOS/Linux (Bash or Zsh) | `NODE_ENV=production npm start` |

`npm run preview` serves only Vite’s static build. It does not start the Express API. Stop the server with Ctrl+C before using another mode on port `3000`.

### Environment variables

No `.env` file or API key is required. The current server reads its environment from the launching process.

| Variable | Behavior |
| --- | --- |
| `NODE_ENV` | `production` serves built assets; otherwise Express uses Vite middleware. Electron sets `production` for its backend process. |
| `DISABLE_HMR` | Optional Vite setting. Set to `true` in the shell before starting development to disable hot reload and file watching. |
| `GEMINI_API_KEY`, `APP_URL` | Legacy entries in [`.env.example`](.env.example). Current code does not read them. Leave them unset; the support widget uses scripted responses. |

Keep local configuration, database files and credentials out of Git. Use a disposable password you do not use anywhere else.

## Desktop and Windows packaging

After installing dependencies, stop any web server already using port `3000`. From the repository root:

```bash
npm run build
npm run start:electron
```

Electron starts the built Express server as a child process and loads `http://localhost:3000` in a desktop window. To attempt a local Windows NSIS build without publishing:

```bash
npm run build:exe -- --publish never
```

The build targets Windows and writes to `release/`. On the verification machine, Electron Builder reached the packaging step, but Windows blocked symbolic links when it extracted a helper archive. Installer creation and startup were not verified. No packaged release is published; use the source checkout for evaluation.

## Architecture

```mermaid
flowchart LR
    Browser["Web browser"] --> UI["React storefront and inventory workspace"]
    Electron["Electron main process"] --> Window["Desktop window"]
    Window --> UI
    Electron -->|"Starts built server"| API["Express: static assets and JSON API"]
    UI -->|"Same-origin requests"| API
    UI --- Storage["Browser storage: cart, profile and queued orders"]
    API --> DB[("SQLite: users, categories, products, orders and order items")]
```

| Component | Implementation |
| --- | --- |
| Frontend | React 19, TypeScript, Tailwind CSS 4, Motion, Lucide React, and React Markdown. [`src/components/`](src/components/) contains the storefront, cart, accounts, order history, inventory workspace, and scripted support widget. |
| Backend and data | [`server.ts`](server.ts) is a Node.js/Express 4 service using `sqlite` and the native `sqlite3` driver. It initializes five tables and uses `bcryptjs` for password hashing. |
| Desktop and build | [`electron-main.cjs`](electron-main.cjs) launches the backend and desktop window. Vite builds the client, `tsx` runs the development server, esbuild bundles the server, and Electron Builder targets Windows NSIS. |

**Inventory and orders.** The inventory interface can create categories and products, adjust stock, flag low inventory, and update order status. Checkout checks stock and attempts to record the order, insert line items and decrement inventory in one SQLite transaction. The current API still accepts prices and totals from the client. There is no payment gateway.

**Offline behavior.** The cart and queued orders use browser storage. The client retries queued orders when it comes back online, and a service worker caches assets and successful API reads. Replay is best-effort and has no duplicate-order protection.

## Interface gallery

These are captures from the repository. Example products and order data in the images may differ from the seed data in the current checkout.

![Esports Core Store catalog with search, category filtering, and product cards](main%20dashboard.png)

| Account | Checkout |
| --- | --- |
| [![Account sign-in screen](login%20page.png)](login%20page.png) | [![Cart with line items and order summary](cart.png)](cart.png) |

| Order history | Inventory workspace |
| --- | --- |
| [![Order history showing a prior order](order%20history.png)](order%20history.png) | [![Inventory controls and order management dashboard](admin%20panel.png)](admin%20panel.png) |

**Scripted support widget**

![Support widget with preset help topics and example responses](ai%20chatbot.png)

## Known limitations and security status

- The prototype seeds an administrator with a hardcoded default password. The UI role check is not backed by server-side authorization on sensitive routes, including order ownership checks.
- Checkout trusts client-supplied prices and totals, and the API lacks consistent input validation and retry protection.
- The desktop renderer enables Node integration. The backend listens on all interfaces, and the service worker can cache order data. Use fictional data in an isolated environment.
- The support widget uses preset text. It does not connect to Gemini, accept payments, or provide real customer support.
- The repository has a dependency lockfile and type-check command, but no automated test command or published installer.

---

**Muhammad Bilal Siddiqui (MBS)** · [GitHub](https://github.com/M-Bilal-Sidd) · [LinkedIn](https://www.linkedin.com/in/muhammad-bilal-siddiqui-mbs/)
