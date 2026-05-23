const STORAGE_KEY_PRODUCTS = "tienda_productos_v1";
const STORAGE_KEY_SETTINGS = "tienda_settings_v1";

const defaultSettings = {
  storeName: "De a Caballo",
  whatsapp: "5492241558586",
  instagram: "https://www.instagram.com/tiendadeacaballo"
};

const defaultProducts = [
  {
    id: crypto.randomUUID(),
    name: "Producto destacado",
    price: 35000,
    category: "Destacados",
    image: "",
    description: "Descripción breve del producto. Ideal para mostrar valor, material, medida o beneficio principal.",
    available: true
  },
  {
    id: crypto.randomUUID(),
    name: "Producto premium",
    price: 58000,
    category: "Premium",
    image: "",
    description: "Producto con mayor valor percibido. Perfecto para destacar calidad y diferenciarlo del resto.",
    available: true
  },
  {
    id: crypto.randomUUID(),
    name: "Producto económico",
    price: 18000,
    category: "Ofertas",
    image: "",
    description: "Opción accesible para generar consultas rápidas y movimiento en WhatsApp.",
    available: false
  }
];

function getProducts() {
  const stored = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(defaultProducts));
    return defaultProducts;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function getSettings() {
  const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  try {
    return { ...defaultSettings, ...JSON.parse(stored) };
  } catch {
    return defaultSettings;
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function whatsappUrl(message) {
  const settings = getSettings();
  const number = String(settings.whatsapp || "").replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return `https://wa.me/${number}?text=${text}`;
}

function renderCategories(products) {
  const select = document.getElementById("categoryFilter");
  const categories = [...new Set(products.map(product => product.category).filter(Boolean))];

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

function productCard(product) {
  const image = product.image
    ? `<img src="${product.image}" alt="${product.name}" loading="lazy" />`
    : `<span class="product-placeholder">🛒</span>`;

  const stockClass = product.available ? "stock" : "stock off";
  const stockText = product.available ? "Disponible" : "Sin stock";

  const buyMessage = `Hola, quiero consultar por este producto:%0A%0A${product.name}%0APrecio: ${formatMoney(product.price)}`;
  const href = product.available ? whatsappUrl(buyMessage) : "#";

  return `
    <article class="product-card">
      <div class="product-image">${image}</div>
      <div class="product-info">
        <div class="product-meta">
          <span class="category">${product.category || "Producto"}</span>
          <span class="price">${formatMoney(product.price)}</span>
        </div>
        <h3>${product.name}</h3>
        <p>${product.description || ""}</p>
        <span class="${stockClass}">${stockText}</span>
        <a class="btn btn-primary full ${product.available ? "" : "disabled"}" href="${href}" ${product.available ? 'target="_blank" rel="noopener"' : 'aria-disabled="true"'}>${product.available ? "Comprar por WhatsApp" : "No disponible"}</a>
      </div>
    </article>
  `;
}

function renderProducts() {
  const products = getProducts();
  const grid = document.getElementById("productsGrid");
  const emptyState = document.getElementById("emptyState");
  const searchValue = document.getElementById("searchInput").value.toLowerCase().trim();
  const categoryValue = document.getElementById("categoryFilter").value;

  const filtered = products.filter(product => {
    const matchesSearch = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(searchValue);
    const matchesCategory = categoryValue === "todos" || product.category === categoryValue;
    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = filtered.map(productCard).join("");
  emptyState.classList.toggle("hidden", filtered.length > 0);
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 1700);
}

function setupHiddenDashboardAccess() {
  const logo = document.getElementById("brandAccess");
  let clicks = 0;
  let timer = null;

  logo.addEventListener("click", () => {
    clicks += 1;
    clearTimeout(timer);

    if (clicks >= 5) {
      showToast("Acceso oculto desbloqueado");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 650);
      clicks = 0;
      return;
    }

    timer = setTimeout(() => {
      clicks = 0;
    }, 3000);
  });
}

function setupWhatsappButtons() {
  const settings = getSettings();
  document.title = `${settings.storeName || "De a Caballo"} · Tienda Online`;

  document.querySelectorAll(".brand-text").forEach(element => {
    element.textContent = settings.storeName || "De a Caballo";
  });

  const genericMessage = `Hola, quiero consultar por los productos de ${settings.storeName || "De a Caballo"}.`;
  const href = whatsappUrl(genericMessage);

  document.getElementById("heroWhatsapp").href = href;
  document.getElementById("contactWhatsapp").href = href;

  const instagramUrl = settings.instagram || "https://www.instagram.com/tiendadeacaballo";
  const navInstagram = document.getElementById("navInstagram");
  const footerInstagram = document.getElementById("footerInstagram");

  if (navInstagram) navInstagram.href = instagramUrl;
  if (footerInstagram) footerInstagram.href = instagramUrl;
}

document.addEventListener("DOMContentLoaded", () => {
  const products = getProducts();

  document.getElementById("year").textContent = new Date().getFullYear();

  renderCategories(products);
  renderProducts();
  setupHiddenDashboardAccess();
  setupWhatsappButtons();

  document.getElementById("searchInput").addEventListener("input", renderProducts);
  document.getElementById("categoryFilter").addEventListener("change", renderProducts);
});
