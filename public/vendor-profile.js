document.addEventListener("DOMContentLoaded", () => {
  const vendorId = new URLSearchParams(window.location.search).get("id");
  const vendorDetails = document.getElementById("vendorDetails");
  const productsList = document.getElementById("vendorProducts");
  const ordersMessage = document.getElementById("orderMessage");
  const orderForm = document.getElementById("orderForm");
  const cartList = document.getElementById("cartList");
  const cartSummary = document.getElementById("cartSummary");
  const locationBtn = document.getElementById("orderLocateBtn");
  const orderAddress = document.getElementById("orderAddress");
  const orderLat = document.getElementById("orderLat");
  const orderLng = document.getElementById("orderLng");

  let products = [];
  let vendorProfile = null;
  let cart = [];

  if (!vendorId) {
    ordersMessage.textContent = "Vendor not found.";
    return;
  }

  const loadVendor = async () => {
    vendorProfile = await GeoVend.apiFetch(`/vendors/${vendorId}`);
    vendorDetails.innerHTML = `
      <h2>${vendorProfile.shopName}</h2>
      <span class="badge">${vendorProfile.category}</span>
      <p class="muted">${vendorProfile.description || "No description yet."}</p>
      <p class="muted">${vendorProfile.location?.address || "Location not set"}</p>
      <p><strong>Service radius:</strong> ${vendorProfile.serviceRadiusKm} km</p>
      <p><strong>Delivery fee per 500m:</strong> ${GeoVend.formatCurrency(vendorProfile.deliveryFeePer500m)}</p>
      <div class="list">
        ${vendorProfile.deliveryEnabled ? "<span class=\"tag\">Delivery</span>" : ""}
        ${vendorProfile.pickupEnabled ? "<span class=\"tag\">Pickup</span>" : ""}
      </div>
    `;

    GeoVend.apiFetch(`/vendors/${vendorId}/view`, { method: "POST" }).catch(() => {});

    if (orderForm) {
      const fulfillmentSelect = orderForm.fulfillmentType;
      if (fulfillmentSelect) {
        fulfillmentSelect.innerHTML = "";
        if (vendorProfile.deliveryEnabled) {
          fulfillmentSelect.innerHTML += "<option value=\"delivery\">Delivery</option>";
        }
        if (vendorProfile.pickupEnabled) {
          fulfillmentSelect.innerHTML += "<option value=\"pickup\">Pickup</option>";
        }
      }
    }
  };

  const renderCart = () => {
    if (!cartList || !cartSummary) return;
    cartList.innerHTML = "";

    if (!cart.length) {
      cartList.innerHTML = "<p class=\"muted\">Cart is empty.</p>";
      cartSummary.querySelector("strong").textContent = "Rs 0";
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      total += item.price * item.quantity;
      const row = document.createElement("div");
      row.className = "list-item";
      row.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <p class="muted">${GeoVend.formatCurrency(item.price)} each</p>
        </div>
        <div class="actions">
          <input type="number" min="1" value="${item.quantity}" data-qty="${item.productId}" />
          <button class="btn ghost" data-remove="${item.productId}">Remove</button>
        </div>
      `;
      cartList.appendChild(row);
    });

    cartSummary.querySelector("strong").textContent = GeoVend.formatCurrency(total);
  };

  const loadProducts = async () => {
    products = await GeoVend.apiFetch(`/vendors/${vendorId}/products`);
    productsList.innerHTML = "";

    if (!products.length) {
      productsList.innerHTML = "<p class=\"muted\">No products listed yet.</p>";
      return;
    }

    products.forEach((product) => {
      const item = document.createElement("div");
      item.className = "card";
      const imageMarkup = product.imageUrl
        ? `<img src="${product.imageUrl}" alt="${product.name}" class="product-image" />`
        : "";
      item.innerHTML = `
        ${imageMarkup}
        <h4>${product.name}</h4>
        <span class="badge">${product.category || "General"}</span>
        <p class="muted">${product.description || "No description"}</p>
        <p class="muted">Stock: ${product.stock ?? 0}</p>
        <strong>${GeoVend.formatCurrency(product.price)}</strong>
        <button class="btn secondary" data-add="${product.id}">Add to cart</button>
      `;
      productsList.appendChild(item);
    });
  };

  if (locationBtn) {
    locationBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        return;
      }
      navigator.geolocation.getCurrentPosition((position) => {
        orderLat.value = position.coords.latitude;
        orderLng.value = position.coords.longitude;
        GeoVend.setStoredLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
      });
    });
  }

  if (orderForm) {
    orderForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      GeoVend.clearMessage(ordersMessage);

      if (!cart.length) {
        GeoVend.showMessage(ordersMessage, "Add at least one item to cart.", "error");
        return;
      }

      const fulfillmentType = orderForm.fulfillmentType.value;

      if (!fulfillmentType) {
        GeoVend.showMessage(ordersMessage, "This vendor has no fulfillment options enabled.", "error");
        return;
      }

      const storedLocation = GeoVend.getStoredLocation();
      const customerLocation = {
        address: orderAddress.value.trim(),
        lat: Number(orderLat.value || storedLocation?.lat || 0),
        lng: Number(orderLng.value || storedLocation?.lng || 0)
      };

      if (fulfillmentType === "delivery" && (!customerLocation.lat || !customerLocation.lng)) {
        GeoVend.showMessage(ordersMessage, "Enable location for delivery orders.", "error");
        return;
      }

      try {
        const order = await GeoVend.apiFetch("/orders", {
          method: "POST",
          body: {
            vendorId,
            fulfillmentType,
            customerLocation,
            customerSessionId: GeoVend.getCustomerSessionId(),
            customerName: "Customer",
            items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity }))
          }
        });
        GeoVend.showMessage(
          ordersMessage,
          `Order placed! Total ${GeoVend.formatCurrency(order.total)} (fee ${GeoVend.formatCurrency(order.deliveryFee)}).`,
          "success"
        );
        cart = [];
        renderCart();
      } catch (error) {
        GeoVend.showMessage(ordersMessage, error.message, "error");
      }
    });
  }

  if (productsList) {
    productsList.addEventListener("click", (event) => {
      const addId = event.target.dataset.add;
      if (!addId) return;

      const product = products.find((item) => item.id === addId);
      if (!product) return;

      const existing = cart.find((item) => item.productId === addId);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1
        });
      }

      renderCart();
    });
  }

  if (cartList) {
    cartList.addEventListener("input", (event) => {
      const qtyId = event.target.dataset.qty;
      if (!qtyId) return;
      const value = Number(event.target.value || 1);
      const item = cart.find((entry) => entry.productId === qtyId);
      if (item) {
        item.quantity = Math.max(1, value);
        renderCart();
      }
    });

    cartList.addEventListener("click", (event) => {
      const removeId = event.target.dataset.remove;
      if (!removeId) return;
      cart = cart.filter((entry) => entry.productId !== removeId);
      renderCart();
    });
  }

  loadVendor();
  loadProducts();
  renderCart();
});
