import { seedIfEmpty, db } from './storage.js';
import { money, uid, escapeHtml } from './util.js';
import { renderHome, renderCategory, renderBlogs, renderCheckout } from './views.js';
import { Cart } from './cart.js';

seedIfEmpty();

const state = {
  cart: new Cart(),
  query: "",
  route: { name: "home", param: null }
};

const els = {
  nav: document.querySelector('#navlinks'),
  main: document.querySelector('#app'),
  cartBtn: document.querySelector('#cartBtn'),
  cartBadge: document.querySelector('#cartBadge'),
  drawer: document.querySelector('#drawer'),
  drawerClose: document.querySelector('#drawerClose'),
  drawerItems: document.querySelector('#drawerItems'),
  drawerTotal: document.querySelector('#drawerTotal'),
  drawerCheckout: document.querySelector('#drawerCheckout'),
  searchInput: document.querySelector('#searchInput'),
  waBtn: document.querySelector('#waBtn')
};

function setActiveNav() {
  const path = location.hash || "#/";
  document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
  const active = document.querySelector(`.nav a[href='${path}']`) || null;
  if(active) active.classList.add('active');
}

function parseRoute() {
  const hash = location.hash.replace('#', '') || '/';
  const parts = hash.split('/').filter(Boolean); // ["category","Suplementos"]
  if (parts.length === 0) return { name: "home", param: null };
  if (parts[0] === "category") return { name: "category", param: decodeURIComponent(parts[1] || "") };
  if (parts[0] === "blogs") return { name: "blogs", param: null };
  if (parts[0] === "checkout") return { name: "checkout", param: null };
  return { name: "home", param: null };
}

function openDrawer(open=true){
  els.drawer.classList.toggle('open', open);
}

function updateBadge(){
  const n = state.cart.count();
  els.cartBadge.style.display = n ? 'inline-block' : 'none';
  els.cartBadge.textContent = n;
}

function renderDrawer(){
  const items = state.cart.itemsDetailed();
  if(!items.length){
    els.drawerItems.innerHTML = `<div style="color:#b5b5b5;padding:12px 0">Tu carrito está vacío.</div>`;
  } else {
    els.drawerItems.innerHTML = items.map(it => `
      <div class="rowitem">
        <div class="thumb" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M7 7h10l-1 14H8L7 7Z" stroke="rgba(255,255,255,.7)" stroke-width="1.7"/>
            <path d="M9 7a3 3 0 0 1 6 0" stroke="rgba(255,255,255,.7)" stroke-width="1.7" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <div style="font-weight:900">${escapeHtml(it.name)}</div>
          <div style="color:#b5b5b5;font-size:12px">${escapeHtml(it.brand)} • ${escapeHtml(it.category)}</div>
          <div class="price" style="font-size:16px;margin:8px 0 0">${money(it.price)}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px">
          <button class="iconbtn" data-remove="${it.id}" title="Quitar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 7h12M10 7V5h4v2m-7 0 1 14h8l1-14" stroke="rgba(255,255,255,.75)" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="qty">
            <button data-dec="${it.id}">-</button>
            <input value="${it.qty}" inputmode="numeric" data-qty="${it.id}"/>
            <button data-inc="${it.id}">+</button>
          </div>
        </div>
      </div>
    `).join('');
  }
  els.drawerTotal.textContent = money(state.cart.total());
  updateBadge();
  // Wire drawer events
  els.drawerItems.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{ state.cart.remove(b.dataset.remove); renderDrawer(); }));
  els.drawerItems.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>{ state.cart.add(b.dataset.inc,1); renderDrawer(); }));
  els.drawerItems.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>{ state.cart.add(b.dataset.dec,-1); renderDrawer(); }));
  els.drawerItems.querySelectorAll('[data-qty]').forEach(inp=>inp.addEventListener('change',()=>{
    const id = inp.dataset.qty; const v = Math.max(1, parseInt(inp.value||"1",10));
    state.cart.setQty(id, v); renderDrawer();
  }));
}

function render(){
  state.route = parseRoute();
  setActiveNav();

  const query = (els.searchInput?.value || "").trim().toLowerCase();
  state.query = query;

  if(state.route.name === "home"){
    els.main.innerHTML = renderHome({ cart: state.cart, query });
  } else if(state.route.name === "category"){
    els.main.innerHTML = renderCategory({ cart: state.cart, category: state.route.param, query });
  } else if(state.route.name === "blogs"){
    els.main.innerHTML = renderBlogs();
  } else if(state.route.name === "checkout"){
    els.main.innerHTML = renderCheckout({ cart: state.cart });
  } else {
    els.main.innerHTML = renderHome({ cart: state.cart, query });
  }

  // Wire product buttons
  document.querySelectorAll('[data-add]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      state.cart.add(btn.dataset.add, 1);
      updateBadge();
      renderDrawer();
      openDrawer(true);
    });
  });

  // Home quick links
  document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click', (e)=>{
    e.preventDefault();
    location.hash = a.getAttribute('href');
  }));

  // Checkout submission
  const form = document.querySelector('#checkoutForm');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      if(state.cart.count()===0) return alert("Tu carrito está vacío.");
      const fd = new FormData(form);
      const order = {
        id: "DG-" + uid(8).toUpperCase(),
        createdAt: new Date().toISOString(),
        status: "pendiente",
        customer: {
          name: (fd.get('name')||"").toString().trim(),
          phone: (fd.get('phone')||"").toString().trim(),
          delivery: (fd.get('delivery')||"pickup").toString(),
          notes: (fd.get('notes')||"").toString().trim()
        },
        items: state.cart.itemsDetailed().map(it => ({id:it.id, name:it.name, brand:it.brand, price:it.price, qty:it.qty})),
        total: state.cart.total()
      };
      db.orders.upsert(order);
      // Build WhatsApp message
      const lines = [];
      lines.push(`Hola, soy ${order.customer.name || 'cliente'} 👋`);
      lines.push(`Quiero hacer este pedido en Dinamita Gym 💥`);
      lines.push(`Folio: ${order.id}`);
      lines.push(`---`);
      order.items.forEach(it => lines.push(`${it.qty} x ${it.name} (${it.brand}) - ${money(it.price*it.qty)}`));
      lines.push(`---`);
      lines.push(`Total: ${money(order.total)}`);
      lines.push(`Entrega: ${order.customer.delivery === 'envio' ? 'Envío' : 'Recoger en el gym'}`);
      if(order.customer.phone) lines.push(`Tel: ${order.customer.phone}`);
      if(order.customer.notes) lines.push(`Notas: ${order.customer.notes}`);
      const msg = encodeURIComponent(lines.join('\n'));
      // Clear cart
      state.cart.clear();
      renderDrawer();
      render();
      // Show confirmation + open WA
      alert(`Pedido registrado ✅\nFolio: ${order.id}\n\nTe abriré WhatsApp para confirmarlo.`);
      window.open(`https://wa.me/52${window.DG_WA_NUMBER}?text=${msg}`, '_blank');
    });
  }

  // WhatsApp floating uses current cart if possible
  els.waBtn.addEventListener('click', (e)=>{
    e.preventDefault();
    const items = state.cart.itemsDetailed();
    const lines = [];
    lines.push(`Hola 👋 quiero información / pedido en Dinamita Gym 💥`);
    if(items.length){
      lines.push(`---`);
      items.forEach(it => lines.push(`${it.qty} x ${it.name} - ${money(it.price*it.qty)}`));
      lines.push(`---`);
      lines.push(`Total: ${money(state.cart.total())}`);
    } else {
      lines.push(`¿Me apoyas con catálogo y precios?`);
    }
    const msg = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/52${window.DG_WA_NUMBER}?text=${msg}`, '_blank');
  });
}

els.cartBtn.addEventListener('click', ()=>{ openDrawer(true); renderDrawer(); });
els.drawerClose.addEventListener('click', ()=>openDrawer(false));
els.searchInput?.addEventListener('input', ()=>render());

window.addEventListener('hashchange', render);

updateBadge();
renderDrawer();
render();
