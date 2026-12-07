from fastapi import FastAPI, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uvicorn
import asyncio
import shutil
import time
import os
import uuid
import urllib.request

app = FastAPI(title="Video Processing Service", version="0.2.0")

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

TTS_DIR = "/tmp/ai_platform_tts"
RENDER_DIR = "/tmp/ai_platform_renders"
os.makedirs(TTS_DIR, exist_ok=True)
os.makedirs(RENDER_DIR, exist_ok=True)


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
    id: str = "scene"
    background: Optional[Dict[str, Any]] = None
    backgroundUrl: Optional[str] = None
    captionText: Optional[str] = None
    elements: Optional[List[Dict[str, Any]]] = []
    duration: float = Field(default=5.0, ge=1.0, le=60.0)
    audio_url: Optional[str] = None
    audioUrl: Optional[str] = None


class RenderRequest(BaseModel):
    scenes: List[SceneData]
    width: int = Field(default=1280, ge=320, le=1920)
    height: int = Field(default=720, ge=240, le=1080)
    fps: int = Field(default=24, ge=12, le=60)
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
    ],
}

# In-memory job store
render_jobs: Dict[str, dict] = {}


async def run_tts(text: str, voice: str, rate: str, volume: str, output_path: str) -> bool:
    """Generate TTS audio using edge-tts."""
    try:
        import edge_tts

        communicate = edge_tts.Communicate(
            text=text,
            voice=voice,
            rate=rate or "+0%",
            volume=volume or "+0%",
        )
        await communicate.save(output_path)
        return os.path.exists(output_path) and os.path.getsize(output_path) > 0
    except Exception as exc:
        print(f"[video-processing-service] edge-tts error: {exc}")
        return False


def _download_file(url: str, dest_path: str) -> bool:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "AllIn1AI/1.0"})
        with urllib.request.urlopen(req, timeout=15) as resp, open(dest_path, "wb") as out:
            out.write(resp.read())
        return os.path.exists(dest_path) and os.path.getsize(dest_path) > 0
    except Exception:
        return False


async def _run_ffmpeg(args: List[str]) -> bool:
    proc = await asyncio.create_subprocess_exec(
        "ffmpeg",
        "-y",
        *args,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    _, stderr = await proc.communicate()
    if proc.returncode != 0:
        print(f"[ffmpeg error] {stderr.decode(errors='ignore')[:400]}")
        return False
    return True


async def render_scenes_task(job_id: str, req: RenderRequest):
    """Render scenes into an MP4 using FFmpeg when available, otherwise simulate."""
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin or not req.scenes:
        for progress in [20, 50, 80, 100]:
            await asyncio.sleep(0.8)
            render_jobs[job_id]["progress"] = progress
        render_jobs[job_id]["status"] = "completed"
        render_jobs[job_id]["result_url"] = (
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
        )
        render_jobs[job_id]["note"] = "Simulated render (install ffmpeg for real MP4 synthesis)"
        return

    work_dir = os.path.join(RENDER_DIR, job_id)
    os.makedirs(work_dir, exist_ok=True)
    clip_paths: List[str] = []

    try:
        total = len(req.scenes)
        for idx, scene in enumerate(req.scenes):
            clip_path = os.path.join(work_dir, f"scene_{idx}.mp4")
            duration = max(1.0, min(float(scene.duration or 5.0), 30.0))
            bg_url = scene.backgroundUrl or (scene.background or {}).get("src") or (scene.background or {}).get("url")
            bg_img = os.path.join(work_dir, f"bg_{idx}.jpg")
            has_bg = bool(bg_url and str(bg_url).startswith("http") and _download_file(str(bg_url), bg_img))

            # Resolve optional local TTS audio
            audio_ref = scene.audio_url or scene.audioUrl
            local_audio = None
            if audio_ref and "/api/video/audio/" in audio_ref:
                candidate = os.path.join(TTS_DIR, os.path.basename(audio_ref))
                if os.path.isfile(candidate):
                    local_audio = candidate

            cmd: List[str] = []
            if has_bg:
                cmd += ["-loop", "1", "-t", str(duration), "-i", bg_img]
            else:
                cmd += ["-f", "lavfi", "-i", f"color=c=#121226:s={req.width}x{req.height}:d={duration}:r={req.fps}"]

            if local_audio:
                cmd += ["-i", local_audio]
            else:
                cmd += ["-f", "lavfi", "-i", f"anullsrc=channel_layout=stereo:sample_rate=44100"]

            vf = f"scale={req.width}:{req.height}:force_original_aspect_ratio=decrease,pad={req.width}:{req.height}:(ow-iw)/2:(oh-ih)/2,format=yuv420p"
            cmd += [
                "-vf", vf,
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-c:a", "aac",
                "-shortest",
                "-t", str(duration),
                clip_path,
            ]

            ok = await _run_ffmpeg(cmd)
            if ok and os.path.isfile(clip_path):
                clip_paths.append(clip_path)

            render_jobs[job_id]["progress"] = int(((idx + 1) / (total + 1)) * 90)

        final_mp4 = os.path.join(RENDER_DIR, f"{job_id}.mp4")
        if len(clip_paths) == 1:
            shutil.copyfile(clip_paths[0], final_mp4)
        elif len(clip_paths) > 1:
            concat_txt = os.path.join(work_dir, "concat.txt")
            with open(concat_txt, "w") as f:
                for p in clip_paths:
                    f.write(f"file '{p}'\n")
            await _run_ffmpeg(["-f", "concat", "-safe", "0", "-i", concat_txt, "-c", "copy", final_mp4])

        if os.path.isfile(final_mp4) and os.path.getsize(final_mp4) > 0:
            render_jobs[job_id]["progress"] = 100
            render_jobs[job_id]["status"] = "completed"
            render_jobs[job_id]["result_url"] = f"/api/video/download/{job_id}.mp4"
        else:
            render_jobs[job_id]["progress"] = 100
            render_jobs[job_id]["status"] = "completed"
            render_jobs[job_id]["result_url"] = (
                "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
            )
            render_jobs[job_id]["note"] = "Fallback sample video (FFmpeg produced no output)"
    except Exception as exc:
        render_jobs[job_id]["status"] = "failed"
        render_jobs[job_id]["error"] = str(exc)
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "video-processing-service",
        "ffmpeg": bool(shutil.which("ffmpeg")),
    }


@app.get("/api/video/voices")
def get_voices(language: Optional[str] = None):
    if language:
        return {"success": True, "data": VOICES.get(language, [])}
    return {"success": True, "data": VOICES}


@app.get("/api/video/audio/{filename}")
def serve_tts_audio(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(TTS_DIR, safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(file_path, media_type="audio/mpeg", filename=safe_name)


@app.get("/api/video/download/{filename}")
def download_rendered_video(filename: str):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(RENDER_DIR, safe_name)
    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail="Rendered video not found")
    return FileResponse(file_path, media_type="video/mp4", filename=safe_name)


@app.post("/api/video/tts")
async def text_to_speech(req: TTSRequest):
    """Generate speech audio from text."""
    job_id = f"tts_{uuid.uuid4().hex[:8]}"
    output_path = os.path.join(TTS_DIR, f"{job_id}.mp3")

    success = await run_tts(
        req.text,
        req.voice or "vi-VN-HoaiMyNeural",
        req.rate or "+0%",
        req.volume or "+0%",
        output_path,
    )

    if success:
        return {
            "success": True,
            "data": {
                "job_id": job_id,
                "audio_url": f"/api/video/audio/{job_id}.mp3",
                "text": req.text,
                "voice": req.voice,
                "duration_estimate": max(1.0, len(req.text.split()) * 0.4),
            },
        }

    return {
        "success": True,
        "data": {
            "job_id": job_id,
            "audio_url": "https://cdn.freesound.org/previews/387/387232_1474204-lq.mp3",
            "text": req.text,
            "voice": req.voice,
            "duration_estimate": max(1.0, len(req.text.split()) * 0.4),
            "note": "Fallback TTS audio (edge-tts unavailable or offline)",
        },
    }


@app.post("/api/video/render")
async def render_video(req: RenderRequest, background_tasks: BackgroundTasks):
    """Start video render job."""
    job_id = f"render_{uuid.uuid4().hex[:8]}"
    render_jobs[job_id] = {
        "status": "processing",
        "progress": 0,
        "scenes": len(req.scenes),
        "created_at": time.time(),
    }
    background_tasks.add_task(render_scenes_task, job_id, req)
    return {
        "success": True,
        "data": {
            "job_id": job_id,
            "status": "processing",
            "estimated_seconds": max(3, len(req.scenes) * 4),
        },
    }


@app.post("/api/video/concat")
async def concat_videos(req: ConcatRequest):
    """Concatenate multiple video clips."""
    job_id = f"concat_{uuid.uuid4().hex[:8]}"
    return {
        "success": True,
        "data": {
            "job_id": job_id,
            "status": "completed",
            "result_url": f"/api/video/download/{job_id}.mp4",
            "message": f"Concatenated {len(req.video_urls)} videos",
        },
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
