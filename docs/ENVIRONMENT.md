# Environment Variables Guide 🔐

This document lists all required environment variables for the Bank Marketing Prediction App.

## Backend (.env)

```bash
# Server Configuration
PORT=5000
NODE_ENV=development # or production
API_VERSION=v1

# Database (Supabase)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
SUPABASE_SERVICE_KEY=your-service-key

# Authentication
JWT_SECRET=your-secure-jwt-secret
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your-secure-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173 # Frontend URL

# ML Model
ML_MODEL_PATH=../ml/model.pkl
MODEL_VERSION=1.0.0

# Logging
LOG_LEVEL=info # debug, info, warn, error

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100

# Optional: Error Reporting
SENTRY_DSN=your-sentry-dsn

# Example values for local development:
```
```env
PORT=5000
NODE_ENV=development
API_VERSION=v1
DATABASE_URL=postgresql://postgres:password@localhost:5432/bank_marketing
JWT_SECRET=local-development-secret
CORS_ORIGIN=http://localhost:5173
ML_MODEL_PATH=../ml/model.pkl
LOG_LEVEL=debug
```

## Frontend (.env)

```bash
# API Configuration
VITE_API_URL=http://localhost:5000
VITE_API_TIMEOUT=5000

# Supabase
VITE_SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Authentication
VITE_AUTH_COOKIE_NAME=auth_token
VITE_AUTH_COOKIE_DOMAIN=localhost

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true

# Optional: Error Reporting
VITE_SENTRY_DSN=your-frontend-sentry-dsn

# Example values for local development:
```
```env
VITE_API_URL=http://localhost:5000
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=local-anon-key
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_NOTIFICATIONS=true
```

## ML Service (ml/.env)

```bash
# Data Sources
DATASET_URL=https://archive.ics.uci.edu/ml/machine-learning-databases/00222/bank-additional.zip

# Model Configuration
MODEL_TYPE=random_forest
RANDOM_STATE=42
TEST_SIZE=0.2

# Training
CROSS_VALIDATION_FOLDS=5
HYPERPARAMETER_TRIALS=100

# Example values for local development:
```
```env
MODEL_TYPE=random_forest
RANDOM_STATE=42
TEST_SIZE=0.2
CROSS_VALIDATION_FOLDS=5
```

## Docker Environment (.env.docker)

```bash
# Docker Compose Configuration
COMPOSE_PROJECT_NAME=bank-marketing
DOCKER_BUILDKIT=1

# Container Configuration
BACKEND_PORT=5000
FRONTEND_PORT=5173
POSTGRES_PORT=5432

# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=bank_marketing

# Example values for local development:
```
```env
COMPOSE_PROJECT_NAME=bank-marketing
BACKEND_PORT=5000
FRONTEND_PORT=5173
POSTGRES_USER=postgres
POSTGRES_PASSWORD=localpassword
POSTGRES_DB=bank_marketing_local
```

## Environment Security Guidelines

1. Never commit .env files to version control
2. Use strong, unique values for secrets
3. Rotate secrets regularly
4. Use different values for each environment
5. Restrict environment variable access

## Setting Up Environment Files

1. Copy example files:
   ```bash
   cp .env.example .env
   ```

2. Generate secure secrets:
   ```bash
   # Generate JWT secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. Update values for your environment

## Environment Variable Best Practices

1. Use meaningful names
2. Document all variables
3. Validate required variables on startup
4. Use appropriate data types
5. Keep secrets secure
6. Regular auditing and updates

Need help? Check our troubleshooting guide or create a GitHub issue.