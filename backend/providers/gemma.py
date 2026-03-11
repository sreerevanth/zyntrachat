import httpx
import json
from typing import AsyncGenerator, List, Dict
from config.settings import config


class GemmaProvider:
    def __init__(self):
        self.api_key = config.OPENROUTER_API_KEY or config.GOOGLE_API_KEY
        self.base_url = config.OPENROUTER_BASE_URL
        self.model = config.GEMMA_MODEL

    def _build_headers(self):
        return {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://zyntrachat.app",
            "X-Title": "ZyntraChat",
        }

    def _build_messages(self, message: str, history: List[Dict]) -> List[Dict]:
        messages = [
            {"role": "system", "content": "You are ZyntraChat, an advanced AI assistant. Be helpful, concise, and insightful."}
        ]
        for h in history[-10:]:
            messages.append({"role": h["role"], "content": h["content"]})
        messages.append({"role": "user", "content": message})
        return messages

    async def generate(self, message: str, history: List[Dict] = []) -> str:
        if not self.api_key:
            raise ValueError("No API key available for Gemma")

        async with httpx.AsyncClient(timeout=config.TEXT_TIMEOUT) as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers=self._build_headers(),
                json={
                    "model": self.model,
                    "messages": self._build_messages(message, history),
                    "max_tokens": 2048,
                    "temperature": 0.7,
                }
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def stream(self, message: str, history: List[Dict] = []) -> AsyncGenerator[str, None]:
        if not self.api_key:
            raise ValueError("No API key available for Gemma")

        async with httpx.AsyncClient(timeout=config.TEXT_TIMEOUT) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/chat/completions",
                headers=self._build_headers(),
                json={
                    "model": self.model,
                    "messages": self._build_messages(message, history),
                    "max_tokens": 2048,
                    "temperature": 0.7,
                    "stream": True,
                }
            ) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data_str = line[6:]
                        if data_str == "[DONE]":
                            break
                        try:
                            data = json.loads(data_str)
                            delta = data["choices"][0].get("delta", {})
                            content = delta.get("content", "")
                            if content:
                                yield content
                        except (json.JSONDecodeError, KeyError):
                            continue
