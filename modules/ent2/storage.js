var Ent2Storage = {
 async get(key, fallback=null) { try { const s=localStorage.getItem(key); return s===null?fallback:JSON.parse(s); } catch(e) {return fallback;} },
 async set(key,value) {try {localStorage.setItem(key,JSON.stringify(value));}catch(e){}}
};
function getCSRFToken(){return null;}
function getPlayEntryFetchHeaders(){return {'Content-Type':'application/json','x-client-type':'Client'};}
function escapeHtml(str){return String(str??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}
