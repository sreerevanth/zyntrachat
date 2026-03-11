import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    # Text Model API Keys
    DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
    GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
    OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")

    # Image Model API Keys
    HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY", "")
    REPLICATE_API_KEY = os.getenv("REPLICATE_API_KEY", "")
    STABILITY_API_KEY = os.getenv("STABILITY_API_KEY", "")
    FAL_API_KEY = os.getenv("FAL_API_KEY", "")

    # Video Model API Keys
    RUNWAY_API_KEY = os.getenv("RUNWAY_API_KEY", "")
    REPLICATE_API_KEY_VIDEO = os.getenv("REPLICATE_API_KEY", "")

    # Model endpoints
    DEEPSEEK_BASE_URL = "https://api.deepseek.com"
    GROQ_BASE_URL = "https://api.groq.com/openai/v1"
    OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
    HUGGINGFACE_BASE_URL = "https://api-inference.huggingface.co/models"
    FAL_BASE_URL = "https://fal.run"

    # Model names
    DEEPSEEK_MODEL = "deepseek-chat"
    GROQ_MODEL = "llama-3.3-70b-versatile"
    QWEN_MODEL = "qwen/qwen-2.5-72b-instruct"
    GEMMA_MODEL = "google/gemma-2-27b-it"

    # Image model IDs
    FLUX_MODEL = "black-forest-labs/FLUX.1-schnell"
    SD35_MODEL = "stabilityai/stable-diffusion-3.5-large"
    SDXL_MODEL = "stabilityai/stable-diffusion-xl-base-1.0"

    # Video model IDs
    SVD_MODEL = "stability-ai/stable-video-diffusion"
    COGVIDEOX_MODEL = "lucataco/cogvideox-5b"
    ANIMATEDIFF_MODEL = "lucataco/animate-diff"

    # Request timeouts
    TEXT_TIMEOUT = 60
    IMAGE_TIMEOUT = 120
    VIDEO_TIMEOUT = 300


config = Config()
