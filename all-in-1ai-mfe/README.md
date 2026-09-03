# All-in-1 AI Platform — Micro-Frontend Monorepo (`all-in-1ai-mfe`)

This monorepo contains the frontend applications for the All-in-1 AI creative platform, architected as independent **Micro-Frontends (MFEs)** using **Webpack 5 Module Federation** and **Yarn Workspaces**.

---

## Workspace Structure

```text
all-in-1ai-mfe/
├── apps/
│   ├── ai-shell/              # Container host, authentication & navigation (Port 3010)
│   ├── mfe-video-creator/     # AI video timeline, voice synthesis & rendering (Port 3011)
│   ├── mfe-images-ai/         # Prompt-to-image generator, styles & gallery (Port 3012)
│   ├── mfe-image-editor/      # Multi-layer canvas editor (Moveable, Selecto) (Port 3013)
│   ├── mfe-card-design/       # Template-based card & flyer design studio (Port 3014)
│   └── mfe-web-builder/       # Visual drag-and-drop landing page builder (Port 3015)
│
├── packages/
│   ├── shared-api/            # Axios HTTP client, auth interceptors & API helpers
│   ├── shared-auth/           # JWT token storage, user session management & guards
│   ├── shared-editor-core/    # Canvas scene management, layers, history & transforms
│   ├── shared-i18n/           # Internationalization setup (English & Vietnamese)
│   ├── shared-types/          # Shared TypeScript interfaces, models & enums
│   └── shared-ui/             # Reusable design system components (buttons, loaders, modals)
│
├── scripts/
│   ├── webpack.shared.cjs     # Shared Module Federation & build configuration factory
│   ├── dev-all.cjs            # Concurrent dev server launcher for all MFEs
│   └── build-all.cjs          # Production build runner for all MFEs
│
├── tsconfig.json              # Monorepo TypeScript configuration
└── package.json
```

---

## App & Port Allocation

| App Name | Port | Remote Name | Exposes | Route in Shell |
| :--- | :--- | :--- | :--- | :--- |
| **`ai-shell`** | `3010` | `ai_shell` | Host Container | `/`, `/dashboard`, `/login` |
| **`mfe-video-creator`** | `3011` | `mfe_video_creator` | `./VideoCreator` | `/studio/video/*` |
| **`mfe-images-ai`** | `3012` | `mfe_images_ai` | `./ImagesAI` | `/studio/images/*` |
| **`mfe-image-editor`** | `3013` | `mfe_image_editor` | `./ImageEditor` | `/studio/editor/*` |
| **`mfe-card-design`** | `3014` | `mfe_card_design` | `./CardDesign` | `/studio/cards/*` |
| **`mfe-web-builder`** | `3015` | `mfe_web_builder` | `./WebBuilder` | `/studio/web-builder/*` |

---

## Development & Build Commands

### Running in Development

```bash
# Start ALL micro-frontends concurrently (Ports 3010 - 3015)
yarn mfe:dev

# Or start a single micro-frontend independently:
yarn shell:start    # Shell on :3010
yarn video:start    # Video Creator on :3011
yarn images:start   # Images AI on :3012
yarn editor:start   # Image Editor on :3013
yarn card:start     # Card Design on :3014
yarn web:start      # Web Builder on :3015
```

### Type Checking & Linting

```bash
# Check TypeScript types across all apps & packages
yarn tsc

# Run ESLint
yarn lint
```

### Production Build

```bash
# Build production bundles for all MFEs
yarn build:mfe
```

---

## Shared Packages (`@ai/*`)

The `packages/` directory contains libraries shared across all MFEs via Webpack aliases and Module Federation singleton sharing:

- **`@ai/shared-api`**: Configured Axios client that attaches auth headers automatically and routes requests to `http://localhost:4000/api`. Provides `apiGet`, `apiPost`, `apiPut`, `apiDelete`, `apiUpload`.
- **`@ai/shared-auth`**: Authentication state, token storage helpers (`getAccessToken`, `setAuthData`, `clearAuthData`, `isAuthenticated`, `getCurrentUser`).
- **`@ai/shared-ui`**: Shared UI kit including loading overlays, buttons, modals, toasts, and common styling.
- **`@ai/shared-types`**: TypeScript type definitions shared between backend contracts and frontend state.
- **`@ai/shared-i18n`**: Localization instance supporting English and Vietnamese translations.
- **`@ai/shared-editor-core`**: Core math, transform, and layer primitives for canvas-based apps.

---

## Step-by-Step Guide: How to Add a New Micro-Frontend (MFE)

Follow this end-to-end guide to add a new micro-frontend (e.g. `mfe-audio-studio` on port `3016`):

### 1. Create the App Directory Structure
```text
apps/mfe-audio-studio/
├── public/
│   └── index.html
├── src/
│   ├── screens/
│   │   └── AudioStudio.tsx
│   ├── App.tsx
│   ├── bootstrap.tsx
│   └── index.ts
├── package.json
├── tsconfig.json
└── webpack.config.js
```

### 2. Configure `package.json` & `tsconfig.json`
`apps/mfe-audio-studio/package.json`:
```json
{
  "name": "mfe-audio-studio",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "start": "webpack serve --config webpack.config.js --mode development"
  }
}
```

`apps/mfe-audio-studio/tsconfig.json`:
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src/**/*"]
}
```

### 3. Configure `webpack.config.js`
Use the shared `createMfeConfig` factory helper:
```javascript
const path = require('path');
const { createMfeConfig } = require('../../scripts/webpack.shared.cjs');

module.exports = createMfeConfig({
  name: 'mfe_audio_studio',
  port: 3016,
  appDir: path.resolve(__dirname),
  exposes: {
    './AudioStudio': './src/screens/AudioStudio',
  },
});
```

### 4. Implement Component & Standalone Bootstrap
- **Exportable Component** (`src/screens/AudioStudio.tsx`):
  ```tsx
  import React from 'react';

  const AudioStudio: React.FC = () => {
    return (
      <div style={{ padding: 24, color: '#fff' }}>
        <h2>AI Audio Studio</h2>
        <p>Generate sound effects and musical stems with AI.</p>
      </div>
    );
  };

  export default AudioStudio;
  ```

- **Standalone Entrypoint** (`src/index.ts` & `src/bootstrap.tsx`):
  `src/index.ts`:
  ```typescript
  import('./bootstrap');
  ```

  `src/bootstrap.tsx`:
  ```tsx
  import React from 'react';
  import ReactDOM from 'react-dom/client';
  import AudioStudio from './screens/AudioStudio';

  const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
  root.render(<AudioStudio />);
  ```

### 5. Register Remote in `scripts/webpack.shared.cjs`
Add the remote URL to `SHELL_REMOTES`:
```javascript
const SHELL_REMOTES = {
  mfe_video_creator: 'mfe_video_creator@http://localhost:3011/remoteEntry.js',
  mfe_images_ai: 'mfe_images_ai@http://localhost:3012/remoteEntry.js',
  mfe_image_editor: 'mfe_image_editor@http://localhost:3013/remoteEntry.js',
  mfe_card_design: 'mfe_card_design@http://localhost:3014/remoteEntry.js',
  mfe_web_builder: 'mfe_web_builder@http://localhost:3015/remoteEntry.js',
  mfe_audio_studio: 'mfe_audio_studio@http://localhost:3016/remoteEntry.js', // <-- ADD HERE
};
```

### 6. Register in Dev & Build Scripts
In [scripts/dev-all.cjs](./scripts/dev-all.cjs):
```javascript
const apps = [
  // ...
  { name: 'audio', port: 3016, color: '\x1b[35m', config: 'apps/mfe-audio-studio/webpack.config.js' },
];
```

In [scripts/build-all.cjs](./scripts/build-all.cjs):
```javascript
const configs = [
  // ...
  'apps/mfe-audio-studio/webpack.config.js',
  'apps/ai-shell/webpack.config.js',
];
```

### 7. Mount Route & Navigation in `ai-shell`
- In [apps/ai-shell/src/App.tsx](./apps/ai-shell/src/App.tsx):
  ```tsx
  // @ts-ignore
  const AudioStudioScreen = mfeLazy(() => import('mfe_audio_studio/AudioStudio'), 'AI Audio Studio');

  // In <Routes>:
  <Route path="/studio/audio/*" element={<Shell><AudioStudioScreen /></Shell>} />
  ```

- In [apps/ai-shell/src/components/layout/ShellLayout.tsx](./apps/ai-shell/src/components/layout/ShellLayout.tsx):
  ```tsx
  { label: 'Audio Studio', path: '/studio/audio', icon: Music, desc: 'AI Sound & Music', color: '#8B5CF6' },
  ```

### 8. Add Shortcut Script in Root `package.json`
```json
"audio:start": "yarn --cwd apps/mfe-audio-studio start"
```

### 9. Verify
Run `yarn mfe:dev` and open `http://localhost:3010/#/studio/audio` in your browser.
