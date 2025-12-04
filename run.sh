#!/usr/bin/env bash
# run.sh - simple orchestrator for development and local/docker workflows
# Usage: ./run.sh <command>
# Commands:
#   install  - install backend/frontend/npm and ml python deps
#   train    - run ML training (train.py or execute notebook)
#   docker   - docker-compose up --build (default recommended)
#   build    - docker-compose build
#   stop     - docker-compose down
#   local    - run backend and frontend locally (npm run dev)
#   seed     - run seed script if present (backend/scripts/seed.js)
#   help     - show this help

# example usage:
#  Windows:
#   bash ./run.sh install
#   bash ./run.sh docker
#   bash ./run.sh local

#  Linux/Mac:
#   ./run.sh install
#   ./run.sh docker
#   ./run.sh local

set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Default to starting backend+frontend when no command provided
# Usage: ./run.sh [local|install|train|docker|build|stop|seed|help]
CMD="${1:-local}"
shift || true

echo "[run.sh] root: $ROOT_DIR"

usage(){
  sed -n '1,120p' "$ROOT_DIR/run.sh" | sed -n '1,40p'
}

case "$CMD" in
  install)
    echo "[run.sh] Installing dependencies..."
    echo "-> Backend"
    if [ -d "$ROOT_DIR/backend" ]; then
      (cd "$ROOT_DIR/backend" && npm ci)
    else
      echo "  backend folder not found"
    fi

    echo "-> Frontend"
    if [ -d "$ROOT_DIR/frontend" ]; then
      (cd "$ROOT_DIR/frontend" && npm ci)
    else
      echo "  frontend folder not found"
    fi

    echo "-> ML (Python)"
    if [ -d "$ROOT_DIR/ml" ]; then
      (cd "$ROOT_DIR/ml" && {
        # Create venv if missing
        if [ ! -d ".venv" ]; then
          python -m venv .venv || python3 -m venv .venv || true
        fi
        # Activate and install
        # Use a subshell so the caller environment is not changed
        if [ -f ".venv/bin/activate" ]; then
          source .venv/bin/activate
          pip install --upgrade pip
          pip install -r requirements.txt
          deactivate || true
        else
          echo "  Warning: venv activation script not found, trying global pip"
          pip install -r requirements.txt
        fi
      })
    else
      echo "  ml folder not found"
    fi

    echo "[run.sh] install complete"
    ;;

  train)
    echo "[run.sh] Running training (will attempt train.py first, then notebook)..."
    if [ -f "$ROOT_DIR/ml/train.py" ]; then
      (cd "$ROOT_DIR/ml" && python train.py)
    elif [ -f "$ROOT_DIR/ml/bank_marketing.ipynb" ]; then
      (cd "$ROOT_DIR/ml" && 
         # run notebook headless via nbconvert (requires jupyter in ml env)
         if command -v jupyter >/dev/null 2>&1; then
           jupyter nbconvert --to notebook --execute bank_marketing.ipynb --ExecutePreprocessor.timeout=1200 --output bank_marketing.ipynb
         else
           echo "  jupyter not found: activate ml venv and run: source .venv/bin/activate && jupyter nbconvert --to notebook --execute bank_marketing.ipynb"
           exit 1
         fi
      )
    else
      echo "  No train.py or bank_marketing.ipynb found in ml/"
      exit 1
    fi
    echo "[run.sh] training finished"
    ;;

  docker)
    echo "[run.sh] Starting services with docker-compose..."
    if command -v docker-compose >/dev/null 2>&1 || command -v docker >/dev/null 2>&1; then
      (cd "$ROOT_DIR" && docker-compose up --build)
    else
      echo "  docker-compose/docker not found. Install Docker Desktop or docker-compose."
      exit 1
    fi
    ;;

  build)
    echo "[run.sh] Building docker images..."
    (cd "$ROOT_DIR" && docker-compose build)
    ;;

  stop)
    echo "[run.sh] Stopping docker-compose services..."
    (cd "$ROOT_DIR" && docker-compose down)
    ;;

  local)
    echo "[run.sh] Starting services locally (backend + frontend + ml)."
    echo "  Make sure dependencies are installed and environment files configured."

    # Start ML service first
    if [ -d "$ROOT_DIR/ml" ]; then
      echo "-> Starting ML service (FastAPI on port 8000)"
      (cd "$ROOT_DIR/ml" && {
        if [ -f ".venv/bin/activate" ]; then
          source .venv/bin/activate
        fi
        uvicorn main:app --host 0.0.0.0 --port 8000
      }) &
      ML_PID=$!
      echo "   ML service started with PID: $ML_PID"
      sleep 2  # Wait for ML service to start
    else
      echo "  ml folder not found - ML scoring will use defaults"
    fi

    if [ -d "$ROOT_DIR/backend" ]; then
      echo "-> Starting backend (npm run dev)"
      (cd "$ROOT_DIR/backend" && npm run dev) &
      BACKEND_PID=$!
    else
      echo "  backend folder not found"
    fi

    if [ -d "$ROOT_DIR/frontend" ]; then
      echo "-> Starting frontend (npm run dev)"
      (cd "$ROOT_DIR/frontend" && npm run dev) &
      FRONTEND_PID=$!
    else
      echo "  frontend folder not found"
    fi

    echo "[run.sh] Started local processes. Press Ctrl+C to stop."
    trap 'echo "Stopping..."; kill ${ML_PID:-0} ${BACKEND_PID:-0} ${FRONTEND_PID:-0} 2>/dev/null || true; exit 0' INT TERM
    wait
    ;;

  seed)
    echo "[run.sh] Seeding database (if seed script exists)..."
    if [ -f "$ROOT_DIR/backend/scripts/seed.js" ]; then
      (cd "$ROOT_DIR/backend" && node scripts/seed.js)
    else
      echo "  No backend/scripts/seed.js found. Create a seed script or use Supabase SQL editor."
    fi
    ;;

  help|--help|-h)
    usage
    ;;

  *)
    echo "Unknown command: $CMD"
    usage
    ;;
esac

# End of run.sh
