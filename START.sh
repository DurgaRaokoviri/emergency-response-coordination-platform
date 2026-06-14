#!/bin/bash
# ============================================================
#  Emergency Response Coordination Platform — Startup Script
# ============================================================

echo ""
echo "  🚨 Emergency Response Coordination Platform"
echo "  ============================================"
echo ""

# ── Check Node.js ─────────────────────────────────────────
if ! command -v node &>/dev/null; then
  echo "  ❌ Node.js not found. Install from https://nodejs.org"
  exit 1
fi
echo "  ✅ Node.js $(node -v) found"

# ── Check MySQL ────────────────────────────────────────────
if ! command -v mysql &>/dev/null; then
  echo "  ⚠️  MySQL client not found. Make sure MySQL Server is running."
else
  echo "  ✅ MySQL found"
fi

# ── Check .env files ───────────────────────────────────────
if [ ! -f "backend/.env" ]; then
  echo ""
  echo "  ⚠️  backend/.env not found!"
  echo "  📋 Copy backend/.env.example to backend/.env and set your DB password."
  echo ""
  echo "     cp backend/.env.example backend/.env"
  echo ""
  exit 1
fi

if [ ! -f "frontend/.env" ]; then
  cp frontend/.env.example frontend/.env
  echo "  ✅ Created frontend/.env from example"
fi

# ── Install dependencies if needed ────────────────────────
if [ ! -d "backend/node_modules" ]; then
  echo "  📦 Installing backend dependencies..."
  cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "  📦 Installing frontend dependencies..."
  cd frontend && npm install && cd ..
fi

# ── Start servers ─────────────────────────────────────────
echo ""
echo "  🟢 Starting Backend on http://localhost:5000 ..."
cd backend && npm run dev &
BACKEND_PID=$!

sleep 4

echo "  🟢 Starting Frontend on http://localhost:5173 ..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

sleep 2

echo ""
echo "  ✅ Both servers are running!"
echo ""
echo "  🌐 Open in browser:  http://localhost:5173"
echo ""
echo "  🔑 Test Accounts:"
echo "     Admin:     admin@ercp.com     / admin123"
echo "     Responder: responder@ercp.com / resp123"
echo "     Citizen:   citizen@ercp.com   / cit123"
echo ""
echo "  Press Ctrl+C to stop all servers."
echo "  ============================================"
echo ""

# Wait for both background processes
wait $BACKEND_PID $FRONTEND_PID
