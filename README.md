# All-in-1 AI Platform

Enterprise-grade generative AI creative suite built on a modern **Micro-Frontend (MFE)** and **Microservices API** architecture. The platform brings together AI Video Creation, AI Image Generation, Multi-layer Canvas Editing, Card Design, and Visual Web Building into a unified workspace.

---

## Architecture Overview

```mermaid
graph TB
    subgraph Client ["Client Browser"]
        Shell["Host Shell (Port 3010)<br/>ai-shell"]
        subgraph MFEs ["Micro-Frontends (Webpack 5 Module Federation)"]
            MFE1["AI Video Creator<br/>(Port 3011)"]
            MFE2["Images AI<br/>(Port 3012)"]
            MFE3["Image Editor<br/>(Port 3013)"]
            MFE4["Card Design<br/>(Port 3014)"]
            MFE5["Web Builder<br/>(Port 3015)"]
            MFE6["Diagram Designer<br/>(Port 3016)"]
        end
        SharedPackages["Shared Packages (@ai/*)<br/>shared-auth, shared-api, shared-ui, shared-types, shared-i18n, shared-editor-core"]
    end

    subgraph Backend ["Backend Microservices"]
        Gateway["API Gateway (Port 4000)<br/>Express Proxy & Auth"]
        AssetSvc["Asset Service (Port 4001)<br/>Node.js / Express"]
        TemplateSvc["Template Service (Port 4002)<br/>Node.js / Express"]
        AIGenSvc["AI Generation Service (Port 5001)<br/>Python / FastAPI"]
        VideoSvc["Video Processing Service (Port 5002)<br/>Python / FastAPI"]
        DB[(PostgreSQL Database<br/>Port 5433 / 5432)]
    end

    Shell -.->|Loads Remotes| MFE1
    Shell -.->|Loads Remotes| MFE2
    Shell -.->|Loads Remotes| MFE3
    Shell -.->|Loads Remotes| MFE4
    Shell -.->|Loads Remotes| MFE5
    Shell -.->|Loads Remotes| MFE6
    MFEs --- SharedPackages
    Shell --- SharedPackages

    MFEs -->|HTTP / JSON via @ai/shared-api| Gateway
    Gateway -->|Proxy / Reverse Proxy| AssetSvc
    Gateway -->|Proxy / Reverse Proxy| TemplateSvc
    Gateway -->|Proxy / Reverse Proxy| AIGenSvc
    Gateway -->|Proxy / Reverse Proxy| VideoSvc
    AssetSvc --> DB
    TemplateSvc --> DB
```

---

## Directory Structure

```text
all-in-1ai/
├── all-in-1ai-mfe/                # Frontend Micro-Frontend Monorepo
│   ├── apps/
│   │   ├── ai-shell/              # Host Shell (Port 3010)
│   │   ├── mfe-video-creator/     # Video Editor & TTS (Port 3011)
│   │   ├── mfe-images-ai/         # Text-to-Image Studio (Port 3012)
│   │   ├── mfe-image-editor/      # Layer Canvas Editor (Port 3013)
│   │   ├── mfe-card-design/       # Business Card Designer (Port 3014)
│   │   ├── mfe-web-builder/       # Visual Web Page Builder (Port 3015)
│   │   └── mfe-diagram-designer/  # Architecture & UML Diagram Designer (Port 3016)
│   ├── packages/
│   │   ├── shared-api/            # Axios instance, interceptors, API helpers
│   │   ├── shared-auth/           # JWT token management, user state
│   │   ├── shared-editor-core/    # Canvas history, layers, transformations
│   │   ├── shared-i18n/           # Multi-language localization (EN / VI)
│   │   ├── shared-types/          # Shared TypeScript interfaces & models
│   │   └── shared-ui/             # Reusable UI component library
│   ├── scripts/                   # Shared Webpack configs & dev/build runners
│   └── package.json
│
├── all-in-1ai-api/                # Backend Microservices
│   ├── api-gateway/               # Central routing, authentication & proxy (Port 4000)
│   ├── asset-service/             # Media upload and asset management (Port 4001)
│   ├── template-service/          # Pre-built templates catalog (Port 4002)
│   ├── ai-generation-service/     # Python FastAPI image gen & AI models (Port 5001)
│   ├── video-processing-service/  # Python FastAPI TTS & video pipeline (Port 5002)
│   └── docker-compose.yml         # Full backend & Postgres orchestration
│
└── README.md                      # Platform overview documentation
```

---

## Port Allocation Matrix

### Frontend Applications (MFEs)
| Application | Directory | Port | Remote Name |
| :--- | :--- | :--- | :--- |
| **AI Shell (Host)** | `apps/ai-shell` | `3010` | `ai_shell` |
| **AI Video Creator** | `apps/mfe-video-creator` | `3011` | `mfe_video_creator` |
| **Images AI** | `apps/mfe-images-ai` | `3012` | `mfe_images_ai` |
| **Image Editor** | `apps/mfe-image-editor` | `3013` | `mfe_image_editor` |
| **Card Design** | `apps/mfe-card-design` | `3014` | `mfe_card_design` |
| **Web Builder** | `apps/mfe-web-builder` | `3015` | `mfe_web_builder` |
| **Diagram Designer** | `apps/mfe-diagram-designer` | `3016` | `mfe_diagram_designer` |

### Backend Services
| Service | Directory | Port | Protocol / Runtime |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `all-in-1ai-api/api-gateway` | `4000` | Node.js / Express |
| **Asset Service** | `all-in-1ai-api/asset-service` | `4001` | Node.js / Express |
| **Template Service** | `all-in-1ai-api/template-service` | `4002` | Node.js / Express |
| **AI Generation Service** | `all-in-1ai-api/ai-generation-service` | `5001` | Python / FastAPI |
| **Video Processing Service** | `all-in-1ai-api/video-processing-service` | `5002` | Python / FastAPI |
| **PostgreSQL Database** | Docker container (`postgres:16-alpine`) | `5433` (ext) / `5432` (int) | PostgreSQL |

---

## Integration & Communication: MFE ⟷ API

### 1. Unified API Entry Point
All frontend micro-frontends communicate exclusively through the **API Gateway** (`http://localhost:4000/api`) using `@ai/shared-api`. Individual microservices are never called directly by client applications.

```mermaid
sequenceDiagram
    autonumber
    participant MFE as MFE (e.g. Images AI)
    participant Shared as @ai/shared-api
    participant Auth as @ai/shared-auth
    participant Gateway as API Gateway (:4000)
    participant Service as Target Microservice (:4001..:5002)

    MFE->>Shared: apiPost('/ai/generate-image', payload)
    Shared->>Auth: getAccessToken()
    Auth-->>Shared: Bearer token
    Shared->>Gateway: POST http://localhost:4000/api/ai/generate-image [Header: Authorization]
    Gateway->>Gateway: Validate Auth / Route Request
    Gateway->>Service: Reverse Proxy to target service
    Service-->>Gateway: Response JSON
    Gateway-->>Shared: Response JSON
    Shared-->>MFE: Typed Response Object
```

### 2. Authentication Flow
- **Login**: Handled by `POST /api/auth/login` at the Gateway, which returns `{ access_token, user }`.
- **Token Storage**: `@ai/shared-auth` stores the session in `localStorage`.
- **Axios Interceptor**: `@ai/shared-api` automatically attaches `Authorization: Bearer <token>` to all outgoing requests.
- **Session Expiry (401)**: The response interceptor clears credentials and redirects the user to the login screen.

### 3. Cross-MFE Runtime Sharing
- **Singletons**: Core dependencies (`react`, `react-dom`, `@mui/material`, `@ai/shared-*`) are shared as Webpack Module Federation singletons to eliminate duplicate bundle downloads and ensure coherent UI state.
- **Micro-Frontend Isolation**: Each micro-frontend can be developed and run independently on its dedicated port or rendered seamlessly inside `ai-shell`.

---

## Quick Start Guide

### Prerequisites
- **Node.js**: `>= 18.0.0`
- **Yarn**: `>= 1.22.0`
- **Python**: `>= 3.10` (for local Python services) or **Docker & Docker Compose**

### 1. Start Backend Services
Using Docker Compose (recommended):
```bash
cd all-in-1ai-api
docker compose up -d
```

Or run standalone services with Node and Python (see [all-in-1ai-api/README.md](./all-in-1ai-api/README.md)).

### 2. Start Frontend Micro-Frontends
```bash
cd all-in-1ai-mfe
yarn install

# Launch all MFEs concurrently in development mode
yarn mfe:dev
```

Open your browser at **[http://localhost:3010](http://localhost:3010)** to access the All-in-1 AI Platform Shell.

---

## Sub-project Documentation
- 📖 [Backend Microservices Documentation (all-in-1ai-api)](./all-in-1ai-api/README.md)
- 📖 [Frontend Micro-Frontend Monorepo Documentation (all-in-1ai-mfe)](./all-in-1ai-mfe/README.md)
