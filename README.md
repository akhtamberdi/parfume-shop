# Распив

Магазин распива нишевой парфюмерии: 15 ароматов, объёмы 2, 5 и 10 мл, цены в тенге, фотографии, подбор по погоде, поиск и корзина. FastAPI раздаёт сайт, фотографии и каталог из `raspiv-project/products.json`.

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0
```

Open <http://127.0.0.1:8000>. To open the site from another device on your Wi-Fi, use this computer's local IP address and allow the connection through your firewall if asked.

WhatsApp ordering is optional. Set `WHATSAPP_PHONE` in the server environment to enable it; the phone number is deliberately not stored in the repository.

## API

- `GET /api/products` — list perfumes; optionally filter with `search` and `weather` query parameters.
- `GET /api/products/{product_id}` — get a perfume's details.
- `GET /photos/{product_id}.jpg` — product photo.
- `GET /docs` — interactive API documentation.
