const money = value => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:2}).format(value / 100);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const icon = name => `<i data-lucide="${name}"></i>`;
const icons = () => window.lucide?.createIcons();
const photo = item => `https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=800&q=85`;
let session;
let favourites = [];
try { session = localStorage.getItem('biteclub-session'); favourites = JSON.parse(localStorage.getItem('biteclub-favourites') || '[]'); } catch {}
if (!Array.isArray(favourites)) favourites = [];
if (!session || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(session)) session = crypto.randomUUID();
let restaurants = [];
let menus = {};
let cart = {items:[],count:0,total:0};
let cuisine = 'All';
let filters = {veg:false,rating:false,fast:false,favourites:false};
let currentRestaurant = null;
let pendingDish = null;
let checkoutRequest = null;
let trackingOrder = null;
let chatBusy = false;
let chatHistory = [];
let chatMode = 'local';
let chatCheckout = null;
let chatSwitch = null;
let chatOrderBusy = false;
let ready = false;
let cartVersion = 0;
let mutations = 0;
let syncBusy = false;
let toastTimer;

async function request(path, options = {}) {
  const mutation = options.method && options.method !== 'GET' && path !== '/chat';
  if (mutation) { mutations += 1; cartVersion += 1; }
  try {
    const response = await fetch(`/api${path}`, {...options,cache:'no-store',headers:{'Content-Type':'application/json','X-Session-ID':session,...options.headers}});
    const data = await response.json();
    if (!response.ok) {
      const detail = data.detail;
      const message = Array.isArray(detail) ? detail.map(item=>`${item.loc.at(-1)}: ${item.msg}`).join('; ') : typeof detail === 'object' ? detail.message : detail;
      const error = new Error(message || 'Something went wrong. Try again.');
      error.code = detail?.code;
      throw error;
    }
    return data;
  } finally { if (mutation) { mutations -= 1; cartVersion += 1; } }
}

function notify(message, error = false) {
  clearTimeout(toastTimer);
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.toggle('error',error);
  toast.hidden = false;
  toastTimer = setTimeout(()=>{toast.hidden=true;},3500);
}

function openDialog(id) {
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  document.querySelector(`#${id}`).showModal();
  document.body.style.overflow = 'hidden';
  icons();
}

function renderCuisines() {
  const names = ['All',...new Set(restaurants.map(item=>item.cuisine))];
  document.querySelector('#cuisines').innerHTML = names.map(name=>`<button class="cuisine-button ${name===cuisine?'active':''}" data-cuisine="${name}" aria-pressed="${name===cuisine}"><span class="cuisine-photo">${name==='All'?`<span class="cuisine-all">${icon('utensils-crossed')}</span>`:`<img src="${photo(restaurants.find(item=>item.cuisine===name))}" alt="${name}">`}</span>${name==='All'?'All cravings':name}</button>`).join('');
  icons();
}

function renderRestaurants() {
  const search = document.querySelector('#search').value.trim().toLowerCase();
  const visible = restaurants.filter(item=> (cuisine==='All'||item.cuisine===cuisine) && (!filters.veg||item.vegetarian) && (!filters.rating||item.rating>=4.7) && (!filters.fast||item.minutes<30) && (!filters.favourites||favourites.includes(item.id)) && `${item.name} ${item.cuisine} ${item.description} ${(menus[item.id]?.dishes||[]).map(dish=>dish.name).join(' ')}`.toLowerCase().includes(search));
  const sort = document.querySelector('#sort').value;
  if (sort==='rating') visible.sort((first,second)=>second.rating-first.rating);
  if (sort==='time') visible.sort((first,second)=>first.minutes-second.minutes);
  if (sort==='price') visible.sort((first,second)=>first.price_for_two-second.price_for_two);
  document.querySelector('#results-count').textContent = `${visible.length} ${visible.length===1?'restaurant':'restaurants'} delivering to ${document.querySelector('#location').value.split(',')[0]}`;
  document.querySelector('#restaurant-grid').innerHTML = visible.length ? visible.map((item,index)=>`<article class="restaurant-card" style="animation-delay:${index*45}ms"><button class="restaurant-image" data-menu="${item.id}" aria-label="View ${escapeHtml(item.name)} menu"><img src="${photo(item)}" alt="${escapeHtml(item.cuisine)} at ${escapeHtml(item.name)}" ${index>2?'loading="lazy"':''}><span class="image-caption">${escapeHtml(item.offer)}</span></button><button class="favourite-button ${favourites.includes(item.id)?'saved':''}" data-favourite="${item.id}" aria-label="${favourites.includes(item.id)?'Unsave':'Save'} ${escapeHtml(item.name)}" aria-pressed="${favourites.includes(item.id)}" title="${favourites.includes(item.id)?'Unsave restaurant':'Save restaurant'}">${icon('heart')}</button><div class="restaurant-details"><div class="restaurant-title"><h3>${escapeHtml(item.name)}</h3><span class="rating">${item.rating.toFixed(1)} ${icon('star')}</span></div><div class="restaurant-meta"><span>${escapeHtml(item.cuisine)}${item.vegetarian?' / Pure veg':''}</span><span>${money(item.price_for_two*100)} for two</span></div><div class="restaurant-bottom"><span class="restaurant-time">${icon('clock-3')}${item.minutes}-${item.minutes+5} min</span><button class="menu-link" data-menu="${item.id}">View menu ${icon('arrow-right')}</button></div></div></article>`).join('') : `<div class="empty-state">${icon('search')}<h3>No bites found</h3><p>Nothing matches these cravings just yet.</p><button class="secondary-button" id="reset-filters">${icon('rotate-ccw')}Reset filters</button></div>`;
  icons();
}

function quantity(item) {
  return `<div class="quantity"><button data-quantity="${item.id}" data-value="${item.quantity-1}" aria-label="Decrease ${escapeHtml(item.name)}" title="Decrease quantity">${icon('minus')}</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-value="${item.quantity+1}" ${item.quantity>=20?'disabled':''} aria-label="Increase ${escapeHtml(item.name)}" title="Increase quantity">${icon('plus')}</button></div>`;
}

function totals(data) {
  return `<div class="totals"><div><span>Food subtotal</span><span>${money(data.subtotal)}</span></div><div><span>Delivery fee</span><span>${data.delivery?money(data.delivery):'Free'}</span></div><div><span>GST (5%)</span><span>${money(data.tax)}</span></div><div class="total-line"><span>To pay</span><span>${money(data.total)}</span></div></div>`;
}

function renderCart() {
  document.querySelector('#cart-count').textContent = cart.count;
  document.querySelector('#cart-button').setAttribute('aria-label',`Food bag, ${cart.count} items`);
  document.querySelector('#cart-items').innerHTML = cart.items.length ? `<div class="cart-restaurant"><img src="${photo(cart.restaurant)}" alt="${escapeHtml(cart.restaurant.name)}"><div><h3>${escapeHtml(cart.restaurant.name)}</h3><p>${cart.restaurant.minutes}-${cart.restaurant.minutes+5} min / ${escapeHtml(cart.restaurant.cuisine)}</p></div></div>${cart.items.map(item=>`<div class="cart-item"><span class="veg-symbol ${item.veg?'':'non-veg'}" aria-label="${item.veg?'Vegetarian':'Non-vegetarian'}"></span><div><h3>${escapeHtml(item.name)}</h3><p>${money(item.price*item.quantity)}</p></div><div class="cart-item-right">${quantity(item)}<button class="icon-button" data-quantity="${item.id}" data-value="0" aria-label="Remove ${escapeHtml(item.name)}" title="Remove dish">${icon('trash-2')}</button></div></div>`).join('')}` : `<div class="empty-state">${icon('shopping-bag')}<h3>A little hungry?</h3><p>Your next good meal is waiting.</p><button class="secondary-button" data-close="cart-dialog">Explore restaurants ${icon('arrow-right')}</button></div>`;
  document.querySelector('#cart-summary').innerHTML = cart.items.length ? `<div class="delivery-banner">${icon('bike')}${cart.subtotal>=50000?'This meal gets free delivery.':`${money(50000-cart.subtotal)} away from free delivery.`}</div>${totals(cart)}<button class="primary-button" id="checkout-button">Continue to checkout ${icon('arrow-right')}</button><p class="small-note">Demo order. No real charges or deliveries.</p>` : '';
  if (currentRestaurant && document.querySelector('#menu-dialog').open) renderMenu();
  icons();
}

async function refreshCart() { cart = await request('/cart'); renderCart(); }

async function syncCart() {
  if (!ready || document.hidden || syncBusy || mutations) return;
  syncBusy = true;
  const version = cartVersion;
  try {
    const updated = await request('/cart');
    if (version===cartVersion && !mutations && JSON.stringify(updated)!==JSON.stringify(cart)) { cart=updated;renderCart(); }
  } catch {} finally { syncBusy=false; }
}

function renderMenu() {
  const {restaurant,dishes} = menus[currentRestaurant];
  document.querySelector('#menu-content').innerHTML = `<div class="menu-cover"><img src="${photo(restaurant)}" alt="${escapeHtml(restaurant.cuisine)}"><button class="icon-button" data-close="menu-dialog" aria-label="Close menu" title="Close menu">${icon('x')}</button></div><div class="menu-intro"><div class="restaurant-title"><h2 id="menu-title">${escapeHtml(restaurant.name)}</h2><span class="rating">${restaurant.rating} ${icon('star')}</span></div><p>${escapeHtml(restaurant.description)}</p><div class="menu-facts"><span>${icon('clock-3')}${restaurant.minutes}-${restaurant.minutes+5} min</span><span>${icon('utensils')}${escapeHtml(restaurant.cuisine)}</span><span>${icon('bike')}Free delivery at ${money(50000)}</span></div></div><div class="menu-dishes"><h3>On the menu</h3>${dishes.map(dish=>{ const added=cart.items.find(item=>item.id===dish.id);return `<article class="dish-row"><div><div class="dish-labels"><span class="veg-symbol ${dish.veg?'':'non-veg'}" aria-label="${dish.veg?'Vegetarian':'Non-vegetarian'}"></span>${dish.popular?'Bestseller':''}</div><h3>${escapeHtml(dish.name)}</h3><span class="dish-price">${money(dish.price)}</span><p>${escapeHtml(dish.description)}</p></div><div class="dish-action">${added?quantity(added):`<button class="add-button" data-add="${dish.id}" ${dish.available?'':'disabled'}>${icon('plus')}${dish.available?'ADD':'Unavailable'}</button>`}<span>${dish.veg?'Vegetarian':'Non-vegetarian'}</span></div></article>`;}).join('')}</div>${cart.count?`<div class="menu-bag-bar"><p>${cart.count} ${cart.count===1?'item':'items'} in your bag<strong>${money(cart.total)}</strong></p><button id="view-bag">View bag ${icon('shopping-bag')}</button></div>`:''}`;
  icons();
}

async function showMenu(id) {
  try {
    if (!menus[id]) menus[id]=await request(`/restaurants/${id}`);
    currentRestaurant=id;
    renderMenu();
    openDialog('menu-dialog');
  } catch (error) { notify(error.message,true); }
}

async function addDish(id, replace=false) {
  try {
    cart = await request('/cart/items',{method:'POST',body:JSON.stringify({dish_id:id,replace_cart:replace})});
    renderCart();
    if (replace) await showMenu(currentRestaurant);
    notify('Added to your food bag');
  } catch (error) {
    if (error.code==='RESTAURANT_CONFLICT') { pendingDish=id;openDialog('switch-dialog'); }
    else notify(error.message,true);
  }
}

function showCheckout() {
  if (!cart.count) return;
  checkoutRequest=crypto.randomUUID();
  document.querySelector('#checkout-content').innerHTML = `<div class="checkout-layout"><form id="checkout-form" class="checkout-form"><h3>Delivery details</h3><label class="field">Your name<input name="name" autocomplete="name" minlength="2" maxlength="100" placeholder="Alex Sharma" required></label><label class="field">Mobile number<input name="phone" type="tel" autocomplete="tel-national" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit Indian mobile number" required></label><label class="field">Delivery address<input name="address" autocomplete="street-address" minlength="8" maxlength="300" placeholder="Flat, building, street, and area" required></label><p class="small-note">${escapeHtml(document.querySelector('#location').value)}</p><label class="field">Payment option<select name="payment"><option value="cod">Cash on delivery (demo)</option><option value="demo_approved">Demo card / approved</option><option value="demo_declined">Demo card / declined</option></select></label><div class="demo-banner">Demo checkout only. No card details needed, no real money charged, and no food will be delivered.</div><div id="checkout-error" role="alert"></div><button class="primary-button" type="submit">Place order / ${money(cart.total)} ${icon('arrow-right')}</button></form><section class="checkout-summary"><h3>Your meal</h3><p>${escapeHtml(cart.restaurant.name)}</p>${cart.items.map(item=>`<div class="summary-item"><span>${escapeHtml(item.name)} &times; ${item.quantity}</span><span>${money(item.price*item.quantity)}</span></div>`).join('')}${totals(cart)}</section></div>`;
  openDialog('checkout-dialog');
}

function showTracking(order) {
  trackingOrder=order;
  const labels=['Order confirmed','In the kitchen','On the way','Delivered'];
  const symbols=['check','chef-hat','bike','package-check'];
  document.querySelector('#orders-content').innerHTML = `<div class="tracking">${icon(symbols[order.stage])}<h3>${labels[order.stage]}${order.stage===0?'!':''}</h3><p>${escapeHtml(order.restaurant.name)}${order.stage<3?' is on it.':' / Your demo delivery is complete.'}</p><p class="order-reference">ORDER #${order.id.slice(0,8).toUpperCase()} / ${money(order.total)}</p><div class="timeline">${labels.map((label,index)=>`<div class="timeline-step ${index<=order.stage?'active':''}"><span>${icon(symbols[index])}</span>${label}</div>`).join('')}</div><div class="demo-banner">Simulated tracking advances every two minutes. No real delivery is taking place.</div><div class="tracking-details"><p><strong>Your meal:</strong> ${order.items.map(item=>`${escapeHtml(item.name)} &times; ${item.quantity}`).join(', ')}</p><p><strong>Delivery to:</strong> ${escapeHtml(order.customer.name)}, ${escapeHtml(order.customer.address)}</p><p><strong>Payment:</strong> ${order.payment_status==='paid_demo'?'Demo payment approved':'Cash on delivery (demo)'}</p></div><button class="secondary-button" id="back-orders">${icon('arrow-left')}All orders</button></div>`;
  icons();
}

async function showOrders() {
  trackingOrder=null;
  document.querySelector('#orders-content').innerHTML='<div class="empty-state">Loading your orders...</div>';
  openDialog('orders-dialog');
  try {
    const orders=await request('/orders');
    document.querySelector('#orders-content').innerHTML=orders.length?orders.map(order=>`<article class="order-row"><div class="order-row-heading"><h3>${escapeHtml(order.restaurant.name)}</h3><span class="status-badge">${escapeHtml(order.status.replaceAll('_',' '))}</span></div><p>${new Date(order.created_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})} / #${order.id.slice(0,8).toUpperCase()}</p><p>${order.items.map(item=>`${escapeHtml(item.name)} &times; ${item.quantity}`).join(', ')}</p><div class="order-total"><strong>${money(order.total)}</strong><button class="secondary-button" data-track="${order.id}">${icon('map-pin')}Track order</button></div></article>`).join(''):`<div class="empty-state">${icon('receipt-text')}<h3>Your first bite awaits</h3><p>No orders yet. Let's find you something good.</p><button class="secondary-button" data-close="orders-dialog">Explore restaurants ${icon('arrow-right')}</button></div>`;
    icons();
  } catch (error) { document.querySelector('#orders-content').innerHTML=`<div class="empty-state"><p>${escapeHtml(error.message)}</p><button class="secondary-button" id="back-orders">Try again</button></div>`; }
}

function renderChat() {
  document.querySelector('#chat-mode').textContent=chatMode==='ai'?'AI food assistant':'Local guide / rule-based';
  document.querySelector('#chat-messages').innerHTML=chatHistory.length?chatHistory.map(turn=>`<div class="chat-message ${turn.role}"><p>${escapeHtml(turn.content)}</p>${turn.notice?`<div class="chat-notice">${escapeHtml(turn.notice)}</div>`:''}${turn.recommendations?.length?`<div class="chat-recommendations">${turn.recommendations.map(item=>`<div class="chat-recommendation"><button class="chat-dish-details" data-menu="${item.restaurant_id}" title="View restaurant menu">${escapeHtml(item.name)}<span>${escapeHtml(item.restaurant_name)} / ${money(item.price)}</span></button><button class="chat-add-button" data-chat-add="${item.id}" aria-label="Add ${escapeHtml(item.name)} to bag" title="Add ${escapeHtml(item.name)} to bag">${icon('plus')}</button></div>`).join('')}</div>`:''}${turn.cartActions?`<button class="secondary-button chat-checkout-button" data-chat-checkout ${!cart.count?'disabled':''}>Checkout in chat ${icon('arrow-right')}</button>`:''}${turn.orderId?`<button class="secondary-button" data-prompt="Track my order">Track order ${icon('map-pin')}</button>`:''}</div>`).join(''):`<div class="chat-message assistant"><p>Hey, I'm Bite. What are you craving today? Tell me a cuisine, a budget, or ask about your order.</p></div>`;
  if (chatSwitch) document.querySelector('#chat-messages').insertAdjacentHTML('beforeend',`<div class="chat-message assistant"><p>Your bag contains dishes from ${escapeHtml(cart.restaurant.name)}. Replace them with this restaurant's dishes?</p><div class="chat-actions"><button class="primary-button" id="chat-replace-cart">Replace bag</button><button class="secondary-button" id="chat-keep-cart">Keep my bag</button></div></div>`);
  if (chatCheckout) {
    const data=chatCheckout.cart;
    const customer=chatCheckout.customer||{};
    document.querySelector('#chat-messages').insertAdjacentHTML('beforeend',`<section class="chat-checkout" aria-label="Chat checkout"><h3>Review your meal</h3><p>${escapeHtml(data.restaurant.name)}</p>${data.items.map(item=>`<div class="summary-item"><span>${escapeHtml(item.name)} &times; ${item.quantity}</span><span>${money(item.price*item.quantity)}</span></div>`).join('')}${totals(data)}<form id="chat-checkout-form" class="checkout-form"><label class="field">Your name<input name="name" value="${escapeHtml(customer.name||'')}" autocomplete="name" minlength="2" maxlength="100" required></label><label class="field">Mobile number<input name="phone" value="${escapeHtml(customer.phone||'')}" autocomplete="tel-national" type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit Indian mobile number" required></label><label class="field">Delivery address<input name="address" value="${escapeHtml(customer.address||'')}" autocomplete="street-address" minlength="8" maxlength="240" required></label><label class="field">Payment option<select name="payment"><option value="cod" ${customer.payment==='cod'?'selected':''}>Cash on delivery (demo)</option><option value="demo_approved" ${customer.payment==='demo_approved'?'selected':''}>Demo card / approved</option><option value="demo_declined" ${customer.payment==='demo_declined'?'selected':''}>Demo card / declined</option></select></label><p class="chat-notice">Demo order only. No real money charged or food delivered.</p><div id="chat-checkout-error" role="alert"></div><button class="primary-button" type="submit" ${chatOrderBusy?'disabled':''}>${chatOrderBusy?'Placing order...':`Confirm demo order / ${money(data.total)}`}</button><button class="secondary-button" id="cancel-chat-checkout" type="button">Cancel checkout</button></form></section>`);
  }
  if (chatBusy) document.querySelector('#chat-messages').insertAdjacentHTML('beforeend','<div class="chat-message assistant"><p>Finding a good bite...</p></div>');
  document.querySelector('#chat-form button').disabled=chatBusy||chatOrderBusy;
  document.querySelector('#clear-chat').disabled=chatBusy||chatOrderBusy;
  document.querySelectorAll('[data-prompt], [data-chat-add], [data-chat-checkout], #chat-replace-cart, #chat-keep-cart, #cancel-chat-checkout').forEach(button=>{button.disabled=chatBusy||chatOrderBusy||Boolean(button.dataset.chatCheckout!==undefined&&!cart.count);});
  icons();
  const messages=document.querySelector('#chat-messages');
  messages.scrollTop=messages.scrollHeight;
}

function beginChatCheckout() {
  chatSwitch=null;
  if (!cart.count) {chatHistory.push({role:'assistant',content:'Your bag is empty. Add a dish before checkout.'});return;}
  chatCheckout={cart:structuredClone(cart),request_id:crypto.randomUUID()};
}

async function addChatDish(id, quantity=1, replace=false) {
  chatCheckout=null;
  try {
    cart=await request('/cart/items',{method:'POST',body:JSON.stringify({dish_id:id,quantity,replace_cart:replace})});
    chatSwitch=null;
    renderCart();
    const dish=cart.items.find(item=>item.id===id);
    chatHistory.push({role:'assistant',content:`Added ${quantity} ${dish.name} to your bag. Your total is ${money(cart.total)}, including tax and delivery.`,cartActions:true});
  } catch(error) {
    if(error.code==='RESTAURANT_CONFLICT') chatSwitch={dish_id:id,quantity};
    else chatHistory.push({role:'assistant',content:error.message});
  }
}

async function sendChat(message) {
  if (chatBusy||chatOrderBusy||!message.trim()) return;
  const history=chatHistory.slice(-10).map(turn=>({role:turn.role,content:turn.content.slice(0,2000)}));
  chatHistory.push({role:'user',content:message});
  chatBusy=true;
  document.querySelector('#chat-input').value='';
  renderChat();
  try {
    const reply=await request('/chat',{method:'POST',body:JSON.stringify({message,history})});
    chatMode=reply.mode;
    if(reply.action?.type==='add_item') await addChatDish(reply.action.dish_id,reply.action.quantity);
    else if(reply.action?.type==='set_quantity') {
      chatCheckout=null;
      cart=await request(`/cart/items/${reply.action.dish_id}`,{method:'PATCH',body:JSON.stringify({quantity:reply.action.quantity})});
      renderCart();
      chatHistory.push({role:'assistant',content:`Your bag is updated: ${cart.count} items, total ${money(cart.total)}.`,cartActions:cart.count>0});
    } else {
      chatHistory.push({role:'assistant',content:reply.reply,recommendations:reply.recommendations,notice:reply.notice});
      if(reply.action?.type==='checkout') {await refreshCart();beginChatCheckout();}
    }
  } catch (error) { chatHistory.push({role:'assistant',content:`I couldn't connect just now. ${error.message}`}); }
  finally { chatBusy=false;renderChat(); }
}

document.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if (!button) return;
  if (button.dataset.close) document.querySelector(`#${button.dataset.close}`).close();
  if (button.dataset.cuisine) {cuisine=button.dataset.cuisine;renderCuisines();renderRestaurants();}
  if (button.dataset.menu) await showMenu(button.dataset.menu);
  if (button.dataset.favourite) {
    const id=button.dataset.favourite;
    favourites=favourites.includes(id)?favourites.filter(value=>value!==id):[...favourites,id];
    try {localStorage.setItem('biteclub-favourites',JSON.stringify(favourites));} catch {}
    renderRestaurants();
  }
  const filterNames={'veg-filter':'veg','rating-filter':'rating','fast-filter':'fast','favourites-filter':'favourites'};
  if (filterNames[button.id]) {const name=filterNames[button.id];filters[name]=!filters[name];button.classList.toggle('active',filters[name]);button.setAttribute('aria-pressed',filters[name]);renderRestaurants();}
  if (button.id==='reset-filters'||button.id==='delivery-nav') {
    filters={veg:false,rating:false,fast:false,favourites:false};cuisine='All';document.querySelector('#search').value='';
    document.querySelectorAll('.filter-button').forEach(control=>{control.classList.remove('active');control.setAttribute('aria-pressed','false');});
    renderCuisines();renderRestaurants();
  }
  if (button.dataset.add) {button.disabled=true;await addDish(button.dataset.add);if(button.isConnected)button.disabled=false;}
  if (button.dataset.quantity) {
    button.disabled=true;
    try {cart=await request(`/cart/items/${button.dataset.quantity}`,{method:'PATCH',body:JSON.stringify({quantity:Number(button.dataset.value)})});renderCart();}
    catch(error){notify(error.message,true);if(button.isConnected)button.disabled=false;}
  }
  if (button.id==='replace-cart') {button.disabled=true;await addDish(pendingDish,true);button.disabled=false;pendingDish=null;}
  if (button.id==='keep-cart') {pendingDish=null;await showMenu(currentRestaurant);}
  if (button.id==='cart-button'||button.id==='view-bag') {try{await refreshCart();openDialog('cart-dialog');}catch(error){notify(error.message,true);}}
  if (button.id==='checkout-button') showCheckout();
  if (button.id==='orders-button'||button.id==='back-orders') await showOrders();
  if (button.dataset.track) {try{showTracking(await request(`/orders/${button.dataset.track}`));}catch(error){notify(error.message,true);}}
  if (button.id==='chat-button') {renderChat();openDialog('chat-dialog');document.querySelector('#chat-input').focus();}
  if (button.dataset.prompt) await sendChat(button.dataset.prompt);
  if (button.dataset.chatAdd&&!chatBusy&&!chatOrderBusy) {chatBusy=true;renderChat();await addChatDish(button.dataset.chatAdd);chatBusy=false;renderChat();}
  if (button.dataset.chatCheckout!==undefined&&!chatBusy&&!chatOrderBusy) {try{await refreshCart();beginChatCheckout();renderChat();}catch(error){notify(error.message,true);}}
  if (button.id==='chat-replace-cart'&&chatSwitch&&!chatBusy&&!chatOrderBusy) {const item=chatSwitch;chatBusy=true;renderChat();await addChatDish(item.dish_id,item.quantity,true);chatBusy=false;renderChat();}
  if (button.id==='chat-keep-cart') {chatSwitch=null;chatHistory.push({role:'assistant',content:'Kept your current bag.',cartActions:cart.count>0});renderChat();}
  if (button.id==='cancel-chat-checkout'&&!chatOrderBusy) {chatCheckout=null;renderChat();}
  if (button.id==='clear-chat'&&!chatBusy&&!chatOrderBusy) {chatHistory=[];chatCheckout=null;chatSwitch=null;renderChat();}
});

document.addEventListener('submit',async event=>{
  if (event.target.id==='chat-form') {event.preventDefault();await sendChat(document.querySelector('#chat-input').value.trim());}
  if (event.target.id==='chat-checkout-form') {
    event.preventDefault();
    if(chatOrderBusy||!chatCheckout) return;
    const customer=Object.fromEntries(new FormData(event.target));
    chatCheckout.customer=customer;
    chatOrderBusy=true;
    const button=event.target.querySelector('button[type="submit"]');
    button.disabled=true;
    try {
      await refreshCart();
      const signature=data=>JSON.stringify({items:data.items.map(item=>({id:item.id,quantity:item.quantity})),total:data.total});
      if(signature(cart)!==signature(chatCheckout.cart)) {
        chatCheckout.cart=structuredClone(cart);
        chatHistory.push({role:'assistant',content:'Your bag changed. Review the updated meal and total, then confirm again.'});
        if(!cart.count) chatCheckout=null;
        renderChat();
      } else {
        const order=await request('/orders',{method:'POST',body:JSON.stringify({...customer,address:`${customer.address}, ${document.querySelector('#location').value}`,request_id:chatCheckout.request_id})});
        chatCheckout=null;
        chatHistory.push({role:'assistant',content:`Order #${order.id.slice(0,8).toUpperCase()} confirmed from ${order.restaurant.name}! Total ${money(order.total)}. ${order.payment_status==='paid_demo'?'Demo payment approved.':'Cash on delivery selected.'} No real delivery will take place.`,orderId:order.id});
        try{await refreshCart();}catch{}
        renderChat();
      }
    }catch(error){
      renderChat();
      const errorBox=document.querySelector('#chat-checkout-error');
      if(errorBox)errorBox.innerHTML=`<p class="inline-error">${escapeHtml(error.message)}</p>`;
      else notify(error.message,true);
    }finally{
      chatOrderBusy=false;
      if(button.isConnected)button.disabled=false;
      const confirm=document.querySelector('#chat-checkout-form button[type="submit"]');
      if(confirm){confirm.disabled=false;confirm.textContent=`Confirm demo order / ${money(chatCheckout.cart.total)}`;}
      document.querySelector('#chat-form button').disabled=false;
      document.querySelector('#clear-chat').disabled=false;
      document.querySelectorAll('[data-prompt], [data-chat-add], #cancel-chat-checkout').forEach(control=>{control.disabled=false;});
      document.querySelectorAll('[data-chat-checkout]').forEach(control=>{control.disabled=!cart.count;});
    }
    return;
  }
  if (event.target.id!=='checkout-form') return;
  event.preventDefault();
  const button=event.target.querySelector('button[type="submit"]');
  button.disabled=true;
  try {
    const customer=Object.fromEntries(new FormData(event.target));
    const order=await request('/orders',{method:'POST',body:JSON.stringify({...customer,address:`${customer.address}, ${document.querySelector('#location').value}`,request_id:checkoutRequest})});
    showTracking(order);openDialog('orders-dialog');notify('Your demo order is confirmed!');
    try{await refreshCart();}catch{notify('Order confirmed. Refresh the page to update your bag.',true);}
  } catch(error) {
    const errorBox=document.querySelector('#checkout-error');
    if(errorBox)errorBox.innerHTML=`<p class="inline-error">${escapeHtml(error.message)}</p>`;
    else notify(error.message,true);
  } finally {if(button.isConnected)button.disabled=false;}
});

document.querySelector('#search').addEventListener('input',renderRestaurants);
document.querySelector('#sort').addEventListener('change',renderRestaurants);
document.querySelector('#location').addEventListener('change',renderRestaurants);
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.style.overflow='';});
  dialog.addEventListener('click',event=>{const bounds=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom))dialog.close();});
});

async function initialize() {
  try {
    session=(await request('/session')).session_id;
    try {localStorage.setItem('biteclub-session',session);}catch{}
    restaurants=await request('/restaurants');
    const loadedMenus=await Promise.all(restaurants.map(item=>request(`/restaurants/${item.id}`)));
    loadedMenus.forEach(menu=>{menus[menu.restaurant.id]=menu;});
    renderCuisines();renderRestaurants();await refreshCart();
    chatMode=(await request('/chat/status')).mode;
    ready=true;
  }catch(error){document.querySelector('#restaurant-grid').innerHTML=`<div class="empty-state"><h3>The kitchen is taking a moment</h3><p>${escapeHtml(error.message)}</p><button class="secondary-button" id="retry-store">Try again</button></div>`;document.querySelector('#retry-store').addEventListener('click',initialize);}
}
setInterval(syncCart,2000);
window.addEventListener('focus',syncCart);
document.addEventListener('visibilitychange',syncCart);
setInterval(async()=>{
  if(document.hidden||!trackingOrder||!document.querySelector('#orders-dialog').open)return;
  try{const order=await request(`/orders/${trackingOrder.id}`);if(order.stage!==trackingOrder.stage)showTracking(order);}catch{}
},15000);
initialize();