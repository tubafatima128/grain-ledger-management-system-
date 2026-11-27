/* Controller: wires events from the UI to the logic modules. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => UI.$(id);

  function enterApp() {
    const user = Auth.current();
    if (!user) return;
    Inventory.seedDemo();
    $('user-name').textContent = user.name;
    $('auth-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');
    UI.showView('dashboard');
  }

  // Auth tabs and forms
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    $('login-form').classList.toggle('hidden', tab.dataset.tab !== 'login');
    $('register-form').classList.toggle('hidden', tab.dataset.tab !== 'register');
  }));

  $('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.login($('login-email').value, $('login-password').value);
    $('login-error').textContent = r.ok ? '' : r.error;
    if (r.ok) enterApp();
  });

  $('register-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.register($('reg-name').value, $('reg-email').value, $('reg-password').value);
    $('register-error').textContent = r.ok ? '' : r.error;
    if (r.ok) enterApp();
  });

  $('logout-btn').addEventListener('click', () => {
    Auth.logout();
    $('app-view').classList.add('hidden');
    $('auth-view').classList.remove('hidden');
  });

  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => UI.showView(b.dataset.view)));

  // Inventory
  $('grain-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Inventory.save({
      id: $('grain-id').value, name: $('grain-name').value, qty: Number($('grain-qty').value),
      price: Number($('grain-price').value), reorder: Number($('grain-reorder').value)
    });
    $('grain-error').textContent = r.ok ? '' : r.error;
    if (r.ok) { UI.fillGrainForm(null); UI.renderInventory(); UI.toast('Grain saved'); }
  });

  $('grain-cancel').addEventListener('click', () => UI.fillGrainForm(null));

  $('inventory-body').addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'edit') UI.fillGrainForm(Inventory.find(btn.dataset.id));
    if (btn.dataset.action === 'delete') {
      const r = Inventory.remove(btn.dataset.id);
      if (r.ok) { UI.renderInventory(); UI.toast('Grain deleted'); } else UI.toast(r.error);
    }
  });

  // Transactions
  $('txn-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Transactions.record({
      type: $('txn-type').value, grainId: $('txn-grain').value, qty: Number($('txn-qty').value),
      price: Number($('txn-price').value), party: $('txn-party').value
    });
    $('txn-error').textContent = r.ok ? '' : r.error;
    if (r.ok) {
      $('txn-qty').value = ''; $('txn-price').value = ''; $('txn-party').value = '';
      UI.renderTransactions();
      UI.toast('Transaction recorded');
    }
  });

  enterApp(); // resume an existing session
});
