from providers.svd import VideoProvider


class VideoRouter:
    def __init__(self):
        self.video = VideoProvider()

    async def generate(self, prompt: str) -> dict:
        providers = [
            ("Stable Video Diffusion", self._try_svd),
            ("CogVideoX", self._try_cogvideox),
            ("AnimateDiff", self._try_animatediff),
        ]

        for name, fn in providers:
            try:
                result = await fn(prompt)
                print(f"[VideoRouter] Generated with {name}")
                return result
            except Exception as e:
                print(f"[VideoRouter] {name} failed: {e}, trying next...")
                continue

        return {
            "url": "",
            "provider": "none",
            "error": "Video generation requires Replicate API key. Add REPLICATE_API_KEY to your .env file."
        }

    async def _try_svd(self, prompt: str) -> dict:
        return await self.video.generate_svd(prompt)

    async def _try_cogvideox(self, prompt: str) -> dict:
        return await self.video.generate_cogvideox(prompt)

    async def _try_animatediff(self, prompt: str) -> dict:
        return await self.video.generate_animatediff(prompt)
