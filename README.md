# Krikbuzz Live

A real-time cricket match centre built using the MERN stack.

## Features

- User signup and login using JWT authentication.
- Role-based access for fans and admins.
- Live cricket ball updates using WebSockets.
- Automatic ball simulation for the demo match.
- Live scoreboard with runs, wickets and overs.
- Over-wise predictions with points.
- Leaderboard based on prediction scores.
- Real-time match chat with basic moderation and rate limiting.
- Ask Match feature that answers questions using stored match data.
- Responsive React frontend.

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Axios, React Router

**Backend:** Node.js, Express.js, MongoDB, Mongoose

**Authentication:** JWT, bcryptjs

**Real-time Communication:** WebSocket (`ws`)

## Project Structure

```text
accProject/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── simulator/
│   ├── websocket/
│   ├── server.js
│   └── seedMatch.js
│
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        └── services/
```

## Local Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd accProject
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:

```bash
npm run dev
```

## API Health Check

```http
GET /api/health
```

Expected response:

```json
{
  "status": "ok"
}
```

## Notes

- The demo match uses simulated cricket deliveries.
- Match commentary and Ask Match responses are currently rule-based, not AI-generated.
- Chat moderation currently uses basic keyword filtering.
- The demo match is identified by `demo`.
