"""
Bank Marketing Prediction API
=============================
FastAPI application for predicting bank term deposit subscription.
Model: Random Forest Classifier trained on Bank Marketing dataset.
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
import joblib
import pandas as pd
import numpy as np
import json
import os

# Initialize FastAPI app
app = FastAPI(
    title="Bank Marketing Prediction API",
    description="API untuk memprediksi apakah nasabah akan subscribe term deposit",
    version="1.0.0"
)

# Get the directory where main.py is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load model, preprocessor, and feature config
try:
    model = joblib.load(os.path.join(BASE_DIR, 'model.pkl'))
    preprocessor = joblib.load(os.path.join(BASE_DIR, 'preprocessor.pkl'))
    with open(os.path.join(BASE_DIR, 'feature_config.json'), 'r') as f:
        feature_config = json.load(f)
    print("✅ Model, preprocessor, dan feature config berhasil dimuat!")
except Exception as e:
    print(f"❌ Error loading model files: {e}")
    raise e


# Input schema for prediction
class CustomerData(BaseModel):
    """
    Schema untuk data nasabah yang akan diprediksi.
    Semua field sesuai dengan dataset Bank Marketing.
    """
    # Demographic
    age: int = Field(..., ge=18, le=100, description="Usia nasabah (18-100)")
    job: str = Field(..., description="Jenis pekerjaan: admin., blue-collar, entrepreneur, housemaid, management, retired, self-employed, services, student, technician, unemployed, unknown")
    marital: str = Field(..., description="Status pernikahan: divorced, married, single, unknown")
    education: str = Field(..., description="Pendidikan: basic.4y, basic.6y, basic.9y, high.school, illiterate, professional.course, university.degree, unknown")
    
    # Credit
    default: str = Field(..., description="Memiliki kredit default: no, yes, unknown")
    housing: str = Field(..., description="Memiliki pinjaman rumah: no, yes, unknown")
    loan: str = Field(..., description="Memiliki pinjaman pribadi: no, yes, unknown")
    
    # Campaign
    contact: str = Field(..., description="Tipe kontak: cellular, telephone")
    month: str = Field(..., description="Bulan kontak terakhir: jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec")
    day_of_week: str = Field(..., description="Hari kontak terakhir: mon, tue, wed, thu, fri")
    campaign: int = Field(..., ge=1, description="Jumlah kontak selama kampanye ini")
    pdays: int = Field(..., ge=0, description="Hari sejak kontak terakhir dari kampanye sebelumnya (999 = tidak pernah dikontak)")
    previous: int = Field(..., ge=0, description="Jumlah kontak sebelum kampanye ini")
    poutcome: str = Field(..., description="Hasil kampanye sebelumnya: failure, nonexistent, success")
    
    # Economic indicators
    emp_var_rate: float = Field(..., alias="emp.var.rate", description="Employment variation rate")
    cons_price_idx: float = Field(..., alias="cons.price.idx", description="Consumer price index")
    cons_conf_idx: float = Field(..., alias="cons.conf.idx", description="Consumer confidence index")
    euribor3m: float = Field(..., description="Euribor 3 month rate")
    nr_employed: float = Field(..., alias="nr.employed", description="Number of employees")

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "age": 35,
                "job": "admin.",
                "marital": "married",
                "education": "university.degree",
                "default": "no",
                "housing": "yes",
                "loan": "no",
                "contact": "cellular",
                "month": "may",
                "day_of_week": "mon",
                "campaign": 1,
                "pdays": 999,
                "previous": 0,
                "poutcome": "nonexistent",
                "emp.var.rate": 1.1,
                "cons.price.idx": 93.994,
                "cons.conf.idx": -36.4,
                "euribor3m": 4.857,
                "nr.employed": 5191.0
            }
        }


class PredictionResponse(BaseModel):
    """Response schema untuk hasil prediksi"""
    prediction: int = Field(..., description="0 = Tidak Subscribe, 1 = Subscribe")
    prediction_label: str = Field(..., description="Label prediksi: 'No' atau 'Yes'")
    probability_no: float = Field(..., description="Probabilitas tidak subscribe")
    probability_yes: float = Field(..., description="Probabilitas subscribe")
    confidence: float = Field(..., description="Tingkat kepercayaan prediksi (%)")


def preprocess_input(data: CustomerData) -> pd.DataFrame:
    """
    Melakukan preprocessing pada input data sesuai dengan pipeline training.
    """
    # Convert to dictionary with original column names
    input_dict = {
        'age': data.age,
        'job': data.job,
        'marital': data.marital,
        'education': data.education,
        'default': data.default,
        'housing': data.housing,
        'loan': data.loan,
        'contact': data.contact,
        'month': data.month,
        'day_of_week': data.day_of_week,
        'campaign': data.campaign,
        'pdays': data.pdays,
        'previous': data.previous,
        'poutcome': data.poutcome,
        'emp.var.rate': data.emp_var_rate,
        'cons.price.idx': data.cons_price_idx,
        'cons.conf.idx': data.cons_conf_idx,
        'euribor3m': data.euribor3m,
        'nr.employed': data.nr_employed
    }
    
    # Create DataFrame
    df = pd.DataFrame([input_dict])
    
    # Feature Engineering (sama seperti di training)
    df['is_new_customer'] = (df['pdays'] == 999).astype(int)
    df['was_contacted'] = (df['previous'] > 0).astype(int)
    
    # Drop pdays setelah feature engineering
    df = df.drop('pdays', axis=1)
    
    return df


@app.get("/")
def root():
    """Root endpoint - API health check"""
    return {
        "message": "Bank Marketing Prediction API is running!",
        "version": "1.0.0",
        "model": "Random Forest Classifier",
        "endpoints": {
            "predict": "/predict",
            "docs": "/docs",
            "health": "/health"
        }
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "preprocessor_loaded": preprocessor is not None
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(data: CustomerData):
    """
    Melakukan prediksi apakah nasabah akan subscribe term deposit.
    
    - **Input**: Data nasabah sesuai schema CustomerData
    - **Output**: Prediksi (0/1), label, dan probabilitas
    """
    try:
        # Preprocess input
        df = preprocess_input(data)
        
        # Transform menggunakan preprocessor yang sudah di-fit
        X_transformed = preprocessor.transform(df)
        
        # Predict
        prediction = model.predict(X_transformed)[0]
        probabilities = model.predict_proba(X_transformed)[0]
        
        # Prepare response
        return PredictionResponse(
            prediction=int(prediction),
            prediction_label="Yes" if prediction == 1 else "No",
            probability_no=round(float(probabilities[0]), 4),
            probability_yes=round(float(probabilities[1]), 4),
            confidence=round(float(max(probabilities)) * 100, 2)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@app.get("/features")
def get_features():
    """
    Mendapatkan daftar fitur yang dibutuhkan untuk prediksi.
    """
    return {
        "numerical_features": feature_config.get("numerical_features", []),
        "categorical_features": feature_config.get("categorical_features", []),
        "engineered_features": feature_config.get("engineered_features", {}),
        "note": "Kolom 'duration' tidak diperlukan karena sudah di-drop saat training"
    }


# Run with: uvicorn main:app --reload
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=port)