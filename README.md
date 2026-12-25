# Tamshy — нишевые ароматы

Responsive storefront for 15 niche fragrances. It uses FastAPI, plain HTML/CSS/JavaScript, and the supplied product photos and catalog.

## Project structure

- `backend/` — API routes, catalog loading and validation, settings, and app setup.
- `static/` — page markup, responsive styles, and browser interactions.
- `raspiv-project/products.json` — catalog data; `raspiv-project/photos/` — product photos.
- `tests/` — focused catalog tests.
- `Dockerfile`, `compose.yaml` — container build and local deployment.

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0
```

Open <http://127.0.0.1:8000>. To view it from another device on your Wi-Fi, use this computer's local IP address and allow the connection through your firewall if asked.

## Run with Docker

Install Docker Desktop, then run:

```bash
docker compose up --build
```

Open <http://127.0.0.1:8000>. Stop the container with `Ctrl+C`, or run `docker compose down`.

WhatsApp ordering is optional. Set `WHATSAPP_PHONE` in the server environment (or an untracked local `.env` file for Compose) to enable it. The contact number is not stored in the repository.

## Deploy on Google Cloud Run

Cloud Run builds the included Dockerfile through Cloud Build, so Docker does not need to be installed locally. Its free tier includes monthly request-based compute and request quotas in `us-central1`; billing must be enabled, and usage above the free tier or related resources can incur charges.

From Cloud Shell or a machine with the Google Cloud CLI installed, authenticate, select a Google Cloud project with billing enabled, and deploy:

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud run deploy tamshy --source . --region us-central1 --allow-unauthenticated
```

Cloud Run returns a public `run.app` URL containing `tamshy` and a generated project/region suffix. To deploy later changes manually, update the local checkout first and rerun the deploy command.

## Tests

```bash
python -m unittest discover -s tests -v
```

## API

- `GET /api/products` — list products; optionally filter with `search` and `weather`.
- `GET /api/products/{product_id}` — product details.
- `GET /photos/{product_id}.jpg` — product photo.
- `GET /health` — container health check.
- `GET /docs` — interactive API documentation.
