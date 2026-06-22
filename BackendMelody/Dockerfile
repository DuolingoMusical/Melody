FROM python:3.11-slim

WORKDIR /app

# System dependencies for librosa + psycopg2
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc g++ libsndfile1 ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd -m melody && chown -R melody:melody /app
USER melody

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD python -c "import django; django.setup()" || exit 1
