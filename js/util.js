export function money(n){
  try { return new Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN'}).format(n); }
  catch(e){ return '$' + (Math.round(n*100)/100).toFixed(2); }
}
export function uid(len=8){
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for(let i=0;i<len;i++) out += chars[Math.floor(Math.random()*chars.length)];
  return out;
}
export function escapeHtml(s){
  return (s||"").toString()
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replaceAll('"',"&quot;").replaceAll("'","&#039;");
}
