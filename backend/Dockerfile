FROM python:3.11-slim

# Install system dependencies including FFmpeg and libsndfile1
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements and install Python packages
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Default environment variables
ENV PORT=8000
ENV HOST=0.0.0.0
ENV UPLOADS_DIR=/tmp/uploads
ENV PROCESSING_DIR=/tmp/processing
ENV OUTPUTS_DIR=/tmp/outputs
ENV TEMP_DIR=/tmp/temp

EXPOSE 8000

# Execute uvicorn reading $PORT environment variable dynamically for Cloud Run
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
