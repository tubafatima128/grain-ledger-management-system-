/* Presentation tier helpers: all DOM rendering lives here. */
const UI = {
  $(id) { return document.getElementById(id); },
  esc(text) { const d = document.createElement('div'); d.textContent = text; return d.innerHTML; },
  money(n) { return 'Rs ' + Math.round(n).toLocaleString('en-PK'); },
  date(iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); },

  toast(message) {
    const el = this.$('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  },

  showView(name) {
    ['dashboard', 'inventory', 'transactions'].forEach(v => this.$('view-' + v).classList.toggle('hidden', v !== name));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    if (name === 'dashboard') this.renderDashboard();
    if (name === 'inventory') this.renderInventory();
    if (name === 'transactions') this.renderTransactions();
  },

  renderDashboard() {
    const grains = Inventory.all();
    const totals = Transactions.totals();
    const kg = grains.reduce((s, g) => s + g.qty, 0);
    const value = grains.reduce((s, g) => s + g.qty * g.price, 0);
    const stat = (label, val) => '<div class="stat"><span class="muted">' + label + '</span><strong>' + val + '</strong></div>';
    this.$('stats').innerHTML = stat('Grain in stock', kg.toLocaleString() + ' kg') + stat('Stock value', this.money(value)) +
      stat('Total purchases', this.money(totals.purchases)) + stat('Total sales', this.money(totals.sales));

    const low = grains.filter(g => g.qty <= g.reorder);
    this.$('low-stock').innerHTML = low.length
      ? low.map(g => '<li><span>' + this.esc(g.name) + '</span><span>' + g.qty + ' kg left</span></li>').join('')
      : '<li class="muted">Every grain is above its reorder level.</li>';

    const recent = Transactions.all().slice(0, 5);
    this.$('recent').innerHTML = recent.length
      ? recent.map(t => '<li><span>' + (t.type === 'sale' ? 'Sold ' : 'Bought ') + t.qty + ' kg ' + this.esc(t.grainName) +
          '</span><span>' + this.money(t.qty * t.price) + '</span></li>').join('')
      : '<li class="muted">No transactions yet. Record your first one.</li>';
  },

  renderInventory() {
    const grains = Inventory.all();
    this.$('inventory-body').innerHTML = grains.length
      ? grains.map(g => '<tr><td>' + this.esc(g.name) + '</td><td>' + g.qty + '</td><td>' + this.money(g.price) + '</td><td>' + g.reorder +
          '</td><td><button class="btn secondary small" data-action="edit" data-id="' + g.id + '">Edit</button>' +
          '<button class="btn danger small" data-action="delete" data-id="' + g.id + '">Delete</button></td></tr>').join('')
      : '<tr><td colspan="5" class="empty">No grain yet. Add your first grain above.</td></tr>';
  },

  renderTransactions() {
    const grains = Inventory.all();
    this.$('txn-grain').innerHTML = grains.map(g => '<option value="' + g.id + '">' + this.esc(g.name) + ' (' + g.qty + ' kg)</option>').join('');
    const txns = Transactions.all();
    this.$('txn-body').innerHTML = txns.length
      ? txns.map(t => '<tr><td>' + this.date(t.date) + '</td><td><span class="badge ' + t.type + '">' + t.type + '</span></td><td>' +
          this.esc(t.grainName) + '</td><td>' + t.qty + '</td><td>' + this.money(t.qty * t.price) + '</td><td>' + this.esc(t.party) + '</td></tr>').join('')
      : '<tr><td colspan="6" class="empty">No transactions yet. Record a purchase or sale above.</td></tr>';
  },

  fillGrainForm(g) {
    this.$('grain-id').value = g ? g.id : '';
    this.$('grain-name').value = g ? g.name : '';
    this.$('grain-qty').value = g ? g.qty : '';
    this.$('grain-price').value = g ? g.price : '';
    this.$('grain-reorder').value = g ? g.reorder : '';
    this.$('grain-submit').textContent = g ? 'Save changes' : 'Add grain';
    this.$('grain-cancel').classList.toggle('hidden', !g);
    this.$('grain-error').textContent = '';
  }
};
