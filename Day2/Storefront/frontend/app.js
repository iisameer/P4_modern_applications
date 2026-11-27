const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value / 100);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const image = product => `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=700&q=85`;
const icon = name => `<i data-lucide="${name}"></i>`;
const icons = () => window.lucide?.createIcons();
let session;
try {
  session = localStorage.getItem('form-session');
  if (!session || !/^[0-9a-f-]{36}$/i.test(session)) session = crypto.randomUUID();
  localStorage.setItem('form-session', session);
} catch {
  session = crypto.randomUUID();
}
let products = [];
let cart = { items: [], count: 0, subtotal: 0, shipping: 0, total: 0 };
let category = 'All products';
let pendingOrder = null;
let checkoutRequest = null;
let toastTimer;
let cartVersion = 0;
let activeMutations = 0;
let syncingCart = false;
let storeReady = false;
const categories = { 'All products': 'layout-grid', Electronics: 'headphones', Accessories: 'watch', Home: 'armchair' };

async function request(path, options = {}) {
  const mutation = options.method && options.method !== 'GET';
  if (mutation) { activeMutations += 1; cartVersion += 1; }
  try {
    const response = await fetch(`/api${path}`, { ...options, cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-Session-ID': session, ...options.headers } });
    const data = await response.json();
    if (!response.ok) {
      const message = Array.isArray(data.detail) ? data.detail.map(issue => `${issue.loc.at(-1)}: ${issue.msg}`).join('; ') : data.detail;
      throw new Error(message || 'Something went wrong. Please try again.');
    }
    return data;
  } finally {
    if (mutation) { activeMutations -= 1; cartVersion += 1; }
  }
}

function notify(message, error = false) {
  const toast = document.querySelector('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle('error', error);
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

function openDialog(id) {
  document.querySelector(`#${id}`).showModal();
  document.body.style.overflow = 'hidden';
  icons();
}

function closeDialog(id) {
  document.querySelector(`#${id}`).close();
}

function renderCategories() {
  document.querySelector('#category-nav').innerHTML = Object.entries(categories).map(([name, symbol]) => {
    const count = name === 'All products' ? products.length : products.filter(product => product.category === name).length;
    return `<button data-category="${name}" class="${category === name ? 'active' : ''}" aria-pressed="${category === name}">${icon(symbol)}${name}<span>${count}</span></button>`;
  }).join('');
  icons();
}

function renderProducts() {
  const search = document.querySelector('#search').value.toLowerCase().trim();
  const sort = document.querySelector('#sort').value;
  const visible = products.filter(product => (category === 'All products' || product.category === category) && `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search));
  if (sort === 'price-low') visible.sort((first, second) => first.price - second.price);
  if (sort === 'price-high') visible.sort((first, second) => second.price - first.price);
  if (sort === 'name') visible.sort((first, second) => first.name.localeCompare(second.name));
  document.querySelector('#results-count').textContent = `${visible.length} ${visible.length === 1 ? 'essential' : 'essentials'}${category !== 'All products' ? ` / ${category}` : ''}`;
  document.querySelector('#product-grid').innerHTML = visible.length ? visible.map((product, index) => `
    <article class="product-card" style="animation-delay:${index * 35}ms">
      <div class="product-image"><img src="${image(product)}" alt="${escapeHtml(product.name)}" ${index > 3 ? 'loading="lazy"' : ''}>
      ${product.badge ? `<span class="badge ${product.badge === 'New arrival' ? 'new' : ''}">${escapeHtml(product.badge)}</span>` : ''}</div>
      <div class="product-info"><p class="product-category">${escapeHtml(product.category)}</p><div class="product-title-row"><h3>${escapeHtml(product.name)}</h3><span class="price">${money(product.price)}</span></div>
      <p class="product-description">${escapeHtml(product.description)}</p><button class="add-button" data-add="${product.id}" ${product.stock === 0 ? 'disabled' : ''}>${icon('plus')}${product.stock === 0 ? 'Sold out' : 'Add to bag'}</button></div>
    </article>`).join('') : `<div class="empty-state">${icon('search')}<h3>No essentials found</h3><p>Nothing matches this search.</p><button class="secondary-button" id="reset-search">${icon('rotate-ccw')}Reset filters</button></div>`;
  icons();
}

function totals(data) {
  return `<div class="totals"><div><span>Subtotal</span><span>${money(data.subtotal)}</span></div><div><span>Shipping</span><span>${data.shipping ? money(data.shipping) : 'Free'}</span></div><div class="total-line"><span>Total <small>(USD)</small></span><span>${money(data.total)}</span></div></div>`;
}

function renderCart() {
  document.querySelector('#cart-count').textContent = cart.count;
  document.querySelector('#cart-button').setAttribute('aria-label', `Shopping bag, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`);
  document.querySelector('#cart-items').innerHTML = cart.items.length ? cart.items.map(item => `
    <div class="cart-item"><img src="${image(item)}" alt="${escapeHtml(item.name)}"><div><h3>${escapeHtml(item.name)}</h3><p>${money(item.price)}</p>
    <div class="quantity-control"><button data-quantity="${item.id}" data-value="${item.quantity - 1}" aria-label="Decrease ${escapeHtml(item.name)} quantity" title="Decrease quantity">${icon('minus')}</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-value="${item.quantity + 1}" ${item.quantity >= Math.min(item.stock, 20) ? 'disabled' : ''} aria-label="Increase ${escapeHtml(item.name)} quantity" title="Increase quantity">${icon('plus')}</button></div></div>
    <button class="icon-button" data-quantity="${item.id}" data-value="0" aria-label="Remove ${escapeHtml(item.name)}" title="Remove item">${icon('trash-2')}</button></div>`).join('') : `<div class="empty-state">${icon('shopping-bag')}<h3>A little room for good things</h3><p>Your bag is empty.</p><button class="secondary-button" data-close="cart-dialog">Continue shopping ${icon('arrow-right')}</button></div>`;
  document.querySelector('#cart-summary').innerHTML = cart.items.length ? `<p class="shipping-note">${icon('truck')}${cart.subtotal >= 10000 ? 'Your order ships free.' : `${money(10000 - cart.subtotal)} away from free shipping.`}</p>${totals(cart)}<button class="primary-button" id="checkout-button">Checkout ${icon('arrow-right')}</button><p class="small-note">Demo checkout. No real payment will be taken.</p>` : '';
  icons();
}

async function refreshCart() {
  cart = await request('/cart');
  renderCart();
}

async function syncCart() {
  if (!storeReady || document.hidden || syncingCart || activeMutations) return;
  syncingCart = true;
  const version = cartVersion;
  try {
    const updated = await request('/cart');
    if (version === cartVersion && !activeMutations && JSON.stringify(updated) !== JSON.stringify(cart)) {
      cart = updated;
      renderCart();
    }
  } catch {
    return;
  } finally {
    syncingCart = false;
  }
}

function showCheckout() {
  if (!cart.items.length) return;
  checkoutRequest = crypto.randomUUID();
  pendingOrder = null;
  closeDialog('cart-dialog');
  document.querySelector('#checkout-title').textContent = 'Checkout';
  document.querySelector('#checkout-content').innerHTML = `<div class="checkout-layout"><form id="checkout-form" class="checkout-form">
    <h3>Delivery details</h3>
    <label class="field">Full name<input name="name" autocomplete="name" required minlength="2" maxlength="100" placeholder="Alex Morgan"></label>
    <label class="field">Email address<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="alex@example.com"></label>
    <label class="field">Street address<input name="address" autocomplete="street-address" required minlength="5" maxlength="300" placeholder="123 Main Street, Apt 4"></label>
    <div class="field-row"><label class="field">City<input name="city" autocomplete="address-level2" required minlength="2" maxlength="100" placeholder="New York"></label><label class="field">ZIP / postal code<input name="postal_code" autocomplete="postal-code" required minlength="2" maxlength="20" placeholder="10001"></label></div>
    <p class="small-note">United States delivery. Prices include applicable taxes.</p><div id="checkout-error" role="alert"></div>
    <button class="primary-button" type="submit">Continue to payment ${icon('arrow-right')}</button></form>
    <section class="order-summary"><h3>Your order</h3>${cart.items.map(item => `<div class="mini-item"><img src="${image(item)}" alt="${escapeHtml(item.name)}"><div>${escapeHtml(item.name)}<span>Qty ${item.quantity}</span></div><strong>${money(item.price * item.quantity)}</strong></div>`).join('')}${totals(cart)}</section></div>`;
  openDialog('checkout-dialog');
}

function showPayment(order) {
  pendingOrder = order;
  document.querySelector('#checkout-title').textContent = 'Payment';
  document.querySelector('#checkout-content').innerHTML = `<div class="payment-content"><div class="demo-banner"><strong>Demo payment</strong>No real money is charged. No card or bank details are required.</div>
    <p class="eyebrow">ORDER ${order.id.slice(0, 8).toUpperCase()}</p><p>Delivery to ${escapeHtml(order.customer.name)}, ${escapeHtml(order.customer.city)}.</p>${totals(order)}
    <label class="field">Demo payment result<select id="payment-outcome"><option value="approved">Approved payment</option><option value="declined">Declined payment</option></select></label>
    <div id="payment-error" role="alert"></div><button class="primary-button" id="pay-button">${icon('lock-keyhole')}Pay ${money(order.total)} (demo)</button><p class="small-note">Your order is confirmed only after an approved payment.</p></div>`;
  icons();
}

function showSuccess(order) {
  document.querySelector('#checkout-title').textContent = 'Order confirmed';
  document.querySelector('#checkout-content').innerHTML = `<div class="success-screen"><div class="success-icon">${icon('check')}</div><h3>Good things are on their way.</h3><p>Thanks, ${escapeHtml(order.customer.name)}. Your demo payment of ${money(order.total)} was approved.</p><p class="order-reference">ORDER #${order.id.slice(0, 8).toUpperCase()}</p><p>Delivery address: ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)} ${escapeHtml(order.customer.postal_code)}.</p><p>This is a demonstration. No items will be shipped.</p><button class="primary-button" data-close="checkout-dialog">Continue shopping ${icon('arrow-right')}</button></div>`;
  pendingOrder = null;
  icons();
}

async function showOrders() {
  document.querySelector('#orders-list').innerHTML = '<div class="empty-state">Loading your orders...</div>';
  openDialog('orders-dialog');
  try {
    const orders = await request('/orders');
    document.querySelector('#orders-list').innerHTML = orders.length ? orders.map(order => `<article class="order-row"><div class="order-row-heading"><h3>ORDER #${order.id.slice(0, 8).toUpperCase()}</h3><span class="status ${order.status}">${{ paid: 'Paid (demo)', pending: 'Awaiting payment', payment_failed: 'Payment declined' }[order.status]}</span></div><p>${new Date(order.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p><p>${order.items.map(item => `${escapeHtml(item.name)} &times; ${item.quantity}`).join(', ')}</p><div class="order-row-total"><strong>${money(order.total)}</strong>${order.status !== 'paid' ? `<button class="secondary-button" data-resume="${order.id}">${icon('credit-card')}Complete payment</button>` : '<span>Order confirmed</span>'}</div></article>`).join('') : `<div class="empty-state">${icon('package')}<h3>Your story starts here</h3><p>No orders yet.</p><button class="secondary-button" data-close="orders-dialog">Browse the collection ${icon('arrow-right')}</button></div>`;
    document.querySelectorAll('[data-resume]').forEach(button => button.addEventListener('click', () => {
      closeDialog('orders-dialog');
      showPayment(orders.find(order => order.id === button.dataset.resume));
      openDialog('checkout-dialog');
    }));
    icons();
  } catch (error) {
    document.querySelector('#orders-list').innerHTML = `<div class="empty-state"><h3>Orders unavailable</h3><p>${escapeHtml(error.message)}</p><button class="secondary-button" id="retry-orders">${icon('rotate-ccw')}Try again</button></div>`;
    icons();
  }
}

document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.close) closeDialog(button.dataset.close);
  if (button.dataset.category) {
    category = button.dataset.category;
    renderCategories();
    renderProducts();
  }
  if (button.id === 'reset-search' || button.id === 'shop-button') {
    category = 'All products';
    document.querySelector('#search').value = '';
    renderCategories();
    renderProducts();
  }
  if (button.id === 'cart-button') {
    try { await refreshCart(); openDialog('cart-dialog'); } catch (error) { notify(error.message, true); }
  }
  if (button.id === 'orders-button' || button.id === 'retry-orders') {
    if (document.querySelector('#orders-dialog').open) closeDialog('orders-dialog');
    await showOrders();
  }
  if (button.id === 'checkout-button') showCheckout();
  if (button.dataset.add || button.dataset.quantity) {
    button.disabled = true;
    try {
      cart = button.dataset.add
        ? await request('/cart/items', { method: 'POST', body: JSON.stringify({ product_id: button.dataset.add, quantity: 1 }) })
        : await request(`/cart/items/${button.dataset.quantity}`, { method: 'PATCH', body: JSON.stringify({ quantity: Number(button.dataset.value) }) });
      renderCart();
      if (button.dataset.add) notify(`${products.find(product => product.id === button.dataset.add).name} added to your bag`);
    } catch (error) { notify(error.message, true); } finally { button.disabled = false; }
  }
  if (button.id === 'pay-button' && pendingOrder) {
    button.disabled = true;
    button.textContent = 'Processing payment...';
    try {
      const order = await request(`/orders/${pendingOrder.id}/pay`, { method: 'POST', body: JSON.stringify({ outcome: document.querySelector('#payment-outcome').value }) });
      if (order.status === 'paid') {
        showSuccess(order);
        try { await refreshCart(); products = await request('/products'); renderProducts(); } catch { notify('Order confirmed. Refresh the page to update your bag.', true); }
      } else {
        document.querySelector('#payment-error').innerHTML = '<p class="inline-error">Payment declined. Your bag is unchanged. Choose approved payment to try again.</p>';
      }
    } catch (error) {
      document.querySelector('#payment-error').innerHTML = `<p class="inline-error">${escapeHtml(error.message)}</p>`;
    } finally {
      if (button.isConnected) { button.disabled = false; button.innerHTML = `${icon('lock-keyhole')}Pay ${money(pendingOrder.total)} (demo)`; icons(); }
    }
  }
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'checkout-form') return;
  event.preventDefault();
  const button = event.target.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const customer = Object.fromEntries(new FormData(event.target));
    const order = await request('/orders', { method: 'POST', body: JSON.stringify({ ...customer, request_id: checkoutRequest }) });
    showPayment(order);
  } catch (error) {
    document.querySelector('#checkout-error').innerHTML = `<p class="inline-error">${escapeHtml(error.message)}</p>`;
    button.disabled = false;
  }
});

document.querySelector('#search').addEventListener('input', renderProducts);
document.querySelector('#sort').addEventListener('change', renderProducts);
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) document.body.style.overflow = ''; });
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
});

async function initialize() {
  try {
    const browserSession = await request('/session');
    session = browserSession.session_id;
    try { localStorage.setItem('form-session', session); } catch {}
    products = await request('/products');
    renderCategories();
    renderProducts();
    await refreshCart();
    storeReady = true;
  } catch (error) {
    document.querySelector('#results-count').textContent = 'Collection unavailable';
    document.querySelector('#product-grid').innerHTML = `<div class="empty-state"><h3>We couldn't load the store</h3><p>${escapeHtml(error.message)}</p><button class="secondary-button" id="retry-store">${icon('rotate-ccw')}Try again</button></div>`;
    document.querySelector('#retry-store').addEventListener('click', initialize);
    icons();
  }
}
setInterval(syncCart, 2000);
window.addEventListener('focus', syncCart);
document.addEventListener('visibilitychange', syncCart);
initialize();