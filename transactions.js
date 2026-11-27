/* Logic tier: purchases and sales. Each one updates grain stock. */
const Transactions = {
  all() { return Store.get('transactions', []); },
  forGrain(grainId) { return this.all().filter(t => t.grainId === grainId); },

  record(d) {
    const grains = Store.get('grains', []);
    const grain = grains.find(g => g.id === d.grainId);
    if (!grain) return { ok: false, error: 'Choose a grain first.' };
    if (!(d.qty > 0)) return { ok: false, error: 'Quantity must be greater than zero.' };
    if (!(d.price > 0)) return { ok: false, error: 'Price per kg must be greater than zero.' };
    if (d.type === 'sale' && d.qty > grain.qty) {
      return { ok: false, error: 'Only ' + grain.qty + ' kg of ' + grain.name + ' in stock.' };
    }
    grain.qty += d.type === 'purchase' ? d.qty : -d.qty;
    Store.set('grains', grains);
    const list = this.all();
    list.unshift({
      id: Store.newId(), grainId: grain.id, grainName: grain.name, type: d.type,
      qty: d.qty, price: d.price, party: d.party.trim() || 'Not recorded',
      date: new Date().toISOString()
    });
    Store.set('transactions', list);
    return { ok: true };
  },

  totals() {
    let purchases = 0, sales = 0;
    this.all().forEach(t => {
      if (t.type === 'purchase') purchases += t.qty * t.price;
      else sales += t.qty * t.price;
    });
    return { purchases, sales };
  }
};
