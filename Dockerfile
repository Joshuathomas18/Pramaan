FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends fonts-liberation2 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt gpu.txt ./
ARG GPU=0
RUN if [ "$GPU" = 1 ]; then pip install --no-cache-dir -r gpu.txt; else pip install --no-cache-dir -r requirements.txt; fi
COPY . .
CMD ["python","-m","uvicorn","server:app","--host","0.0.0.0","--port","8000"]
