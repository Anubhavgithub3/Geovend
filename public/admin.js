document.addEventListener("DOMContentLoaded", () => {
  GeoVend.requireRole("admin");

  const statsGrid = document.getElementById("statsGrid");
  const vendorsList = document.getElementById("vendorsList");
  const usersList = document.getElementById("usersList");
  const ordersList = document.getElementById("ordersList");

  const loadStats = async () => {
    const stats = await GeoVend.apiFetch("/admin/stats");
    statsGrid.innerHTML = `
      <div class="card">
        <h3>${stats.totalVendors}</h3>
        <p class="muted">Total vendors</p>
      </div>
      <div class="card">
        <h3>${stats.totalCustomers}</h3>
        <p class="muted">Total customers</p>
      </div>
      <div class="card">
        <h3>${stats.totalProducts}</h3>
        <p class="muted">Products listed</p>
      </div>
      <div class="card">
        <h3>${stats.totalOrders}</h3>
        <p class="muted">Total orders</p>
      </div>
    `;
  };

  const loadVendors = async () => {
    const vendors = await GeoVend.apiFetch("/admin/vendors");
    vendorsList.innerHTML = "";

    vendors.forEach((vendor) => {
      const row = document.createElement("div");
      row.className = "table-row";
      row.innerHTML = `
        <div>
          <strong>${vendor.shopName}</strong>
          <p class="muted">${vendor.category}</p>
        </div>
        <div>${vendor.user?.email || ""}</div>
        <div>${vendor.approved ? "Approved" : "Pending"}</div>
        <div class="actions">
          <button class="btn outline" data-approve="${vendor._id}">${vendor.approved ? "Revoke" : "Approve"}</button>
          <button class="btn secondary" data-remove="${vendor._id}">Remove</button>
        </div>
      `;
      vendorsList.appendChild(row);
    });
  };

  const loadUsers = async () => {
    const users = await GeoVend.apiFetch("/admin/users");
    usersList.innerHTML = "";

    users.forEach((user) => {
      const row = document.createElement("div");
      row.className = "table-row";
      row.innerHTML = `
        <div>${user.name}</div>
        <div>${user.email}</div>
        <div>${user.role}</div>
      `;
      usersList.appendChild(row);
    });
  };

  const loadOrders = async () => {
    const orders = await GeoVend.apiFetch("/admin/orders");
    ordersList.innerHTML = "";

    orders.forEach((order) => {
      const row = document.createElement("div");
      row.className = "table-row";
      row.innerHTML = `
        <div>
          <strong>${order.vendor?.shopName || "Vendor"}</strong>
          <p class="muted">${order.customer?.name || "Customer"}</p>
        </div>
        <div>${order.fulfillmentType}</div>
        <div>${GeoVend.formatCurrency(order.total)}</div>
        <div><span class="status-pill">${order.status}</span></div>
      `;
      ordersList.appendChild(row);
    });
  };

  vendorsList.addEventListener("click", async (event) => {
    const approveId = event.target.dataset.approve;
    const removeId = event.target.dataset.remove;

    if (approveId) {
      const vendorRow = event.target.closest(".table-row");
      const currentlyApproved = vendorRow?.textContent.includes("Approved");
      await GeoVend.apiFetch(`/admin/vendors/${approveId}/approve`, {
        method: "PATCH",
        body: { approved: !currentlyApproved }
      });
      await loadVendors();
      await loadStats();
    }

    if (removeId) {
      await GeoVend.apiFetch(`/admin/vendors/${removeId}`, { method: "DELETE" });
      await loadVendors();
      await loadStats();
    }
  });

  loadStats();
  loadVendors();
  loadUsers();
  loadOrders();
});
