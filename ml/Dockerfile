FROM python:3.11-slim

WORKDIR /app

# Install system dependencies (curl diperlukan untuk healthcheck)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY . .

# Set default PORT untuk lokal (Render akan menimpa ini dengan port miliknya, misal 10000)
ENV PORT=10000
EXPOSE ${PORT}

# Health check (Menyesuaikan dengan port yang aktif)
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:${PORT}/ || exit 1

# Run the application
# Menggunakan 'sh -c' agar variabel ${PORT} terbaca dengan benar saat runtime
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT}"]