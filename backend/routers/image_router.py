from providers.flux import FluxProvider
from providers.sdxl import StableDiffusionProvider


class ImageRouter:
    def __init__(self):
        self.flux = FluxProvider()
        self.sd = StableDiffusionProvider()

    async def generate(self, prompt: str) -> dict:
        providers = [
            ("FLUX.1", self._try_flux),
            ("SD 3.5", self._try_sd35),
            ("SDXL", self._try_sdxl),
        ]

        for name, fn in providers:
            try:
                result = await fn(prompt)
                print(f"[ImageRouter] Generated with {name}")
                return result
            except Exception as e:
                print(f"[ImageRouter] {name} failed: {e}, trying next...")
                continue

        return {
            "url": "https://placehold.co/1024x1024/0a0a0f/7c3aed?text=Image+generation+requires+API+keys",
            "provider": "placeholder",
            "error": "All image providers failed or no API keys configured"
        }

    async def _try_flux(self, prompt: str) -> dict:
        return await self.flux.generate(prompt)

    async def _try_sd35(self, prompt: str) -> dict:
        return await self.sd.generate_sd35(prompt)

    async def _try_sdxl(self, prompt: str) -> dict:
        return await self.sd.generate_sdxl(prompt)
