/***********************************************
 * MODERN CRM SCRIPT - Enhanced UI/UX Version
 ***********************************************/

/* ---------- Supabase config ---------- */
const SUPABASE_URL = "https://erabbaphqueanoddsoqh.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyYWJiYXBocXVlYW5vZGRzb3FoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM4NDQ5MTMsImV4cCI6MjA1OTQyMDkxM30._o0s404jR_FrJcEEC-7kQIuV-9T2leBe1QfUhXpcmG4";

const BUYER_TABLE = "callproperty";
const SELLER_TABLE = "sellers";
const RENT_TABLE = "rentinfo";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

/* ---------- Bootstrap Modals ---------- */
const buyerModal = new bootstrap.Modal($("buyerModal"));
const sellerModal = new bootstrap.Modal($("sellerModal"));
const rentModal = new bootstrap.Modal($("rentModal"));
const confirmDeleteModal = new bootstrap.Modal($("confirmDeleteModal"));

let deleteContext = null;

/* =====================================================
   PAGE SWITCHING
===================================================== */
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(n => n.classList.remove("active"));
  $(id).classList.add("active");
}

document.querySelectorAll("[data-target]").forEach(el => {
  el.addEventListener("click", () => {
    showPage(el.dataset.target);
    el.classList.add("active");
  });
});

/* =====================================================
   LOADING OVERLAY
===================================================== */
function showLoading() {
  $("loadingOverlay").classList.add("active");
}

function hideLoading() {
  $("loadingOverlay").classList.remove("active");
}

/* =====================================================
   ADD BUTTONS
===================================================== */
$("btnOpenAddBuyer").addEventListener("click", () => {
  $("buyerForm").reset();
  $("buyerRecordId").value = "";
  $("buyerModalTitle").innerText = "Add Buyer";
  buyerModal.show();
});

$("btnOpenAddSeller").addEventListener("click", () => {
  $("sellerForm").reset();
  $("sellerRecordId").value = "";
  $("sellerModalTitle").innerText = "Add Seller";
  sellerModal.show();
});

$("btnOpenAddRent").addEventListener("click", () => {
  $("rentForm").reset();
  $("rentEditId").value = "";
  $("rentModalTitle").innerText = "Add Renter";
  rentModal.show();
});

/* =====================================================
   BUYERS
===================================================== */
async function fetchBuyerData(filter = "") {
  const tbody = $("buyer-table-body");
  tbody.innerHTML = "<tr><td colspan='10' class='text-center'><i class='fas fa-spinner fa-spin'></i> Loading...</td></tr>";

  try {
    const { data, error } = await sb.from(BUYER_TABLE).select("*").order("id", { ascending: false });

    if (error) throw error;

    tbody.innerHTML = "";

    const filtered = data.filter(r => JSON.stringify(r).toLowerCase().includes(filter));

    if (filtered.length === 0) {
      tbody.innerHTML = "<tr><td colspan='10' class='text-center text-muted'>No buyers found</td></tr>";
      return;
    }

    filtered.forEach(r => {
      const statusClass = r.status?.toLowerCase().replace(/\s/g, '-') || 'new';
      tbody.innerHTML += `
        <tr>
          <td><strong>${r.name || ""}</strong></td>
          <td>${r.phone || ""}</td>
          <td>${r.email || ""}</td>
          <td>${r.location || ""}</td>
          <td>${r.property || ""}</td>
          <td>${r.source || ""}</td>
          <td>${r.followup || ""}</td>
          <td><span class="status-badge status-${statusClass}">${r.status || ""}</span></td>
          <td>${r.notes || ""}</td>
          <td>
            <button class="btn-sm-modern btn-success-modern btn-wa" data-phone="${r.phone}" data-name="${r.name}" title="WhatsApp">
              <i class="fab fa-whatsapp"></i>
            </button>
            <button class="btn-sm-modern btn-info-modern btn-edit-buyer" data-id="${r.id}" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-sm-modern btn-danger-modern btn-delete-buyer" data-id="${r.id}" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>`;
    });
  } catch (error) {
    tbody.innerHTML = "<tr><td colspan='10' class='text-center text-danger'>Error loading data</td></tr>";
    console.error(error);
  }
}

$("buyerForm").addEventListener("submit", async e => {
  e.preventDefault();
  showLoading();

  const id = $("buyerRecordId").value;

  const payload = {
    name: $("buyer_name").value,
    phone: $("buyer_phone").value,
    email: $("buyer_email").value,
    location: $("buyer_location").value,
    property: $("buyer_property").value,
    source: $("buyer_source").value,
    followup: $("buyer_followUp").value || null,
    status: $("buyer_status").value,
    notes: $("buyer_notes").value
  };

  try {
    if (id) {
      await sb.from(BUYER_TABLE).update(payload).eq("id", id);
    } else {
      await sb.from(BUYER_TABLE).insert([payload]);
    }

    buyerModal.hide();
    await fetchBuyerData();
  } catch (error) {
    alert("Error saving buyer: " + error.message);
  } finally {
    hideLoading();
  }
});

// Edit buyer
document.addEventListener("click", async e => {
  if (e.target.closest(".btn-edit-buyer")) {
    const btn = e.target.closest(".btn-edit-buyer");
    const id = btn.dataset.id;

    showLoading();
    const { data } = await sb.from(BUYER_TABLE).select("*").eq("id", id).single();
    hideLoading();

    if (data) {
      $("buyerRecordId").value = data.id;
      $("buyer_name").value = data.name || "";
      $("buyer_phone").value = data.phone || "";
      $("buyer_email").value = data.email || "";
      $("buyer_location").value = data.location || "";
      $("buyer_property").value = data.property || "";
      $("buyer_source").value = data.source || "";
      $("buyer_followUp").value = data.followup || "";
      $("buyer_status").value = data.status || "New";
      $("buyer_notes").value = data.notes || "";
      $("buyerModalTitle").innerText = "Edit Buyer";
      buyerModal.show();
    }
  }
});

/* =====================================================
   SELLERS
===================================================== */
async function fetchSellerData(filter = "") {
  const tbody = $("seller-table-body");
  tbody.innerHTML = "<tr><td colspan='10' class='text-center'><i class='fas fa-spinner fa-spin'></i> Loading...</td></tr>";

  try {
    const { data, error } = await sb.from(SELLER_TABLE).select("*").order("id", { ascending: false });

    if (error) throw error;

    tbody.innerHTML = "";

    const filtered = data.filter(r => JSON.stringify(r).toLowerCase().includes(filter));

    if (filtered.length === 0) {
      tbody.innerHTML = "<tr><td colspan='10' class='text-center text-muted'>No sellers found</td></tr>";
      return;
    }

    filtered.forEach(r => {
      const statusClass = r.status?.toLowerCase().replace(/\s/g, '-') || 'new';
      tbody.innerHTML += `
        <tr>
          <td><strong>${r.name || ""}</strong></td>
          <td>${r.phone || ""}</td>
          <td>${r.email || ""}</td>
          <td>${r.location || ""}</td>
          <td>${r.property || ""}</td>
          <td>${r.source || ""}</td>
          <td>${r.followup || ""}</td>
          <td><span class="status-badge status-${statusClass}">${r.status || ""}</span></td>
          <td>${r.notes || ""}</td>
          <td>
            <button class="btn-sm-modern btn-success-modern btn-wa" data-phone="${r.phone}" data-name="${r.name}" title="WhatsApp">
              <i class="fab fa-whatsapp"></i>
            </button>
            <button class="btn-sm-modern btn-info-modern btn-edit-seller" data-id="${r.id}" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-sm-modern btn-danger-modern btn-delete-seller" data-id="${r.id}" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>`;
    });
  } catch (error) {
    tbody.innerHTML = "<tr><td colspan='10' class='text-center text-danger'>Error loading data</td></tr>";
    console.error(error);
  }
}

$("sellerForm").addEventListener("submit", async e => {
  e.preventDefault();
  showLoading();

  const id = $("sellerRecordId").value;

  const payload = {
    name: $("seller_name").value,
    phone: $("seller_phone").value,
    email: $("seller_email").value,
    location: $("seller_location").value,
    property: $("seller_property").value,
    source: $("seller_source").value,
    followup: $("seller_followUp").value || null,
    status: $("seller_status").value,
    notes: $("seller_notes").value
  };

  try {
    if (id) {
      await sb.from(SELLER_TABLE).update(payload).eq("id", id);
    } else {
      await sb.from(SELLER_TABLE).insert([payload]);
    }

    sellerModal.hide();
    await fetchSellerData();
  } catch (error) {
    alert("Error saving seller: " + error.message);
  } finally {
    hideLoading();
  }
});

// Edit seller
document.addEventListener("click", async e => {
  if (e.target.closest(".btn-edit-seller")) {
    const btn = e.target.closest(".btn-edit-seller");
    const id = btn.dataset.id;

    showLoading();
    const { data } = await sb.from(SELLER_TABLE).select("*").eq("id", id).single();
    hideLoading();

    if (data) {
      $("sellerRecordId").value = data.id;
      $("seller_name").value = data.name || "";
      $("seller_phone").value = data.phone || "";
      $("seller_email").value = data.email || "";
      $("seller_location").value = data.location || "";
      $("seller_property").value = data.property || "";
      $("seller_source").value = data.source || "";
      $("seller_followUp").value = data.followup || "";
      $("seller_status").value = data.status || "New";
      $("seller_notes").value = data.notes || "";
      $("sellerModalTitle").innerText = "Edit Seller";
      sellerModal.show();
    }
  }
});

/* =====================================================
   RENT
===================================================== */
async function fetchRentData(filter = "") {
  const tbody = $("rent-table-body");
  tbody.innerHTML = "<tr><td colspan='8' class='text-center'><i class='fas fa-spinner fa-spin'></i> Loading...</td></tr>";

  try {
    const { data, error } = await sb.from(RENT_TABLE).select("*").order("id", { ascending: false });

    if (error) throw error;

    tbody.innerHTML = "";

    const filtered = data.filter(r => JSON.stringify(r).toLowerCase().includes(filter));

    if (filtered.length === 0) {
      tbody.innerHTML = "<tr><td colspan='8' class='text-center text-muted'>No renters found</td></tr>";
      return;
    }

    filtered.forEach(r => {
      tbody.innerHTML += `
        <tr>
          <td><strong>${r.tenant_name || ""}</strong></td>
          <td>${r.property_address || ""}</td>
          <td>RM ${r.monthly_rent || ""}</td>
          <td>${r.due_date || ""}</td>
          <td>${r.tenant_contact || ""}</td>
          <td><span class="status-badge status-active">${r.status || "Active"}</span></td>
          <td>${r.attachment_url ? `<a href="${r.attachment_url}" target="_blank" class="btn-sm-modern btn-info-modern"><i class="fas fa-file"></i></a>` : "-"}</td>
          <td>
            <button class="btn-sm-modern btn-info-modern btn-edit-rent" data-id="${r.id}" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-sm-modern btn-danger-modern btn-delete-rent" data-id="${r.id}" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>`;
    });
  } catch (error) {
    tbody.innerHTML = "<tr><td colspan='8' class='text-center text-danger'>Error loading data</td></tr>";
    console.error(error);
  }
}

$("rentForm").addEventListener("submit", async e => {
  e.preventDefault();
  showLoading();

  const id = $("rentEditId").value;

  const payload = {
    tenant_name: $("tenantName").value,
    property_address: $("propertyAddress").value,
    monthly_rent: $("monthlyRent").value,
    due_date: $("rentDueDate").value,
    tenant_contact: $("tenantContact").value,
    status: "Active"
  };

  try {
    if (id) {
      await sb.from(RENT_TABLE).update(payload).eq("id", id);
    } else {
      await sb.from(RENT_TABLE).insert([payload]);
    }

    rentModal.hide();
    await fetchRentData();
  } catch (error) {
    alert("Error saving renter: " + error.message);
  } finally {
    hideLoading();
  }
});

// Edit rent
document.addEventListener("click", async e => {
  if (e.target.closest(".btn-edit-rent")) {
    const btn = e.target.closest(".btn-edit-rent");
    const id = btn.dataset.id;

    showLoading();
    const { data } = await sb.from(RENT_TABLE).select("*").eq("id", id).single();
    hideLoading();

    if (data) {
      $("rentEditId").value = data.id;
      $("tenantName").value = data.tenant_name || "";
      $("propertyAddress").value = data.property_address || "";
      $("monthlyRent").value = data.monthly_rent || "";
      $("rentDueDate").value = data.due_date || "";
      $("tenantContact").value = data.tenant_contact || "";
      $("rentModalTitle").innerText = "Edit Renter";
      rentModal.show();
    }
  }
});

/* =====================================================
   GLOBAL ACTIONS
===================================================== */
document.addEventListener("click", e => {
  if (e.target.closest(".btn-wa")) {
    const btn = e.target.closest(".btn-wa");
    const p = btn.dataset.phone?.replace(/\D/g, "");
    const n = btn.dataset.name || "Client";
    window.open(`https://wa.me/60${p}?text=${encodeURIComponent(`Hi ${n}, this is Theenesh from Nesh Property 👋`)}`);
  }

  if (e.target.closest(".btn-delete-buyer")) {
    const btn = e.target.closest(".btn-delete-buyer");
    deleteContext = { table: BUYER_TABLE, id: btn.dataset.id };
    confirmDeleteModal.show();
  }

  if (e.target.closest(".btn-delete-seller")) {
    const btn = e.target.closest(".btn-delete-seller");
    deleteContext = { table: SELLER_TABLE, id: btn.dataset.id };
    confirmDeleteModal.show();
  }

  if (e.target.closest(".btn-delete-rent")) {
    const btn = e.target.closest(".btn-delete-rent");
    deleteContext = { table: RENT_TABLE, id: btn.dataset.id };
    confirmDeleteModal.show();
  }
});

$("confirmDeleteBtn").addEventListener("click", async () => {
  showLoading();
  try {
    await sb.from(deleteContext.table).delete().eq("id", deleteContext.id);
    confirmDeleteModal.hide();
    await fetchBuyerData();
    await fetchSellerData();
    await fetchRentData();
  } catch (error) {
    alert("Error deleting record: " + error.message);
  } finally {
    hideLoading();
  }
});

/* =====================================================
   SEARCH
===================================================== */
$("searchBuyer").addEventListener("input", e => fetchBuyerData(e.target.value.toLowerCase()));
$("searchSeller").addEventListener("input", e => fetchSellerData(e.target.value.toLowerCase()));
$("searchRent").addEventListener("input", e => fetchRentData(e.target.value.toLowerCase()));

/* =====================================================
   INIT
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
  showPage("buyerPage");
  fetchBuyerData();
  fetchSellerData();
  fetchRentData();
});

