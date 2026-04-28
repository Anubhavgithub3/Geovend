document.addEventListener("DOMContentLoaded", () => {
  GeoVend.requireRole("customer");

  const locationBtn = document.getElementById("locationBtn");
  const locationStatus = document.getElementById("locationStatus");
  const searchInput = document.getElementById("searchInput");
  const categorySelect = document.getElementById("categorySelect");
  const searchBtn = document.getElementById("searchBtn");
  const vendorList = document.getElementById("vendorList");
  const ordersList = document.getElementById("ordersList");

  const renderVendors = (vendors) => {
    vendorList.innerHTML = "";

    if (!vendors.length) {
      vendorList.innerHTML = "<p class=\"muted\">No vendors found.</p>";
      return;
    }

    vendors.forEach((vendor) => {
      const card = document.createElement("div");
      card.className = "card vendor-card";

      const distance = vendor.distanceKm ? `${vendor.distanceKm.toFixed(1)} km` : "Distance unknown";
      const deliveryLabel = vendor.deliveryEnabled ? "Delivery" : "No delivery";
      const pickupLabel = vendor.pickupEnabled ? "Pickup" : "Pickup off";

      card.innerHTML = `
        <h4>${vendor.shopName}</h4>
        <span class="badge">${vendor.category}</span>
        <p class="muted">${vendor.description || "No description added yet."}</p>
        <p class="muted">${vendor.location?.address || "Location not set"}</p>
        <div class="list">
          <span class="tag">${deliveryLabel}</span>
          <span class="tag">${pickupLabel}</span>
          <span class="tag">${distance}</span>
        </div>
        <p class="muted">Fee per 500m: ${GeoVend.formatCurrency(vendor.deliveryFeePer500m)}</p>
        <div class="hero-actions">
          <a class="btn outline" href="vendor-profile.html?id=${vendor._id}">View profile</a>
          <a class="btn secondary" href="map.html">Map view</a>
        </div>
      `;
      vendorList.appendChild(card);
    });
  };

  const loadVendors = async () => {
    const search = searchInput.value.trim();
    const category = categorySelect.value;
    const location = GeoVend.getStoredLocation();

    try {
      const query = new URLSearchParams();
      if (search) query.append("search", search);
      if (category && category !== "all") query.append("category", category);
      if (location) {
        query.append("lat", location.lat);
        query.append("lng", location.lng);
      }

      const vendors = await GeoVend.apiFetch(`/vendors?${query.toString()}`);
      renderVendors(vendors);
    } catch (error) {
      vendorList.innerHTML = `<p class=\"message error\">${error.message}</p>`;
    }
  };

  const loadOrders = async () => {
    try {
      const sessionId = GeoVend.getCustomerSessionId();
      const orders = await GeoVend.apiFetch(`/orders/my?sessionId=${sessionId}`);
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
            <strong>${order.vendor?.shopName || "Vendor"}</strong>
            <p class="muted">${order.fulfillmentType}</p>
          </div>
          <div>${GeoVend.formatCurrency(order.total)}</div>
          <div><span class="status-pill">${order.status}</span></div>
        `;
        ordersList.appendChild(row);
      });
    } catch (error) {
      ordersList.innerHTML = `<p class=\"message error\">${error.message}</p>`;
    }
  };

  if (locationBtn) {
    locationBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        locationStatus.textContent = "Geolocation is not supported.";
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          GeoVend.setStoredLocation(coords);
          locationStatus.textContent = "Location saved for discovery.";
          loadVendors();
        },
        () => {
          locationStatus.textContent = "Unable to access your location.";
        }
      );
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", loadVendors);
  }

  loadVendors();
  loadOrders();
});
