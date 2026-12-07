from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from typing import Optional, List
from urllib.parse import quote
import uvicorn
import httpx
import base64
import json
import time
import uuid
import os
import io

app = FastAPI(title="AI Generation Service", version="0.2.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3010,http://localhost:4000")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
if "*" in allowed_origins or os.getenv("ENVIRONMENT", "development") == "development":
    allow_origins_list = ["*"]
else:
    allow_origins_list = allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins_list,
    allow_credentials=allow_origins_list != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_DIR = "/tmp/ai_platform_ai"
os.makedirs(OUTPUT_DIR, exist_ok=True)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": str(exc) or "Internal server error"},
    )


# ── Request / Response Models ─────────────────────────────────────────────────
class GenerateImageRequest(BaseModel):
    prompt: str = "Creative Art"
    style: Optional[str] = "Photorealistic"
    width: int = Field(default=512, ge=256, le=2048)
    height: int = Field(default=512, ge=256, le=2048)
    num_images: int = Field(default=1, ge=1, le=4)
    seed: Optional[int] = None


class EditImageRequest(BaseModel):
    image_url: str
    prompt: str = "Enhance image"
    mask_url: Optional[str] = None
    strength: Optional[float] = 0.75


class RemoveBackgroundRequest(BaseModel):
    image_url: str


class ReplaceBackgroundRequest(BaseModel):
    image_url: Optional[str] = None
    prompt: str = "studio abstract backdrop"


class UpscaleRequest(BaseModel):
    image_url: str
    scale: int = Field(default=2, ge=2, le=4)


class CopilotRequest(BaseModel):
    prompt: str
    mode: str = Field(default="diagram")  # diagram | web | video | card


# ── In-memory job store ──────────────────────────────────────────────────────
jobs: dict[str, dict] = {}


def build_pollinations_url(prompt: str, width: int, height: int, seed: int) -> str:
    encoded = quote(prompt, safe="")
    return f"https://image.pollinations.ai/prompt/{encoded}?seed={seed}&width={width}&height={height}&nologo=true"


async def try_openai_generate(prompt: str, width: int, height: int, num_images: int) -> Optional[List[str]]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None
    size = "1024x1024" if width >= 768 or height >= 768 else "512x512"
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                "https://api.openai.com/v1/images/generations",
                headers={"Authorization": f"Bearer {api_key}"},
                json={"model": "dall-e-3", "prompt": prompt, "n": 1, "size": size},
            )
            if resp.status_code == 200:
                data = resp.json().get("data", [])
                urls = [item["url"] for item in data if "url" in item]
                if urls:
                    return urls[:num_images]
    except Exception as exc:
        print(f"[ai-generation-service] OpenAI generation fallback: {exc}")
    return None


async def try_gemini_generate(prompt: str, num_images: int) -> Optional[List[str]]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key={api_key}",
                json={"instances": [{"prompt": prompt}], "parameters": {"sampleCount": num_images}},
            )
            if resp.status_code == 200:
                preds = resp.json().get("predictions", [])
                urls: List[str] = []
                for pred in preds:
                    b64 = pred.get("bytesBase64Encoded")
                    if b64:
                        fname = f"gemini_{uuid.uuid4().hex[:10]}.png"
                        with open(os.path.join(OUTPUT_DIR, fname), "wb") as f:
                            f.write(base64.b64decode(b64))
                        urls.append(f"/api/ai/files/{fname}")
                if urls:
                    return urls
    except Exception as exc:
        print(f"[ai-generation-service] Gemini generation fallback: {exc}")
    return None


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "ai-generation-service",
        "providers": {
            "openai": bool(os.getenv("OPENAI_API_KEY")),
            "gemini": bool(os.getenv("GEMINI_API_KEY")),
            "pollinations": True,
        },
    }


@app.get("/api/ai/files/{filename}")
def serve_generated_file(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(OUTPUT_DIR, safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Generated file not found")
    return FileResponse(file_path, media_type="image/png", filename=safe_name)


@app.post("/api/ai/generate-image")
async def generate_image(req: GenerateImageRequest):
    job_id = f"gen_{uuid.uuid4().hex[:10]}"
    seed = req.seed or int(time.time() * 1000) % 100000
    styled_prompt = f"{req.prompt}, {req.style} style, high quality crisp digital art"

    provider = "pollinations"
    images = await try_openai_generate(styled_prompt, req.width, req.height, req.num_images)
    if images:
        provider = "openai"
    else:
        images = await try_gemini_generate(styled_prompt, req.num_images)
        if images:
            provider = "gemini"
        else:
            images = [
                build_pollinations_url(styled_prompt, req.width, req.height, seed + i)
                for i in range(req.num_images)
            ]

    jobs[job_id] = {
        "status": "completed",
        "progress": 100,
        "provider": provider,
        "result_urls": images,
        "result_url": images[0],
        "prompt": req.prompt,
        "style": req.style,
        "width": req.width,
        "height": req.height,
    }

    return {
        "success": True,
        "job_id": job_id,
        "data": {
            "images": images,
            "result_url": images[0],
            "provider": provider,
            "prompt": req.prompt,
            "style": req.style,
            "width": req.width,
            "height": req.height,
        },
    }


@app.post("/api/ai/edit-image")
async def edit_image(req: EditImageRequest):
    job_id = f"edit_{uuid.uuid4().hex[:10]}"
    seed = int(time.time() * 1000) % 100000
    result_url = build_pollinations_url(f"{req.prompt}, enhanced studio lighting 4k", 768, 768, seed)
    jobs[job_id] = {"status": "completed", "progress": 100, "result_url": result_url}
    return {
        "success": True,
        "job_id": job_id,
        "data": {"result_url": result_url, "prompt": req.prompt},
    }


@app.post("/api/ai/replace-background")
async def replace_background(req: ReplaceBackgroundRequest):
    job_id = f"bg_{uuid.uuid4().hex[:10]}"
    seed = int(time.time() * 1000) % 100000
    result_url = build_pollinations_url(f"{req.prompt}, scenic 4k studio backdrop wallpaper", 800, 600, seed)
    jobs[job_id] = {"status": "completed", "progress": 100, "result_url": result_url}
    return {
        "success": True,
        "job_id": job_id,
        "data": {
            "result_url": result_url,
            "prompt": req.prompt,
            "message": "AI background backdrop generated",
        },
    }


@app.post("/api/ai/remove-background")
async def remove_background(req: RemoveBackgroundRequest):
    job_id = f"rembg_{uuid.uuid4().hex[:10]}"
    try:
        from rembg import remove as rembg_remove  # type: ignore

        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            resp = await client.get(req.image_url)
            resp.raise_for_status()
        output_bytes = rembg_remove(resp.content)
        fname = f"{job_id}.png"
        with open(os.path.join(OUTPUT_DIR, fname), "wb") as f:
            f.write(output_bytes)
        result_url = f"/api/ai/files/{fname}"
        return {
            "success": True,
            "data": {"result_url": result_url, "message": "Background removed using rembg"},
        }
    except Exception:
        return {
            "success": True,
            "data": {
                "result_url": req.image_url,
                "message": "Background removal fallback (install rembg for local alpha matting)",
            },
        }


@app.post("/api/ai/upscale")
async def upscale_image(req: UpscaleRequest):
    job_id = f"up_{uuid.uuid4().hex[:10]}"
    try:
        from PIL import Image

        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            resp = await client.get(req.image_url)
            resp.raise_for_status()
        img = Image.open(io.BytesIO(resp.content))
        new_w = min(img.width * req.scale, 4096)
        new_h = min(img.height * req.scale, 4096)
        upscaled = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        fname = f"{job_id}.png"
        upscaled.save(os.path.join(OUTPUT_DIR, fname), format="PNG")
        return {
            "success": True,
            "data": {
                "result_url": f"/api/ai/files/{fname}",
                "scale": req.scale,
                "width": new_w,
                "height": new_h,
                "message": f"Upscaled {req.scale}x with Pillow LANCZOS",
            },
        }
    except Exception as exc:
        print(f"[ai-generation-service] Pillow upscale fallback: {exc}")
        return {
            "success": True,
            "data": {
                "result_url": req.image_url,
                "scale": req.scale,
                "message": f"Upscale fallback ({req.scale}x)",
            },
        }


def _build_local_copilot_result(prompt: str, mode: str) -> dict:
    topic = prompt.strip() or "AI Platform"
    short_title = topic[:48].strip().title()

    if mode == "diagram":
        lower = topic.lower()
        nodes = [
            {"id": "n-client", "type": "infraNode", "position": {"x": 0, "y": 120}, "data": {"label": "Web / Mobile Client", "subtitle": "React / Edge UI", "color": "#06B6D4"}},
            {"id": "n-gw", "type": "cloudService", "position": {"x": 260, "y": 120}, "data": {"label": "API Gateway", "provider": "AWS", "serviceType": "Gateway", "subtitle": "Auth & Routing", "color": "#7C3AED"}},
            {"id": "n-core", "type": "cloudService", "position": {"x": 540, "y": 40}, "data": {"label": f"{short_title[:22]} Service", "provider": "AWS", "serviceType": "Compute", "subtitle": "Core Business Logic", "color": "#10B981"}},
            {"id": "n-db", "type": "infraNode", "position": {"x": 840, "y": 40}, "data": {"label": "PostgreSQL DB", "subtitle": "Primary Data Store", "color": "#3B82F6"}},
        ]
        edges = [
            {"id": "e-1", "source": "n-client", "target": "n-gw", "type": "custom", "animated": True, "label": "HTTPS"},
            {"id": "e-2", "source": "n-gw", "target": "n-core", "type": "custom", "animated": True, "label": "REST / gRPC"},
            {"id": "e-3", "source": "n-core", "target": "n-db", "type": "custom", "animated": True, "label": "SQL"},
        ]
        if any(k in lower for k in ["cache", "redis", "fast", "scale", "high"]):
            nodes.append({"id": "n-cache", "type": "infraNode", "position": {"x": 840, "y": 210}, "data": {"label": "Redis Cache", "subtitle": "Low-latency Cache", "color": "#EF4444"}})
            edges.append({"id": "e-cache", "source": "n-core", "target": "n-cache", "type": "custom", "animated": True, "label": "Cache"})
        if any(k in lower for k in ["queue", "kafka", "event", "async", "worker", "ecommerce", "e-commerce", "order"]):
            nodes.append({"id": "n-queue", "type": "cloudService", "position": {"x": 540, "y": 220}, "data": {"label": "Event Bus / Kafka", "provider": "AWS", "serviceType": "Queue", "subtitle": "Async Workers", "color": "#F59E0B"}})
            edges.append({"id": "e-queue", "source": "n-core", "target": "n-queue", "type": "custom", "animated": True, "label": "Events"})
        if any(k in lower for k in ["ai", "llm", "ml", "rag", "agent"]):
            nodes.append({"id": "n-ai", "type": "cloudService", "position": {"x": 540, "y": 360}, "data": {"label": "AI Inference Engine", "provider": "GCP", "serviceType": "AI/ML", "subtitle": "LLM / Vector Search", "color": "#EC4899"}})
            edges.append({"id": "e-ai", "source": "n-gw", "target": "n-ai", "type": "custom", "animated": True, "label": "Inference"})
        return {"title": f"{short_title} Architecture", "nodes": nodes, "edges": edges}

    if mode == "web":
        return {
            "title": short_title,
            "blocks": [
                {"id": "b-nav", "type": "navbar", "title": short_title[:24], "buttonText": "Get Started", "bgColor": "#0F0F1E", "textColor": "#FFFFFF", "accentColor": "#7C3AED"},
                {"id": "b-hero", "type": "hero", "title": f"Build Smarter with {short_title}", "subtitle": f"Generated for: {topic}. Launch faster with intelligent automation and modern workflows.", "buttonText": "Start Free Trial", "bgColor": "#13132B", "textColor": "#FFFFFF", "accentColor": "#EC4899"},
                {"id": "b-feat", "type": "features", "title": "Why Teams Choose Us", "subtitle": "Everything you need to go from idea to production.", "bgColor": "#0A0A16", "textColor": "#FFFFFF", "accentColor": "#06B6D4", "items": [
                    {"title": "AI-Native Speed", "desc": f"Purpose-built workflows tailored for {short_title}."},
                    {"title": "Instant Collaboration", "desc": "Share live previews and iterate with your team in real time."},
                    {"title": "Enterprise Reliability", "desc": "99.99% uptime SLA with end-to-end encryption."},
                ]},
                {"id": "b-price", "type": "pricing", "title": "Simple, Transparent Pricing", "subtitle": "Scale effortlessly as you grow.", "bgColor": "#101024", "textColor": "#FFFFFF", "accentColor": "#7C3AED", "items": [
                    {"name": "Starter", "price": "$0", "desc": "Great for solo creators and prototypes", "popular": False},
                    {"name": "Pro", "price": "$29/mo", "desc": "Unlimited projects & AI generation", "popular": True},
                    {"name": "Enterprise", "price": "Custom", "desc": "Dedicated support & custom security", "popular": False},
                ]},
                {"id": "b-cta", "type": "cta", "title": f"Ready to transform {short_title}?", "subtitle": "Join thousands of builders shipping faster today.", "buttonText": "Launch Now", "bgColor": "#1A1A38", "textColor": "#FFFFFF", "accentColor": "#F59E0B"},
                {"id": "b-foot", "type": "footer", "title": f"© 2026 {short_title}. Built with All-in-1 AI.", "bgColor": "#090914", "textColor": "#94A3B8", "accentColor": "#7C3AED"},
            ],
        }

    if mode == "video":
        seed = int(time.time()) % 10000
        return {
            "title": short_title,
            "scenes": [
                {
                    "id": f"scene-ai-1-{seed}",
                    "name": "Hook",
                    "duration": 5,
                    "script": f"Discover how {topic} is changing the way modern teams work.",
                    "voice": "en-US-JennyNeural",
                    "backgroundUrl": build_pollinations_url(f"{topic} futuristic cinematic opening shot 4k", 800, 450, seed),
                    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1",
                    "avatarX": 470, "avatarY": 160,
                    "captionText": short_title,
                    "captionX": 140, "captionY": 24, "captionColor": "#FACC15",
                },
                {
                    "id": f"scene-ai-2-{seed}",
                    "name": "Core Value",
                    "duration": 5,
                    "script": f"With intelligent automation and seamless collaboration, {short_title} saves hours every single week.",
                    "voice": "en-US-JennyNeural",
                    "backgroundUrl": build_pollinations_url(f"{topic} sleek modern dashboard technology glow", 800, 450, seed + 1),
                    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1",
                    "avatarX": 60, "avatarY": 160,
                    "captionText": "10x Faster Creative Workflows",
                    "captionX": 140, "captionY": 24, "captionColor": "#38BDF8",
                },
                {
                    "id": f"scene-ai-3-{seed}",
                    "name": "Call to Action",
                    "duration": 4,
                    "script": f"Try {short_title} today and launch your next big idea in minutes!",
                    "voice": "en-US-JennyNeural",
                    "backgroundUrl": build_pollinations_url(f"{topic} inspiring bright gradient celebration", 800, 450, seed + 2),
                    "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1",
                    "avatarX": 270, "avatarY": 150,
                    "captionText": "Get Started Today!",
                    "captionX": 210, "captionY": 24, "captionColor": "#4ADE80",
                },
            ],
        }

    # card mode
    return {
        "fullName": "Jordan Taylor",
        "jobTitle": f"Founder & Lead Architect",
        "companyName": short_title.upper()[:24],
        "tagline": f"Innovating in {topic[:54]}",
        "email": "hello@nexus-ai.studio",
        "phone": "+1 (555) 019-2834",
        "website": "https://nexus-ai.studio",
        "location": "San Francisco, CA",
        "accentColor": "#38BDF8",
        "themeGradient": "linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)",
    }


@app.post("/api/ai/copilot")
async def ai_copilot(req: CopilotRequest):
    """Universal AI Copilot endpoint for diagram, web, video, and card studios."""
    mode = req.mode if req.mode in ("diagram", "web", "video", "card") else "diagram"
    provider = "local-smart"
    result = _build_local_copilot_result(req.prompt, mode)

    # Optional Gemini LLM enhancement when GEMINI_API_KEY is configured
    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            system_hint = (
                f"Return ONLY valid JSON (no markdown fences) matching this exact schema for mode='{mode}': "
                f"{json.dumps(result)}. Adapt all titles, labels, scripts, and items creatively to the user request: {req.prompt}"
            )
            async with httpx.AsyncClient(timeout=25.0) as client:
                resp = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}",
                    json={"contents": [{"parts": [{"text": system_hint}]}]},
                )
                if resp.status_code == 200:
                    text = resp.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
                    if text.startswith("```"):
                        text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()
                    parsed = json.loads(text)
                    if isinstance(parsed, dict):
                        result = parsed
                        provider = "gemini"
        except Exception as exc:
            print(f"[ai-generation-service] Copilot Gemini fallback: {exc}")

    return {
        "success": True,
        "data": {
            "mode": mode,
            "provider": provider,
            "prompt": req.prompt,
            "result": result,
        },
    }


@app.get("/api/ai/jobs/{job_id}")
async def get_job_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"success": True, "data": jobs[job_id]}


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    is_dev = os.getenv("ENVIRONMENT", "development").lower() == "development"
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=is_dev)
