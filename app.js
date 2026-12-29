const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage[k])??d}catch{return d}},set(k,v){try{localStorage[k]=JSON.stringify(v)}catch{}}};
const wa=t=>window.open(`https://wa.me/${CONFIG.wa}?text=${encodeURIComponent(t)}`,'_blank','noopener');
const ksh=n=>'KSh '+n.toLocaleString('en-KE');
$$('[data-wa]').forEach(a=>{a.href=`https://wa.me/${CONFIG.wa}?text=${encodeURIComponent(a.dataset.wa)}`;a.target='_blank'});
$$('[data-glovo]').forEach(a=>{a.href=CONFIG.glovo;a.target='_blank';a.rel='noopener'});
$('#burger').onclick=e=>e.target.setAttribute('aria-expanded',$('nav').classList.toggle('open'));
// slideshow
const S=$$('.slide');let si=0;if(S.length>1){const D=$$('.dots button'),go=i=>{S[si].classList.remove('on');D[si].classList.remove('on');si=i;S[i].classList.add('on');D[i].classList.add('on')};D.forEach((d,i)=>d.onclick=()=>go(i));if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>go((si+1)%S.length),5500)}
// menu and cart
const items=Object.entries(MENU).flatMap(([cat,s])=>s.split('|').map(x=>{const i=x.lastIndexOf(' ');return{cat,name:x.slice(0,i),price:+x.slice(i+1)}}));
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
['Clay Pot Chicken','Chicken Stuffed With Green Veg','Chicken Tikka','Chicken','Kofta','Mustard Gravy','Tikka Paneer','Tikki','Chicken Sausages With Fries'].forEach(name=>items.push({cat:'Price on request',name,price:null}));
let cart=store.get('cart',{}),cat='All';
const change=(n,d)=>{cart[n]=(cart[n]||0)+d;if(cart[n]<1)delete cart[n];store.set('cart',cart);draw()};
const qty=n=>`<span class="q"><button data-n="${n}" data-d="-1" aria-label="Less ${n}">−</button><span>${cart[n]||0}</span><button data-n="${n}" data-d="1" aria-label="Add ${n}">+</button></span>`;
function draw(){
 const lines=items.filter(i=>cart[i.name]&&!CONFIG.soldOut.includes(i.name)),sub=lines.reduce((t,i)=>t+i.price*cart[i.name],0);
 if($('#menu')){const q=$('#search').value.toLowerCase();
  $('#menu').innerHTML=items.filter(i=>(cat=='All'||i.cat==cat)&&i.name.toLowerCase().includes(q)).map(i=>{const ask=`https://wa.me/${CONFIG.wa}?text=${encodeURIComponent('Hello Zaika Lounge, I would like to ask about '+i.name)}`,out=CONFIG.soldOut.includes(i.name);
   return`<article class="card${out?' out':''}"><div class="ph"><img loading="lazy" decoding="async" alt="${i.name}" src="images/images/menu/${slug(i.name)}.jpg" onerror="this.remove()"></div><div class="body"><small>${i.cat=='Price on request'?'Ask us':i.cat}</small><h3>${i.name}</h3><p class="price">${i.price==null?'Price on request':ksh(i.price)}</p><div class="act">${out?'<em>Sold out</em>':i.price==null?`<a class="btn" href="${ask}" target="_blank">Ask price</a>`:qty(i.name)+`<a href="${ask}" target="_blank">Ask about it</a>`}</div></div></article>`}).join('')||'<p>No dishes match. Try another word or category.</p>'}
 if($('#cart')){$('#cart').innerHTML=lines.map(i=>`<div class="row"><span>${i.name}<br><small>${ksh(i.price)} × ${cart[i.name]} = ${ksh(i.price*cart[i.name])}</small></span><span>${qty(i.name)} <button class="btn line" data-n="${i.name}" data-d="-999">Remove</button></span></div>`).join('')||'<p>Your order is empty. Add a dish from the list.</p>';
  const del=$('#order [name=type]').value=='Home Delivery',fee=del?CONFIG.deliveryFee:0;$('#addr').hidden=!del;$('#addr input').required=del;
  $('#total').innerHTML=`Subtotal: ${ksh(sub)}<br>Delivery fee: ${fee==null?'to be confirmed':ksh(fee)}<br><b>Total: ${ksh(sub+(fee||0))}${fee==null?' plus delivery':''}</b>`}
 $$('.count').forEach(e=>e.textContent=lines.reduce((t,i)=>t+cart[i.name],0));
 return{lines,sub}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)change(b.dataset.n,+b.dataset.d)});
if($('#cats')){$('#cats').innerHTML=['All',...Object.keys(MENU),'Price on request'].map(c=>`<button type="button" class="${c=='All'?'on':''}">${c}</button>`).join('');$('#cats').onclick=e=>{if(e.target.tagName!='BUTTON')return;cat=e.target.textContent;$$('#cats button').forEach(b=>b.classList.toggle('on',b==e.target));draw()};$('#search').oninput=draw}
if($('#order')){$('#order').onchange=draw;$('#order').onsubmit=e=>{e.preventDefault();const{lines,sub}=draw(),f=new FormData(e.target);if(!lines.length)return alert('Add at least one dish first.');const del=f.get('type')=='Home Delivery',fee=del?CONFIG.deliveryFee:0;
 wa([`*Zaika Lounge order ZL-${Date.now().toString(36).toUpperCase()}*`,`Name: ${f.get('name')}`,`Phone: ${f.get('phone')}`,'',...lines.map(i=>`${cart[i.name]} × ${i.name} @ ${ksh(i.price)} = ${ksh(cart[i.name]*i.price)}`),'',`Subtotal: ${ksh(sub)}`,`Option: ${f.get('type')}`,del&&`Address: ${f.get('address')}`,del&&`Delivery fee: ${fee==null?'Please confirm':ksh(fee)}`,`Total: ${ksh(sub+(fee||0))}${fee==null?' plus delivery fee':''}`,f.get('notes')&&`Instructions: ${f.get('notes')}`].filter(x=>x!==false&&x!==null&&x!=='').join('\n'))}}
// enquiry forms
$$('form[data-type]').forEach(f=>{const d=f.querySelector('[type=date]');if(d)d.min=new Date().toLocaleDateString('en-CA');f.onsubmit=e=>{e.preventDefault();wa(`*${f.dataset.type}*\n`+[...new FormData(f)].filter(x=>x[1]).map(([k,v])=>`${k}: ${v}`).join('\n'))}});
if($('#events'))$('#events').innerHTML=CONFIG.events.map(v=>`<div><h3>${v.title}</h3><p><b>${v.date}</b><br>${v.text}</p></div>`).join('');
// lightbox
$$('.gallery>button').forEach(b=>b.onclick=()=>{const i=b.querySelector('img');if(!i)return;$('#box img').src=i.src;$('#box img').alt=i.alt;$('#box').showModal()});
// cookies and map
const map=()=>$$('iframe[data-src]').forEach(f=>f.src=f.dataset.src);
const consent=store.get('consent');if(consent=='all')map();else $$('.loadmap').forEach(b=>b.hidden=false);
$$('.loadmap').forEach(b=>b.onclick=()=>{map();b.hidden=true});
$('#cookie').hidden=!!consent;$$('[data-c]').forEach(b=>b.onclick=()=>{store.set('consent',b.dataset.c);$('#cookie').hidden=true;if(b.dataset.c=='all'){map();$$('.loadmap').forEach(x=>x.hidden=true)}});
$('#prefs').onclick=()=>$('#cookie').hidden=false;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('hide');io.unobserve(e.target)}}),{rootMargin:'0px 0px -60px'});
$$('.reveal').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('hide');io.observe(e)}});
draw();
$$('video[autoplay]').forEach(v=>{v.muted=true;v.play().catch(()=>{})});
