# Data Flow Architecture 🔄

This document explains the data flow between different components of the Bank Marketing Prediction App.

## System Components

```mermaid
graph TD
    A[Frontend React App] -->|HTTP Requests| B[Backend API]
    B -->|SQL Queries| C[Supabase DB]
    B -->|Load Model| D[ML Model]
    D -->|Predictions| B
    E[Python Training Script] -->|Save Model| D
```

## 1. ML Model Training Flow

1. Data Preparation:
   ```python
   # ml/bank_marketing.ipynb
   import pandas as pd
   from sklearn.model_selection import train_test_split
   
   # Load and preprocess data
   data = pd.read_csv('bank-additional-full.csv')
   X_train, X_test, y_train, y_test = train_test_split(X, y)
   ```

2. Model Training:
   ```python
   # Train model
   model = RandomForestClassifier()
   model.fit(X_train, y_train)
   
   # Save model
   joblib.dump(model, 'model.pkl')
   ```

## 2. Backend API Flow

1. Model Loading:
   ```javascript
   // backend/src/utils/ml.js
   const { spawn } = require('child_process');
   const loadModel = async () => {
     // Load model via Python subprocess
   };
   ```

2. Prediction Flow:
   ```javascript
   // backend/src/controllers/predict.js
   const predict = async (data) => {
     // 1. Validate input
     // 2. Preprocess data
     // 3. Get prediction
     // 4. Store result
     // 5. Return response
   };
   ```

## 3. Database Schema

```sql
-- Customers table
CREATE TABLE customers (
    id UUID PRIMARY KEY,
    age INTEGER,
    job VARCHAR(50),
    marital VARCHAR(20),
    education VARCHAR(20),
    balance INTEGER,
    created_at TIMESTAMP
);

-- Predictions table
CREATE TABLE predictions (
    id UUID PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    probability FLOAT,
    features JSONB,
    created_at TIMESTAMP
);
```

## 4. Frontend Data Flow

1. Authentication:
   ```javascript
   // frontend/src/services/auth.js
   const login = async (credentials) => {
     const response = await api.post('/auth/login', credentials);
     setToken(response.data.token);
   };
   ```

2. Predictions:
   ```javascript
   // frontend/src/services/predictions.js
   const getPrediction = async (customerData) => {
     const response = await api.post('/predict', customerData);
     return response.data;
   };
   ```

3. Real-time Updates:
   ```javascript
   // frontend/src/hooks/useRealtime.js
   const useRealtime = (customerId) => {
     const supabase = useSupabase();
     
     useEffect(() => {
       const subscription = supabase
         .from('predictions')
         .on('INSERT', handleNewPrediction)
         .subscribe();
       
       return () => subscription.unsubscribe();
     }, [customerId]);
   };
   ```

## 5. Data Security

1. Authentication Flow:
   ```mermaid
   sequenceDiagram
       Frontend->>+Backend: Login Request
       Backend->>+Supabase: Verify Credentials
       Supabase-->>-Backend: User Data
       Backend->>Backend: Generate JWT
       Backend-->>-Frontend: Token + User Data
   ```

2. Data Encryption:
   - In transit: HTTPS/TLS
   - At rest: Supabase encryption
   - Sensitive data: Column-level encryption

## 6. Error Handling

1. ML Service Errors:
   ```python
   try:
       prediction = model.predict(data)
   except Exception as e:
       log_error(e)
       return {"error": "Prediction failed", "details": str(e)}
   ```

2. API Error Flow:
   ```javascript
   // backend/src/middleware/errorHandler.js
   const errorHandler = (err, req, res, next) => {
     logger.error(err);
     res.status(err.status || 500).json({
       error: {
         message: err.message,
         code: err.code
       }
     });
   };
   ```

## 7. Monitoring & Logging

1. Model Performance:
   ```python
   # Log predictions and actual outcomes
   mlflow.log_metric("accuracy", accuracy_score(y_test, y_pred))
   ```

2. API Metrics:
   ```javascript
   // Log request duration and status
   winston.log('info', {
     path: req.path,
     duration: Date.now() - start,
     status: res.statusCode
   });
   ```

## 8. Scaling Considerations

1. Horizontal Scaling:
   - Frontend: Vercel automatic scaling
   - Backend: Multiple instances behind load balancer
   - Database: Supabase managed scaling

2. Caching Strategy:
   - Redis for API responses
   - Browser caching for static assets
   - Model prediction caching

This document is regularly updated as the architecture evolves.