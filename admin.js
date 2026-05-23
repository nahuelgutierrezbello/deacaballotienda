const STORAGE_KEY_PRODUCTS = "tienda_productos_v1";
const STORAGE_KEY_SETTINGS = "tienda_settings_v1";

const defaultSettings = {
  storeName: "De a Caballo",
  whatsapp: "5492241558586",
  instagram: "https://www.instagram.com/tiendadeacaballo"
};

function defaultProducts() {
  return [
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
}

function getProducts() {
  const stored = localStorage.getItem(STORAGE_KEY_PRODUCTS);
  if (!stored) {
    const products = defaultProducts();
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    return products;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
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

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
}

function formatMoney(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 1700);
}

function clearForm() {
  document.getElementById("productId").value = "";
  document.getElementById("productForm").reset();
  document.getElementById("productAvailable").checked = true;
  document.getElementById("formTitle").textContent = "Nuevo producto";
}

function fillForm(product) {
  document.getElementById("productId").value = product.id;
  document.getElementById("productName").value = product.name;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productImage").value = product.image || "";
  document.getElementById("productDescription").value = product.description || "";
  document.getElementById("productAvailable").checked = Boolean(product.available);
  document.getElementById("formTitle").textContent = "Editar producto";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAdminProducts() {
  const products = getProducts();
  const list = document.getElementById("adminProductsList");
  const count = document.getElementById("productCount");

  count.textContent = `${products.length} ${products.length === 1 ? "producto" : "productos"}`;

  if (products.length === 0) {
    list.innerHTML = `<div class="empty-state"><h3>No hay productos cargados</h3><p>Usá el formulario para crear el primero.</p></div>`;
    return;
  }

  list.innerHTML = products.map(product => {
    const image = product.image
      ? `<img src="${product.image}" alt="${product.name}" />`
      : `<span>🛒</span>`;

    return `
      <article class="admin-product-item">
        <div class="admin-thumb">${image}</div>
        <div>
          <strong>${product.name}</strong>
          <p class="help-text">${product.category} · ${formatMoney(product.price)} · ${product.available ? "Disponible" : "Sin stock"}</p>
        </div>
        <div class="admin-item-actions">
          <button class="icon-btn" type="button" data-action="edit" data-id="${product.id}">Editar</button>
          <button class="icon-btn danger" type="button" data-action="delete" data-id="${product.id}">Eliminar</button>
        </div>
      </article>
    `;
  }).join("");
}

function handleSubmit(event) {
  event.preventDefault();

  const id = document.getElementById("productId").value || crypto.randomUUID();
  const products = getProducts();

  const product = {
    id,
    name: document.getElementById("productName").value.trim(),
    price: Number(document.getElementById("productPrice").value),
    category: document.getElementById("productCategory").value.trim(),
    image: document.getElementById("productImage").value.trim(),
    description: document.getElementById("productDescription").value.trim(),
    available: document.getElementById("productAvailable").checked
  };

  const existingIndex = products.findIndex(item => item.id === id);

  if (existingIndex >= 0) {
    products[existingIndex] = product;
  } else {
    products.unshift(product);
  }

  saveProducts(products);
  clearForm();
  renderAdminProducts();
  showToast("Producto guardado");
}

function setupProductActions() {
  document.getElementById("adminProductsList").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;
    const products = getProducts();
    const product = products.find(item => item.id === id);

    if (action === "edit" && product) {
      fillForm(product);
    }

    if (action === "delete" && product) {
      const confirmed = confirm(`¿Eliminar "${product.name}"?`);
      if (!confirmed) return;

      saveProducts(products.filter(item => item.id !== id));
      renderAdminProducts();
      showToast("Producto eliminado");
    }
  });
}

function setupSettings() {
  const settings = getSettings();

  document.getElementById("storeWhatsapp").value = settings.whatsapp || "";
  document.getElementById("storeName").value = settings.storeName || "";
  document.getElementById("storeInstagram").value = settings.instagram || "https://www.instagram.com/tiendadeacaballo";

  document.getElementById("saveSettings").addEventListener("click", () => {
    const newSettings = {
      whatsapp: document.getElementById("storeWhatsapp").value.replace(/\D/g, ""),
      storeName: document.getElementById("storeName").value.trim() || "De a Caballo",
      instagram: document.getElementById("storeInstagram").value.trim() || "https://www.instagram.com/tiendadeacaballo"
    };

    saveSettings(newSettings);
    showToast("Configuración guardada");
  });
}

function setupImportExport() {
  document.getElementById("exportData").addEventListener("click", () => {
    const payload = {
      settings: getSettings(),
      products: getProducts()
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "tienda-productos.json";
    link.click();

    URL.revokeObjectURL(url);
  });

  document.getElementById("importData").addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        const products = Array.isArray(payload) ? payload : payload.products;
        const settings = payload.settings;

        if (!Array.isArray(products)) {
          throw new Error("Formato inválido");
        }

        saveProducts(products.map(product => ({
          id: product.id || crypto.randomUUID(),
          name: product.name || "",
          price: Number(product.price || 0),
          category: product.category || "Sin categoría",
          image: product.image || "",
          description: product.description || "",
          available: Boolean(product.available)
        })));

        if (settings) {
          saveSettings({ ...defaultSettings, ...settings });
          setupSettings();
        }

        renderAdminProducts();
        showToast("JSON importado");
      } catch {
        alert("No se pudo importar el archivo. Revisá que sea un JSON válido.");
      }
    };

    reader.readAsText(file);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("productForm").addEventListener("submit", handleSubmit);
  document.getElementById("cancelEdit").addEventListener("click", clearForm);

  document.getElementById("resetDemo").addEventListener("click", () => {
    const confirmed = confirm("Esto va a reemplazar los productos actuales por productos de prueba. ¿Continuar?");
    if (!confirmed) return;

    saveProducts(defaultProducts());
    renderAdminProducts();
    clearForm();
    showToast("Demo restaurada");
  });

  setupSettings();
  setupProductActions();
  setupImportExport();
  renderAdminProducts();
});
