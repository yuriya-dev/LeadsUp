# API Reference 📚

Base URL: `https://api.bankmarketing.com` (production) or `http://localhost:3000` (development)

## Authentication

### POST /api/auth/login

Login with email and password.

Request:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJ...",
  "user": {
    "id": "123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### POST /api/auth/register

Register a new user.

Request:
```json
{
  "email": "newuser@example.com",
  "password": "securepassword123",
  "name": "Jane Doe"
}
```

Response:
```json
{
  "message": "User registered successfully",
  "userId": "124"
}
```

## Predictions

### POST /api/predict

Get deposit prediction for a customer.

Request:
```json
{
  "age": 41,
  "job": "entrepreneur",
  "marital": "married",
  "education": "tertiary",
  "default": "no",
  "balance": 1567,
  "housing": "yes",
  "loan": "no",
  "contact": "cellular",
  "day": 15,
  "month": "may",
  "duration": 307,
  "campaign": 1,
  "pdays": 999,
  "previous": 0,
  "poutcome": "unknown"
}
```

Response:
```json
{
  "prediction": true,
  "probability": 0.85,
  "confidence": "high",
  "features_importance": {
    "age": 0.15,
    "balance": 0.25,
    "duration": 0.35,
    "campaign": 0.25
  }
}
```

### GET /api/predictions

Get all predictions with pagination.

Query parameters:
- page (default: 1)
- limit (default: 10)
- sort (default: -createdAt)

Response:
```json
{
  "predictions": [{
    "id": "pred_123",
    "customerId": "cust_456",
    "probability": 0.85,
    "createdAt": "2025-11-09T10:00:00Z",
    "actualOutcome": null
  }],
  "total": 150,
  "page": 1,
  "limit": 10
}
```

## Customers

### GET /api/customers

Get all customers with pagination and filtering.

Query parameters:
- page (default: 1)
- limit (default: 10)
- sort (default: -createdAt)
- filter[field] (optional filtering)

Response:
```json
{
  "customers": [{
    "id": "cust_456",
    "age": 41,
    "job": "entrepreneur",
    "balance": 1567,
    "predictions": [{
      "id": "pred_123",
      "probability": 0.85,
      "createdAt": "2025-11-09T10:00:00Z"
    }]
  }],
  "total": 1000,
  "page": 1,
  "limit": 10
}
```

### GET /api/customers/:id

Get customer details by ID.

Response:
```json
{
  "id": "cust_456",
  "age": 41,
  "job": "entrepreneur",
  "marital": "married",
  "education": "tertiary",
  "balance": 1567,
  "predictions": [{
    "id": "pred_123",
    "probability": 0.85,
    "createdAt": "2025-11-09T10:00:00Z"
  }],
  "stats": {
    "totalPredictions": 5,
    "averageProbability": 0.75,
    "lastContact": "2025-11-08T10:00:00Z"
  }
}
```

## Health Check

### GET /health

Get API health status.

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-09T10:00:00Z",
  "version": "1.0.0",
  "services": {
    "database": "connected",
    "mlModel": "loaded"
  }
}
```

## Error Responses

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input parameters",
    "details": [{
      "field": "age",
      "message": "Age must be a positive number"
    }]
  }
}
```

Common error codes:
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 422: Validation Error
- 500: Internal Server Error