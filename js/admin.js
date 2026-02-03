import { seedIfEmpty, db } from './storage.js';
import { money, uid, escapeHtml } from './util.js';

seedIfEmpty();

const PASS = "dynamita"; // Cambia aquí si quieres

const els = {
  login: document.querySelector('#login'),
  app: document.querySelector('#adminApp'),
  pass: document.querySelector('#pass'),
  btn: document.querySelector('#loginBtn'),
  who: document.querySelector('#who'),
  prodBody: document.querySelector('#prodBody'),
  newProd: document.querySelector('#newProd'),
  modal: document.querySelector('#modal'),
  mTitle: document.querySelector('#mTitle'),
  mForm: document.querySelector('#mForm'),
  mSave: document.querySelector('#mSave'),
  mCancel: document.querySelector('#mCancel'),
  ordersBody: document.querySelector('#ordersBody'),
  clearDemo: document.querySelector('#clearDemo')
};

function requireAuth(){
  const ok = sessionStorage.getItem('dg_admin') === '1';
  els.login.style.display = ok ? 'none' : 'block';
  els.app.style.display = ok ? 'block' : 'none';
  return ok;
}

els.btn.addEventListener('click', ()=>{
  if((els.pass.value||"") === PASS){
    sessionStorage.setItem('dg_admin','1');
    requireAuth(); renderAll();
  } else alert("Contraseña incorrecta");
});

function renderProducts(){
  const prods = db.products.all().slice().sort((a,b)=> (a.category||"").localeCompare(b.category||""));
  els.prodBody.innerHTML = prods.map(p=>`
    <tr>
      <td><code>${escapeHtml(p.id)}</code></td>
      <td><strong>${escapeHtml(p.name)}</strong><div style="color:#b5b5b5;font-size:12px">${escapeHtml(p.brand)}</div></td>
      <td>${escapeHtml(p.category)}<div style="color:#b5b5b5;font-size:12px">${escapeHtml(p.subcat||"")}</div></td>
      <td style="text-align:right">${money(p.price)}</td>
      <td style="text-align:center">${(p.stock ?? 10)}</td>
      <td style="text-align:right">
        <button class="btn ghost" data-edit="${p.id}" style="padding:8px 10px;border-radius:12px">Editar</button>
        <button class="btn" data-del="${p.id}" style="padding:8px 10px;border-radius:12px;background:#1a0c0e;border:1px solid rgba(225,6,19,.35);color:#fff">Eliminar</button>
      </td>
    </tr>
  `).join('');

  els.prodBody.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click', ()=>{
    if(confirm("¿Eliminar producto?")){ db.products.remove(b.dataset.del); renderProducts(); }
  }));
  els.prodBody.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click', ()=>openModal(db.products.byId(b.dataset.edit))));
}

function renderOrders(){
  const orders = db.orders.all();
  els.ordersBody.innerHTML = orders.map(o=>`
    <tr>
      <td><strong>${escapeHtml(o.id)}</strong><div style="color:#b5b5b5;font-size:12px">${escapeHtml(new Date(o.createdAt).toLocaleString())}</div></td>
      <td>${escapeHtml(o.customer?.name||"")}</td>
      <td>${escapeHtml(o.customer?.delivery === 'envio' ? 'Envío' : 'Pickup')}</td>
      <td style="text-align:right">${money(o.total||0)}</td>
      <td>
        <select data-status="${escapeHtml(o.id)}" style="background:#0f0f12;border:1px solid #23232a;color:#fff;border-radius:12px;padding:8px">
          ${["pendiente","pagado","entregado","cancelado"].map(s=>`
            <option value="${s}" ${o.status===s?'selected':''}>${s}</option>
          `).join('')}
        </select>
      </td>
      <td style="text-align:right">
        <button class="btn ghost" data-view="${escapeHtml(o.id)}" style="padding:8px 10px;border-radius:12px">Ver</button>
      </td>
    </tr>
  `).join('') || `<tr><td colspan="6" style="color:#b5b5b5">Aún no hay pedidos.</td></tr>`;

  els.ordersBody.querySelectorAll('[data-status]').forEach(sel=>sel.addEventListener('change', ()=>{
    db.orders.updateStatus(sel.dataset.status, sel.value);
  }));
  els.ordersBody.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click', ()=>{
    const o = db.orders.all().find(x=>x.id===b.dataset.view);
    if(!o) return;
    const lines = [];
    lines.push(`Folio: ${o.id}`);
    lines.push(`Cliente: ${o.customer?.name||""}`);
    lines.push(`Tel: ${o.customer?.phone||""}`);
    lines.push(`Entrega: ${o.customer?.delivery||""}`);
    lines.push(`Estado: ${o.status}`);
    lines.push(`---`);
    (o.items||[]).forEach(it=>lines.push(`${it.qty} x ${it.name} (${it.brand}) - ${money(it.price*it.qty)}`));
    lines.push(`---`);
    lines.push(`Total: ${money(o.total||0)}`);
    if(o.customer?.notes) lines.push(`Notas: ${o.customer.notes}`);
    alert(lines.join('\n'));
  }));
}

function openModal(prod=null){
  els.modal.showModal();
  const isNew = !prod;
  els.mTitle.textContent = isNew ? "Nuevo producto" : "Editar producto";
  const p = prod || { id:"x"+uid(3), name:"", brand:"", category:"Suplementos", subcat:"", price:0, stock:10, tags:[] };
  els.mForm.dataset.editing = p.id;

  els.mForm.querySelector('[name="id"]').value = p.id;
  els.mForm.querySelector('[name="name"]').value = p.name || "";
  els.mForm.querySelector('[name="brand"]').value = p.brand || "";
  els.mForm.querySelector('[name="category"]').value = p.category || "";
  els.mForm.querySelector('[name="subcat"]').value = p.subcat || "";
  els.mForm.querySelector('[name="price"]').value = p.price || 0;
  els.mForm.querySelector('[name="stock"]').value = (p.stock ?? 10);
  els.mForm.querySelector('[name="tags"]').value = (p.tags||[]).join(',');
}

els.newProd.addEventListener('click', ()=>openModal(null));
els.mCancel.addEventListener('click', ()=>els.modal.close());

els.mForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const fd = new FormData(els.mForm);
  const prod = {
    id: (fd.get('id')||"").toString().trim(),
    name: (fd.get('name')||"").toString().trim(),
    brand: (fd.get('brand')||"").toString().trim(),
    category: (fd.get('category')||"").toString().trim(),
    subcat: (fd.get('subcat')||"").toString().trim(),
    price: Number(fd.get('price')||0),
    stock: Number(fd.get('stock')||0),
    tags: (fd.get('tags')||"").toString().split(',').map(s=>s.trim()).filter(Boolean)
  };
  if(!prod.id || !prod.name) return alert("ID y Nombre son obligatorios");
  db.products.upsert(prod);
  els.modal.close();
  renderProducts();
});

els.clearDemo.addEventListener('click', ()=>{
  if(confirm("Esto borra pedidos y carrito (demo). ¿Continuar?")){
    localStorage.removeItem('dg_orders');
    localStorage.removeItem('dg_cart');
    renderOrders();
    alert("Listo ✅");
  }
});

function renderAll(){
  renderProducts();
  renderOrders();
  els.who.textContent = "Conectado como Admin";
}

if(requireAuth()) renderAll();
