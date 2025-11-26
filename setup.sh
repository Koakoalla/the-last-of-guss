#!/bin/bash

set -e

echo "The Last of Guss - Setup Script"

if ! command -v docker &> /dev/null; then
    exit 1
fi

docker-compose up -d postgres

sleep 3

cd backend

if [ ! -f .env ]; then
    cp .env.example .env
fi

npm install

npx prisma generate

npx prisma db push

npm run build

cd ..

echo ""
cd frontend

npm install

cd ..

echo ""
echo ""
echo "  Terminal 1: cd backend && npm start"
echo "  Terminal 2: cd frontend && npm run dev"
echo ""
echo "http://localhost:5173"
