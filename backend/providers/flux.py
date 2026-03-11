import httpx
import base64
import json
from config.settings import config


class FluxProvider:
    def __init__(self):
        self.hf_api_key = config.HUGGINGFACE_API_KEY
        self.fal_api_key = config.FAL_API_KEY
        self.model_id = "black-forest-labs/FLUX.1-schnell"

    async def generate(self, prompt: str) -> dict:
        # Try fal.ai first (faster)
        if self.fal_api_key:
            return await self._generate_fal(prompt)
        # Fall back to HuggingFace
        if self.hf_api_key:
            return await self._generate_hf(prompt)
        raise ValueError("No API key configured for FLUX")

    async def _generate_fal(self, prompt: str) -> dict:
        async with httpx.AsyncClient(timeout=config.IMAGE_TIMEOUT) as client:
            response = await client.post(
                "https://fal.run/fal-ai/flux/schnell",
                headers={
                    "Authorization": f"Key {self.fal_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "prompt": prompt,
                    "image_size": "landscape_4_3",
                    "num_inference_steps": 4,
                    "num_images": 1,
                    "enable_safety_checker": True,
                }
            )
            response.raise_for_status()
            data = response.json()
            images = data.get("images", [])
            if images:
                return {"url": images[0]["url"], "provider": "FLUX.1 (fal.ai)"}
            raise ValueError("No image returned from fal.ai")

    async def _generate_hf(self, prompt: str) -> dict:
        async with httpx.AsyncClient(timeout=config.IMAGE_TIMEOUT) as client:
            response = await client.post(
                f"https://api-inference.huggingface.co/models/{self.model_id}",
                headers={
                    "Authorization": f"Bearer {self.hf_api_key}",
                    "Content-Type": "application/json",
                },
                json={"inputs": prompt}
            )
            response.raise_for_status()
            image_bytes = response.content
            image_b64 = base64.b64encode(image_bytes).decode("utf-8")
            return {
                "url": f"data:image/jpeg;base64,{image_b64}",
                "provider": "FLUX.1 (HuggingFace)"
            }
