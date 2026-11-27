/* Logic tier: registration, login and session. Demo-grade hashing only. */
const Auth = {
  hash(text) { return btoa(unescape(encodeURIComponent(text))); },

  register(name, email, password) {
    name = name.trim();
    email = email.trim().toLowerCase();
    if (!name) return { ok: false, error: 'Enter your name.' };
    if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    const users = Store.get('users', []);
    if (users.some(u => u.email === email)) return { ok: false, error: 'An account with this email already exists.' };
    const user = { id: Store.newId(), name, email, passwordHash: this.hash(password) };
    users.push(user);
    Store.set('users', users);
    Store.set('session', user.id);
    return { ok: true };
  },

  login(email, password) {
    email = email.trim().toLowerCase();
    if (!email || !password) return { ok: false, error: 'Enter your email and password.' };
    const user = Store.get('users', []).find(u => u.email === email);
    if (!user || user.passwordHash !== this.hash(password)) {
      return { ok: false, error: 'Email or password is incorrect.' };
    }
    Store.set('session', user.id);
    return { ok: true };
  },

  logout() { Store.remove('session'); },

  current() {
    const id = Store.get('session', null);
    return Store.get('users', []).find(u => u.id === id) || null;
  }
};
