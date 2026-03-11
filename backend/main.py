from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import uvicorn

from routers.text_router import TextRouter
from routers.image_router import ImageRouter
from routers.video_router import VideoRouter

app = FastAPI(title="ZyntraChat API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

text_router = TextRouter()
image_router = ImageRouter()
video_router = VideoRouter()


class ChatRequest(BaseModel):
    message: str
    mode: str = "text"
    conversation_history: Optional[list] = []
    stream: Optional[bool] = True


class GenerateRequest(BaseModel):
    prompt: str
    mode: str


@app.get("/")
async def root():
    return {"status": "ZyntraChat API running", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/api/chat")
async def chat(request: ChatRequest):
    if request.mode == "text":
        if request.stream:
            return StreamingResponse(
                text_router.stream_response(request.message, request.conversation_history),
                media_type="text/event-stream",
                headers={
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                    "X-Accel-Buffering": "no",
                }
            )
        else:
            response = await text_router.generate(request.message, request.conversation_history)
            return {"response": response, "mode": "text"}

    elif request.mode == "image":
        result = await image_router.generate(request.message)
        return {"response": result["url"], "mode": "image", "provider": result.get("provider")}

    elif request.mode == "video":
        result = await video_router.generate(request.message)
        return {"response": result["url"], "mode": "video", "provider": result.get("provider")}

    else:
        raise HTTPException(status_code=400, detail="Invalid mode. Use 'text', 'image', or 'video'.")


@app.post("/api/generate")
async def generate(request: GenerateRequest):
    if request.mode == "image":
        result = await image_router.generate(request.prompt)
        return result
    elif request.mode == "video":
        result = await video_router.generate(request.prompt)
        return result
    else:
        raise HTTPException(status_code=400, detail="Use /api/chat for text generation")


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
