# FutureForge

**FutureForge** is an industry intelligence platform that helps businesses discover upcoming challenges and prepare strategic responses across key sectors.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js + Express
- **Styling:** Custom CSS with modern dark theme

## Quick Start

### 1. Install dependencies

```bash
npm install
cd client && npm install
cd ../server && npm install
cd ..
```

### 2. Run both servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5001

## Project Structure

```
futureforge/
├── client/          # React frontend
│   └── src/
│       ├── components/
│       ├── App.jsx
│       └── App.css
├── server/          # Express API
│   ├── index.js
│   └── data.js
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/industries` | All industries with challenges |
| GET | `/api/industries/:id` | Single industry details |
| GET | `/api/stats` | Platform statistics |
| GET | `/api/trends` | Global macro trends |
| POST | `/api/contact` | Contact form submission |

## Industries Covered

- Manufacturing
- Technology & AI
- Healthcare & Pharma
- Energy & Utilities
- Finance & Banking
- Retail & E-Commerce
