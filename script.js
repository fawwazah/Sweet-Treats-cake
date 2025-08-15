// Blissful Bites v2 — script.js
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ------- Slider (max 5 items already in HTML) ------- */
const slider = document.querySelector('.slider');
const track = document.querySelector('.slider-track');
const slides = Array.from(document.querySelectorAll('.slide'));
const prevBtn = document.querySelector('.slider-btn.prev');
const nextBtn = document.querySelector('.slider-btn.next');
const dotsWrap = document.querySelector('.slider-dots');

let index = 0;
let autoplay = slider?.dataset.autoplay === 'true';
let interval = Number(slider?.dataset.interval || 4000);
let timerId = null;

// Build dots
slides.forEach((_, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', 'Ke slide ' + (i+1));
  b.addEventListener('click', () => goTo(i));
  dotsWrap.appendChild(b);
});
function updateDots(){
  dotsWrap.querySelectorAll('button').forEach((b,i)=>{
    b.setAttribute('aria-current', String(i===index));
  });
}
function goTo(i){
  index = (i + slides.length) % slides.length;
  const x = index * track.clientWidth;
  track.scrollTo({left: x, behavior: 'smooth'});
  updateDots();
  restartAutoplay();
}
function next(){ goTo(index+1) }
function prev(){ goTo(index-1) }
nextBtn?.addEventListener('click', next);
prevBtn?.addEventListener('click', prev);
window.addEventListener('resize', () => goTo(index));
slider?.addEventListener('keydown', e => {
  if(e.key === 'ArrowRight') next();
  if(e.key === 'ArrowLeft') prev();
});
slider?.setAttribute('tabindex','0');
let startX = 0, down = false;
track.addEventListener('pointerdown', e => { down = true; startX = e.clientX; track.setPointerCapture(e.pointerId); });
track.addEventListener('pointerup', e => {
  if(!down) return;
  const dx = e.clientX - startX;
  if(Math.abs(dx) > 40){ dx < 0 ? next() : prev(); }
  down = false;
});
function startAutoplay(){ if(!autoplay) return; stopAutoplay(); timerId = setInterval(next, interval); }
function stopAutoplay(){ if(timerId) clearInterval(timerId); }
function restartAutoplay(){ stopAutoplay(); startAutoplay(); }
slider?.addEventListener('mouseenter', stopAutoplay);
slider?.addEventListener('mouseleave', startAutoplay);
startAutoplay();

/* ------- Cart logic + Checkout (WhatsApp) ------- */
const cart = [];
const cartItemsEl = document.querySelector('.cart-items');
const totalEl = document.querySelector('.total-amount');
const cartDrawer = document.querySelector('.cart-drawer');
const openCartBtns = document.querySelectorAll('.open-cart');
const closeCartBtn = document.querySelector('.close-cart');
const clearCartBtn = document.querySelector('.clear-cart');
const checkoutBtn = document.querySelector('.checkout');
const badge = document.querySelector('.cart-badge');
const whatsappBtn = document.getElementById('whatsapp-btn');

function formatIDR(n){
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}
function updateBadge(){
  const qty = cart.reduce((a,c)=>a+c.qty,0);
  if(badge) badge.textContent = String(qty);
}
function renderCart(){
  cartItemsEl.innerHTML = '';
  let sum = 0;
  cart.forEach((item, idx) => {
    const li = document.createElement('li');
    const info = document.createElement('div');
    info.textContent = `${item.name} — ${formatIDR(item.price)} x ${item.qty}`;
    const qtyBox = document.createElement('div');
    qtyBox.className = 'qty';
    const minus = document.createElement('button'); minus.textContent = '−';
    const plus = document.createElement('button'); plus.textContent = '+';
    minus.addEventListener('click', ()=>{ item.qty = Math.max(0, item.qty-1); if(item.qty===0) cart.splice(idx,1); renderCart(); });
    plus.addEventListener('click', ()=>{ item.qty += 1; renderCart(); });
    qtyBox.appendChild(minus); qtyBox.appendChild(plus);
    li.appendChild(info); li.appendChild(qtyBox);
    cartItemsEl.appendChild(li);
    sum += item.price * item.qty;
  });
  totalEl.textContent = formatIDR(sum);
  updateBadge();
}
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = Number(btn.dataset.price);
    const existing = cart.find(i => i.name === name);
    if(existing) existing.qty += 1;
    else cart.push({ name, price, qty:1 });
    renderCart();
    openCart();
  });
});
openCartBtns.forEach(b=> b.addEventListener('click', openCart));
function openCart(){ cartDrawer.setAttribute('aria-hidden','false'); }
function closeCart(){ cartDrawer.setAttribute('aria-hidden','true'); }
closeCartBtn?.addEventListener('click', closeCart);
clearCartBtn?.addEventListener('click', () => { cart.length = 0; renderCart(); });

function buildOrderText(){
  let lines = ['Halo Blissful Bites, saya ingin pesan:', ''];
  cart.forEach(i => lines.push(`- ${i.name} x ${i.qty} @ ${formatIDR(i.price)}`));
  const total = cart.reduce((a,c)=>a + c.price*c.qty, 0);
  lines.push('', `Total: ${formatIDR(total)}`);
  lines.push('', 'Alamat toko:', 'Jl. Bersama ke arah yang lebih baik baik RT 00 RW 01');
  return lines.join('\n');
}
function whatsappCheckout(){
  const text = encodeURIComponent(buildOrderText());
  // NOTE: You can change the phone number below to the store's WhatsApp.
  const url = `https://wa.me/?text=${text}`;
  window.open(url, '_blank');
}
checkoutBtn?.addEventListener('click', whatsappCheckout);
if(whatsappBtn){ whatsappBtn.addEventListener('click', e => { e.preventDefault(); whatsappCheckout(); }); }

/* ------- Kritik & Saran (open mailto draft) ------- */
document.getElementById('send-feedback')?.addEventListener('click', () => {
  const name = document.getElementById('fb-name')?.value || '';
  const email = document.getElementById('fb-email')?.value || '';
  const message = document.getElementById('fb-message')?.value || '';
  const subject = encodeURIComponent('Kritik & Saran - Blissful Bites');
  const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`);
  window.location.href = `mailto:hello@blissfulbites.local?subject=${subject}&body=${body}`;
});

/* ------- Back to top ------- */
document.querySelector('.back-to-top')?.addEventListener('click', e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
