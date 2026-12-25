# Tamshy perfume decant shop: full documentation

## Contents
1. What the project is
2. Files
3. Page layout, section by section
4. Visual design
5. Frontend behavior
6. Data model
7. Run and deployment
8. Known issues
9. Catalogue
10. Project structure

## 1. What the project is
A single-page shop in Russian that sells decants (small samples poured from a full bottle) of niche and luxury perfume in 2, 5 and 10 ml, priced in Kazakhstani tenge. A visitor browses 15 fragrances, filters by weather, searches by name or note, fills a cart and copies the order. FastAPI serves the page, photos, and product API. WhatsApp ordering can be enabled with the `WHATSAPP_PHONE` environment variable; the number is not stored in the repository.

## 2. Files
| File | Purpose |
|---|---|
| `../static/index.html` | The shop page structure |
| `../static/css/styles.css` | Responsive styles and design tokens |
| `../static/js/app.js` | Catalog, search, filtering, product details, and cart behavior |
| `photos/*.jpg` | 15 bottle photos, named by product id |
| `products.json` | The source of product data served by FastAPI |
| `DOCUMENTATION.md` | This file |
| `../backend/` | FastAPI routes, catalog validation, settings, and app setup |
| `../Dockerfile`, `../compose.yaml` | Container build and local deployment |

The page uses Google Fonts for its editorial headings and body text, with system fallbacks.

## 3. Page layout, section by section
The storefront has a sticky header, a photo-led hero, a searchable and sortable fragrance catalog, weather filters, a shop story, and a three-step ordering guide. Product cards show the bottle, brand, fragrance family, 2/5/10 ml prices, and a details view. The cart opens as a keyboard-accessible side dialog.

The layout is responsive across phone, tablet, and desktop widths. Product images are served locally from `photos/`.

## 4. Visual design
The stylesheet in `../static/css/styles.css` defines a warm paper, burgundy, olive, and gold palette. Serif display type contrasts with a compact sans-serif interface. Responsive grids, clear focus states, reduced-motion support, and generous touch targets keep the design usable across devices.

## 5. Frontend behavior
Browser behavior lives in `../static/js/app.js`, separate from the page structure and styles. It fetches product data and optional shop settings from FastAPI, filters and sorts in the browser, and stores cart quantities in `localStorage`. Product details and the cart use native dialogs for keyboard and Escape-key behavior. Visitors can copy a formatted order; WhatsApp ordering is enabled only when the server has a contact number configured.

## 6. Data model
| Key | Meaning |
|---|---|
| `id` | short unique code, also the photo file name |
| `brand`, `name`, `type` | brand, fragrance, concentration |
| `fam` | scent family |
| `c`, `s` | colour and shape of the drawn bottle |
| `p` | prices in tenge for 2, 5, 10 ml |
| `t`, `h`, `b` | top, heart, base notes |
| `wx` | suitable weather keys, the main one first |
| `day` | occasion |
| `g`, `photo` | added by the API based on the product id |

## 7. Run and deployment
For local development, install `requirements.txt` and run `uvicorn app:app --reload`. To build and run the container, use `docker compose up --build`; the app listens on port 8000 and exposes `/health` for container health checks. For Vercel, `vercel.json` bundles the static page, catalog, and product photos with the FastAPI Python function. Vercel Hobby is for personal or non-commercial use; this shop requires a commercial-eligible plan. For a manual CLI deployment, run `npx --yes vercel@latest login` and then `npx --yes vercel@latest deploy --prod --project tamshy --create-if-missing --yes`. Vercel runs the app natively and does not use the Dockerfile.

Set `WHATSAPP_PHONE` in the server environment to enable WhatsApp ordering. Keep the number in an environment variable, not in the repository. To add or update a fragrance, edit `products.json` and ensure a matching `<id>.jpg` exists in `photos/`.

The bottle photos look like brand or retailer product shots. Check that you have the right to use them before publishing elsewhere.

## 8. Known issues
- The `ods.jpg` bottle appears red-orange, while the product is named Oud Sapphire. Please check that it is the right photo.

## 9. Catalogue
Notes and prices are copied from the page; they have not been independently verified.

### 1. Kilian — Angels’ Share Paradis

![Angels’ Share Paradis](photos/asp.jpg)

| Field | Value |
|---|---|
| id | `asp` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Фруктово-гурманский, коньячный |
| Prices 2 / 5 / 10 ml | 16 500 ₸ / 35 500 ₸ / 64 500 ₸ |
| Price per ml 2 / 5 / 10 | 8 250 ₸ / 7 100 ₸ / 6 450 ₸ |
| Top notes | малина, коньяк |
| Heart notes | роза, корица |
| Base notes | бобы тонка, дуб |
| Weather (first is the main one) | Мороз и холод (`cold`), Прохлада (`cool`) |
| Occasion | Вечер, свидание, праздники |
| Drawn fallback | shape `k`, colour `#b8324a` |
| Photo | `photos/asp.jpg`, 544 × 700 px, 65 KB |

**Photo:** The same cut-glass shape with a wooden cap, deeper amber liquid and a gold diamond label marked PARADIS.

### 2. Clive Christian — Hedonistic

![Hedonistic](photos/hed.jpg)

| Field | Value |
|---|---|
| id | `hed` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Фруктовый шипр с вишней и кожей |
| Prices 2 / 5 / 10 ml | 15 500 ₸ / 34 000 ₸ / 62 000 ₸ |
| Price per ml 2 / 5 / 10 | 7 750 ₸ / 6 800 ₸ / 6 200 ₸ |
| Top notes | вишня, бергамот, нероли, мате |
| Heart notes | жасмин, ирис, табак |
| Base notes | кожа, амбра, сандал, тонка, ваниль |
| Weather (first is the main one) | Прохлада (`cool`), Мороз и холод (`cold`), Тепло (`warm`) |
| Occasion | Вечер и выходы в свет |
| Drawn fallback | shape `r`, colour `#9b2335` |
| Photo | `photos/hed.jpg`, 377 × 700 px, 33 KB |

**Photo:** Cobalt-blue bottle with a silver crown cap and white line drawing and lettering.

### 3. Roja Parfums — Isola Blu

![Isola Blu](photos/isb.jpg)

| Field | Value |
|---|---|
| id | `isb` |
| Concentration | Parfum |
| For (`g`) | Унисекс |
| Family | Свежий цитрусово-ароматический |
| Prices 2 / 5 / 10 ml | 14 000 ₸ / 31 000 ₸ / 57 000 ₸ |
| Price per ml 2 / 5 / 10 | 7 000 ₸ / 6 200 ₸ / 5 700 ₸ |
| Top notes | бергамот, лайм, лимон, лаванда, тимьян |
| Heart notes | яблоко, флёрдоранж, жасмин, кокос |
| Base notes | кедр, мускус, серая амбра, дубовый мох |
| Weather (first is the main one) | Жара (`hot`), Тепло (`warm`) |
| Occasion | День, отпуск, офис летом |
| Drawn fallback | shape `r`, colour `#2f78c4` |
| Photo | `photos/isb.jpg`, 423 × 700 px, 42 KB |

**Photo:** Square clear bottle with pale gold liquid, a gold label with blue lettering and a cap set with blue stones.

### 4. Clive Christian — Matsukita

![Matsukita](photos/mat.jpg)

| Field | Value |
|---|---|
| id | `mat` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Древесный шипр |
| Prices 2 / 5 / 10 ml | 12 500 ₸ / 28 000 ₸ / 51 500 ₸ |
| Price per ml 2 / 5 / 10 | 6 250 ₸ / 5 600 ₸ / 5 150 ₸ |
| Top notes | бергамот, розовый перец, ладан, мускатный орех |
| Heart notes | чай мате, жасмин самбак, роза |
| Base notes | дубовый мох, кедр, ветивер, пачули |
| Weather (first is the main one) | Прохлада (`cool`), Тепло (`warm`) |
| Occasion | День, офис, весна и осень |
| Drawn fallback | shape `r`, colour `#b3a85c` |
| Photo | `photos/mat.jpg`, 392 × 700 px, 30 KB |

**Photo:** Red bottle with a gold crown cap and gold crest, marked EST 1872.

### 5. Armani Privé — Bleu Lazuli

![Bleu Lazuli](photos/blz.jpg)

| Field | Value |
|---|---|
| id | `blz` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Цветочно-фруктовый, мускусный |
| Prices 2 / 5 / 10 ml | 10 000 ₸ / 22 500 ₸ / 41 000 ₸ |
| Price per ml 2 / 5 / 10 | 5 000 ₸ / 4 500 ₸ / 4 100 ₸ |
| Top notes | груша, бергамот, грейпфрут |
| Heart notes | гиацинт, жасмин, фиалка |
| Base notes | мускус, амбра |
| Weather (first is the main one) | Тепло (`warm`), Прохлада (`cool`) |
| Occasion | День, весна |
| Drawn fallback | shape `t`, colour `#26479b` |
| Photo | `photos/blz.jpg`, 342 × 700 px, 26 KB |

**Photo:** Blue marbled rectangular bottle with a pebble-shaped blue cap and a pale square label.

### 6. BORNTOSTANDOUT — Purple Stain

![Purple Stain](photos/pst.jpg)

| Field | Value |
|---|---|
| id | `pst` |
| Concentration | Extrait |
| For (`g`) | Унисекс |
| Family | Пряный уд с карамелью |
| Prices 2 / 5 / 10 ml | 9 500 ₸ / 21 500 ₸ / 39 500 ₸ |
| Price per ml 2 / 5 / 10 | 4 750 ₸ / 4 300 ₸ / 3 950 ₸ |
| Top notes | шафран, корица, мандарин, имбирь, мускатный орех |
| Heart notes | флёрдоранж, ваниль, перуанский бальзам, карамель |
| Base notes | уд, лабданум, пачули, амбра |
| Weather (first is the main one) | Мороз и холод (`cold`) |
| Occasion | Вечер, зима |
| Drawn fallback | shape `t`, colour `#5e2a80` |
| Photo | `photos/pst.jpg`, 326 × 700 px, 18 KB |

**Photo:** Dark burgundy matte bottle with a flared cap.

### 7. Kilian — Angels’ Share

![Angels’ Share](photos/as.jpg)

| Field | Value |
|---|---|
| id | `as` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Гурманский, коньячный |
| Prices 2 / 5 / 10 ml | 9 000 ₸ / 21 000 ₸ / 38 500 ₸ |
| Price per ml 2 / 5 / 10 | 4 500 ₸ / 4 200 ₸ / 3 850 ₸ |
| Top notes | коньяк |
| Heart notes | корица, бобы тонка, дуб |
| Base notes | пралине, ваниль, сандал |
| Weather (first is the main one) | Мороз и холод (`cold`), Прохлада (`cool`) |
| Occasion | Вечер, холодные дни |
| Drawn fallback | shape `k`, colour `#c47a2c` |
| Photo | `photos/as.jpg`, 580 × 700 px, 94 KB |

**Photo:** Squat clear cut-glass bottle with diagonal ribbing, clear glass cap, amber liquid and a gold diamond label.

### 8. Boadicea the Victorious — Oud Sapphire

![Oud Sapphire](photos/ods.jpg)

| Field | Value |
|---|---|
| id | `ods` |
| Concentration | Pure Perfume |
| For (`g`) | Унисекс |
| Family | Кожаный уд |
| Prices 2 / 5 / 10 ml | 8 500 ₸ / 19 500 ₸ / 35 500 ₸ |
| Price per ml 2 / 5 / 10 | 4 250 ₸ / 3 900 ₸ / 3 550 ₸ |
| Top notes | шафран, чёрный перец, амбретта |
| Heart notes | уд, кожа, османтус |
| Base notes | сандал, стиракс, ирис |
| Weather (first is the main one) | Мороз и холод (`cold`), Прохлада (`cool`) |
| Occasion | Вечер, особые случаи |
| Drawn fallback | shape `r`, colour `#1d3f8f` |
| Photo | `photos/ods.jpg`, 431 × 700 px, 39 KB |

**Photo:** Round red-orange flask with a gold cap and an ornate gold medallion.

### 9. Marc-Antoine Barrois — Ganymede Extrait

![Ganymede Extrait](photos/gan.jpg)

| Field | Value |
|---|---|
| id | `gan` |
| Concentration | Extrait |
| For (`g`) | Унисекс |
| Family | Древесно-минеральный, замшевый |
| Prices 2 / 5 / 10 ml | 7 500 ₸ / 18 000 ₸ / 33 000 ₸ |
| Price per ml 2 / 5 / 10 | 3 750 ₸ / 3 600 ₸ / 3 300 ₸ |
| Top notes | мандарин, шафран, лист фиалки |
| Heart notes | бессмертник, замша |
| Base notes | акигалавуд, минеральные ноты |
| Weather (first is the main one) | Прохлада (`cool`), Тепло (`warm`) |
| Occasion | Каждый день, круглый год |
| Drawn fallback | shape `r`, colour `#cfc6b4` |
| Photo | `photos/gan.jpg`, 302 × 700 px, 27 KB |

**Photo:** Tall gold rectangular bottle with a gold cylindrical cap and black script lettering.

### 10. Bvlgari Le Gemme — Kobraa

![Kobraa](photos/kob.jpg)

| Field | Value |
|---|---|
| id | `kob` |
| Concentration | EDP |
| For (`g`) | Мужской |
| Family | Уд с ладаном |
| Prices 2 / 5 / 10 ml | 7 500 ₸ / 18 000 ₸ / 33 000 ₸ |
| Price per ml 2 / 5 / 10 | 3 750 ₸ / 3 600 ₸ / 3 300 ₸ |
| Top notes | герань |
| Heart notes | белый ладан |
| Base notes | уд |
| Weather (first is the main one) | Мороз и холод (`cold`), Прохлада (`cool`) |
| Occasion | Вечер |
| Drawn fallback | shape `g`, colour `#1f5c48` |
| Photo | `photos/kob.jpg`, 301 × 700 px, 20 KB |

**Photo:** Tall green bottle with a gold faceted collar and a green cap with a stone top.

### 11. Kilian — Liaisons Dangereuses

![Liaisons Dangereuses](photos/lia.jpg)

| Field | Value |
|---|---|
| id | `lia` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Фруктово-цветочный |
| Prices 2 / 5 / 10 ml | 7 500 ₸ / 17 000 ₸ / 32 000 ₸ |
| Price per ml 2 / 5 / 10 | 3 750 ₸ / 3 400 ₸ / 3 200 ₸ |
| Top notes | слива, персик, красные ягоды, кокос |
| Heart notes | дамасская роза, корица, герань |
| Base notes | ваниль, сандал, кедр, белый мускус |
| Weather (first is the main one) | Прохлада (`cool`), Мороз и холод (`cold`) |
| Occasion | Вечер, свидание |
| Drawn fallback | shape `k`, colour `#a3273f` |
| Photo | `photos/lia.jpg`, 405 × 700 px, 33 KB |

**Photo:** Black rectangular bottle with a black cylindrical cap and a silver label.

### 12. Xerjoff Casamorati — Mefisto

![Mefisto](photos/mef.jpg)

| Field | Value |
|---|---|
| id | `mef` |
| Concentration | EDP |
| For (`g`) | Мужской |
| Family | Свежий цитрусово-цветочный |
| Prices 2 / 5 / 10 ml | 7 500 ₸ / 17 000 ₸ / 32 000 ₸ |
| Price per ml 2 / 5 / 10 | 3 750 ₸ / 3 400 ₸ / 3 200 ₸ |
| Top notes | бергамот, грейпфрут, лаванда |
| Heart notes | роза, флорентийский ирис |
| Base notes | амбра, кедр, мускус, сандал |
| Weather (first is the main one) | Тепло (`warm`), Жара (`hot`), Прохлада (`cool`) |
| Occasion | День, офис, лето |
| Drawn fallback | shape `t`, colour `#3a63a8` |
| Photo | `photos/mef.jpg`, 377 × 700 px, 32 KB |

**Photo:** Cobalt-blue shouldered bottle with a gold pointed cap, a crest and a dark blue tassel.

### 13. Bvlgari Le Gemme — Amunae

![Amunae](photos/amu.jpg)

| Field | Value |
|---|---|
| id | `amu` |
| Concentration | EDP |
| For (`g`) | Женский |
| Family | Цветочный мускусный |
| Prices 2 / 5 / 10 ml | 7 500 ₸ / 17 000 ₸ / 32 000 ₸ |
| Price per ml 2 / 5 / 10 | 3 750 ₸ / 3 400 ₸ / 3 200 ₸ |
| Top notes | жасмин |
| Heart notes | абсолю жасмина |
| Base notes | чёрный мускус, древесные ноты |
| Weather (first is the main one) | Прохлада (`cool`), Тепло (`warm`) |
| Occasion | День и вечер |
| Drawn fallback | shape `g`, colour `#c99a3a` |
| Photo | `photos/amu.jpg`, 331 × 700 px, 24 KB |

**Photo:** Tall matte-black bottle with a gold faceted collar, black cap with a pale stone top and a gold label reading LE GEMME AMUNAE.

### 14. Ojar — Wood Whisper

![Wood Whisper](photos/ojw.jpg)

| Field | Value |
|---|---|
| id | `ojw` |
| Concentration | EDP |
| For (`g`) | Унисекс |
| Family | Цветочно-древесный |
| Prices 2 / 5 / 10 ml | 3 000 ₸ / 8 500 ₸ / 16 000 ₸ |
| Price per ml 2 / 5 / 10 | 1 500 ₸ / 1 700 ₸ / 1 600 ₸ |
| Top notes | роза, слива |
| Heart notes | кашемировое дерево, фиалка, сандал |
| Base notes | мускус, амбра, ваниль |
| Weather (first is the main one) | Прохлада (`cool`), Мороз и холод (`cold`) |
| Occasion | Вечер, осень |
| Drawn fallback | shape `r`, colour `#8a5a3a` |
| Photo | `photos/ojw.jpg`, 323 × 700 px, 22 KB |

**Photo:** Slim green bottle with a tall metallic blue cap and gold OJAR lettering.

### 15. Parfums de Marly — Herod

![Herod](photos/her.jpg)

| Field | Value |
|---|---|
| id | `her` |
| Concentration | EDP |
| For (`g`) | Мужской |
| Family | Табачно-пряный |
| Prices 2 / 5 / 10 ml | 2 500 ₸ / 6 500 ₸ / 13 000 ₸ |
| Price per ml 2 / 5 / 10 | 1 250 ₸ / 1 300 ₸ / 1 300 ₸ |
| Top notes | корица, перец |
| Heart notes | табачный лист, ладан, османтус, лабданум |
| Base notes | ваниль, кедр, мускус, ветивер, пачули |
| Weather (first is the main one) | Мороз и холод (`cold`), Прохлада (`cool`) |
| Occasion | Вечер, осень и зима |
| Drawn fallback | shape `r`, colour `#6b3a1f` |
| Photo | `photos/her.jpg`, 385 × 700 px, 30 KB |

**Photo:** Dark grey-brown rounded bottle with a dark cap and an embossed crest with two horses.

## 10. Project structure
The one-file prototype has been split into a FastAPI backend package and separate HTML, CSS, and JavaScript assets. The browser-facing app is under `../static/`; the API and catalog logic are under `../backend/`. The Docker image contains only the runtime files it needs.
