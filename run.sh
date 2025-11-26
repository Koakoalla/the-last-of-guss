#!/bin/bash

if ! docker ps | grep -q last_of_guss_db; then
    docker-compose up -d postgres
    sleep 2
fi

cd backend
npm run dev &
BACKEND_PID=$!

cd ..

cd frontend
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "   Backend:  http://localhost:3000"
echo "   Frontend: http://localhost:5173"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT

wait
