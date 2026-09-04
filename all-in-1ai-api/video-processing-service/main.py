from fastapi import FastAPI, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uvicorn
import asyncio
import time
import os
import uuid

app = FastAPI(title="Video Processing Service", version="0.1.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3010,http://localhost:4000")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
if "*" in allowed_origins or os.getenv("ENVIRONMENT") == "development":
    allow_origins_list = ["*"]
else:
    allow_origins_list = allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

# ── Models ────────────────────────────────────────────────────────────────────
class TTSRequest(BaseModel):
    text: str
    voice: Optional[str] = "vi-VN-HoaiMyNeural"
    language: Optional[str] = "vi"
    rate: Optional[str] = "+0%"
    volume: Optional[str] = "+0%"

class SceneData(BaseModel):
    id: str
    background: Optional[Dict[str, Any]] = None
    elements: Optional[List[Dict[str, Any]]] = []
    duration: Optional[float] = 5.0
    audio_url: Optional[str] = None

class RenderRequest(BaseModel):
    scenes: List[SceneData]
    width: Optional[int] = 1280
    height: Optional[int] = 720
    fps: Optional[int] = 30
    format: Optional[str] = "mp4"

class ConcatRequest(BaseModel):
    video_urls: List[str]
    output_name: Optional[str] = "output.mp4"

# Supported voices
VOICES = {
    "vi": [
        {"code": "vi-VN-HoaiMyNeural", "name": "Hoài My (Female)", "gender": "Female"},
        {"code": "vi-VN-NamMinhNeural", "name": "Nam Minh (Male)", "gender": "Male"},
    ],
    "en": [
        {"code": "en-US-JennyNeural", "name": "Jenny (Female)", "gender": "Female"},
        {"code": "en-US-GuyNeural", "name": "Guy (Male)", "gender": "Male"},
        {"code": "en-GB-SoniaNeural", "name": "Sonia (Female, UK)", "gender": "Female"},
    ]
}

# In-memory job store
render_jobs: Dict[str, dict] = {}

async def run_tts(text: str, voice: str, output_path: str):
    """Generate TTS audio using edge-tts"""
    try:
        import edge_tts
        communicate = edge_tts.Communicate(text=text, voice=voice)
        await communicate.save(output_path)
        return True
    except ImportError:
        # Fallback if edge-tts not available
        return False

async def simulate_render(job_id: str):
    """Simulate video render progress"""
    for progress in [10, 30, 50, 70, 90, 100]:
        await asyncio.sleep(1)
        render_jobs[job_id]["progress"] = progress
    render_jobs[job_id]["status"] = "completed"
    render_jobs[job_id]["result_url"] = f"/api/video/download/{job_id}.mp4"

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "video-processing-service"}

@app.get("/api/video/voices")
def get_voices(language: Optional[str] = None):
    if language:
        return {"success": True, "data": VOICES.get(language, [])}
    return {"success": True, "data": VOICES}

@app.post("/api/video/tts")
async def text_to_speech(req: TTSRequest):
    """Generate speech audio from text"""
    job_id = f"tts_{uuid.uuid4().hex[:8]}"
    output_dir = "/tmp/ai_platform_tts"
    os.makedirs(output_dir, exist_ok=True)
    output_path = f"{output_dir}/{job_id}.mp3"
    
    success = await run_tts(req.text, req.voice, output_path)
    
    if success and os.path.exists(output_path):
        return {
            "success": True,
            "data": {
                "job_id": job_id,
                "audio_url": f"/api/video/audio/{job_id}.mp3",
                "text": req.text,
                "voice": req.voice,
                "duration_estimate": len(req.text.split()) * 0.4,
            }
        }
    
    # Fallback mock response
    return {
        "success": True,
        "data": {
            "job_id": job_id,
            "audio_url": f"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            "text": req.text,
            "voice": req.voice,
            "duration_estimate": len(req.text.split()) * 0.4,
            "note": "Mock TTS — install edge-tts for real audio generation",
        }
    }

@app.post("/api/video/render")
async def render_video(req: RenderRequest, background_tasks: BackgroundTasks):
    """Start video render job"""
    job_id = f"render_{uuid.uuid4().hex[:8]}"
    render_jobs[job_id] = {
        "status": "processing",
        "progress": 0,
        "scenes": len(req.scenes),
        "created_at": time.time(),
    }
    background_tasks.add_task(simulate_render, job_id)
    return {
        "success": True,
        "data": {"job_id": job_id, "status": "processing", "estimated_seconds": len(req.scenes) * 5}
    }

@app.post("/api/video/concat")
async def concat_videos(req: ConcatRequest):
    """Concatenate multiple video clips"""
    job_id = f"concat_{uuid.uuid4().hex[:8]}"
    return {
        "success": True,
        "data": {
            "job_id": job_id,
            "status": "completed",
            "result_url": f"/api/video/download/{job_id}.mp4",
            "message": f"Concatenated {len(req.video_urls)} videos (mock)",
        }
    }

@app.get("/api/video/jobs/{job_id}")
async def get_job_status(job_id: str):
    if job_id not in render_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"success": True, "data": render_jobs[job_id]}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5002))
    is_dev = os.getenv("ENVIRONMENT", "development").lower() == "development"
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=is_dev)
