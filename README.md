# ⚡ ZyntraChat — AI Command Center

> One elegant chat interface that never runs out of AI models.
> Automatic provider routing, streaming responses, image & video generation.

![ZyntraChat Preview](https://placehold.co/1200x630/07070f/8b5cf6?text=ZyntraChat+AI+Command+Center)

---

## ✨ Features

- **Multi-Modal Chat** — Text, Image, and Video generation in one interface
- **Smart AI Router** — Automatically routes to next provider on failure
- **Streaming Responses** — Real-time token-by-token output
- **10 AI Models** — 4 text + 3 image + 3 video providers
- **Futuristic UI** — Glassmorphism, animated gradients, Framer Motion
- **Dark Mode** — Premium AI command center aesthetic
- **Zero Downtime** — User never sees an error, silent fallback

---

## 🤖 AI Models

### Text Generation
| Priority | Model | Provider |
|----------|-------|----------|
| 1 | DeepSeek-V3 | DeepSeek Platform |
| 2 | Llama 3.3 70B | Groq |
| 3 | Qwen 2.5 72B | OpenRouter |
| 4 | Gemma 2 27B | OpenRouter |

### Image Generation
| Priority | Model | Provider |
|----------|-------|----------|
| 1 | FLUX.1 Schnell | fal.ai / HuggingFace |
| 2 | Stable Diffusion 3.5 | Stability AI |
| 3 | SDXL | Replicate / HuggingFace |

### Video Generation
| Priority | Model | Provider |
|----------|-------|----------|
| 1 | Stable Video Diffusion | Replicate |
| 2 | CogVideoX-5B | Replicate |
| 3 | AnimateDiff | Replicate |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- At least one API key (see below)

### 1. Clone / Extract the project

```bash
unzip zyntra.zip
cd zyntrachat
```

### 2. Backend Setup

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env and add your API keys
nano .env   # or use any editor

# Install dependencies
pip install -r requirements.txt

# Start backend
uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## 🔑 API Keys Setup

Edit `backend/.env` with your API keys:

```env
# TEXT MODELS (get at least one)
DEEPSEEK_API_KEY=...      # https://platform.deepseek.com
GROQ_API_KEY=...          # https://console.groq.com (FREE tier available)
OPENROUTER_API_KEY=...    # https://openrouter.ai (FREE credits)

# IMAGE MODELS (get at least one)
HUGGINGFACE_API_KEY=...   # https://huggingface.co/settings/tokens (FREE)
FAL_API_KEY=...           # https://fal.ai/dashboard
STABILITY_API_KEY=...     # https://platform.stability.ai

# VIDEO MODELS
REPLICATE_API_KEY=...     # https://replicate.com (pay per run)
```

> **Minimum to get started:** `GROQ_API_KEY` for free text chat (Llama 3.3 70B)
> Add `HUGGINGFACE_API_KEY` for free image generation

---

## 📁 Project Structure

```
zyntrachat/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Environment template
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py         # All configuration
│   ├── providers/
│   │   ├── __init__.py
│   │   ├── deepseek.py         # DeepSeek-V3 provider
│   │   ├── groq_llama.py       # Groq Llama provider
│   │   ├── qwen.py             # Qwen via OpenRouter
│   │   ├── gemma.py            # Gemma via OpenRouter
│   │   ├── flux.py             # FLUX.1 image provider
│   │   ├── sdxl.py             # SD 3.5 + SDXL provider
│   │   └── svd.py              # SVD + CogVideoX + AnimateDiff
│   └── routers/
│       ├── __init__.py
│       ├── text_router.py      # Text with auto-fallback
│       ├── image_router.py     # Image with auto-fallback
│       └── video_router.py     # Video with auto-fallback
│
├── frontend/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── .env.local              # Frontend env (API URL)
│   └── src/
│       ├── app/
│       │   ├── layout.tsx      # Root layout with fonts
│       │   ├── page.tsx        # Main page
│       │   └── globals.css     # Global styles
│       ├── components/
│       │   ├── layout/
│       │   │   └── Header.tsx  # App header
│       │   └── chat/
│       │       ├── ChatContainer.tsx   # Main chat logic
│       │       ├── ChatInput.tsx       # Input with mode switcher
│       │       ├── MessageBubble.tsx   # Message rendering
│       │       ├── TypingIndicator.tsx # AI thinking animation
│       │       ├── ModeSwitcher.tsx    # Text/Image/Video toggle
│       │       └── WelcomeScreen.tsx   # Initial landing state
│       └── lib/
│           ├── types.ts        # TypeScript interfaces
│           ├── api.ts          # API calls + SSE streaming
│           └── utils.ts        # Utilities
│
└── README.md
```

---

## 🔧 Architecture

```
User → Next.js Frontend
         ↓
    HTTP/SSE Request
         ↓
    FastAPI Backend
         ↓
    Smart AI Router
         ↓
   ┌─────┴──────┐
Provider 1    Provider 2  → Provider 3 → Provider 4
(Primary)   (on failure)   (on failure)  (fallback)
```

### Routing Logic
- Each request tries providers in priority order
- If a provider raises any exception (rate limit, API error, timeout), next provider is tried
- User only sees the successful response — failures are invisible
- Provider name shown in small badge on messages

---

## 🌐 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /` | GET | Health check |
| `GET /health` | GET | Status |
| `POST /api/chat` | POST | Chat (text/image/video) |
| `POST /api/generate` | POST | Direct generation |
| `GET /docs` | GET | Swagger UI |

### Chat Request Body
```json
{
  "message": "Your prompt here",
  "mode": "text",
  "conversation_history": [],
  "stream": true
}
```

---

## 🎨 UI Features

- **Glassmorphism** panels with backdrop blur
- **Animated gradient orbs** in background
- **Noise texture overlay** for depth
- **Grid background** pattern
- **Syntax highlighted** code blocks
- **Framer Motion** page transitions
- **Typing animation** with bouncing dots
- **Streaming cursor** during generation
- **Copy button** on messages (appears on hover)
- **Auto-scroll** to latest message
- **Scroll-to-bottom** button when scrolled up
- **Responsive** — works on mobile + desktop

---

## 📦 Packaging as ZIP

```bash
# From the parent directory
zip -r zyntra.zip zyntrachat/ \
  --exclude "*/node_modules/*" \
  --exclude "*/.next/*" \
  --exclude "*/__pycache__/*" \
  --exclude "*/.env"

echo "Created zyntra.zip"
```

---

## 🔒 Security Notes

- API keys are stored server-side only (never exposed to browser)
- CORS is configured for localhost only in development
- For production, update CORS origins in `backend/main.py`

---

## 🚀 Production Deployment

**Backend (Railway / Render / Fly.io):**
```bash
# Set environment variables in your platform's dashboard
uvicorn main:app --host 0.0.0.0 --port $PORT
```

**Frontend (Vercel / Netlify):**
```bash
# Set NEXT_PUBLIC_API_URL to your backend URL
npm run build
```

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

*Built with ⚡ by ZyntraChat*
