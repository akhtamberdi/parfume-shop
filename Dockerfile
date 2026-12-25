FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=10001:10001 app.py .
COPY --chown=10001:10001 backend ./backend
COPY --chown=10001:10001 static ./static
COPY --chown=10001:10001 raspiv-project/products.json ./raspiv-project/products.json
COPY --chown=10001:10001 raspiv-project/photos ./raspiv-project/photos

USER 10001:10001
EXPOSE 8000

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
