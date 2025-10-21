#!/bin/bash

echo "🚀 Starting Distributed Banking System..."
echo ""

# Check if backend dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

# Check if frontend dependencies are installed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

echo "🖥️  Starting Backend Server..."
npm start &
BACKEND_PID=$!

sleep 3

echo "🌐 Starting Frontend..."
cd frontend && PORT=3245 npm start &
FRONTEND_PID=$!

echo ""
echo "✅ System is running!"
echo "   Backend: http://localhost:5000"
echo "   Frontend: http://localhost:3245"
echo ""
echo "Press Ctrl+C to stop all services"

# Handle shutdown
trap "echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM

wait



