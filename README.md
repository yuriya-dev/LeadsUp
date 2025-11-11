# Bank Marketing Prediction App 🏦

A full-stack machine learning application that predicts customer term deposit subscriptions using the UCI Bank Marketing dataset.

## 🚀 Features

- ML-powered prediction engine
- React + Vite frontend with Tailwind CSS
- Node.js + Express backend
- Supabase integration
- Docker containerization
- JWT authentication
- Interactive dashboard with charts
- Customer search and filtering

## 🏗 Project Structure

```
project-root/
├─ backend/         # Node.js + Express API server
├─ frontend/        # React + Vite + Tailwind CSS app
├─ ml/             # Python ML model & training
├─ docs/           # Project documentation
└─ docker-compose.yml
```

## 🛠 Quick Start

1. Clone the repository
2. Install dependencies:
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd frontend && npm install
   
   # ML (requires Python 3.8+)
   cd ml && pip install -r requirements.txt
   ```

3. Set up environment variables:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

4. Start the development environment (recommended using the helper script):
   ```bash
   # From the project root run the script which starts backend + frontend locally
   ./run.sh
   # Or explicitly:
   ./run.sh local
   ```

   The above runs backend and frontend in development mode (same as `npm run dev` in each folder).

   Alternatively you can start services with Docker Compose (optional):
   ```bash
   docker-compose up
   ```

5. Visit:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - API Docs: http://localhost:3000/api-docs

## 📚 Documentation

- [Setup Guide](docs/SETUP.md)
- [API Reference](docs/API_REFERENCE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Data Flow](docs/DATAFLOW.md)
- [Environment Variables](docs/ENVIRONMENT.md)

## 🐳 Docker Support

The project includes production-ready Dockerfiles and docker-compose configuration. See [Setup Guide](docs/SETUP.md) for details.

## 📊 ML Model

The prediction model is trained on the UCI Bank Marketing dataset using scikit-learn. See [ML README](ml/README.md) for training details and model performance metrics.

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.