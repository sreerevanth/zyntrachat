import httpx
import asyncio
from config.settings import config


class VideoProvider:
    def __init__(self):
        self.replicate_api_key = config.REPLICATE_API_KEY

    def _headers(self):
        return {
            "Authorization": f"Token {self.replicate_api_key}",
            "Content-Type": "application/json",
        }

    async def _poll_prediction(self, client: httpx.AsyncClient, pred_id: str) -> str:
        for _ in range(150):
            await asyncio.sleep(3)
            poll = await client.get(
                f"https://api.replicate.com/v1/predictions/{pred_id}",
                headers=self._headers()
            )
            poll.raise_for_status()
            result = poll.json()
            if result["status"] == "succeeded":
                output = result.get("output")
                if isinstance(output, list):
                    return output[0]
                return output
            elif result["status"] == "failed":
                raise ValueError(f"Prediction failed: {result.get('error', 'unknown')}")
        raise ValueError("Video generation timed out")

    async def generate_svd(self, prompt: str) -> dict:
        if not self.replicate_api_key:
            raise ValueError("Replicate API key not configured")

        async with httpx.AsyncClient(timeout=config.VIDEO_TIMEOUT) as client:
            response = await client.post(
                "https://api.replicate.com/v1/predictions",
                headers=self._headers(),
                json={
                    "version": "stability-ai/stable-video-diffusion:3f0457e4619daac51203dedb472816fd4af51f3149fa7a9e0b5ffcf1b8172438",
                    "input": {
                        "input_image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Biome_map_02.png/320px-Biome_map_02.png",
                        "motion_bucket_id": 127,
                        "fps": 6,
                        "cond_aug": 0.02,
                    }
                }
            )
            response.raise_for_status()
            pred_id = response.json()["id"]
            url = await self._poll_prediction(client, pred_id)
            return {"url": url, "provider": "Stable Video Diffusion (Replicate)"}

    async def generate_cogvideox(self, prompt: str) -> dict:
        if not self.replicate_api_key:
            raise ValueError("Replicate API key not configured")

        async with httpx.AsyncClient(timeout=config.VIDEO_TIMEOUT) as client:
            response = await client.post(
                "https://api.replicate.com/v1/predictions",
                headers=self._headers(),
                json={
                    "version": "lucataco/cogvideox-5b:5f1f6bf7b21a02b36c96c01f5534ef37b3e2e58b0d17b8b8cf5fda7a62cd6310",
                    "input": {
                        "prompt": prompt,
                        "num_inference_steps": 50,
                        "guidance_scale": 6,
                        "num_frames": 49,
                        "fps": 8,
                    }
                }
            )
            response.raise_for_status()
            pred_id = response.json()["id"]
            url = await self._poll_prediction(client, pred_id)
            return {"url": url, "provider": "CogVideoX-5B (Replicate)"}

    async def generate_animatediff(self, prompt: str) -> dict:
        if not self.replicate_api_key:
            raise ValueError("Replicate API key not configured")

        async with httpx.AsyncClient(timeout=config.VIDEO_TIMEOUT) as client:
            response = await client.post(
                "https://api.replicate.com/v1/predictions",
                headers=self._headers(),
                json={
                    "version": "lucataco/animate-diff:beecf59c4aee8d81bf04f0381033dfa10dc16e845b4ae00d281e2fa377e48a9f",
                    "input": {
                        "prompt": prompt,
                        "n_prompt": "bad quality, worse quality",
                        "num_frames": 16,
                        "guidance_scale": 7.5,
                        "num_inference_steps": 25,
                        "fps": 8,
                    }
                }
            )
            response.raise_for_status()
            pred_id = response.json()["id"]
            url = await self._poll_prediction(client, pred_id)
            return {"url": url, "provider": "AnimateDiff (Replicate)"}
