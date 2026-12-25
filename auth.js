(()=>{const KEY='AIzaSyCJExKu8OEgdq75aUiQqEaZlPZ5PNf6wWQ',DB='https://spitz-battle-default-rtdb.firebaseio.com',SES='spitz-session',LOG='spitz-history';
let ses=null;const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const call=async(url,body)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error&&j.error.message||'ERROR');return j};
const token=async()=>{const j=await call('https://securetoken.googleapis.com/v1/token?key='+KEY,{grant_type:'refresh_token',refresh_token:ses.refresh});return j.id_token};
const url=t=>`${DB}/users/${ses.uid}/history.json?auth=${t}`;
window.cloudSave=async list=>{if(!ses)return;try{await fetch(url(await token()),{method:'PUT',body:JSON.stringify(list)})}catch(e){}};
async function sync(){try{const r=await fetch(url(await token()));if(!r.ok)return;const cloud=await r.json()||[],local=get(LOG)||[],seen=new Set();
 const all=[...local,...cloud].filter(x=>{const k=x.d+x.text;return !seen.has(k)&&seen.add(k)}).slice(0,50);put(LOG,all);cloudSave(all)}catch(e){}}
const el=(tag,text,css)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(css)e.style.cssText=css;return e};
function badge(){window.NICK=ses.nick;const b=el('button',`👤 ${ses.nick}　ログアウト`,'display:block;margin:16px auto;padding:8px 16px;border-radius:99px;font:inherit');let armed=false;
 b.onclick=()=>{if(!armed){armed=true;b.textContent='もう一度押すとログアウト';return}try{localStorage.removeItem(SES);localStorage.removeItem(LOG);sessionStorage.clear()}catch(e){}location.href='./'};
 document.querySelector('main').appendChild(b)}
function gate(){const o=el('div','','position:fixed;inset:0;z-index:99;background:#0f3d36;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:24px;font:16px sans-serif;text-align:center');
 const css='font:inherit;padding:14px;border-radius:10px;border:0;width:100%;max-width:340px;margin:0 auto;box-sizing:border-box';
 const n=el('input','',css),p=el('input','',css),msg=el('div','ニックネームとパスワードを入力してね');n.placeholder='ニックネーム（10文字まで）';n.maxLength=10;p.type='password';p.placeholder='パスワード（6文字以上）';
 const go=async create=>{const nick=n.value.normalize('NFKC').trim(),pw=p.value;if(!nick||pw.length<6){msg.textContent='ニックネームと、6文字以上のパスワードを入力してね';return}
  msg.textContent='接続中…';try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nick.toLowerCase()));
   const email=Array.from(new Uint8Array(h).slice(0,16),v=>v.toString(16).padStart(2,'0')).join('')+'@spitz.example';
   const j=await call(`https://identitytoolkit.googleapis.com/v1/accounts:${create?'signUp':'signInWithPassword'}?key=${KEY}`,{email,password:pw,returnSecureToken:true});
   ses={nick,uid:j.localId,refresh:j.refreshToken};put(SES,ses);if(!create)try{localStorage.removeItem(LOG)}catch(e){}await sync();o.remove();badge()}
  catch(e){const m=String(e.message);msg.textContent=m.includes('EMAIL_EXISTS')?'そのニックネームは使われています':/INVALID|NOT_FOUND/.test(m)?'ニックネームかパスワードが違います':'接続できません（'+m+'）'}};
 const a=el('button','ログイン',css+';background:#ffd23f;font-weight:900'),b=el('button','はじめての人：アカウントを作る',css);a.onclick=()=>go(false);b.onclick=()=>go(true);
 o.append(el('h1','スピッツ曲カードバトル','font-size:22px'),msg,n,p,a,b,el('small','パスワードは忘れると戻せません。ほかのサービスと違うものにしてね'));document.body.appendChild(o)}
ses=get(SES);if(ses){badge();sync()}else gate();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')})();
