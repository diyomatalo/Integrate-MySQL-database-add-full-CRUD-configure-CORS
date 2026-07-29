const apiUrl = "http://localhost:5264/api/products";
let currentProducts = [];

async function loadProducts() {
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    currentProducts = await response.json();
    renderProducts();
  } catch (error) {
    console.error("Failed to fetch products:", error);
  }
}

function renderProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = "";
  currentProducts.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    const availabilityClass = product.isAvailable ? "in-stock" : "out-of-stock";
    const availabilityText = product.isAvailable ? "In Stock" : "Out of Stock";

    card.innerHTML = `
      <div>
        <div class="sku">${product.sku}</div>
        <h3>${product.name}</h3>
        <div class="price">$${product.price}</div>
        <div class="availability ${availabilityClass}">${availabilityText}</div>
      </div>
      <div class="actions">
        <button class="edit-btn" onclick="editProduct(${product.id})">Edit</button>
        <button class="delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function editProduct(id) {
  const product = currentProducts.find(p => p.id === id);
  if (!product) return;
  document.getElementById("productId").value = product.id;
  document.getElementById("sku").value = product.sku;
  document.getElementById("name").value = product.name;
  document.getElementById("description").value = product.description;
  document.getElementById("price").value = product.price;
  document.getElementById("categoryId").value = product.categoryId;
  document.getElementById("isAvailable").checked = product.isAvailable;
  document.getElementById("submitBtn").textContent = "Update Product";
  document.getElementById("cancelBtn").style.display = "inline-block";
}

function resetForm() {
  document.getElementById("product-form").reset();
  document.getElementById("productId").value = "";
  document.getElementById("submitBtn").textContent = "Add Product";
  document.getElementById("cancelBtn").style.display = "none";
}
document.getElementById("cancelBtn").addEventListener("click", resetForm);

document.getElementById("product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("productId").value;

  const product = {
    sku: document.getElementById("sku").value,
    name: document.getElementById("name").value,
    description: document.getElementById("description").value,
    price: parseFloat(document.getElementById("price").value),
    categoryId: parseInt(document.getElementById("categoryId").value),
    isAvailable: document.getElementById("isAvailable").checked
  };

  try {
    if (id) {
      product.id = parseInt(id);
      const response = await fetch(`${apiUrl}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    } else {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
      });
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    }
    resetForm();
    loadProducts();
  } catch (error) {
    console.error("Failed to save product:", error);
  }
});

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  try {
    const response = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    loadProducts();
  } catch (error) {
    console.error("Failed to delete product:", error);
  }
}

loadProducts();