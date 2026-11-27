/* Logic tier: grain stock records. */
const Inventory = {
  all() { return Store.get('grains', []); },
  find(id) { return this.all().find(g => g.id === id); },

  validate(d) {
    if (!d.name.trim()) return 'Enter a grain name.';
    if (isNaN(d.qty) || d.qty < 0) return 'Quantity cannot be negative.';
    if (!(d.price > 0)) return 'Price per kg must be greater than zero.';
    if (isNaN(d.reorder) || d.reorder < 0) return 'Reorder level cannot be negative.';
    return null;
  },

  save(d) {
    const error = this.validate(d);
    if (error) return { ok: false, error };
    const list = this.all();
    const name = d.name.trim();
    if (list.some(g => g.name.toLowerCase() === name.toLowerCase() && g.id !== d.id)) {
      return { ok: false, error: name + ' is already in your inventory.' };
    }
    if (d.id) {
      Object.assign(list.find(g => g.id === d.id), { name, qty: d.qty, price: d.price, reorder: d.reorder });
    } else {
      list.push({ id: Store.newId(), name, qty: d.qty, price: d.price, reorder: d.reorder });
    }
    Store.set('grains', list);
    return { ok: true };
  },

  remove(id) {
    if (Transactions.forGrain(id).length) {
      return { ok: false, error: 'This grain has transactions, so it cannot be deleted.' };
    }
    Store.set('grains', this.all().filter(g => g.id !== id));
    return { ok: true };
  },

  seedDemo() {
    if (Store.get('seeded', false)) return;
    Store.set('grains', [
      { id: Store.newId(), name: 'Wheat', qty: 1200, price: 120, reorder: 300 },
      { id: Store.newId(), name: 'Rice', qty: 150, price: 210, reorder: 200 },
      { id: Store.newId(), name: 'Maize', qty: 600, price: 95, reorder: 250 }
    ]);
    Store.set('seeded', true);
  }
};
