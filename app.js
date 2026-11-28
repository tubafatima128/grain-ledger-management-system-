import { loadData, saveData, resetData, makeId } from "./storage.js";
import { transactionValue, customerBalance, customerLedger, rateForDate } from "./ledger.js";

let data = loadData();
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = value => "₨" + Number(value || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const today = () => new Date().toISOString().slice(0, 10);
let toastTimer;

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function persist(action, details) {
  data.audit.push({ id: makeId("a"), action, details, date: new Date().toISOString() });
  saveData(data);
}
function activeCustomers() { return data.customers.filter(c => c.status === "Active"); }
function grainName(id) { return data.grains.find(g => g.id === id)?.name || "—"; }

function navigate(page) {
  $$(".page").forEach(el => el.classList.toggle("active", el.id === `page-${page}`));
  $$(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.page === page));
  const names = { dashboard:"Dashboard", customers:"Customers", transactions:"Transactions", ledger:"Customer ledger", rates:"Grain & rates" };
  $("#pageTitle").textContent = names[page] || "Dashboard";
  $("#sidebar").classList.remove("open");
  renderAll();
}
$$(".nav-link").forEach(button => button.addEventListener("click", () => navigate(button.dataset.page)));
$$("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));
$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#todayLabel").textContent = new Date().toLocaleDateString("en-PK", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
$("#transactionDate").value = today();
$("#rateDate").value = today();

function renderDashboard() {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
  const monthItems = data.transactions.filter(t => t.date.startsWith(monthKey));
  const volume = monthItems.filter(t => t.type.startsWith("Grain")).reduce((sum,t) => sum + Number(t.quantity), 0);
  const balance = activeCustomers().reduce((sum,c) => sum + customerBalance(c.id, data.transactions), 0);
  $("#statCustomers").textContent = activeCustomers().length;
  $("#statTransactions").textContent = monthItems.length;
  $("#statVolume").textContent = `${volume.toLocaleString("en-PK")} kg`;
  $("#statBalance").textContent = money(balance);
  const recent = [...data.transactions].sort((a,b) => b.createdAt - a.createdAt).slice(0,6);
  $("#recentRows").innerHTML = recent.length ? recent.map(t => {
    const customer = data.customers.find(c => c.id === t.customerId);
    return `<tr><td><b>${escapeHtml(customer?.name || "Unknown")}</b></td><td>${escapeHtml(t.type)}</td><td>${escapeHtml(t.date)}</td><td class="align-right">${money(transactionValue(t))}</td></tr>`;
  }).join("") : `<tr><td colspan="4" class="empty">No transactions yet. Record your first transaction.</td></tr>`;

  const activity = Array.from({length:7}, (_, i) => {
    const date = new Date(); date.setDate(date.getDate() - (6-i));
    const key = date.toISOString().slice(0,10);
    return { key, label: date.toLocaleDateString("en-PK", {weekday:"short"}), count: data.transactions.filter(t => t.date === key).length };
  });
  const maxActivity = Math.max(1, ...activity.map(item => item.count));
  $("#activityChart").innerHTML = activity.map(item => `<div class="activity-day"><div class="activity-track"><span style="height:${Math.max(5, item.count/maxActivity*100)}%" title="${item.count} transactions"></span></div><b>${item.count}</b><small>${item.label}</small></div>`).join("");

  const leaders = activeCustomers().map(customer => ({customer, balance:customerBalance(customer.id, data.transactions)}))
    .sort((a,b) => Math.abs(b.balance)-Math.abs(a.balance)).slice(0,5);
  const maxBalance = Math.max(1, ...leaders.map(item => Math.abs(item.balance)));
  $("#balanceOverview").innerHTML = leaders.length ? leaders.map(item => `<div class="balance-item"><div class="balance-label"><b>${escapeHtml(item.customer.name)}</b><strong>${money(item.balance)}</strong></div><div class="balance-track"><span style="width:${Math.max(3,Math.abs(item.balance)/maxBalance*100)}%"></span></div></div>`).join("") : `<p class="empty">No customer balances to display.</p>`;
}

function renderCustomers() {
  const query = ($("#customerSearch").value || "").toLowerCase();
  const rows = data.customers.filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(query));
  $("#customerCount").textContent = `${rows.length} customer(s)`;
  $("#customerRows").innerHTML = rows.length ? rows.map(c => {
    const balance = customerBalance(c.id, data.transactions);
    const canArchive = c.type === "Temporary" && c.status === "Active" && Math.abs(balance) < 0.005;
    return `<tr><td><b>${escapeHtml(c.name)}</b><br><span class="muted">${escapeHtml(c.address || "No address")}</span></td><td>${escapeHtml(c.phone)}</td><td><span class="pill ${c.type === "Temporary" ? "temporary" : ""}">${c.type}</span></td><td class="align-right">${money(balance)}</td><td><span class="pill ${c.status === "Archived" ? "archived" : ""}">${c.status}</span></td><td>${canArchive ? `<button class="action-link" data-archive="${c.id}">Archive</button>` : c.status === "Archived" ? "—" : `<button class="action-link" data-ledger="${c.id}">Ledger</button>`}</td></tr>`;
  }).join("") : `<tr><td colspan="6" class="empty">No matching customers.</td></tr>`;
  $$("[data-archive]").forEach(btn => btn.addEventListener("click", () => archiveCustomer(btn.dataset.archive)));
  $$("[data-ledger]").forEach(btn => btn.addEventListener("click", () => { $("#ledgerCustomer").value = btn.dataset.ledger; navigate("ledger"); }));
}
function archiveCustomer(id) {
  const customer = data.customers.find(c => c.id === id);
  if (!customer || customer.type !== "Temporary" || Math.abs(customerBalance(id, data.transactions)) >= 0.005) {
    notify("Only temporary customers with exactly zero balance can be archived.");
    return;
  }
  customer.status = "Archived";
  persist("Customer archived", customer.name);
  renderAll(); notify("Temporary customer archived. History preserved.");
}
$("#customerSearch").addEventListener("input", renderCustomers);
$("#showCustomerForm").addEventListener("click", () => $("#customerFormPanel").classList.remove("hidden"));
$("#closeCustomerForm").addEventListener("click", () => $("#customerFormPanel").classList.add("hidden"));
$("#cancelCustomer").addEventListener("click", () => $("#customerFormPanel").classList.add("hidden"));
$("#customerForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const phone = String(form.get("phone")).trim();
  if (data.customers.some(c => c.phone === phone)) { notify("A customer with this mobile number already exists."); return; }
  const customer = { id:makeId("c"), name, phone, type:form.get("type"), address:String(form.get("address")).trim(), status:"Active" };
  data.customers.push(customer);
  persist("Customer created", name);
  event.currentTarget.reset(); $("#customerFormPanel").classList.add("hidden");
  renderAll(); notify("Customer added successfully.");
});

function populateSelects() {
  const customerOptions = activeCustomers().map(c => `<option value="${c.id}">${escapeHtml(c.name)} — ${escapeHtml(c.phone)}</option>`).join("");
  const grainOptions = data.grains.map(g => `<option value="${g.id}">${escapeHtml(g.name)}</option>`).join("");
  $("#transactionCustomer").innerHTML = `<option value="">Select customer</option>${customerOptions}`;
  $("#ledgerCustomer").innerHTML = `<option value="">Select customer</option>${customerOptions}`;
  $("#transactionGrain").innerHTML = `<option value="">Select grain</option>${grainOptions}`;
}
function updateTransactionFields() {
  const isGrain = $("#transactionType").value.startsWith("Grain");
  $("#grainFields").classList.toggle("hidden", !isGrain);
  $("#cashField").classList.toggle("hidden", isGrain);
  updatePreview();
}
function updateRateFromSelection() {
  const grain = data.grains.find(g => g.id === $("#transactionGrain").value);
  const rate = rateForDate(grain, $("#transactionDate").value || today());
  $("#transactionRate").value = rate ? rate.rate : "";
  updatePreview();
}
function updatePreview() {
  const isGrain = $("#transactionType").value.startsWith("Grain");
  const value = isGrain ? Number($("#transactionQuantity").value || 0) * Number($("#transactionRate").value || 0) : Number($("#transactionForm").elements.amount.value || 0);
  $("#transactionPreview").textContent = money(value);
}
$("#transactionType").addEventListener("change", updateTransactionFields);
$("#transactionGrain").addEventListener("change", updateRateFromSelection);
$("#transactionDate").addEventListener("change", updateRateFromSelection);
["#transactionQuantity","#transactionRate"].forEach(s => $(s).addEventListener("input", updatePreview));
$("#transactionForm").elements.amount.addEventListener("input", updatePreview);
$("#transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const type = String(form.get("type"));
  const customer = data.customers.find(c => c.id === form.get("customerId") && c.status === "Active");
  if (!customer) { notify("Please select an active customer."); return; }
  const base = { id:makeId("t"), customerId:customer.id, type, date:String(form.get("date")), note:String(form.get("note") || "").trim(), createdAt:Date.now() };
  if (type.startsWith("Grain")) {
    const grain = data.grains.find(g => g.id === form.get("grainId"));
    const quantity = Number(form.get("quantity"));
    const rate = Number(form.get("rate"));
    if (!grain || !(quantity > 0) || !(rate > 0)) { notify("Select a grain and enter positive quantity and rate."); return; }
    Object.assign(base, { grainId:grain.id, quantity, rate, value:quantity*rate });
  } else {
    const amount = Number(form.get("amount"));
    if (!(amount > 0)) { notify("Enter a positive cash amount."); return; }
    Object.assign(base, { amount, value:amount });
  }
  data.transactions.push(base);
  persist("Transaction posted", `${type} for ${customer.name}`);
  event.currentTarget.reset();
  $("#transactionDate").value = today(); $("#transactionRate").value = "";
  updateTransactionFields(); renderAll(); notify("Transaction saved. Ledger balance updated.");
});
function renderLedger() {
  const customerId = $("#ledgerCustomer").value;
  const customer = data.customers.find(c => c.id === customerId);
  const from = $("#ledgerFrom").value, to = $("#ledgerTo").value, type = $("#ledgerType").value;
  $("#ledgerName").textContent = customer?.name || "Select a customer";
  $("#ledgerBalance").textContent = customer ? money(customerBalance(customerId, data.transactions)) : money(0);
  const fullLedger = customer ? customerLedger(customerId, data.transactions) : [];
  $("#ledgerTotal").textContent = fullLedger.length;
  const visible = fullLedger.filter(t => (!from || t.date >= from) && (!to || t.date <= to) && (!type || t.type === type));
  $("#ledgerRows").innerHTML = visible.length ? visible.map(t => `<tr><td>${escapeHtml(t.date)}</td><td><b>${escapeHtml(t.type)}</b></td><td>${escapeHtml(t.grainId ? grainName(t.grainId) : (t.note || "Cash"))}</td><td>${t.quantity ? `${Number(t.quantity).toLocaleString()} kg` : "—"}</td><td class="align-right">${money(t.value)}</td><td class="align-right">${money(t.runningBalance)}</td></tr>`).join("") : `<tr><td colspan="6" class="empty">${customer ? "No transactions match this selection." : "Select a customer to view the ledger."}</td></tr>`;
}
["#ledgerCustomer","#ledgerFrom","#ledgerTo","#ledgerType"].forEach(s => $(s).addEventListener("change", renderLedger));

$("#showGrainForm").addEventListener("click", () => $("#grainFormPanel").classList.remove("hidden"));
$("#closeGrainForm").addEventListener("click", () => $("#grainFormPanel").classList.add("hidden"));
$("#cancelGrain").addEventListener("click", () => $("#grainFormPanel").classList.add("hidden"));
$("#grainForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const rate = Number(form.get("rate"));
  const effectiveDate = String(form.get("effectiveDate"));
  if (data.grains.some(g => g.name.toLowerCase() === name.toLowerCase())) { notify("This grain type already exists."); return; }
  if (!(rate > 0) || !effectiveDate) { notify("Enter a valid positive rate and effective date."); return; }
  data.grains.push({ id:makeId("g"), name, rates:[{ rate, effectiveDate }] });
  persist("Grain type created", `${name}: ${money(rate)}/kg`);
  event.currentTarget.reset(); $("#rateDate").value = today(); $("#grainFormPanel").classList.add("hidden");
  renderAll(); notify("Grain type added.");
});
function renderRates() {
  $("#grainRows").innerHTML = data.grains.length ? data.grains.map(g => {
    const current = rateForDate(g, today());
    const history = [...g.rates].sort((a,b) => b.effectiveDate.localeCompare(a.effectiveDate));
    return `<tr><td><b>${escapeHtml(g.name)}</b></td><td>${current ? money(current.rate) : "No active rate"}</td><td>${current?.effectiveDate || "—"}</td><td>${history.map(r => `${escapeHtml(r.effectiveDate)}: ${money(r.rate)}`).join("<br>")}</td></tr>`;
  }).join("") : `<tr><td colspan="4" class="empty">No grain types yet.</td></tr>`;
}
function renderAll() {
  populateSelects();
  renderDashboard(); renderCustomers(); renderLedger(); renderRates();
}
$("#resetDemo").addEventListener("click", () => {
  if (!confirm("Reset all GrainLedger data in this browser to the original demo records?")) return;
  data = resetData(); renderAll(); notify("Demo data reset.");
});
updateTransactionFields();
renderAll();
