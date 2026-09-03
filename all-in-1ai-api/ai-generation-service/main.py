from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import time
import os

app = FastAPI(title="AI Generation Service", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ── Request / Response Models ─────────────────────────────────────────────────
class GenerateImageRequest(BaseModel):
    prompt: str
    style: Optional[str] = "photorealistic"
    width: Optional[int] = 512
    height: Optional[int] = 512
    num_images: Optional[int] = 1
    seed: Optional[int] = None

class EditImageRequest(BaseModel):
    image_url: str
    prompt: str
    mask_url: Optional[str] = None
    strength: Optional[float] = 0.75

class RemoveBackgroundRequest(BaseModel):
    image_url: str

class UpscaleRequest(BaseModel):
    image_url: str
    scale: Optional[int] = 2

class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: int
    result_url: Optional[str] = None
    error: Optional[str] = None

# ── In-memory job store ──────────────────────────────────────────────────────
jobs: dict[str, dict] = {}

@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-generation-service"}

@app.post("/api/ai/generate-image")
async def generate_image(req: GenerateImageRequest):
    """
    Text-to-image generation endpoint.
    In production: integrate Stable Diffusion, DALL-E, or Gemini Imagen.
    Currently returns placeholder for development.
    """
    job_id = f"gen_{int(time.time()*1000)}"
    seed = req.seed or int(time.time() % 10000)
    
    # Mock: return placeholder images from picsum
    images = [
        f"https://picsum.photos/seed/{seed+i}/{req.width}/{req.height}"
        for i in range(req.num_images)
    ]
    
    jobs[job_id] = {"status": "completed", "progress": 100, "result_urls": images}
    
    return {
        "success": True,
        "job_id": job_id,
        "data": {
            "images": images,
            "prompt": req.prompt,
            "style": req.style,
            "width": req.width,
            "height": req.height,
        }
    }

@app.post("/api/ai/edit-image")
async def edit_image(req: EditImageRequest):
    """AI inpainting / style transfer"""
    job_id = f"edit_{int(time.time()*1000)}"
    seed = int(time.time() % 10000)
    return {
        "success": True,
        "job_id": job_id,
        "data": {"result_url": f"https://picsum.photos/seed/{seed}/512/512", "prompt": req.prompt}
    }

@app.post("/api/ai/remove-background")
async def remove_background(req: RemoveBackgroundRequest):
    """Background removal"""
    return {
        "success": True,
        "data": {"result_url": req.image_url, "message": "Background removed (mock)"}
    }

@app.post("/api/ai/upscale")
async def upscale_image(req: UpscaleRequest):
    """Image upscaling"""
    return {
        "success": True,
        "data": {"result_url": req.image_url, "scale": req.scale, "message": f"Upscaled {req.scale}x (mock)"}
    }

@app.get("/api/ai/jobs/{job_id}")
async def get_job_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"success": True, "data": jobs[job_id]}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
