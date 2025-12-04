# Bank Marketing Prediction API

## 📁 Struktur Folder

```
model/
├── main.py              # FastAPI application
├── model.pkl            # Trained Random Forest model
├── preprocessor.pkl     # Fitted preprocessor (StandardScaler + OneHotEncoder)
├── feature_config.json  # Feature configuration
├── requirements.txt     # Python dependencies
└── README.md           # Documentation
```

## 🚀 Cara Menjalankan

### 1. Install Dependencies
```bash
cd model
pip install -r requirements.txt
```

### 2. Jalankan API
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Akses API
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

---

## 📋 Fitur Dataset yang Harus Disiapkan

### Fitur Numerik (10 fitur)
| No | Nama Kolom | Tipe | Deskripsi | Contoh |
|----|------------|------|-----------|--------|
| 1 | `age` | int | Usia nasabah | 30, 45, 60 |
| 2 | `campaign` | int | Jumlah kontak selama kampanye ini | 1, 2, 5 |
| 3 | `pdays` | int | Hari sejak kontak terakhir (999 = belum pernah) | 999, 3, 6 |
| 4 | `previous` | int | Jumlah kontak sebelum kampanye ini | 0, 1, 2 |
| 5 | `emp.var.rate` | float | Employment variation rate | -1.8, 1.1, 1.4 |
| 6 | `cons.price.idx` | float | Consumer price index | 93.994, 92.893 |
| 7 | `cons.conf.idx` | float | Consumer confidence index | -36.4, -46.2 |
| 8 | `euribor3m` | float | Euribor 3 month rate | 4.857, 1.313 |
| 9 | `nr.employed` | float | Jumlah karyawan (ribuan) | 5191.0, 5099.1 |

### Fitur Kategorikal (10 fitur)
| No | Nama Kolom | Nilai yang Valid |
|----|------------|------------------|
| 1 | `job` | admin., blue-collar, entrepreneur, housemaid, management, retired, self-employed, services, student, technician, unemployed, unknown |
| 2 | `marital` | divorced, married, single, unknown |
| 3 | `education` | basic.4y, basic.6y, basic.9y, high.school, illiterate, professional.course, university.degree, unknown |
| 4 | `default` | no, yes, unknown |
| 5 | `housing` | no, yes, unknown |
| 6 | `loan` | no, yes, unknown |
| 7 | `contact` | cellular, telephone |
| 8 | `month` | jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec |
| 9 | `day_of_week` | mon, tue, wed, thu, fri |
| 10 | `poutcome` | failure, nonexistent, success |

### ⚠️ Catatan Penting
- Kolom **`duration`** **TIDAK diperlukan** karena sudah di-drop saat training
- Kolom **`pdays`** tetap diperlukan sebagai input, tapi akan diproses untuk membuat fitur `is_new_customer`

---

## 📝 Contoh Request

### POST /predict
```json
{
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
```

### Response
```json
{
  "prediction": 0,
  "prediction_label": "No",
  "probability_no": 0.8234,
  "probability_yes": 0.1766,
  "confidence": 82.34
}
```

---

## 🔧 Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/` | API info dan health check |
| GET | `/health` | Status kesehatan API |
| GET | `/features` | Daftar fitur yang dibutuhkan |
| POST | `/predict` | Melakukan prediksi |
| GET | `/docs` | Swagger UI documentation |

---

## 📊 Model Information

- **Algorithm**: Random Forest Classifier
- **Features**: 19 input features (10 numerical + 9 categorical)
- **Engineered Features**: `is_new_customer`, `was_contacted`
- **Preprocessing**: StandardScaler (numerical) + OneHotEncoder (categorical)
- **Training**: SMOTEENN untuk handle class imbalance
