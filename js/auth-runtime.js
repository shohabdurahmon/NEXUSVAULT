(function(){
'use strict';
const LS='nexus_static_v2_';
const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const page=document.body.dataset.page || (location.pathname.split('/').pop().replace('.html','')||'index');
function get(k,d){try{const raw=localStorage.getItem(LS+k);return raw==null?d:JSON.parse(raw)}catch{return d}}
function users(){let u=get('users',null); if(!u){u=[{id:1,email:'demo@nexus.local',first_name:'Demo',password:'demo12345',is_active:true,created_at:new Date().toISOString()}];localStorage.setItem(LS+'users',JSON.stringify(u));} return u}
function emailOk(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v||'').trim().toLowerCase())}
function clearErrors(form){form.querySelectorAll('.field-error').forEach(e=>e.textContent='');form.querySelectorAll('.form-control').forEach(i=>i.classList.remove('auth-field-bad','auth-field-ok'));const a=form.querySelector('.auth-alert');if(a){a.textContent='';a.classList.remove('show');a.style.display='none'}}
function setField(form,name,msg){const el=form.querySelector(`[name="${name}"]`);const box=form.querySelector(`[data-error-for="${name}"]`);if(el)el.classList.add('auth-field-bad');if(box)box.textContent=msg;}
function alertBox(form,msg,type){const a=form.querySelector('.auth-alert');if(!a)return; a.textContent=msg; a.classList.add('show'); a.style.display='flex'; if(type==='ok'){a.style.borderColor='rgba(0,255,135,.35)';a.style.background='rgba(0,255,135,.08)';a.style.color='var(--accent-green)'}else{a.style.borderColor='rgba(255,80,100,.35)';a.style.background='rgba(255,80,100,.08)';a.style.color='#ff9ba5'}}
function validateLogin(form){clearErrors(form);let ok=true;const email=(form.username?.value||'').trim();const pass=form.password?.value||''; if(!emailOk(email)){setField(form,'username','Emailni to‘g‘ri kiriting.'); ok=false;} if(!pass){setField(form,'password','Parolni kiriting.'); ok=false;} if(!ok){alertBox(form,'Iltimos, formadagi xatolarni to‘g‘rilang.'); return false;} const found=users().find(u=>String(u.email).toLowerCase()===email.toLowerCase() && u.password===pass && u.is_active!==false); if(!found){setField(form,'username',''); setField(form,'password',''); alertBox(form,'Email yoki parol noto‘g‘ri.'); return false;} alertBox(form,'Kirish muvaffaqiyatli. Yo‘naltirilmoqda...','ok'); return true;}
function validateRegister(form){clearErrors(form);let ok=true;const email=(form.email?.value||'').trim().toLowerCase();const p1=form.password1?.value||'';const p2=form.password2?.value||''; if(!emailOk(email)){setField(form,'email','Emailni to‘g‘ri kiriting.'); ok=false;} else if(users().some(u=>String(u.email).toLowerCase()===email)){setField(form,'email','Bu email bilan akkaunt mavjud.'); ok=false;} if(p1.length<8){setField(form,'password1','Parol kamida 8 ta belgi bo‘lishi kerak.'); ok=false;} if(p2!==p1){setField(form,'password2','Parollar bir xil emas.'); ok=false;} if(!ok){alertBox(form,'Iltimos, formadagi xatolarni to‘g‘rilang.'); return false;} alertBox(form,'Akkaunt yaratilmoqda...','ok'); return true;}
function init(){
  $$('form').forEach(form=>{
    form.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{inp.classList.remove('auth-field-bad');const e=form.querySelector(`[data-error-for="${inp.name}"]`); if(e)e.textContent='';}));
    form.addEventListener('submit',ev=>{if(page==='login'&&!validateLogin(form)){ev.preventDefault();ev.stopImmediatePropagation();} if(page==='register'&&!validateRegister(form)){ev.preventDefault();ev.stopImmediatePropagation();}}, true);
  });
  const id=get('currentUserId',null); const current=users().find(u=>u.id===id); if(current && (page==='login'||page==='register')){const c=$('.auth-container'); if(c && !$('.auth-user-pill')){const d=document.createElement('div');d.className='auth-user-pill';d.style.margin='0 auto 1rem';d.innerHTML='👤 Siz allaqachon <strong>'+String(current.email).replace(/[&<>]/g,'')+'</strong> bilan kirgansiz';c.prepend(d);}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
