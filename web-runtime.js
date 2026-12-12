/* Standalone browser runtime. No Entry cookies, account tokens or third-party proxy. */
'use strict';
function ent2Route() {
 const hash=window.location.hash.slice(1);
 return new URL(/^\/ent2(?:\/|\?|$)/.test(hash)?hash:'/ent2','https://ent2.invalid');
}
function ent2PushState(state,title,target){
 const raw=String(target||'/ent2').replace(/^#/,'');
 if(/^\/ent2(?:\/|\?|$)/.test(raw))history.pushState(state,title,'#'+raw);
}
let ent2NetworkError='';
function ent2RefreshNetworkNotice(){
 const box=document.getElementById('ent2-network-notice');
 if(box){box.hidden=!ent2NetworkError;box.textContent=ent2NetworkError;}
}
const ENT2_PUBLIC_OPERATIONS=new Set(['SELECT_USER_BY_NICKNAME','SELECT_USER_LIST','FIND_USERSTATUS_BY_USERNAME','SELECT_USER_PROJECTS','SELECT_PROJECTS','SELECT_PROJECT','SELECT_DISCUSS_LIST','SELECT_ENTRYSTORY','SELECT_QNA_LIST','LIKE_LIST','SELECT_COMMENTS','SELECT_DISCUSS']);
async function ent2ApiFetch(url,init={}){
 const u=new URL(url), op=u.pathname.split('/').pop();
 if(u.origin!=='https://playentry.org'||!ENT2_PUBLIC_OPERATIONS.has(op))throw Error('웹에서는 공개 조회만 지원합니다.');
 const body=JSON.parse(init.body||'{}');
 if(!/^\s*query\b/.test(body.query||'')||/\bmutation\b/.test(body.query||''))throw Error('읽기 전용 조회만 지원합니다.');
 try {
  const res=await fetch(u.href,{method:'POST',headers:{'Content-Type':'application/json','x-client-type':'Client'},credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify(body)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const json=await res.clone().json();
  if(json.errors?.length&&!json.data)throw Error('공개 API가 조회를 거부했습니다.');
  ent2NetworkError='';ent2RefreshNetworkNotice();return res;
 }catch(e){
  ent2NetworkError='엔트리 공개 API에 연결할 수 없습니다. CORS 또는 API 권한 제한일 수 있습니다. 로컬 닉네임 검색과 검색 기록은 계속 사용할 수 있습니다.';
  ent2RefreshNetworkNotice();throw Error('엔트리 공개 API 연결 실패: '+e.message);
 }
}
function ent2IsPublicProject(p){return !!p&&(p.isopen===true||p.isopen===1||p.isopen==='true');}
function ent2IsPublicPost(p){return !!p&&(!p.category||! /^[a-f0-9]{24}$/i.test(String(p.category)));}
function renderEnt2ProfileUnavailable(container,userId,reason){
 container.replaceChildren();
 const id=String(userId||''),entry=typeof ent2DataEntries!=='undefined'&&ent2DataEntries?ent2DataEntries.find(x=>x.id===id):null;
 const card=document.createElement('section');card.className='ent2-offline-card';
 const h=document.createElement('h3');h.textContent=entry?entry.nickname+' · 로컬 DB 검색 결과':'프로필 조회 안내';
 const p=document.createElement('p');p.textContent='ID: '+id;
 const msg=document.createElement('p');msg.textContent='상세 정보는 엔트리 공개 API 연결이 필요합니다. '+(reason||'');
 card.append(h,p,msg);
 if(/^[a-f0-9]{24}$/i.test(id)){const a=document.createElement('a');a.href='https://playentry.org/profile/'+id;a.target='_blank';a.rel='noopener noreferrer';a.textContent='엔트리 공식 프로필 열기';card.append(a);}
 container.append(card);
}
function ent2SanitizePostHtml(content){
 if(!content)return '(내용이 없습니다.)';
 if(!/<[a-z][\s\S]*>/i.test(content))return escapeHtml(content).replace(/\n/g,'<br>');
 const t=document.createElement('template');t.innerHTML=String(content);
 const out=document.createElement('div');
 const allowed=new Set(['P','BR','DIV','SPAN','B','STRONG','I','EM','U','S','DEL','UL','OL','LI','BLOCKQUOTE','PRE','CODE','A','IMG','H1','H2','H3','H4','HR']);
 const blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','META','LINK','BASE','SVG','MATH','TEMPLATE']);
 function url(v){try{const u=new URL(v,'https://playentry.org/');return ['https:','http:'].includes(u.protocol)?u.href:'';}catch(e){return '';}}
 function add(n,parent){
  if(n.nodeType===3){parent.append(document.createTextNode(n.nodeValue||''));return;}
  if(n.nodeType!==1||blocked.has(n.tagName))return;
  if(!allowed.has(n.tagName)){for(const c of n.childNodes)add(c,parent);return;}
  const e=document.createElement(n.tagName.toLowerCase());
  if(n.tagName==='A'){const href=url(n.getAttribute('href')||'');if(href)e.href=href;e.target='_blank';e.rel='noopener noreferrer';e.style.color='#3182f6';}
  if(n.tagName==='IMG'){const src=url(n.getAttribute('src')||n.getAttribute('data-src')||'');if(!src.startsWith('https:'))return;e.src=src;e.loading='lazy';e.referrerPolicy='no-referrer';e.alt=n.getAttribute('alt')||'';e.style.cssText='max-width:100%;height:auto;border-radius:12px;margin:12px 0;display:block';}
  for(const c of n.childNodes)add(c,e);parent.append(e);
 }
 for(const c of t.content.childNodes)add(c,out);
 return out.innerHTML;
}
document.addEventListener('error',ev=>{
 const img=ev.target;if(!(img instanceof HTMLImageElement))return;
 if(img.dataset.ent2Fallback==='hide'){img.parentElement.style.display='none';return;}
 if(img.dataset.ent2Fallback==='default'&&!img.dataset.fallbackTried){img.dataset.fallbackTried='1';img.src='https://playentry.org/img/DefaultCardUserThmb.svg';}
},true);
