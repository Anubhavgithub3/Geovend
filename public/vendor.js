document.addEventListener("DOMContentLoaded", () => {
  GeoVend.requireRole("vendor");

  const vendorForm = document.getElementById("vendorForm");
  const productForm = document.getElementById("productForm");
  const productsList = document.getElementById("productsList");
  const inquiriesList = document.getElementById("inquiriesList");
  const ordersList = document.getElementById("ordersList");
  const profileStatus = document.getElementById("profileStatus");
  const locateBtn = document.getElementById("vendorLocateBtn");
  const viewsStat = document.getElementById("profileViews");
  const approvalStatus = document.getElementById("approvalStatus");
  const radiusValue = document.getElementById("radiusValue");

  let vendorProfile = null;
  let editingProductId = null;

  const fillVendorForm = (vendor) => {
    vendorForm.shopName.value = vendor.shopName || "";
    vendorForm.category.value = vendor.category || "";
    vendorForm.address.value = vendor.location?.address || "";
    vendorForm.lat.value = vendor.location?.lat ?? "";
    vendorForm.lng.value = vendor.location?.lng ?? "";
    vendorForm.contactNumber.value = vendor.contactNumber || "";
    vendorForm.description.value = vendor.description || "";
    vendorForm.openingHours.value = vendor.openingHours || "";
    vendorForm.serviceRadiusKm.value = vendor.serviceRadiusKm ?? 3;
    vendorForm.deliveryFeePer500m.value = vendor.deliveryFeePer500m ?? 10;
    vendorForm.deliveryEnabled.checked = Boolean(vendor.deliveryEnabled);
    vendorForm.pickupEnabled.checked = Boolean(vendor.pickupEnabled);
    viewsStat.textContent = vendor.profileViews || 0;
    approvalStatus.textContent = vendor.approved ? "Approved" : "Pending approval";
    if (radiusValue) {
      radiusValue.textContent = `${vendorForm.serviceRadiusKm.value} km`;
    }
  };

  const renderProducts = (products) => {
    productsList.innerHTML = "";
    if (!products.length) {
      productsList.innerHTML = "<p class=\"muted\">No products added yet.</p>";
      return;
    }

    products.forEach((product) => {
      const row = document.createElement("div");
      row.className = "table-row";
      row.innerHTML = `
        <div>
          <strong>${product.name}</strong>
          <span class="badge">${product.category || "General"}</span>
          <p class="muted">${product.description || "No description"}</p>
        </div>
        <div>${GeoVend.formatCurrency(product.price)}</div>
        <div>Stock: ${product.stock ?? 0}</div>
        <div class="actions">
          <button class="btn outline" data-edit="${product.id}">Edit</button>
          <button class="btn secondary" data-delete="${product.id}">Delete</button>
        </div>
      `;
      productsList.appendChild(row);
    });
  };

  const renderInquiries = (inquiries) => {
    inquiriesList.innerHTML = "";
    if (!inquiries.length) {
      inquiriesList.innerHTML = "<p class=\"muted\">No customer inquiries yet.</p>";
      return;
    }

    inquiries.forEach((inquiry) => {
      const item = document.createElement("div");
      item.className = "list-item";
      item.innerHTML = `
        <div>
          <strong>${inquiry.name || "Customer"}</strong>
          <p class="muted">${inquiry.message}</p>
        </div>
        <span class="muted">${new Date(inquiry.createdAt).toLocaleDateString()}</span>
      `;
      inquiriesList.appendChild(item);
    });
  };

  const renderOrders = (orders) => {
    ordersList.innerHTML = "";
    if (!orders.length) {
      ordersList.innerHTML = "<p class=\"muted\">No orders yet.</p>";
      return;
    }

    orders.forEach((order) => {
      const row = document.createElement("div");
      row.className = "table-row";
      row.innerHTML = `
        <div>
          <strong>${order.customerName || "Customer"}</strong>
          <p class="muted">${order.fulfillmentType}</p>
        </div>
        <div>${GeoVend.formatCurrency(order.total)}</div>
        <div><span class="status-pill">${order.status}</span></div>
        <div class="actions">
          <select data-status="${order._id}">
            <option value="new">new</option>
            <option value="packed">packed</option>
            <option value="ready">ready</option>
            <option value="pickup-ready">pickup-ready</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="picked-up">picked-up</option>
          </select>
          <button class="btn outline" data-update="${order._id}">Update</button>
        </div>
      `;
      ordersList.appendChild(row);
      row.querySelector(`select[data-status="${order._id}"]`).value = order.status;
    });
  };

  const loadVendorProfile = async () => {
    const vendorId = GeoVend.getVendorId();
    if (!vendorId) {
      profileStatus.textContent = "Create your vendor profile to get started.";
      return;
    }

    try {
      vendorProfile = await GeoVend.apiFetch(`/vendors/${vendorId}`);
      fillVendorForm(vendorProfile);
      profileStatus.textContent = "Your storefront is live.";
      await loadProducts();
      await loadInquiries();
      await loadOrders();
    } catch (error) {
      profileStatus.textContent = "Create your vendor profile to get started.";
    }
  };

  const loadProducts = async () => {
    if (!vendorProfile) return;
    const products = await GeoVend.apiFetch(`/vendors/${vendorProfile._id}/products`);
    renderProducts(products);
  };

  const loadInquiries = async () => {
    if (!vendorProfile) return;
    const inquiries = await GeoVend.apiFetch(`/vendors/${vendorProfile._id}/inquiries`);
    renderInquiries(inquiries);
  };

  const loadOrders = async () => {
    const orders = await GeoVend.apiFetch(`/orders/vendor?vendorId=${vendorProfile._id}`);
    renderOrders(orders);
  };

  vendorForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    GeoVend.clearMessage("vendorMessage");

    const payload = {
      shopName: vendorForm.shopName.value.trim(),
      category: vendorForm.category.value,
      location: {
        address: vendorForm.address.value.trim(),
        lat: Number(vendorForm.lat.value || 0),
        lng: Number(vendorForm.lng.value || 0)
      },
      contactNumber: vendorForm.contactNumber.value.trim(),
      description: vendorForm.description.value.trim(),
      openingHours: vendorForm.openingHours.value.trim(),
      serviceRadiusKm: Number(vendorForm.serviceRadiusKm.value || 3),
      deliveryEnabled: vendorForm.deliveryEnabled.checked,
      pickupEnabled: vendorForm.pickupEnabled.checked,
      deliveryFeePer500m: Number(vendorForm.deliveryFeePer500m.value || 0)
    };

    try {
      if (vendorProfile?._id) {
        vendorProfile = await GeoVend.apiFetch(`/vendors/${vendorProfile._id}`, {
          method: "PUT",
          body: payload
        });
      } else {
        vendorProfile = await GeoVend.apiFetch("/vendors", {
          method: "POST",
          body: payload
        });
        GeoVend.setVendorId(vendorProfile._id);
      }

      GeoVend.showMessage("vendorMessage", "Vendor profile saved.", "success");
      fillVendorForm(vendorProfile);
    } catch (error) {
      GeoVend.showMessage("vendorMessage", error.message, "error");
    }
  });

  productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    GeoVend.clearMessage("productMessage");

    if (!vendorProfile?._id) {
      GeoVend.showMessage("productMessage", "Save your vendor profile first.", "error");
      return;
    }

    const formData = new FormData(productForm);
    formData.append("vendorId", vendorProfile._id);
    const category = formData.get("category");
    const price = Number(formData.get("price"));
    if (!category) {
      GeoVend.showMessage("productMessage", "Select a category.", "error");
      return;
    }
    if (!price || price <= 0) {
      GeoVend.showMessage("productMessage", "Enter a valid price.", "error");
      return;
    }

    try {
      if (editingProductId) {
        await GeoVend.apiFetch(`/products/${editingProductId}`, {
          method: "PUT",
          body: formData
        });
        editingProductId = null;
      } else {
        await GeoVend.apiFetch("/products", {
          method: "POST",
          body: formData
        });
      }

      productForm.reset();
      GeoVend.showMessage("productMessage", "Product saved.", "success");
      await loadProducts();
    } catch (error) {
      GeoVend.showMessage("productMessage", error.message, "error");
    }
  });

  productsList.addEventListener("click", async (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
      const products = await GeoVend.apiFetch(`/vendors/${vendorProfile._id}/products`);
      const product = products.find((item) => item.id === editId);
      if (product) {
        productForm.name.value = product.name;
        productForm.category.value = product.category || "";
        productForm.price.value = product.price;
        productForm.stock.value = product.stock ?? 0;
        productForm.description.value = product.description || "";
        productForm.imageUrl.value = product.imageUrl || "";
        editingProductId = product.id;
      }
    }

    if (deleteId) {
      await GeoVend.apiFetch(`/products/${deleteId}`, {
        method: "DELETE",
        body: { vendorId: vendorProfile?._id }
      });
      await loadProducts();
    }
  });

  ordersList.addEventListener("click", async (event) => {
    const updateId = event.target.dataset.update;
    if (!updateId) return;

    const select = ordersList.querySelector(`select[data-status="${updateId}"]`);
    if (!select) return;

    await GeoVend.apiFetch(`/orders/${updateId}/status`, {
      method: "PATCH",
      body: { status: select.value, vendorId: vendorProfile?._id }
    });
    await loadOrders();
  });

  if (locateBtn) {
    locateBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        return;
      }
      navigator.geolocation.getCurrentPosition((position) => {
        vendorForm.lat.value = position.coords.latitude.toFixed(6);
        vendorForm.lng.value = position.coords.longitude.toFixed(6);
      });
    });
  }

  if (vendorForm.serviceRadiusKm && radiusValue) {
    vendorForm.serviceRadiusKm.addEventListener("input", () => {
      radiusValue.textContent = `${vendorForm.serviceRadiusKm.value} km`;
    });
  }

  loadVendorProfile();
});
