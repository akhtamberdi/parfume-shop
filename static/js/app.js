const productGrid = document.querySelector("#product-grid");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search");
const sortInput = document.querySelector("#sort");
const cartDialog = document.querySelector("#cart-dialog");
const productDialog = document.querySelector("#product-dialog");
const toast = document.querySelector("#toast");

const state = {
  products: [],
  weather: "",
  sort: "featured",
  search: "",
  phone: "",
  selectedVolumes: new Map(),
  cart: loadCart(),
};

const weatherNames = {
  cold: "Мороз и холод",
  cool: "Прохлада",
  warm: "Тепло",
  hot: "Жара",
};
const volumes = [2, 5, 10];
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function normalize(value) {
  return String(value).trim().toLocaleLowerCase("ru-RU").replace(/ё/g, "е");
}

function formatPrice(price) {
  return `${Number(price).toLocaleString("ru-RU")} ₸`;
}

function formatProductCount(count) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const noun = lastTwoDigits < 11 || lastTwoDigits > 14
    ? lastDigit === 1 ? "аромат" : lastDigit >= 2 && lastDigit <= 4 ? "аромата" : "ароматов"
    : "ароматов";
  return `${count} ${noun}`;
}

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("raspiv-cart") || "{}");
    if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) return savedCart;
  } catch (error) {
    console.warn("Could not restore the saved cart.", error);
  }
  return {};
}

function saveCart() {
  try {
    localStorage.setItem("raspiv-cart", JSON.stringify(state.cart));
  } catch (error) {
    console.warn("Could not save the cart in this browser.", error);
    showToast("Корзина доступна, но не сохранится после закрытия страницы");
  }
  renderCart();
}

function getVisibleProducts() {
  const search = normalize(state.search);
  let products = state.products.filter((product) => {
    const matchesWeather = !state.weather || product.wx.includes(state.weather);
    const searchableText = [
      product.brand,
      product.name,
      product.g,
      product.fam,
      product.t,
      product.h,
      product.b,
    ].join(" ");
    return matchesWeather && (!search || normalize(searchableText).includes(search));
  });

  if (state.sort === "name") {
    products = [...products].sort((a, b) => a.name.localeCompare(b.name, "ru"));
  } else if (state.sort === "price-low") {
    products = [...products].sort((a, b) => a.p[1] - b.p[1]);
  } else if (state.sort === "price-high") {
    products = [...products].sort((a, b) => b.p[1] - a.p[1]);
  }
  return products;
}

function renderProduct(product, index) {
  const selectedVolume = state.selectedVolumes.get(product.id) ?? 1;
  const photo = escapeHtml(product.photo);
  return `
    <article class="product-card">
      <div class="product-image">
        <span class="product-index">${String(index + 1).padStart(2, "0")} / ${String(state.products.length).padStart(2, "0")}</span>
        <img src="${photo}" alt="${escapeHtml(`${product.brand} ${product.name}`)}" loading="lazy" />
        <span class="product-gender">${escapeHtml(product.g)}</span>
      </div>
      <div class="product-info">
        <div class="product-topline">
          <p class="product-brand">${escapeHtml(product.brand)}</p>
          <span class="product-type">${escapeHtml(product.type)}</span>
        </div>
        <h3 class="product-name">${escapeHtml(product.name)}</h3>
        <p class="product-family">${escapeHtml(product.fam)}</p>
        <p class="product-notes">${escapeHtml(product.t)} · ${escapeHtml(product.h)}</p>
        <div class="volume-options" aria-label="Выберите объём для ${escapeHtml(product.name)}">
          ${volumes.map((volume, volumeIndex) => `
            <button
              class="volume-option${volumeIndex === selectedVolume ? " is-selected" : ""}"
              type="button"
              data-volume="${volumeIndex}"
              data-product-id="${escapeHtml(product.id)}"
              aria-pressed="${volumeIndex === selectedVolume}"
            >
              <strong>${volume} мл</strong>
              <span>${formatPrice(product.p[volumeIndex])}</span>
            </button>
          `).join("")}
        </div>
        <div class="product-actions">
          <button class="add-to-cart" type="button" data-add-product="${escapeHtml(product.id)}">
            В корзину · ${formatPrice(product.p[selectedVolume])}
          </button>
          <button class="details-button" type="button" data-details="${escapeHtml(product.id)}" aria-label="Подробнее: ${escapeHtml(product.name)}">↗</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const products = getVisibleProducts();
  productGrid.innerHTML = products.map(renderProduct).join("");
  productGrid.hidden = products.length === 0;
  emptyState.hidden = products.length !== 0;
  resultCount.textContent = `${formatProductCount(products.length)} из ${formatProductCount(state.products.length)}`;
}

function findProduct(productId) {
  return state.products.find((product) => product.id === productId);
}

function getCartLines() {
  return Object.entries(state.cart).flatMap(([key, quantity]) => {
    const [productId, volumeIndexValue] = key.split("|");
    const product = findProduct(productId);
    const volumeIndex = Number(volumeIndexValue);
    if (!product || !Number.isInteger(volumeIndex) || !volumes[volumeIndex] || !Number.isInteger(quantity) || quantity < 1) {
      return [];
    }
    return [{
      key,
      product,
      volumeIndex,
      volume: volumes[volumeIndex],
      quantity,
      price: product.p[volumeIndex],
    }];
  });
}

function buildOrderText(lines) {
  const items = lines.map(({ product, volume, quantity, price }) =>
    `• ${product.brand} ${product.name}, ${volume} мл × ${quantity} = ${formatPrice(price * quantity)}`
  );
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return `Здравствуйте! Хочу заказать распив:\n${items.join("\n")}\nИтого: ${formatPrice(total)}`;
}

function renderCart() {
  const lines = getCartLines();
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  document.querySelector("#cart-count").textContent = itemCount;
  document.querySelector("#cart-total").textContent = formatPrice(total);
  document.querySelector("#cart-lines").innerHTML = lines.length
    ? lines.map(({ key, product, volume, quantity, price }) => `
      <article class="cart-line">
        <img src="${escapeHtml(product.photo)}" alt="" />
        <div>
          <p class="cart-line-brand">${escapeHtml(product.brand)}</p>
          <h3 class="cart-line-name">${escapeHtml(product.name)}</h3>
          <p class="cart-line-meta">${volume} мл · ${formatPrice(price)}</p>
        </div>
        <div class="quantity-control" aria-label="Количество ${escapeHtml(product.name)}">
          <button type="button" data-quantity="${escapeHtml(key)}" data-delta="-1" aria-label="Уменьшить количество">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="${escapeHtml(key)}" data-delta="1" aria-label="Увеличить количество">+</button>
        </div>
      </article>
    `).join("")
    : '<p class="cart-empty">Корзина пока пуста. Найдите аромат, который хочется забрать с собой.</p>';

  const whatsappLink = document.querySelector("#whatsapp-link");
  if (state.phone && lines.length) {
    whatsappLink.href = `https://wa.me/${encodeURIComponent(state.phone)}?text=${encodeURIComponent(buildOrderText(lines))}`;
    whatsappLink.hidden = false;
  } else {
    whatsappLink.hidden = true;
    whatsappLink.removeAttribute("href");
  }
  document.querySelector("#copy-order").disabled = lines.length === 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function showProductDetails(productId) {
  const product = findProduct(productId);
  if (!product) return;
  document.querySelector("#product-dialog-content").innerHTML = `
    <div class="detail-layout">
      <div class="detail-image"><img src="${escapeHtml(product.photo)}" alt="${escapeHtml(`${product.brand} ${product.name}`)}" /></div>
      <div class="detail-copy">
        <p class="product-brand">${escapeHtml(product.brand)} · ${escapeHtml(product.type)}</p>
        <h2 id="dialog-title">${escapeHtml(product.name)}</h2>
        <p class="detail-family">${escapeHtml(product.fam)} · ${escapeHtml(product.g)}</p>
        <p class="detail-price">От ${formatPrice(Math.min(...product.p))}</p>
        <div class="detail-notes">
          <p><strong>Верхние ноты</strong>${escapeHtml(product.t)}</p>
          <p><strong>Ноты сердца</strong>${escapeHtml(product.h)}</p>
          <p><strong>Базовые ноты</strong>${escapeHtml(product.b)}</p>
        </div>
        <p class="detail-day">${escapeHtml(product.day)}</p>
        <a class="text-link" href="https://www.fragrantica.ru/search/?query=${encodeURIComponent(`${product.brand} ${product.name}`)}" target="_blank" rel="noopener">Узнать больше <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  `;
  productDialog.showModal();
}

async function loadShop() {
  const [productsResponse, settingsResponse] = await Promise.all([
    fetch("/api/products"),
    fetch("/api/shop-settings"),
  ]);
  if (!productsResponse.ok) throw new Error(`Не удалось загрузить каталог (${productsResponse.status})`);
  if (!settingsResponse.ok) throw new Error(`Не удалось загрузить настройки магазина (${settingsResponse.status})`);
  const [products, settings] = await Promise.all([productsResponse.json(), settingsResponse.json()]);
  state.products = products;
  state.phone = settings.whatsappPhone;
  renderProducts();
  renderCart();
}

document.querySelector("#weather-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-weather]");
  if (!button) return;
  state.weather = button.dataset.weather;
  document.querySelectorAll(".weather-chip").forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-pressed", String(active));
  });
  renderProducts();
});

searchInput.addEventListener("input", () => {
  state.search = searchInput.value;
  renderProducts();
});

sortInput.addEventListener("change", () => {
  state.sort = sortInput.value;
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const volumeButton = event.target.closest("[data-volume]");
  if (volumeButton) {
    const { productId, volume } = volumeButton.dataset;
    state.selectedVolumes.set(productId, Number(volume));
    const product = findProduct(productId);
    const card = volumeButton.closest(".product-card");
    card.querySelectorAll(".volume-option").forEach((button) => {
      const selected = button === volumeButton;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    card.querySelector(".add-to-cart").textContent =
      `В корзину · ${formatPrice(product.p[Number(volume)])}`;
    return;
  }

  const addButton = event.target.closest("[data-add-product]");
  if (addButton) {
    const productId = addButton.dataset.addProduct;
    const volumeIndex = state.selectedVolumes.get(productId) ?? 1;
    const key = `${productId}|${volumeIndex}`;
    state.cart[key] = (state.cart[key] ?? 0) + 1;
    saveCart();
    showToast(`${findProduct(productId).name} добавлен в корзину`);
    return;
  }

  const detailsButton = event.target.closest("[data-details]");
  if (detailsButton) showProductDetails(detailsButton.dataset.details);
});

document.querySelector("#cart-lines").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const key = button.dataset.quantity;
  const nextQuantity = (state.cart[key] ?? 0) + Number(button.dataset.delta);
  if (nextQuantity > 0) state.cart[key] = nextQuantity;
  else delete state.cart[key];
  saveCart();
});

document.querySelector("#open-cart").addEventListener("click", () => cartDialog.showModal());
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.querySelector("#copy-order").addEventListener("click", async () => {
  const lines = getCartLines();
  if (!lines.length) return;
  try {
    await navigator.clipboard.writeText(buildOrderText(lines));
    document.querySelector("#cart-message").textContent = "Заказ скопирован — можно отправить его продавцу.";
  } catch (error) {
    console.error("Could not copy the order.", error);
    document.querySelector("#cart-message").textContent = "Копирование недоступно. Попробуйте открыть сайт через HTTPS или localhost.";
  }
});

document.querySelector("#reset-filters").addEventListener("click", () => {
  state.search = "";
  state.weather = "";
  searchInput.value = "";
  document.querySelector('[data-weather=""]').click();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

loadShop().catch((error) => {
  console.error(error);
  resultCount.textContent = "Каталог пока недоступен";
  productGrid.hidden = true;
  emptyState.hidden = false;
  emptyState.querySelector("h3").textContent = "Не удалось загрузить ароматы";
  emptyState.querySelector("p").textContent = "Проверьте соединение и обновите страницу.";
  emptyState.querySelector("#reset-filters").hidden = true;
});
