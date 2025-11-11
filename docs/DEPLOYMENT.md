# Deployment Guide 🚀

This guide covers deploying the Bank Marketing Prediction App to production using Vercel, Render/Railway, and Supabase.

## Frontend Deployment (Vercel)

1. Push your code to GitHub
2. Log in to [Vercel](https://vercel.com)
3. Import your repository
4. Configure build settings:
   ```
   BUILD COMMAND: npm run build
   OUTPUT DIRECTORY: dist
   INSTALL COMMAND: npm install
   ```
4. Add environment variables:
   ```
   VITE_API_URL=https://your-api.render.com
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
5. Deploy!

## Backend Deployment (Render)

1. Create new Web Service on [Render](https://render.com)
2. Connect your repository
3. Configure settings:
   ```
   ENVIRONMENT: Node
   BUILD COMMAND: npm install
   START COMMAND: npm start
   ```
4. Add environment variables from `.env`:
   ```
   NODE_ENV=production
   PORT=3000
   DATABASE_URL=your_supabase_url
   JWT_SECRET=your_secret
   CORS_ORIGIN=https://your-frontend.vercel.app
   ```
5. Deploy!

### Alternative: Railway Deployment

1. Create new project on [Railway](https://railway.app)
2. Connect your repository
3. Add PostgreSQL plugin
4. Configure environment variables
5. Deploy!

## Database Setup (Supabase)

1. Create production database:
   ```sql
   -- Run in Supabase SQL editor
   CREATE TABLE customers ( ... );
   CREATE TABLE predictions ( ... );
   ```

2. Configure access policies:
   ```sql
   ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
   CREATE POLICY "Public read" ON customers FOR SELECT USING (true);
   ```

3. Set up auth providers in Supabase dashboard

## Production Checks

1. Test authentication flow
2. Verify CORS settings
3. Check ML model integration
4. Test prediction endpoint
5. Monitor error reporting

## SSL/HTTPS

- Vercel: Automatic HTTPS
- Render: Automatic HTTPS
- Supabase: Built-in SSL

## Monitoring & Logging

1. Set up Sentry:
   ```javascript
   // frontend/src/main.jsx
   import * as Sentry from "@sentry/react";
   Sentry.init({...});
   ```

2. Configure backend logging:
   ```javascript
   // backend/src/utils/logger.js
   const winston = require('winston');
   ```

## CI/CD Pipeline

GitHub Actions workflow:
```yaml
name: CI/CD

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Test
        run: |
          npm test
          
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
```

## Security Checklist

- [ ] Enable HTTPS only
- [ ] Set secure cookie options
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable request validation
- [ ] Implement proper error handling

## Rollback Plan

1. Keep previous deployment tags
2. Document database migrations
3. Test rollback procedures
4. Back up ML model versions

Need help? Contact DevOps team or create a GitHub issue.