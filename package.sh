#!/bin/bash
# ============================================================
# ZyntraChat — Package as zyntra.zip
# ============================================================
# Run from the directory CONTAINING the zyntrachat folder:
#   bash zyntrachat/package.sh
# ============================================================

set -e

echo "📦 Packaging ZyntraChat..."

# Navigate to project root
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PARENT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PARENT_DIR"

# Remove old zip if exists
rm -f zyntra.zip

# Create zip excluding unnecessary files
zip -r zyntra.zip zyntrachat/ \
  --exclude "*/node_modules/*" \
  --exclude "*/.next/*" \
  --exclude "*/__pycache__/*" \
  --exclude "*/*.pyc" \
  --exclude "*/.env" \
  --exclude "*/venv/*" \
  --exclude "*/.venv/*" \
  --exclude "*/.git/*" \
  --exclude "*/dist/*" \
  --exclude "*/.DS_Store" \
  --exclude "*/Thumbs.db"

SIZE=$(du -sh zyntra.zip | cut -f1)
echo ""
echo "✅ Created: zyntra.zip ($SIZE)"
echo ""
echo "📋 To use:"
echo "   unzip zyntra.zip"
echo "   cd zyntrachat"
echo ""
echo "   # Backend:"
echo "   cd backend && cp .env.example .env"
echo "   # Edit .env with your API keys, then:"
echo "   pip install -r requirements.txt"
echo "   uvicorn main:app --reload"
echo ""
echo "   # Frontend (new terminal):"
echo "   cd frontend && npm install && npm run dev"
echo ""
echo "   Open http://localhost:3000"
