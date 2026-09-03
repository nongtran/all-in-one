# All-in-1 AI Platform — Backend Microservices (`all-in-1ai-api`)

This directory contains the distributed backend services for the All-in-1 AI creative platform. Services are organized by business domains and communicate through a central API Gateway.

---

## Service Catalog

| Service | Directory | Port | Tech Stack | Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **API Gateway** | `api-gateway` | `4000` | Node.js / Express / TypeScript | Authentication, route aggregation, rate-limiting, CORS, reverse-proxying |
| **Asset Service** | `asset-service` | `4001` | Node.js / Express / TypeScript | Media storage, file uploads, asset metadata, asset categories |
| **Template Service** | `template-service` | `4002` | Node.js / Express / TypeScript | Templates for cards, banners, canvas designs, and web layouts |
| **AI Gen Service** | `ai-generation-service` | `5001` | Python / FastAPI / Uvicorn | Image generation prompts, styles, background removal, upscaling |
| **Video Service** | `video-processing-service` | `5002` | Python / FastAPI / Uvicorn | Voice synthesis (TTS), scene timeline orchestration, video export |
| **PostgreSQL** | Container `ai_platform_db` | `5433:5432` | PostgreSQL 16 | Relational data store for assets, templates, and users |

---

## Directory Structure

```text
all-in-1ai-api/
├── api-gateway/
│   ├── src/
│   │   ├── middleware/        # Authentication, CORS, error handling
│   │   ├── routes/            # Direct gateway routes
│   │   └── index.ts           # Proxy routes, fallback handlers & entrypoint
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── asset-service/
│   ├── src/
│   │   ├── data/              # Mock data / DB repositories
│   │   ├── routes/            # /api/assets route handlers
│   │   ├── services/          # Asset processing & storage logic
│   │   └── index.ts
│   ├── Dockerfile
│   └── package.json
│
├── template-service/
│   ├── src/
│   │   ├── data/              # Template catalog definitions
│   │   ├── routes/            # /api/templates route handlers
│   │   └── index.ts
│   ├── Dockerfile
│   └── package.json
│
├── ai-generation-service/
│   ├── main.py                # FastAPI endpoints for image generation & AI tools
│   ├── requirements.txt
│   └── Dockerfile
│
├── video-processing-service/
│   ├── routers/               # TTS & Video render routers
│   ├── services/              # Audio synthesis & video stitching
│   ├── main.py                # FastAPI entrypoint
│   ├── requirements.txt
│   └── Dockerfile
│
└── docker-compose.yml         # Container orchestration configuration
```

---

## Running the Services

### Option 1: Docker Compose (Recommended)

Start all services and PostgreSQL with a single command:
```bash
docker compose up --build -d
```

View logs:
```bash
docker compose logs -f api-gateway
```

Stop services:
```bash
docker compose down
```

### Option 2: Running Locally for Development

1. **Start PostgreSQL**:
   ```bash
   docker run --name ai_platform_db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ai_platform -p 5433:5432 -d postgres:16-alpine
   ```

2. **Start API Gateway**:
   ```bash
   cd api-gateway
   npm install
   npm run dev
   ```

3. **Start Node Services (Asset & Template Services)**:
   ```bash
   cd asset-service && npm install && npm run dev
   cd template-service && npm install && npm run dev
   ```

4. **Start Python Services**:
   ```bash
   cd ai-generation-service
   python3 -m venv venv && source venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --host 0.0.0.0 --port 5001 --reload
   ```

---

## How-To Guides

### Guide 1: How to Add a New Endpoint to an Existing Service

#### Step 1: Add route handler in the target service
For example, adding a `/favorites` endpoint in `asset-service/src/routes/assetRoutes.ts`:

```typescript
import { Router } from 'express';

const router = Router();

router.get('/favorites', async (req, res) => {
  try {
    // Business logic or database query
    const favorites = await getFavoriteAssets();
    res.json({ success: true, data: favorites });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
```

#### Step 2: Test endpoint through API Gateway
Because `api-gateway` proxies all `/api/assets/*` requests to `asset-service`, the new endpoint is immediately reachable at:
```http
GET http://localhost:4000/api/assets/favorites
```

---

### Guide 2: How to Add a Brand New Microservice

Follow these steps when creating a new service (e.g., `audio-service`):

#### Step 1: Create the service directory
```bash
mkdir -p audio-service/src
cd audio-service
npm init -y
```

#### Step 2: Add `tsconfig.json` & `Dockerfile`
`Dockerfile`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 4003
CMD ["npm", "start"]
```

#### Step 3: Implement the HTTP service (`src/index.ts`)
```typescript
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 4003;

app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'audio-service' }));

app.get('/api/audio/effects', (req, res) => {
  res.json({ success: true, data: [{ id: '1', name: 'Ambient Wave' }] });
});

app.listen(PORT, () => console.log(`[audio-service] running on port ${PORT}`));
```

#### Step 4: Register the new service in `docker-compose.yml`
Add the service definition to [docker-compose.yml](./docker-compose.yml):
```yaml
  audio-service:
    build: ./audio-service
    container_name: ai_platform_audio
    ports: ["4003:4003"]
    environment:
      - NODE_ENV=development
      - PORT=4003
    networks: [ai_net]
```
And add `AUDIO_SERVICE_URL=http://audio-service:4003` to `api-gateway`'s environment variables.

#### Step 5: Configure routing in API Gateway
In [api-gateway/src/index.ts](./api-gateway/src/index.ts):
```typescript
const AUDIO_URL = process.env.AUDIO_SERVICE_URL || 'http://localhost:4003';

app.use(
  createProxyMiddleware({
    target: AUDIO_URL,
    changeOrigin: true,
    pathFilter: '/api/audio',
    on: {
      error: (err, _req, res) => {
        (res as any).status(502).json({ error: 'Audio service unavailable', detail: String(err) });
      },
    },
  })
);
```

#### Step 6: Verify
```bash
curl http://localhost:4000/api/audio/effects
```
