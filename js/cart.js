import { db } from './storage.js';

export class Cart{
  constructor(){
    this.key = 'dg_cart';
    this.items = this._load();
  }
  _load(){
    try { return JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch(e){ return {}; }
  }
  _save(){ localStorage.setItem(this.key, JSON.stringify(this.items)); }
  add(id, delta=1){
    const q = (this.items[id]||0) + delta;
    if(q<=0) delete this.items[id]; else this.items[id]=q;
    this._save();
  }
  setQty(id, qty){
    const q = Math.max(1, qty|0);
    this.items[id]=q; this._save();
  }
  remove(id){ delete this.items[id]; this._save(); }
  clear(){ this.items={}; this._save(); }
  count(){ return Object.values(this.items).reduce((a,b)=>a+b,0); }
  itemsDetailed(){
    const prods = db.products.all();
    return Object.entries(this.items).map(([id,qty])=>{
      const p = prods.find(x=>x.id===id);
      return p ? {...p, qty} : null;
    }).filter(Boolean);
  }
  total(){
    return this.itemsDetailed().reduce((sum,it)=>sum + it.price*it.qty, 0);
  }
}
