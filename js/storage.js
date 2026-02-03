import { defaultProducts, defaultCategories, defaultBlogs } from './seed.js';

const LS = {
  get(key, fallback){
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch(e){ return fallback; }
  },
  set(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
};

function ensure(key, value){
  const existing = LS.get(key, null);
  if(existing === null) LS.set(key, value);
}

export function seedIfEmpty(){
  ensure('dg_products', defaultProducts);
  ensure('dg_categories', defaultCategories);
  ensure('dg_orders', []);
  ensure('dg_blogs', defaultBlogs);
  ensure('dg_settings', {
    brandName: "Dinamita Gym",
    waNumber: (window.DG_WA_NUMBER || "5581674592"),
    accent: "#e10613",
    accent2: "#00b3c7"
  });
}

export const db = {
  products: {
    all(){ return LS.get('dg_products', []); },
    upsert(prod){
      const arr = LS.get('dg_products', []);
      const idx = arr.findIndex(p=>p.id===prod.id);
      if(idx>=0) arr[idx]=prod; else arr.push(prod);
      LS.set('dg_products', arr);
      return prod;
    },
    remove(id){
      const arr = LS.get('dg_products', []).filter(p=>p.id!==id);
      LS.set('dg_products', arr);
    },
    byId(id){ return this.all().find(p=>p.id===id) || null; }
  },
  categories: {
    all(){ return LS.get('dg_categories', []); }
  },
  orders: {
    all(){ return LS.get('dg_orders', []); },
    upsert(order){
      const arr = LS.get('dg_orders', []);
      const idx = arr.findIndex(o=>o.id===order.id);
      if(idx>=0) arr[idx]=order; else arr.unshift(order);
      LS.set('dg_orders', arr);
      return order;
    },
    updateStatus(id, status){
      const arr = LS.get('dg_orders', []);
      const idx = arr.findIndex(o=>o.id===id);
      if(idx>=0){ arr[idx].status=status; LS.set('dg_orders', arr); }
    }
  },
  blogs: { all(){ return LS.get('dg_blogs', []); } },
  settings: {
    get(){ return LS.get('dg_settings', {}); },
    set(s){ LS.set('dg_settings', s); }
  }
};
