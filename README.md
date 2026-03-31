# RideShare — Premium Carpooling Platform

A full-stack carpooling web app built with React, Node.js, MongoDB, and Socket.io.

## Tech Stack
- **Frontend**: React 19 + Vite + Tailwind CSS v4 + Framer Motion
- **Backend**: Node.js + Express + MongoDB + Socket.io
- **Auth**: JWT-based authentication
- **Real-time**: Socket.io for live chat

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`)

### 1. Backend Setup
```bash
cd backend
npm install
# Optional: seed demo data
node seed.js
# Start server
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Demo Accounts (after seeding)
| Role      | Email                    | Password    |
|-----------|--------------------------|-------------|
| Admin     | admin@rideshare.com      | admin123    |
| Driver    | rahul@example.com        | password123 |
| Driver    | priya@example.com        | password123 |
| Passenger | amit@example.com         | password123 |

## Features
- 🔐 JWT Auth with role-based access (Passenger / Driver / Admin)
- 🚗 Create & search rides with filters
- 📅 Real-time seat availability
- 💬 In-app chat via Socket.io
- ⭐ Rating & review system
- 💳 Simulated payment flow
- 🛡️ Admin panel with analytics
- 📱 Fully responsive mobile-first design
- ✨ Glassmorphism UI with smooth animations
