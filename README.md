# Algebrain

Mathematics learning platform combining structured conceptual lessons, rapid mental calculation tricks, interactive visual labs, and step-by-step practice. Runs both as a modern web application and as an Electron desktop app with local SQLite persistence.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, `@ui-sdk/react`, KaTeX
- **Desktop Wrapper:** Electron with Windows 11 Mica support, `contextIsolation`, `ipcMain.handle` / `ipcRenderer.invoke`, and built-in `node:sqlite`
- **Testing & Quality:** Vitest, Testing Library, ESLint

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24+ (LTS)

### Installation

```bash
git clone https://github.com/kbtale/algebrain.git
cd algebrain
npm install
```

### Development

Run the web application:

```bash
npm run dev
```

Run the Electron desktop application against the live Vite dev server:

```bash
npm run electron:dev
```

Build the production bundle and launch Electron:

```bash
npm run build
npm start
```

### Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Project Structure

- `src/`: Web-first React application, Frutiger Aero styles, KaTeX renderer, and curriculum data.
- `electron/`: Hardened Electron main process, preload bridge, request/response IPC handlers, and parameterized SQLite database layer.
- `public/images/`: Optimized WebP branch artwork and Aero backdrop.
- `sql/`: SQLite schema and branch seed data.
- `tests/`: Automated Vitest tests covering SQLite queries, IPC handlers, and UI components.

## License

This project is licensed under the MIT License.
