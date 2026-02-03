import { db } from './storage.js';
import { money, escapeHtml } from './util.js';

function productCard(p){
  const tag = (p.tags||[])[0] || "";
  const tagHtml = tag ? `<div class="tag ${tag}">${tag.toUpperCase()}</div>` : "";
  return `
    <div class="card">
      <div class="img">
        ${tagHtml}
        <div class="ph" title="Aquí puedes poner tu foto después">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M4 7h16v10H4V7Z" stroke="rgba(255,255,255,.7)" stroke-width="1.7"/>
            <path d="M8 11l2 2 3-3 3 4" stroke="rgba(255,255,255,.7)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="9" cy="10" r="1" fill="rgba(255,255,255,.7)"/>
          </svg>
        </div>
      </div>
      <div class="body">
        <div class="small">${escapeHtml(p.brand)}</div>
        <div class="title">${escapeHtml(p.name)}</div>
        <div class="brandtxt">${escapeHtml(p.category)} • ${escapeHtml(p.subcat||"")}</div>
        <div class="price">${money(p.price)}</div>
        <div class="actions">
          <button class="btn ghost" data-add="${p.id}">Agregar</button>
          <a class="btn primary" href="#/checkout" data-go>Comprar</a>
        </div>
      </div>
    </div>
  `;
}

function filterProducts({category, query}){
  let arr = db.products.all();
  if(category) arr = arr.filter(p => p.category === category);
  if(query){
    arr = arr.filter(p => (
      (p.name||"").toLowerCase().includes(query) ||
      (p.brand||"").toLowerCase().includes(query) ||
      (p.category||"").toLowerCase().includes(query)
    ));
  }
  return arr;
}

export function renderHome({query}){
  const featured = db.products.all().filter(p => (p.tags||[]).includes("destacado")).slice(0,8);
  return `
  <section class="hero">
    <div class="container">
      <div class="slider">
        <div class="slide">
          <div>
            <h1>Explota tu potencial 💥</h1>
            <p>Catálogo Dinamita (demo) con carrito, checkout y panel de administración. Hecho para vender suplementos, accesorios y ropa desde el celular.</p>
            <div class="pills">
              <div class="pill">ENVÍO / PICKUP</div>
              <div class="pill">CARRITO</div>
              <div class="pill">ADMIN</div>
              <div class="pill">INVENTARIO</div>
            </div>
            <div class="cta">
              <a class="btn primary" href="#/category/Suplementos" data-go>Ver Suplementos</a>
              <a class="btn ghost" href="#/category/Accesorios%20deportivos" data-go>Ver Accesorios</a>
            </div>
          </div>
          <div class="hero-card">
            <div style="font-weight:900; font-size:14px; opacity:.9">Destacado de hoy</div>
            <div class="hero-prod">
              <div class="ph">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path d="M7 7h10l-1 14H8L7 7Z" stroke="rgba(255,255,255,.75)" stroke-width="1.7"/>
                  <path d="M9 7a3 3 0 0 1 6 0" stroke="rgba(255,255,255,.75)" stroke-width="1.7" stroke-linecap="round"/>
                </svg>
              </div>
              <div>
                <div class="small">${escapeHtml(featured[0]?.brand || "Dinamita")}</div>
                <div style="font-weight:950">${escapeHtml(featured[0]?.name || "Producto destacado")}</div>
                <div style="color:#b5b5b5;font-size:12px">${escapeHtml(featured[0]?.category || "")}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
              <div style="font-weight:950;font-size:20px">${featured[0] ? money(featured[0].price) : ""}</div>
              ${featured[0] ? `<button class="btn primary" data-add="${featured[0].id}">Agregar</button>` : ""}
            </div>
            <div style="color:#b5b5b5;font-size:12px">* En esta demo las imágenes son placeholder. Tú las puedes reemplazar.</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="h2">
        <h2>Si ellos confían, tú puedes confiar</h2>
        <span>Videos / testimonios (placeholder)</span>
      </div>
      <div class="videos">
        ${[1,2,3].map(()=>`
          <div class="vcard">
            <div class="vthumb">
              <div class="play">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M10 8l8 4-8 4V8Z" fill="rgba(255,255,255,.85)"/>
                </svg>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="h2">
        <h2>Destacados</h2>
        <span>${query ? `Filtrado por: "${escapeHtml(query)}"` : "Lo más fuerte para vender rápido"}</span>
      </div>
      <div class="grid">
        ${featured.map(productCard).join('')}
      </div>
    </div>
  </section>
  `;
}

export function renderCategory({category, query}){
  const items = filterProducts({category, query});
  return `
    <section class="section">
      <div class="container">
        <div class="h2">
          <h2>${escapeHtml(category || "Catálogo")}</h2>
          <span>${items.length} productos</span>
        </div>
        <div class="grid">
          ${items.map(productCard).join('') || `<div style="color:#b5b5b5">No hay productos aquí aún.</div>`}
        </div>
      </div>
    </section>
  `;
}

export function renderBlogs(){
  const posts = db.blogs.all();
  return `
    <section class="section">
      <div class="container">
        <div class="h2">
          <h2>Blogs</h2>
          <span>Contenido para SEO y confianza</span>
        </div>
        <div class="grid" style="grid-template-columns:repeat(3,1fr)">
          ${posts.map(p=>`
            <div class="card">
              <div class="img" style="height:120px"></div>
              <div class="body">
                <div class="small">${escapeHtml(p.date)}</div>
                <div class="title">${escapeHtml(p.title)}</div>
                <div class="brandtxt">${escapeHtml(p.excerpt)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

export function renderCheckout({cart}){
  const items = cart.itemsDetailed();
  return `
    <section class="section">
      <div class="container">
        <div class="h2">
          <h2>Checkout</h2>
          <span>${items.length ? `${items.length} items en tu carrito` : "Carrito vacío"}</span>
        </div>

        <div style="display:grid;grid-template-columns: 1.2fr .8fr; gap:12px">
          <div class="card">
            <div class="body">
              <form id="checkoutForm">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
                  <div>
                    <label style="font-weight:800;font-size:12px;color:#b5b5b5">Nombre</label>
                    <input name="name" required placeholder="Tu nombre" style="width:100%;margin-top:6px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--text)"/>
                  </div>
                  <div>
                    <label style="font-weight:800;font-size:12px;color:#b5b5b5">Teléfono</label>
                    <input name="phone" placeholder="WhatsApp o celular" style="width:100%;margin-top:6px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--text)"/>
                  </div>
                </div>

                <div style="margin-top:10px">
                  <label style="font-weight:800;font-size:12px;color:#b5b5b5">Entrega</label>
                  <select name="delivery" style="width:100%;margin-top:6px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--text)">
                    <option value="pickup">Recoger en el gym</option>
                    <option value="envio">Envío</option>
                  </select>
                </div>

                <div style="margin-top:10px">
                  <label style="font-weight:800;font-size:12px;color:#b5b5b5">Notas</label>
                  <textarea name="notes" rows="3" placeholder="Ej: sabor, horario, dirección (si es envío)..." style="width:100%;margin-top:6px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px;color:var(--text)"></textarea>
                </div>

                <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap">
                  <button class="btn primary" type="submit" style="flex:1;justify-content:center">Confirmar por WhatsApp</button>
                  <a class="btn ghost" href="#/" data-go style="flex:1;justify-content:center">Seguir comprando</a>
                </div>
                <div style="color:#b5b5b5;font-size:12px;margin-top:10px">
                  Al confirmar, el pedido se guarda en el panel Admin y se abre WhatsApp para cerrar la venta.
                </div>
              </form>
            </div>
          </div>

          <div class="card">
            <div class="body">
              <div style="font-weight:950;margin-bottom:10px">Resumen</div>
              ${items.map(it=>`
                <div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(255,255,255,.12)">
                  <div>
                    <div style="font-weight:900">${escapeHtml(it.name)}</div>
                    <div style="color:#b5b5b5;font-size:12px">${it.qty} x ${money(it.price)}</div>
                  </div>
                  <div style="font-weight:950">${money(it.price*it.qty)}</div>
                </div>
              `).join('') || `<div style="color:#b5b5b5">Agrega productos para continuar.</div>`}
              <div class="totals">
                <div style="color:#b5b5b5;font-weight:800">Total</div>
                <div style="font-weight:950;font-size:20px">${money(cart.total())}</div>
              </div>
              <a class="btn ghost" href="admin.html" style="width:100%;justify-content:center" target="_blank">Abrir Panel Admin</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
