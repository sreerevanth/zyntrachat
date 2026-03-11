import asyncio
import json
from typing import AsyncGenerator, List, Dict
from providers.deepseek import DeepSeekProvider
from providers.groq_llama import GroqLlamaProvider
from providers.qwen import QwenProvider
from providers.gemma import GemmaProvider


class TextRouter:
    def __init__(self):
        self.providers = [
            ("DeepSeek-V3", DeepSeekProvider()),
            ("Llama-3.3-70B", GroqLlamaProvider()),
            ("Qwen2.5-72B", QwenProvider()),
            ("Gemma-2-27B", GemmaProvider()),
        ]

    async def generate(self, message: str, history: List[Dict] = []) -> str:
        last_error = None
        for name, provider in self.providers:
            try:
                result = await provider.generate(message, history)
                return result
            except Exception as e:
                last_error = e
                print(f"[TextRouter] {name} failed: {e}, trying next provider...")
                continue

        # All providers failed — return a graceful fallback
        return "I'm having trouble connecting to AI services right now. Please check your API keys in the .env file and try again."

    async def stream_response(self, message: str, history: List[Dict] = []) -> AsyncGenerator[str, None]:
        last_error = None
        for name, provider in self.providers:
            try:
                # Test if provider is configured
                has_content = False
                async for chunk in provider.stream(message, history):
                    has_content = True
                    yield f"data: {json.dumps({'content': chunk, 'provider': name})}\n\n"

                if has_content:
                    yield f"data: {json.dumps({'done': True, 'provider': name})}\n\n"
                    return

            except Exception as e:
                last_error = e
                print(f"[TextRouter] {name} stream failed: {e}, trying next provider...")
                continue

        # All failed — stream a fallback message
        fallback = "I'm having trouble connecting to AI services right now. Please check your API keys in the .env file and try again."
        for word in fallback.split():
            yield f"data: {json.dumps({'content': word + ' ', 'provider': 'fallback'})}\n\n"
            await asyncio.sleep(0.05)
        yield f"data: {json.dumps({'done': True, 'provider': 'fallback'})}\n\n"
