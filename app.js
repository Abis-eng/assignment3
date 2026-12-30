const technicians = [
  { id: "maya-chen", name: "Maya Chen", initials: "MC", specialty: "Phone & tablet", detail: "Mobile device specialist", rating: "4.9", reviews: 128, price: "$45", tags: ["Screen repair", "Battery"], photo: "photo-one", avatar: "avatar-pink" },
  { id: "ethan-brooks", name: "Ethan Brooks", initials: "EB", specialty: "Computer & laptop", detail: "Computer repair expert", rating: "4.8", reviews: 96, price: "$55", tags: ["Mac & PC", "Data recovery"], photo: "photo-two", avatar: "avatar-blue" },
  { id: "sofia-patel", name: "Sofia Patel", initials: "SP", specialty: "Phone & tablet", detail: "Apple-certified technician", rating: "5.0", reviews: 204, price: "$50", tags: ["iPhone", "iPad"], photo: "photo-three", avatar: "avatar-green" },
  { id: "noah-williams", name: "Noah Williams", initials: "NW", specialty: "Game console", detail: "Console & hardware pro", rating: "4.9", reviews: 87, price: "$60", tags: ["Consoles", "Hardware"], photo: "photo-four", avatar: "avatar-pink" },
  { id: "olivia-martin", name: "Olivia Martin", initials: "OM", specialty: "Computer & laptop", detail: "Laptop & data specialist", rating: "4.8", reviews: 115, price: "$50", tags: ["Laptop", "Diagnostics"], photo: "photo-five", avatar: "avatar-yellow" },
  { id: "liam-chen", name: "Liam Chen", initials: "LC", specialty: "Phone & tablet", detail: "Mobile repair specialist", rating: "4.9", reviews: 73, price: "$45", tags: ["Android", "Water damage"], photo: "photo-six", avatar: "avatar-violet" },
];

const initialRepairs = [
  { id: "FX-2048", device: "MacBook Pro 14”", model: "M2 · 2022", type: "Laptop", issue: "Battery replacement", technicianId: "ethan-brooks", date: "2027-01-04", service: "In-store visit", address: "2418 Market St, San Francisco, CA", status: "In progress", details: "" },
  { id: "FX-1982", device: "iPhone 14 Pro", model: "256 GB · Space Black", type: "Smartphone", issue: "Cracked screen", technicianId: "maya-chen", date: "2027-01-08", service: "At-home service", address: "2418 Market St, San Francisco, CA", status: "Confirmed", details: "" },
  { id: "FX-1845", device: "iPad Air", model: "5th Gen · Wi-Fi", type: "Tablet", issue: "Charging port repair", technicianId: "sofia-patel", date: "2026-12-10", service: "In-store visit", address: "2418 Market St, San Francisco, CA", status: "Completed", details: "" },
];

const STORAGE_KEY = "fixly-repairs-v1";
const iconByDevice = { Smartphone: "▯", Tablet: "▣", Laptop: "▱", "Desktop computer": "▰", "Game console": "▣", "Other device": "◈" };
let repairs = loadRepairs();
let activeRepairFilter = "all";
let toastTimer;

function loadRepairs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialRepairs.map((repair) => ({ ...repair }));
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved repair data has an invalid format.");
    return parsed;
  } catch (error) {
    console.error("Could not load saved repairs.", error);
    return initialRepairs.map((repair) => ({ ...repair }));
  }
}

function saveRepairs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repairs));
    return true;
  } catch (error) {
    console.error("Could not save repairs.", error);
    showToast("Your booking could not be saved in this browser. Check your storage settings.");
    return false;
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function getTechnician(id) {
  return technicians.find((technician) => technician.id === id) || technicians[0];
}

function formatDate(value) {
  if (!value) return "Date to be confirmed";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function statusClass(status) {
  if (status === "Completed") return "status-completed";
  if (status === "Confirmed") return "status-confirmed";
  if (status === "Cancelled") return "status-cancelled";
  return "";
}

function statusLabel(status) {
  return status === "In progress" ? "In progress" : status;
}

function technicianCard(technician) {
  return `<article class="technician-card">
    <div class="technician-card-top">
      <div class="tech-photo ${technician.photo}">${technician.initials}</div>
      <div class="tech-name"><strong>${escapeHtml(technician.name)}<span class="verified" title="Verified technician">✓</span></strong><span>${escapeHtml(technician.detail)}</span></div>
    </div>
    <div class="tech-rating"><span class="star">★</span> <strong>${technician.rating}</strong> <span>(${technician.reviews} reviews)</span></div>
    <div class="tech-tags">${technician.tags.map((tag) => `<span class="tech-tag">${escapeHtml(tag)}</span>`).join("")}</div>
    <div class="tech-card-bottom"><span class="tech-price">Starting at <strong>${technician.price}</strong></span><button class="repair-open-button" data-book-technician="${technician.id}">Book now <span aria-hidden="true">→</span></button></div>
  </article>`;
}

function repairCard(repair, detailed = false) {
  const technician = getTechnician(repair.technicianId);
  const deviceType = repair.type || "Other device";
  return `<article class="upcoming-card">
    <div class="repair-device">
      <div class="device-icon ${deviceType === "Laptop" ? "laptop" : deviceType === "Tablet" ? "tablet" : ""}">${iconByDevice[deviceType] || "◈"}</div>
      <div class="repair-device-copy"><strong>${escapeHtml(repair.device)}</strong><span>${escapeHtml(repair.issue)}${repair.id ? ` · ${escapeHtml(repair.id)}` : ""}</span></div>
    </div>
    <div class="repair-meta"><span class="repair-meta-label">${detailed ? "APPOINTMENT" : "DATE & TIME"}</span><strong>${formatDate(repair.date)}</strong><span>${escapeHtml(repair.service || "Service details to be confirmed")}</span></div>
    <div class="repair-meta"><span class="repair-meta-label">TECHNICIAN</span><div class="technician-mini"><div class="tech-avatar ${technician.avatar}">${technician.initials}</div><div class="repair-device-copy"><strong>${escapeHtml(technician.name)}</strong><span>★ ${technician.rating} · Verified</span></div></div></div>
    ${detailed ? `<div class="repair-meta"><span class="repair-meta-label">STATUS</span><span class="status-badge ${statusClass(repair.status)}">${statusLabel(repair.status)}</span></div>` : `<span class="status-badge ${statusClass(repair.status)}">${statusLabel(repair.status)}</span>`}
    ${detailed ? `<button class="repair-open-button" data-repair-details="${escapeHtml(repair.id)}">Details</button>` : ""}
  </article>`;
}

function renderStats() {
  const active = repairs.filter((repair) => ["Confirmed", "In progress"].includes(repair.status)).length;
  const completed = repairs.filter((repair) => repair.status === "Completed").length;
  document.querySelector("#all-repairs-stat").textContent = String(repairs.length).padStart(2, "0");
  document.querySelector("#active-repairs-stat").textContent = String(active).padStart(2, "0");
  document.querySelector("#completed-repairs-stat").textContent = String(completed).padStart(2, "0");
  document.querySelector("#repair-count").textContent = String(active);
}

function renderUpcoming() {
  const container = document.querySelector("#upcoming-repair");
  const upcoming = repairs
    .filter((repair) => ["Confirmed", "In progress"].includes(repair.status))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  container.innerHTML = upcoming
    ? repairCard(upcoming)
    : `<div class="repair-empty"><strong>You’re all caught up</strong><p>No upcoming repairs. Your devices are looking good.</p><button class="button button-primary" data-open-booking>Book a repair</button></div>`;
}

function renderRepairs() {
  const visible = repairs
    .filter((repair) => activeRepairFilter === "all"
      || (activeRepairFilter === "active" && ["Confirmed", "In progress"].includes(repair.status))
      || (activeRepairFilter === "completed" && repair.status === "Completed"))
    .sort((a, b) => b.date.localeCompare(a.date));
  document.querySelector("#repair-list").innerHTML = visible.length
    ? visible.map((repair) => repairCard(repair, true)).join("")
    : `<div class="repair-empty"><strong>No repairs here yet</strong><p>When you book a repair, you can follow its progress here.</p><button class="button button-primary" data-open-booking>Book a repair</button></div>`;
}

function renderDirectory() {
  const query = document.querySelector("#technician-search").value.trim().toLowerCase();
  const specialty = document.querySelector("#specialty-filter").value;
  const matches = technicians.filter((technician) => {
    const matchesText = `${technician.name} ${technician.detail} ${technician.specialty} ${technician.tags.join(" ")}`.toLowerCase().includes(query);
    return matchesText && (specialty === "all" || technician.specialty === specialty);
  });
  document.querySelector("#technician-directory").innerHTML = matches.length
    ? matches.map(technicianCard).join("")
    : `<div class="no-results">No technicians match your search. Try another name or specialty.</div>`;
  document.querySelector("#technician-result-count").textContent = `${matches.length} technician${matches.length === 1 ? "" : "s"}`;
}

function render() {
  document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  }).format(new Date()).toUpperCase();
  renderStats();
  renderUpcoming();
  renderRepairs();
  document.querySelector("#recommended-technicians").innerHTML = technicians.slice(0, 3).map(technicianCard).join("");
  renderDirectory();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3500);
}

function showPage(name) {
  const pages = ["overview", "technicians", "repairs"];
  if (!pages.includes(name)) return;
  document.querySelectorAll(".page-section").forEach((page) => page.classList.remove("active-page"));
  document.querySelector(`#${name}-page`).classList.add("active-page");
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === name));
  document.querySelector("#page-crumb").textContent = name === "overview" ? "Overview" : name === "technicians" ? "Find a technician" : "My repairs";
  document.querySelector("#sidebar").classList.remove("mobile-open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openBooking(technicianId) {
  const modal = document.querySelector("#booking-modal");
  const technicianSelect = document.querySelector("#booking-technician");
  technicianSelect.innerHTML = `<option value="">Choose a technician</option>${technicians.map((technician) => `<option value="${technician.id}">${escapeHtml(technician.name)} · ${escapeHtml(technician.specialty)}</option>`).join("")}`;
  if (technicianId) technicianSelect.value = technicianId;
  const dateInput = document.querySelector("#booking-date");
  dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelector("#booking-error").textContent = "";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modal.querySelector("select").focus();
}

function closeBooking() {
  const modal = document.querySelector("#booking-modal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    event.preventDefault();
    showPage(pageButton.dataset.page);
    return;
  }
  if (event.target.closest("[data-open-booking]")) {
    openBooking();
    return;
  }
  const techButton = event.target.closest("[data-book-technician]");
  if (techButton) {
    openBooking(techButton.dataset.bookTechnician);
    return;
  }
  const detailsButton = event.target.closest("[data-repair-details]");
  if (detailsButton) {
    const repair = repairs.find((item) => item.id === detailsButton.dataset.repairDetails);
    if (repair) showToast(`${repair.device}: ${repair.issue} · ${repair.address}`);
  }
});

document.querySelector("#menu-toggle").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("mobile-open");
});
document.querySelector("#close-booking").addEventListener("click", closeBooking);
document.querySelector("#booking-modal").addEventListener("click", (event) => {
  if (event.target.id === "booking-modal") closeBooking();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeBooking();
});
document.querySelector("#technician-search").addEventListener("input", renderDirectory);
document.querySelector("#specialty-filter").addEventListener("change", renderDirectory);
document.querySelector(".repair-filters").addEventListener("click", (event) => {
  const tab = event.target.closest("[data-repair-filter]");
  if (!tab) return;
  activeRepairFilter = tab.dataset.repairFilter;
  document.querySelectorAll(".filter-tab").forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected", String(selected));
  });
  renderRepairs();
});
document.querySelector("#booking-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const selectedTechnician = getTechnician(values.get("technician"));
  const repair = {
    id: `FX-${Math.floor(2000 + Math.random() * 8000)}`,
    device: `${values.get("model").trim()}`,
    model: values.get("device"),
    type: values.get("device"),
    issue: values.get("issue"),
    technicianId: selectedTechnician.id,
    date: values.get("date"),
    service: values.get("service"),
    address: values.get("address").trim(),
    details: values.get("details").trim(),
    status: "Confirmed",
  };
  repairs = [repair, ...repairs];
  if (!saveRepairs()) {
    repairs = repairs.filter((item) => item !== repair);
    render();
    document.querySelector("#booking-error").textContent = "We couldn’t save your booking. Please check browser storage and try again.";
    return;
  }
  form.reset();
  closeBooking();
  render();
  showPage("repairs");
  showToast(`Booking requested! ${selectedTechnician.name} will be in touch.`);
});

render();
