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

## Deploy on Vercel

Vercel detects FastAPI through the root `app.py` and `requirements.txt`. `vercel.json` includes the page assets, product catalog, and photos in the Python function. Import this GitHub repository as a Vercel project, select the free Hobby plan, and use `tamshy` as the project name; the desired address is `https://tamshy.vercel.app` if available. Vercel deploys natively and does not build the Dockerfile.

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
