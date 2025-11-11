# Local Development Setup Guide 🛠

This guide walks you through setting up the Bank Marketing Prediction App for local development.

## Prerequisites

- Node.js 18+
- Python 3.8+
- Docker & Docker Compose
- Git
- Supabase account (or PostgreSQL for local development)

## Step 1: Environment Setup

### Backend Configuration

1. Create Supabase project:
   - Visit [Supabase](https://supabase.com)
   - Create new project
   - Copy database connection string
   - Copy JWT secret

2. Configure environment:
   ```bash
   cd backend
   cp .env.example .env
   ```

   Update `.env` with:
   ```
   PORT=3000
   NODE_ENV=development
   DATABASE_URL=your_supabase_connection_string
   JWT_SECRET=your_jwt_secret
   CORS_ORIGIN=http://localhost:5173
   ```

### Frontend Configuration

1. Set up environment:
   ```bash
   cd frontend
   cp .env.example .env
   ```

   Update `.env` with:
   ```
   VITE_API_URL=http://localhost:3000
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### ML Service Setup

1. Install Python dependencies:
   ```bash
   cd ml
   python -m venv venv
   source venv/bin/activate  # or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   ```

2. Train the model:
   ```bash
   jupyter notebook bank_marketing.ipynb
   ```
   Run all cells to train and save the model.

## Step 2: Local Development

### Using Docker (Recommended)

1. Start all services:
   ```bash
   docker-compose up
   ```

2. Access:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - API Docs: http://localhost:3000/api-docs

### Manual Development

1. Start backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. Start frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Database Setup

### Using Supabase

1. Run migrations:
   ```bash
   cd backend
   npm run migrate
   ```

2. Seed database:
   ```bash
   npm run seed
   ```

### Local PostgreSQL (Alternative)

1. Update `.env`:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/bank_marketing
   ```

2. Start PostgreSQL:
   ```bash
   docker-compose up db
   ```

3. Run setup:
   ```bash
   npm run setup:local
   ```

## Troubleshooting

### Common Issues

1. CORS errors:
   - Verify CORS_ORIGIN in backend .env
   - Check frontend API URL configuration

2. Database connection:
   - Verify DATABASE_URL format
   - Check Supabase IP allowlist
   - Test connection: `npm run db:test`

3. Docker issues:
   - Clear containers: `docker-compose down -v`
   - Rebuild: `docker-compose up --build`