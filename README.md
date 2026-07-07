# Insightra — AI-Powered Data Storytelling Platform

Transform raw datasets into clear, actionable insights and human-like narratives.

## Project Structure

```
insightra/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # Reusable UI primitives
│   │   │   ├── layout/      # Navbar, Sidebar, Footer
│   │   │   ├── upload/      # File upload components
│   │   │   ├── dashboard/   # Dashboard & metric cards
│   │   │   ├── charts/      # Chart wrappers
│   │   │   └── insights/    # AI insight cards & narratives
│   │   ├── pages/           # Route-level pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── context/         # Global state (React Context)
│   │   └── utils/           # Helper functions
│   └── public/
└── backend/           # FastAPI application
    ├── routers/       # API route handlers
    ├── services/      # Business logic (analysis, AI, charts)
    ├── models/        # Pydantic schemas
    └── utils/         # Helper utilities
```

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Environment Variables

Create `backend/.env`:
```
OPENAI_API_KEY=your_openai_key_here
ALLOWED_ORIGINS=http://localhost:5173
MAX_FILE_SIZE_MB=50
```

Create `frontend/.env`:
```
VITE_API_URL=http://localhost:8000
```
