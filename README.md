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

Vercel detects FastAPI through the root `app.py` and `requirements.txt`. `vercel.json` includes the page assets, product catalog, and photos in the Python function. Vercel Hobby is limited to personal or non-commercial use, so this shop needs a commercial-eligible plan; Vercel Pro currently starts at $20/month, with possible usage charges.

To deploy manually without connecting the GitHub app, authenticate with the Vercel CLI and deploy the project:

```bash
npx --yes vercel@latest login
npx --yes vercel@latest deploy --prod --project tamshy --create-if-missing --yes
```

Repeat the deploy command after changes; manual deployments do not automatically follow GitHub pushes. The desired address is `https://tamshy.vercel.app` if available. Vercel deploys natively and does not build the Dockerfile.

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
