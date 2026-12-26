const STORAGE_KEY = "shareplate_prototype_batches_v1";

function createInitialBatches() {
  const now = Date.now();
  return [
    {
      id: "SP-101",
      donorType: "Wedding Planner",
      donorName: "Royal Orchid Weddings",
      location: "Arera Colony, Bhopal",
      phone: "+91 98260 11223",
      items: "Veg Pulao, Paneer Butter Masala, Dal Fry & Gulab Jamun",
      category: "Veg",
      servings: 120,
      distanceKm: 2.4,
      expiresAt: now + 3.5 * 3600 * 1000,
      status: "available",
      claimedBy: null,
      otp: "4821",
    },
    {
      id: "SP-102",
      donorType: "Supermarket",
      donorName: "FreshMart Hypermarket",
      location: "MP Nagar Zone 1, Bhopal",
      phone: "+91 97550 88990",
      items: "Whole Wheat Bread Loaves, Milk Tetra Packs & Apples",
      category: "Packaged",
      servings: 65,
      distanceKm: 1.8,
      expiresAt: now + 18 * 3600 * 1000,
      status: "available",
      claimedBy: null,
      otp: "7390",
    },
    {
      id: "SP-103",
      donorType: "Hotel",
      donorName: "Lakeview Residency",
      location: "Shamla Hills, Bhopal",
      phone: "+91 94250 55441",
      items: "Chicken Biryani, Raita & Mixed Veg Curry",
      category: "Non-Veg",
      servings: 50,
      distanceKm: 4.1,
      expiresAt: now + 2.2 * 3600 * 1000,
      status: "claimed",
      claimedBy: "Hope Orphanage (Orphanage)",
      otp: "6154",
    },
  ];
}

let batches = loadBatches();

function loadBatches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialBatches();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : createInitialBatches();
  } catch {
    return createInitialBatches();
  }
}

function saveBatches() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(batches));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatRemaining(expiresAt) {
  const diffMs = expiresAt - Date.now();
  if (diffMs <= 0) return "Expired";
  const totalMins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`;
}

function categoryBadgeClass(cat) {
  if (cat === "Veg") return "veg";
  if (cat === "Vegan") return "vegan";
  if (cat === "Non-Veg") return "nonveg";
  return "packaged";
}

function renderStats() {
  const rescuedMeals = batches
    .filter((b) => b.status === "delivered")
    .reduce((sum, b) => sum + Number(b.servings || 0), 0);
  const availableCount = batches.filter((b) => b.status === "available").length;
  const claimedCount = batches.filter((b) => b.status === "claimed").length;
  // Approx. 0.45 kg CO2 prevented per rescued meal
  const co2 = (rescuedMeals * 0.45).toFixed(1);

  document.getElementById("statMeals").textContent = rescuedMeals;
  document.getElementById("statAvailable").textContent = availableCount;
  document.getElementById("statClaimed").textContent = claimedCount;
  document.getElementById("statCo2").textContent = `${co2} kg`;
}

function renderDonorPanel() {
  const container = document.getElementById("donorList");
  document.getElementById("donorCount").textContent = batches.length;

  if (!batches.length) {
    container.innerHTML = `<div class="empty-state">No food batches posted yet. Use the form above to list surplus food.</div>`;
    return;
  }

  container.innerHTML = batches
    .map((b) => {
      const statusLabel =
        b.status === "available"
          ? "Available"
          : b.status === "claimed"
          ? "Claimed - Awaiting Pickup"
          : "Delivered";

      let actionHtml = `<span class="otp-box">Pickup OTP: ${b.otp}</span>`;
      if (b.status === "claimed") {
        actionHtml += `<button class="btn-sm btn-deliver" onclick="verifyAndDeliver('${b.id}')">Verify OTP &amp; Mark Delivered</button>`;
      } else if (b.status === "available") {
        actionHtml += `<button class="btn-sm btn-remove" onclick="removeBatch('${b.id}')">Cancel Post</button>`;
      }

      return `
        <article class="food-card status-${b.status}">
          <div class="food-top">
            <div class="food-title">${b.donorName} &bull; ${b.servings} meals</div>
            <div class="badges">
              <span class="badge">${b.donorType}</span>
              <span class="badge ${categoryBadgeClass(b.category)}">${b.category}</span>
              <span class="badge ${b.status}">${statusLabel}</span>
            </div>
          </div>
          <div>${b.items}</div>
          <div class="food-meta">
            <span>Area: ${b.location}</span>
            <span>Window: ${formatRemaining(b.expiresAt)}</span>
            ${b.claimedBy ? `<span>Claimed by: <strong>${b.claimedBy}</strong></span>` : ""}
          </div>
          <div class="food-actions">${actionHtml}</div>
        </article>
      `;
    })
    .join("");
}

function renderNgoPanel() {
  const filter = document.getElementById("ngoFilter").value;
  const activeNgo = document.getElementById("ngoSelect").value;

  const available = batches.filter((b) => {
    if (b.status !== "available") return false;
    if (filter === "Veg") return b.category === "Veg" || b.category === "Vegan";
    if (filter === "Packaged") return b.category === "Packaged";
    if (filter === "URGENT") return b.expiresAt - Date.now() <= 3 * 3600 * 1000;
    return true;
  });

  const claimed = batches.filter(
    (b) => (b.status === "claimed" || b.status === "delivered") && b.claimedBy === activeNgo
  );

  document.getElementById("availableCount").textContent = available.length;
  document.getElementById("claimedCount").textContent = claimed.length;

  const availEl = document.getElementById("ngoAvailableList");
  if (!available.length) {
    availEl.innerHTML = `<div class="empty-state">No matching surplus food available right now.</div>`;
  } else {
    availEl.innerHTML = available
      .map(
        (b) => `
      <article class="food-card status-available">
        <div class="food-top">
          <div class="food-title">${b.items}</div>
          <div class="badges">
            <span class="badge ${categoryBadgeClass(b.category)}">${b.category}</span>
            <span class="badge">${b.servings} meals</span>
          </div>
        </div>
        <div class="food-meta">
          <span>From: <strong>${b.donorName}</strong> (${b.donorType})</span>
          <span>${b.location} (${b.distanceKm} km)</span>
          <span>${formatRemaining(b.expiresAt)}</span>
        </div>
        <div class="food-actions">
          <span style="font-size:12px;color:#475569;">Contact: ${b.phone}</span>
          <button class="btn-sm btn-claim" onclick="claimBatch('${b.id}')">Claim Food</button>
        </div>
      </article>
    `
      )
      .join("");
  }

  const claimedEl = document.getElementById("ngoClaimedList");
  if (!claimed.length) {
    claimedEl.innerHTML = `<div class="empty-state">No claimed pickups for ${activeNgo} yet.</div>`;
  } else {
    claimedEl.innerHTML = claimed
      .map(
        (b) => `
      <article class="food-card status-${b.status}">
        <div class="food-top">
          <div class="food-title">${b.donorName} &bull; ${b.servings} meals</div>
          <span class="badge ${b.status}">${b.status === "claimed" ? "Ready for Pickup" : "Delivered"}</span>
        </div>
        <div>${b.items}</div>
        <div class="food-meta">
          <span>Pickup: ${b.location}</span>
          <span>Phone: ${b.phone}</span>
        </div>
        <div class="food-actions">
          <span class="otp-box">Show OTP to Donor: ${b.otp}</span>
          ${
            b.status === "claimed"
              ? `<button class="btn-sm btn-deliver" onclick="verifyAndDeliver('${b.id}')">Confirm Delivery</button>`
              : `<span style="font-size:12px;color:#15803d;font-weight:700;">Handover Complete</span>`
          }
        </div>
      </article>
    `
      )
      .join("");
  }
}

function renderAll() {
  renderStats();
  renderDonorPanel();
  renderNgoPanel();
}

window.claimBatch = function (id) {
  const ngo = document.getElementById("ngoSelect").value;
  const batch = batches.find((b) => b.id === id);
  if (!batch || batch.status !== "available") {
    showToast("Batch already claimed by another NGO.");
    renderAll();
    return;
  }
  batch.status = "claimed";
  batch.claimedBy = ngo;
  saveBatches();
  renderAll();
  showToast(`Claimed ${batch.servings} meals for ${ngo}!`);
};

window.verifyAndDeliver = function (id) {
  const batch = batches.find((b) => b.id === id);
  if (!batch || batch.status !== "claimed") return;
  batch.status = "delivered";
  saveBatches();
  renderAll();
  showToast(`OTP ${batch.otp} verified! ${batch.servings} meals marked delivered.`);
};

window.removeBatch = function (id) {
  batches = batches.filter((b) => b.id !== id);
  saveBatches();
  renderAll();
  showToast("Surplus food post cancelled.");
};

document.getElementById("donorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const ttlHrs = Number(document.getElementById("ttlHours").value);
  const newBatch = {
    id: "SP-" + Math.floor(100 + Math.random() * 900),
    donorType: document.getElementById("donorType").value,
    donorName: document.getElementById("donorName").value.trim(),
    location: document.getElementById("donorLocation").value.trim(),
    phone: document.getElementById("donorPhone").value.trim(),
    items: document.getElementById("foodItems").value.trim(),
    category: document.getElementById("foodCategory").value,
    servings: Number(document.getElementById("servings").value),
    distanceKm: Number((0.8 + Math.random() * 5.2).toFixed(1)),
    expiresAt: Date.now() + ttlHrs * 3600 * 1000,
    status: "available",
    claimedBy: null,
    otp: String(Math.floor(1000 + Math.random() * 9000)),
  };

  batches.unshift(newBatch);
  saveBatches();
  renderAll();
  e.target.reset();
  document.getElementById("servings").value = 40;
  document.getElementById("ttlHours").value = 4;
  document.getElementById("hygieneConfirm").checked = true;
  showToast(`Posted ${newBatch.servings} meals! Visible in NGO Panel.`);
});

document.getElementById("ngoFilter").addEventListener("change", renderNgoPanel);
document.getElementById("ngoSelect").addEventListener("change", renderNgoPanel);

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  batches = createInitialBatches();
  saveBatches();
  renderAll();
  showToast("Demo data reset.");
});

setInterval(renderAll, 30000);
renderAll();
