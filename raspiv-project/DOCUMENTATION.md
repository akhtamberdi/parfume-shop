# «Распив» perfume decant shop: full documentation

## Contents
1. What the project is
2. Files
3. Page layout, section by section
4. Visual design
5. JavaScript, piece by piece
6. Data model
7. Moving it into your own project
8. Known issues
9. Catalogue
10. Full source code

## 1. What the project is
A single-page shop in Russian that sells decants (small samples poured from a full bottle) of niche and luxury perfume in 2, 5 and 10 ml, priced in Kazakhstani tenge. A visitor browses 15 fragrances, filters by weather, searches by name or note, fills a cart and copies the order. FastAPI serves the page, photos, and product API. WhatsApp ordering can be enabled with the `WHATSAPP_PHONE` environment variable; the number is not stored in the repository.

## 2. Files
| File | Purpose |
|---|---|
| `index.html` | The shop page: markup, styles and browser script |
| `photos/*.jpg` | 15 bottle photos, named by product id |
| `products.json` | The source of product data served by FastAPI |
| `DOCUMENTATION.md` | This file |
| `../app.py` | FastAPI application and JSON API |

The page uses Google Fonts: **Cormorant** (headings, brand, totals) and **Manrope** (body text), with system fallbacks.

## 3. Page layout, section by section
### Top bar (`nav`)
Sticky wine-coloured bar with the name «Распив», links «Ароматы» (`#shop`) and «Как заказать» (`#how`), and the gold cart button (`#cartBtn`) with an item counter (`#cnt`).

### Hero (`header.hero`)
- Headline: «Оригинальная нишевая парфюмерия на распив».
- A paragraph explaining decants from a personal collection into glass atomisers.
- Three facts: 15 fragrances, 2 · 5 · 10 ml, from 2 500 ₸. These are typed by hand in the HTML, not calculated.
- A "shelf" (`#shelf`) of five photos: `as`, `isb`, `hed`, `ods`, `her`.

Below 760px wide the columns stack and the shelf moves above the text.

### Catalogue (`main#shop`)
- Heading «Какая сегодня погода?».
- Filter chips (`#wxf`): all, cold (below +5°), cool (+5 to +18°), warm (+18 to +26°), hot (above +26°).
- Search field (`#q`).
- Product grid (`#grid`): as many columns as fit, each at least 330px.

Each card has, top to bottom: photo; brand and concentration; name and a gender badge; family; three volume buttons with prices (5 ml is preselected); an add-to-cart button; a three-step note pyramid (top, heart, base); weather tags with the main one highlighted; occasion and a Fragrantica search link.

### How to order (`section#how`)
Four blocks: pick a volume; copy the order or send it through WhatsApp when configured; pay via Kaspi, with delivery in the city and across Kazakhstan; authenticity (video of the pouring on request, batch codes can be checked).

### Footer
Says the note pyramids come from brands and open catalogues.

### Cart (`#cart`)
A panel sliding in as a right-hand drawer over a dark overlay: order lines with − and + buttons, the total, «Заказать в WhatsApp», «Скопировать заказ» and a close button. It closes by button, overlay click or Escape.

## 4. Visual design
Colours are CSS variables on `:root`. `light-dark()` switches them with the system theme; `data-theme="light"` or `"dark"` on the root forces one.

| Variable | Light | Dark | Used for |
|---|---|---|---|
| `--bg` | #fbf8f4 | #120a0d | page background |
| `--ink` | #1d1215 | #f3e9e4 | text |
| `--mute` | #6d5a5e | #b9a5a8 | secondary text |
| `--wine` | #3d0c1a | same | bar, hero, footer, add button |
| `--wine2` | #5a1426 | same | selected states, how-to section |
| `--gold` | #d9b45a | same | accents, cart button, focus ring |
| `--card` | #fff | #1d1216 | cards |
| `--line` | #eadfd8 | #33222a | borders |
| `--chip` | #f4ece6 | #2a1a20 | chips and secondary buttons |

Main classes: `.band` (section padding), `.wrap` (1240px maximum width), `.hero`, `.facts`, `.shelf`, `.tools`, `.chip`, `.grid`, `.card`, `.ph` (photo area), `.body`, `.brand`, `.sex` (badge), `.fam`, `.vol` (volume buttons), `.add`, `.pyr` with `.t`, `.h`, `.b`, `.wx` (tags), `.more`, `.empty`, `.how`, `.line`, `.qty`, `.total`, `.btn`, `.wa`, `.cp`, `.close`. Cards lift slightly on hover unless the visitor prefers reduced motion.

## 5. JavaScript, piece by piece
Everything sits in one block at the end of `body`.

### Constants and data
- `PHONE`: optionally loaded from the `WHATSAPP_PHONE` server environment variable. The value is not committed to source control.
- `W`, `WT`: weather names and temperature ranges.
- `P`: products fetched from `/api/products`. `ML`: the volumes `[2,5,10]`.
- `G`: gender labels for `kob`, `mef`, `her` (men) and `amu` (women); all others are unisex.
- The API attaches `/photos/<id>.jpg` to each product.

### State
- `wf`: selected weather filter, or `null`.
- `sel`: chosen volume index per product (starts at 1, which is 5 ml).
- `cart`: quantities keyed `"id|volumeIndex"`, for example `{"her|0":2}`. Saved in `localStorage` under `raspiv-cart`.

### Functions
| Function | What it does |
|---|---|
| `esc(s)` | Escapes HTML characters |
| `fmt(n)` | Formats a price, e.g. `16 500 ₸` |
| `bottle(c,s,id)` | Draws an SVG bottle when there is no photo; shapes `r`, `t`, `k`, `g`, `j` |
| `card(p)` | Builds one product card |
| `list()` | Applies filter and search; with a filter on, products whose main weather matches come first |
| `draw()` | Renders the grid or a "nothing found" message |
| `lines()` | Turns the cart into rows with product, volume and price |
| `text()` | Writes the order message |
| `save()` | Stores the cart and re-renders it |
| `renderCart()` | Updates counter, lines, total and the WhatsApp link |

Search covers brand, name, gender, the three note levels and family, ignoring letter case.

### Events
Clicks on the filter chips, typing in search, clicks in the grid (volume and add) and in the cart (quantity), opening and closing the cart, and copying the order. After adding, the button reads «Добавлено ✓» for 1.2 seconds.

The `claude:export` listener supplies table rows for the export feature of the hosting platform. It does nothing elsewhere and can be deleted.

### Order message
A greeting, one bullet per line (brand, name, ml × quantity, line sum), then the total. It is sent through `https://wa.me/<PHONE>?text=...`.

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

## 7. Moving it into your own project
1. Install dependencies with `python -m pip install -r requirements.txt`.
2. Start the site with `uvicorn app:app --reload`.
3. Set `WHATSAPP_PHONE` in the server environment to enable WhatsApp ordering; do not commit the contact number.
4. To add a product, add its record to `products.json` and a matching `<id>.jpg` file to `photos`.
5. To update a product, edit its record in `products.json`.
6. Update the hand-typed facts in the hero.

`light-dark()` needs a recent browser (roughly 2024 or newer). Copying to the clipboard needs HTTPS or localhost in most setups.

The bottle photos look like brand or retailer product shots. Check that you have the right to use them before publishing elsewhere.

## 8. Known issues
- A saved cart that refers to a removed or renamed product causes a script error, and the cart stops working for that visitor. Fix: in `lines()`, skip entries where `p` is not found.
- Search does not treat «е» and «ё» as the same letter.
- The cart drawer does not move keyboard focus into itself or trap it there.
- The `ods.jpg` bottle is red-orange, while the product is named Oud Sapphire. Please check that it is the right photo.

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


## 10. Full source code
```html
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Распив — нишевая парфюмерия</title>
<meta name="claude:search" content="Витрина магазина распива оригинальной нишевой и люксовой парфюмерии на 2, 5 и 10 мл с ценами в тенге. У каждого аромата есть флакон, пирамида нот (верх, сердце, база) и подсказка, к какой погоде и сезону он подходит. Можно отфильтровать по погоде, собрать корзину и отправить заказ в WhatsApp. Похоже на интернет-магазин отливантов и пробников духов.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600;700&family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;
--bg:light-dark(#fbf8f4,#120a0d);--ink:light-dark(#1d1215,#f3e9e4);--mute:light-dark(#6d5a5e,#b9a5a8);
--wine:#3d0c1a;--wine2:#5a1426;--gold:#d9b45a;--card:light-dark(#fff,#1d1216);--line:light-dark(#eadfd8,#33222a);
--chip:light-dark(#f4ece6,#2a1a20)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:80px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Manrope,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Cormorant,Georgia,serif;line-height:1.05;margin:0}
a{color:inherit}
button{font:inherit;cursor:pointer}
button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.band{padding-block:clamp(28px,4vw,64px);padding-left:max(5vw,16px);padding-right:max(5vw,16px)}
.wrap{max-width:1240px;margin:0 auto}
nav{position:sticky;top:0;z-index:5;background:var(--wine);color:#f6e7d8;display:flex;align-items:center;gap:12px;padding:10px max(5vw,16px)}
nav b{font-family:Cormorant,serif;font-size:24px;letter-spacing:.02em;flex:1}
nav a{text-decoration:none;font-size:15px;opacity:.85}
#cartBtn{background:var(--gold);color:#2a0a12;border:0;border-radius:999px;padding:10px 16px;font-weight:700;min-height:44px}
.hero{background:var(--wine);color:#f6e7d8}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:32px;align-items:center}
.hero h1{font-size:clamp(38px,5.4vw,60px);font-weight:600}
.hero p{font-size:17px;max-width:34em;color:#e7cfc6}
.facts{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:22px}
.facts div{font-size:14px;color:#e7cfc6}.facts strong{display:block;font-family:Cormorant,serif;font-size:32px;color:var(--gold);line-height:1}
.shelf{display:flex;align-items:flex-end;justify-content:center;gap:2%;padding-bottom:6px;border-bottom:3px solid #6e2236}
.shelf img{width:18%;height:auto;border-radius:10px;background:#fff;padding:4px}
@media(max-width:760px){.hero .wrap{grid-template-columns:1fr}.shelf{order:-1}}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:22px}
.tools h2{font-size:clamp(30px,4vw,42px);flex:1 1 100%;margin-bottom:6px}
.chip{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:9px 15px;min-height:44px;font-size:15px}
.chip[aria-pressed=true]{background:var(--wine2);color:#fff;border-color:var(--wine2)}
#q{flex:1 1 220px;font-size:16px;padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);min-height:44px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.ph{position:relative;aspect-ratio:4/3;display:flex;align-items:flex-end;justify-content:center;padding-top:10px}
.ph img{width:100%;height:100%;object-fit:contain;padding:8px 8px 0}
.ph svg{height:92%;width:auto}
.ph small{position:absolute;top:10px;left:12px;font-size:13px;background:rgba(255,255,255,.85);color:#3d0c1a;border-radius:999px;padding:2px 10px}
.body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:12px;flex:1}
.brand{font-size:13px;color:var(--mute)}
.card h3{font-size:28px;font-weight:600}
.sex{font:600 13px Manrope,sans-serif;vertical-align:middle;border-radius:999px;padding:3px 10px;background:var(--chip);border:1px solid var(--line);white-space:nowrap}
.fam{font-size:14px;color:var(--mute)}
.vol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.vol button{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:12px;padding:8px 4px;min-height:52px;line-height:1.2}
.vol button b{display:block;font-size:16px}
.vol button span{font-size:13px;color:var(--mute)}
.vol button[aria-pressed=true]{border-color:var(--wine2);background:var(--wine2);color:#fff}
.vol button[aria-pressed=true] span{color:#f0d6cf}
.add{background:var(--wine);color:#fff;border:0;border-radius:12px;min-height:46px;font-weight:700}
.pyr{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:2px}
.pyr div{text-align:center;font-size:14px;padding:7px 10px;border-radius:8px;width:100%}
.pyr div i{font-style:normal;display:block;font-size:12px;opacity:.75}
.pyr .t{width:64%;background:light-dark(#f7ead2,#3a2f1c)}
.pyr .h{width:82%;background:light-dark(#f2d5d6,#3e2128)}
.pyr .b{background:light-dark(#e3cdbd,#352419)}
.wx{display:flex;flex-wrap:wrap;gap:6px}
.wx span{font-size:13px;border-radius:999px;padding:3px 10px;background:var(--chip);border:1px solid var(--line)}
.wx span.on{background:light-dark(#fff3d6,#3b2e12);border-color:var(--gold)}
.more{font-size:14px;color:var(--mute)}
.empty{padding:40px;text-align:center;color:var(--mute)}
.how{background:var(--wine2);color:#f6e7d8}
.how .wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:24px}
.how h2{grid-column:1/-1;font-size:clamp(30px,4vw,42px)}
.how h3{font-size:24px;color:var(--gold);margin-bottom:6px}
.how p{margin:0;color:#ecd6cf}
footer{background:var(--wine);color:#d9c0b8;font-size:14px}
/* cart */
#cart{position:fixed;inset:0;z-index:20;display:none;background:rgba(20,6,10,.55)}
#cart.open{display:flex;justify-content:flex-end}
#cart aside{background:var(--bg);width:min(440px,100%);height:100%;overflow:auto;padding:22px 20px;display:flex;flex-direction:column;gap:14px}
#cart h2{font-size:34px}
.line{display:flex;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:10px}
.line div{flex:1}.line small{color:var(--mute)}
.qty{display:flex;align-items:center;gap:4px}
.qty button{width:36px;height:36px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--ink)}
.total{font-family:Cormorant,serif;font-size:30px}
.btn{display:block;text-align:center;text-decoration:none;border:0;border-radius:12px;min-height:48px;padding:12px;font-weight:700}
.wa{background:#1f7a4d;color:#fff}.cp{background:var(--chip);color:var(--ink);border:1px solid var(--line)}
.close{align-self:flex-end;border:0;background:none;color:var(--ink);font-size:16px;min-height:44px}
@media(prefers-reduced-motion:no-preference){.card{transition:transform .2s}.card:hover{transform:translateY(-3px)}}
</style>
</head>
<body>
<nav><b>Распив</b><a href="#shop">Ароматы</a><a href="#how">Как заказать</a><button id="cartBtn">Корзина · <span id="cnt">0</span></button></nav>

<header class="hero band"><div class="wrap">
  <div>
    <h1>Оригинальная нишевая парфюмерия на распив</h1>
    <p>Попробуйте аромат за долю цены флакона. Разливаем из личной коллекции в стеклянные атомайзеры на 2, 5 и 10 мл. У каждого аромата есть пирамида нот и подсказка, в какую погоду он раскрывается лучше всего.</p>
    <div class="facts"><div><strong>15</strong>ароматов</div><div><strong>2 · 5 · 10</strong>мл</div><div><strong>от 2 500 ₸</strong>за пробник</div></div>
  </div>
  <div class="shelf" id="shelf"></div>
</div></header>

<main class="band" id="shop"><div class="wrap">
  <div class="tools">
    <h2>Какая сегодня погода?</h2>
    <div id="wxf" style="display:flex;flex-wrap:wrap;gap:8px"></div>
    <input id="q" type="search" placeholder="Поиск по названию или ноте, например «вишня»" aria-label="Поиск">
  </div>
  <div class="grid" id="grid"></div>
</div></main>

<section class="how band" id="how"><div class="wrap">
  <h2>Как заказать</h2>
  <div><h3>Выберите объём</h3><p>Нажмите 2, 5 или 10 мл в карточке и добавьте аромат в корзину. Можно собрать несколько пробников сразу.</p></div>
  <div><h3>Отправьте заказ</h3><p>В корзине можно скопировать готовый список ароматов с ценами. Отправка через WhatsApp появится после настройки контакта магазина.</p></div>
  <div><h3>Оплата и доставка</h3><p>Оплата через Kaspi. Доставка по городу и по Казахстану, срок и стоимость уточняем в переписке.</p></div>
  <div><h3>Только оригинал</h3><p>Разливаем из флаконов при вас на видео по запросу, батч-код каждого флакона можно проверить.</p></div>
</div></section>

<footer class="band"><div class="wrap">Пирамиды нот составлены по данным брендов и открытых каталогов. Ссылка «Fragrantica» в каждой карточке открывает аромат для сверки. Там, где фото ещё нет, показан рисунок флакона.</div></footer>

<div id="cart" role="dialog" aria-modal="true" aria-label="Корзина"><aside>
  <button class="close" id="cClose">Закрыть ✕</button>
  <h2>Ваш заказ</h2>
  <div id="lines"></div>
  <div class="total" id="tot"></div>
  <a class="btn wa" id="wa" href="#" target="_blank" rel="noopener">Заказать в WhatsApp</a>
  <button class="btn cp" id="cp">Скопировать заказ</button>
  <small id="cpMsg" style="color:var(--mute)"></small>
</aside></div>

<script>
{
// ===== Настройки магазина =====
const PHONE = ""; // Optional: configure through the WHATSAPP_PHONE environment variable.
// Чтобы поставить своё фото, впишите в photo строку data:image/jpeg;base64,... (или пришлите фото — вставим)
const W = {cold:"Мороз и холод", cool:"Прохлада", warm:"Тепло", hot:"Жара"};
const WT = {cold:"ниже +5°", cool:"+5…+18°", warm:"+18…+26°", hot:"выше +26°"};

const P = [
 {id:"asp",brand:"Kilian",name:"Angels’ Share Paradis",type:"EDP",fam:"Фруктово-гурманский, коньячный",c:"#b8324a",s:"k",p:[16500,35500,64500],
  t:"малина, коньяк",h:"роза, корица",b:"бобы тонка, дуб",wx:["cold","cool"],day:"Вечер, свидание, праздники"},
 {id:"hed",brand:"Clive Christian",name:"Hedonistic",type:"EDP",fam:"Фруктовый шипр с вишней и кожей",c:"#9b2335",s:"r",p:[15500,34000,62000],
  t:"вишня, бергамот, нероли, мате",h:"жасмин, ирис, табак",b:"кожа, амбра, сандал, тонка, ваниль",wx:["cool","cold","warm"],day:"Вечер и выходы в свет"},
 {id:"isb",brand:"Roja Parfums",name:"Isola Blu",type:"Parfum",fam:"Свежий цитрусово-ароматический",c:"#2f78c4",s:"r",p:[14000,31000,57000],
  t:"бергамот, лайм, лимон, лаванда, тимьян",h:"яблоко, флёрдоранж, жасмин, кокос",b:"кедр, мускус, серая амбра, дубовый мох",wx:["hot","warm"],day:"День, отпуск, офис летом"},
 {id:"mat",brand:"Clive Christian",name:"Matsukita",type:"EDP",fam:"Древесный шипр",c:"#b3a85c",s:"r",p:[12500,28000,51500],
  t:"бергамот, розовый перец, ладан, мускатный орех",h:"чай мате, жасмин самбак, роза",b:"дубовый мох, кедр, ветивер, пачули",wx:["cool","warm"],day:"День, офис, весна и осень"},
 {id:"blz",brand:"Armani Privé",name:"Bleu Lazuli",type:"EDP",fam:"Цветочно-фруктовый, мускусный",c:"#26479b",s:"t",p:[10000,22500,41000],
  t:"груша, бергамот, грейпфрут",h:"гиацинт, жасмин, фиалка",b:"мускус, амбра",wx:["warm","cool"],day:"День, весна"},
 {id:"pst",brand:"BORNTOSTANDOUT",name:"Purple Stain",type:"Extrait",fam:"Пряный уд с карамелью",c:"#5e2a80",s:"t",p:[9500,21500,39500],
  t:"шафран, корица, мандарин, имбирь, мускатный орех",h:"флёрдоранж, ваниль, перуанский бальзам, карамель",b:"уд, лабданум, пачули, амбра",wx:["cold"],day:"Вечер, зима"},
 {id:"as",brand:"Kilian",name:"Angels’ Share",type:"EDP",fam:"Гурманский, коньячный",c:"#c47a2c",s:"k",p:[9000,21000,38500],
  t:"коньяк",h:"корица, бобы тонка, дуб",b:"пралине, ваниль, сандал",wx:["cold","cool"],day:"Вечер, холодные дни"},
 {id:"ods",brand:"Boadicea the Victorious",name:"Oud Sapphire",type:"Pure Perfume",fam:"Кожаный уд",c:"#1d3f8f",s:"r",p:[8500,19500,35500],
  t:"шафран, чёрный перец, амбретта",h:"уд, кожа, османтус",b:"сандал, стиракс, ирис",wx:["cold","cool"],day:"Вечер, особые случаи"},
 {id:"gan",brand:"Marc-Antoine Barrois",name:"Ganymede Extrait",type:"Extrait",fam:"Древесно-минеральный, замшевый",c:"#cfc6b4",s:"r",p:[7500,18000,33000],
  t:"мандарин, шафран, лист фиалки",h:"бессмертник, замша",b:"акигалавуд, минеральные ноты",wx:["cool","warm"],day:"Каждый день, круглый год"},
 {id:"kob",brand:"Bvlgari Le Gemme",name:"Kobraa",type:"EDP",fam:"Уд с ладаном",c:"#1f5c48",s:"g",p:[7500,18000,33000],
  t:"герань",h:"белый ладан",b:"уд",wx:["cold","cool"],day:"Вечер"},
 {id:"lia",brand:"Kilian",name:"Liaisons Dangereuses",type:"EDP",fam:"Фруктово-цветочный",c:"#a3273f",s:"k",p:[7500,17000,32000],
  t:"слива, персик, красные ягоды, кокос",h:"дамасская роза, корица, герань",b:"ваниль, сандал, кедр, белый мускус",wx:["cool","cold"],day:"Вечер, свидание"},
 {id:"mef",brand:"Xerjoff Casamorati",name:"Mefisto",type:"EDP",fam:"Свежий цитрусово-цветочный",c:"#3a63a8",s:"t",p:[7500,17000,32000],
  t:"бергамот, грейпфрут, лаванда",h:"роза, флорентийский ирис",b:"амбра, кедр, мускус, сандал",wx:["warm","hot","cool"],day:"День, офис, лето"},
 {id:"amu",brand:"Bvlgari Le Gemme",name:"Amunae",type:"EDP",fam:"Цветочный мускусный",c:"#c99a3a",s:"g",p:[7500,17000,32000],
  t:"жасмин",h:"абсолю жасмина",b:"чёрный мускус, древесные ноты",wx:["cool","warm"],day:"День и вечер"},
 {id:"ojw",brand:"Ojar",name:"Wood Whisper",type:"EDP",fam:"Цветочно-древесный",c:"#8a5a3a",s:"r",p:[3000,8500,16000],
  t:"роза, слива",h:"кашемировое дерево, фиалка, сандал",b:"мускус, амбра, ваниль",wx:["cool","cold"],day:"Вечер, осень"},
 {id:"her",brand:"Parfums de Marly",name:"Herod",type:"EDP",fam:"Табачно-пряный",c:"#6b3a1f",s:"r",p:[2500,6500,13000],
  t:"корица, перец",h:"табачный лист, ладан, османтус, лабданум",b:"ваниль, кедр, мускус, ветивер, пачули",wx:["cold","cool"],day:"Вечер, осень и зима"}
];
const ML=[2,5,10];
// Для кого аромат (по классификации бренда)
const G={kob:"Мужской",mef:"Мужской",her:"Мужской",amu:"Женский"};P.forEach(p=>p.g=G[p.id]||"Унисекс");
// Фото флаконов лежат в папке photos/ под id аромата
["her","mat","hed","gan","ods","isb","as","asp","blz","ojw","pst","mef","kob","amu","lia"].forEach(i=>P.find(p=>p.id==i).photo="photos/"+i+".jpg");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n.toLocaleString("ru-RU").replace(/\u00a0/g," ")+" ₸";

// Иллюстрация флакона: 5 силуэтов, цвет жидкости свой у каждого аромата
function bottle(c,s,id){
  const g="g"+id;
  const body={
   r:'<rect x="22" y="58" width="76" height="92" rx="14"/>',
   t:'<rect x="30" y="46" width="60" height="104" rx="8"/>',
   k:'<rect x="24" y="60" width="72" height="90" rx="4"/>',
   g:'<path d="M60 52 L100 92 L60 150 L20 92 Z"/>',
   j:'<rect x="26" y="66" width="68" height="84" rx="6"/>'}[s];
  const cap={r:'<rect x="44" y="20" width="32" height="32" rx="6"/>',t:'<rect x="40" y="14" width="40" height="28" rx="4"/>',
   k:'<rect x="38" y="22" width="44" height="34" rx="2"/>',g:'<circle cx="60" cy="32" r="16"/>',j:'<rect x="42" y="34" width="36" height="28" rx="3"/>'}[s];
  return `<svg viewBox="0 0 120 164" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}" stop-opacity=".78"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
  <ellipse cx="60" cy="156" rx="44" ry="6" fill="#000" opacity=".18"/>
  <rect x="52" y="44" width="16" height="16" fill="#b8b0a6"/>
  <g fill="#d9b45a">${cap}</g><g fill="url(#${g})" stroke="rgba(255,255,255,.35)" stroke-width="2">${body}</g>
  <rect x="34" y="96" width="52" height="24" rx="3" fill="rgba(255,255,255,.88)"/>
  <rect x="28" y="66" width="6" height="60" rx="3" fill="#fff" opacity=".35"/></svg>`;
}

document.getElementById("shelf").innerHTML=["as","isb","hed","ods","her"].map(i=>`<img src="photos/${i}.jpg" alt="">`).join("");

let wf=null;
const wxf=document.getElementById("wxf");
wxf.innerHTML=`<button class="chip" data-w="" aria-pressed="true">Все</button>`+Object.keys(W).map(k=>`<button class="chip" data-w="${k}" aria-pressed="false">${W[k]} <small>${WT[k]}</small></button>`).join("");
wxf.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;wf=b.dataset.w||null;
  wxf.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()});
const q=document.getElementById("q");q.addEventListener("input",draw);

const sel={};P.forEach(p=>sel[p.id]=1);
let cart={};try{cart=JSON.parse(localStorage.getItem("raspiv-cart")||"{}")}catch(e){}

function card(p){
  const photo=p.photo?`<img src="${esc(p.photo)}" alt="${esc(p.brand+' '+p.name)}">`:`${bottle(p.c,p.s,p.id)}<small>фото скоро</small>`;
  const fr="https://www.fragrantica.ru/search/?query="+encodeURIComponent(p.brand.replace(" Le Gemme","").replace("Xerjoff ","")+" "+p.name);
  return `<article class="card" data-id="${p.id}">
   <div class="ph" style="background:${p.photo?"#fff":`linear-gradient(${p.c}22,${p.c}0a)`}">${photo}</div>
   <div class="body">
    <div><div class="brand">${esc(p.brand)} · ${esc(p.type)}</div><h3>${esc(p.name)} <span class="sex">${p.g}</span></h3><div class="fam">${esc(p.fam)}</div></div>
    <div class="vol">${ML.map((m,i)=>`<button data-i="${i}" aria-pressed="${sel[p.id]==i}"><b>${m} мл</b><span>${fmt(p.p[i])}</span></button>`).join("")}</div>
    <button class="add">В корзину · ${fmt(p.p[sel[p.id]])}</button>
    <div class="pyr"><div class="t"><i>Верхние ноты</i>${esc(p.t)}</div><div class="h"><i>Ноты сердца</i>${esc(p.h)}</div><div class="b"><i>Базовые ноты</i>${esc(p.b)}</div></div>
    <div class="wx">${Object.keys(W).filter(k=>p.wx.includes(k)).map(k=>`<span class="${k==p.wx[0]?'on':''}">${W[k]}</span>`).join("")}</div>
    <div class="more">${esc(p.day)} · <a href="${fr}" target="_blank" rel="noopener">Fragrantica</a></div>
   </div></article>`;
}
const grid=document.getElementById("grid");
function list(){const s=q.value.trim().toLowerCase();
  return P.filter(p=>(!wf||p.wx.includes(wf))&&(!s||[p.brand,p.name,p.g,p.t,p.h,p.b,p.fam].join(" ").toLowerCase().includes(s)))
   .sort((a,b)=>wf?a.wx.indexOf(wf)-b.wx.indexOf(wf):0)}
function draw(){const l=list();grid.innerHTML=l.length?l.map(card).join(""):`<div class="empty">Ничего не нашлось. Попробуйте другую ноту.</div>`}
grid.addEventListener("click",e=>{const c=e.target.closest(".card");if(!c)return;const id=c.dataset.id,p=P.find(x=>x.id==id);
  const v=e.target.closest(".vol button");
  if(v){sel[id]=+v.dataset.i;c.querySelectorAll(".vol button").forEach(x=>x.setAttribute("aria-pressed",x===v));c.querySelector(".add").textContent="В корзину · "+fmt(p.p[sel[id]])}
  if(e.target.closest(".add")){const k=id+"|"+sel[id];cart[k]=(cart[k]||0)+1;save();const a=c.querySelector(".add");a.textContent="Добавлено ✓";setTimeout(()=>a.textContent="В корзину · "+fmt(p.p[sel[id]]),1200)}
});

const cartEl=document.getElementById("cart");
function lines(){return Object.entries(cart).filter(([,n])=>n>0).map(([k,n])=>{const[id,i]=k.split("|");const p=P.find(x=>x.id==id);return{k,n,p,ml:ML[i],price:p.p[i]}})}
function text(){const l=lines();return "Здравствуйте! Хочу заказать распив:\n"+l.map(x=>`• ${x.p.brand} ${x.p.name}, ${x.ml} мл × ${x.n} = ${fmt(x.price*x.n)}`).join("\n")+`\nИтого: ${fmt(l.reduce((s,x)=>s+x.price*x.n,0))}`}
function save(){try{localStorage.setItem("raspiv-cart",JSON.stringify(cart))}catch(e){}renderCart()}
function renderCart(){const l=lines();document.getElementById("cnt").textContent=l.reduce((s,x)=>s+x.n,0);
  document.getElementById("lines").innerHTML=l.length?l.map(x=>`<div class="line"><div>${esc(x.p.brand)} ${esc(x.p.name)}<br><small>${x.ml} мл · ${fmt(x.price)}</small></div>
   <div class="qty"><button data-k="${x.k}" data-d="-1" aria-label="Меньше">−</button><span>${x.n}</span><button data-k="${x.k}" data-d="1" aria-label="Больше">+</button></div></div>`).join(""):`<p class="more">Корзина пуста. Выберите объём в карточке аромата.</p>`;
  document.getElementById("tot").textContent=l.length?"Итого: "+fmt(l.reduce((s,x)=>s+x.price*x.n,0)):"";
  const wa=document.getElementById("wa");wa.style.display=l.length&&PHONE?"block":"none";wa.href="https://wa.me/"+PHONE+"?text="+encodeURIComponent(text());
  document.getElementById("cp").style.display=l.length?"block":"none"}
document.getElementById("lines").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b)return;cart[b.dataset.k]=Math.max(0,(cart[b.dataset.k]||0)+ +b.dataset.d);save()});
document.getElementById("cartBtn").onclick=()=>cartEl.classList.add("open");
document.getElementById("cClose").onclick=()=>cartEl.classList.remove("open");
cartEl.addEventListener("click",e=>{if(e.target===cartEl)cartEl.classList.remove("open")});
addEventListener("keydown",e=>{if(e.key=="Escape")cartEl.classList.remove("open")});
document.getElementById("cp").onclick=async()=>{const m=document.getElementById("cpMsg");try{await navigator.clipboard.writeText(text());m.textContent="Заказ скопирован. Отправьте его продавцу в WhatsApp или Instagram."}catch(e){m.textContent=text()}};

addEventListener("claude:export",e=>e.detail.setRows("#grid",P.map(p=>({"Бренд":p.brand,"Аромат":p.name,"Для кого":p.g,"2 мл":fmt(p.p[0]),"5 мл":fmt(p.p[1]),"10 мл":fmt(p.p[2]),"Верх":p.t,"Сердце":p.h,"База":p.b,"Погода":p.wx.map(k=>W[k]).join(", ")}))));
draw();renderCart();
}
</script>
</body>
</html>

```
