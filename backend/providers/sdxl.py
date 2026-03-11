import httpx
import base64
from config.settings import config


class StableDiffusionProvider:
    def __init__(self):
        self.hf_api_key = config.HUGGINGFACE_API_KEY
        self.stability_api_key = config.STABILITY_API_KEY
        self.replicate_api_key = config.REPLICATE_API_KEY
        self.sd35_model = "stabilityai/stable-diffusion-3.5-large"
        self.sdxl_model = "stabilityai/stable-diffusion-xl-base-1.0"

    async def generate_sd35(self, prompt: str) -> dict:
        if self.stability_api_key:
            return await self._generate_stability(prompt)
        if self.hf_api_key:
            return await self._generate_hf(prompt, self.sd35_model, "SD 3.5")
        raise ValueError("No API key for SD 3.5")

    async def generate_sdxl(self, prompt: str) -> dict:
        if self.replicate_api_key:
            return await self._generate_replicate(prompt)
        if self.hf_api_key:
            return await self._generate_hf(prompt, self.sdxl_model, "SDXL")
        raise ValueError("No API key for SDXL")

    async def _generate_stability(self, prompt: str) -> dict:
        async with httpx.AsyncClient(timeout=config.IMAGE_TIMEOUT) as client:
            response = await client.post(
                "https://api.stability.ai/v2beta/stable-image/generate/sd3",
                headers={
                    "Authorization": f"Bearer {self.stability_api_key}",
                    "Accept": "image/*",
                },
                data={
                    "prompt": prompt,
                    "model": "sd3.5-large",
                    "output_format": "jpeg",
                }
            )
            response.raise_for_status()
            image_b64 = base64.b64encode(response.content).decode("utf-8")
            return {
                "url": f"data:image/jpeg;base64,{image_b64}",
                "provider": "Stable Diffusion 3.5 (Stability AI)"
            }

    async def _generate_hf(self, prompt: str, model_id: str, name: str) -> dict:
        async with httpx.AsyncClient(timeout=config.IMAGE_TIMEOUT) as client:
            response = await client.post(
                f"https://api-inference.huggingface.co/models/{model_id}",
                headers={
                    "Authorization": f"Bearer {self.hf_api_key}",
                    "Content-Type": "application/json",
                },
                json={"inputs": prompt}
            )
            response.raise_for_status()
            image_b64 = base64.b64encode(response.content).decode("utf-8")
            return {
                "url": f"data:image/jpeg;base64,{image_b64}",
                "provider": f"{name} (HuggingFace)"
            }

    async def _generate_replicate(self, prompt: str) -> dict:
        import asyncio
        async with httpx.AsyncClient(timeout=config.IMAGE_TIMEOUT) as client:
            # Start prediction
            response = await client.post(
                "https://api.replicate.com/v1/predictions",
                headers={
                    "Authorization": f"Token {self.replicate_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "version": "7762fd07cf82c948538e41f63f77d685e02b063e37291fae01g8d8ac",
                    "input": {
                        "prompt": prompt,
                        "width": 1024,
                        "height": 1024,
                    }
                }
            )
            response.raise_for_status()
            prediction = response.json()
            pred_id = prediction["id"]

            # Poll for result
            for _ in range(60):
                await asyncio.sleep(2)
                poll = await client.get(
                    f"https://api.replicate.com/v1/predictions/{pred_id}",
                    headers={"Authorization": f"Token {self.replicate_api_key}"}
                )
                poll.raise_for_status()
                result = poll.json()
                if result["status"] == "succeeded":
                    return {"url": result["output"][0], "provider": "SDXL (Replicate)"}
                elif result["status"] == "failed":
                    raise ValueError("Replicate prediction failed")

            raise ValueError("Replicate prediction timed out")
