/* Subsolo 13 — Dark Maximalista
   - Modal de produto com quantidade
   - Carrinho quantitativo com localStorage (entre páginas)
   - Partes defensivas para páginas sem certos elementos
   - Animação de “reveal on scroll” para cards
*/
document.addEventListener('DOMContentLoaded', () => {
  const cartKey = 'subsolo13_max_cart_v1';

  // header/nav
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.querySelector('.main-nav');
  if (menuToggle && mainNav){
    menuToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
  }

  // elements (nem todas as páginas têm todos)
  const cartCountEls = document.querySelectorAll('#cart-count');
  const carrinhoEl = document.getElementById('carrinho');
  const btnCarrinhoEls = document.querySelectorAll('#btnCarrinho');
  const fecharCarrinhoBtns = document.querySelectorAll('#fecharCarrinho');
  const carrinhoItensEl = document.getElementById('carrinhoItens');
  const totalEl = document.getElementById('total');
  const limparCarrinhoBtn = document.getElementById('limparCarrinho');
  const finalizarBtn = document.getElementById('finalizarCompra');
  const yearEl = document.getElementById('year');

  // modal (apenas no shop)
  const modal = document.getElementById('modalProduto');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalNome = document.getElementById('modalNome');
  const modalDesc = document.getElementById('modalDesc');
  const modalPreco = document.getElementById('modalPreco');
  const modalMedia = document.getElementById('modalMedia');
  const modalAdd = document.getElementById('modalAdd');
  const closeModalBtn = document.getElementById('closeModal');
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const qtyValue = document.getElementById('qtyValue');

  // state
  let cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
  let currentModal = null;
  let modalQty = 1;

  // helpers
  const fmt = n => 'R$ ' + Number(n).toFixed(2);
  const esc = s => (s+'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]));

  function persist(){ localStorage.setItem(cartKey, JSON.stringify(cart)); updateCartUI(); }
  function updateCartUI(){
    const count = cart.reduce((s,i)=>s+(i.qty||1),0);
    cartCountEls.forEach(el => el.textContent = count);

    if (carrinhoItensEl){
      carrinhoItensEl.innerHTML = '';
      let total = 0;
      cart.forEach((it, idx) => {
        total += it.price * it.qty;
        const li = document.createElement('li');
        li.innerHTML = `
          <div class="item-info">
            <div class="name">${esc(it.name)}</div>
            <div class="meta">${fmt(it.price)} • Qtd: ${it.qty}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
            <div class="cart-qty" data-index="${idx}">
              <button class="qty-decr" aria-label="Diminuir">−</button>
              <div style="min-width:28px;text-align:center">${it.qty}</div>
              <button class="qty-incr" aria-label="Aumentar">+</button>
            </div>
            <div style="font-weight:900">${fmt(it.price * it.qty)}</div>
          </div>`;
        carrinhoItensEl.appendChild(li);
      });
      if (totalEl) totalEl.textContent = fmt(total);
    }
  }

  function openCart(){ if(carrinhoEl){ carrinhoEl.classList.add('aberto'); carrinhoEl.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; } }
  function closeCart(){ if(carrinhoEl){ carrinhoEl.classList.remove('aberto'); carrinhoEl.setAttribute('aria-hidden','true'); document.body.style.overflow=''; } }

  // init
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  updateCartUI();

  // Add via card
  document.addEventListener('click', e => {
    if (e.target.matches('.add-cart')){
      const card = e.target.closest('.card');
      if (!card) return;
      const id = card.dataset.id;
      const name = card.dataset.name || card.querySelector('.card-title')?.textContent || 'Produto';
      const price = parseFloat(card.dataset.price || '0') || 0;
      const found = cart.find(i => i.id === id);
      if (found) found.qty += 1; else cart.push({ id, name, price, qty:1 });
      persist();
      openCart();
    }
  });

  // Ver (modal)
  document.addEventListener('click', e => {
    if (e.target.matches('.view-product')){
      const card = e.target.closest('.card');
      if (!card || !modal) return;
      currentModal = {
        id: card.dataset.id,
        name: card.dataset.name || card.querySelector('.card-title')?.textContent || 'Produto',
        price: parseFloat(card.dataset.price || '0') || 0,
        desc: card.dataset.desc || card.querySelector('.card-desc')?.textContent || '',
        img: card.querySelector('.card-media img')?.src || ''
      };
      modalQty = 1;
      if (qtyValue) qtyValue.textContent = '1';
      if (modalNome) modalNome.textContent = currentModal.name;
      if (modalDesc) modalDesc.textContent = currentModal.desc;
      if (modalPreco) modalPreco.textContent = fmt(currentModal.price);
      if (modalMedia) modalMedia.innerHTML = currentModal.img ? `<img src="${currentModal.img}" alt="${esc(currentModal.name)}">` : '';
      modal.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
    }
  });

  // Modal qty
  if (qtyMinus) qtyMinus.addEventListener('click', ()=>{ if (modalQty>1){ modalQty--; qtyValue.textContent = String(modalQty); }});
  if (qtyPlus) qtyPlus.addEventListener('click', ()=>{ modalQty++; qtyValue.textContent = String(modalQty); });

  // Modal add
  if (modalAdd) modalAdd.addEventListener('click', ()=>{
    if (!currentModal) return;
    const found = cart.find(i => i.id === currentModal.id);
    if (found) found.qty += modalQty; else cart.push({ id: currentModal.id, name: currentModal.name, price: currentModal.price, qty: modalQty });
    persist();
    if (modal){ modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
    openCart();
  });

  // Fechar modal
  if (closeModalBtn) closeModalBtn.addEventListener('click', ()=>{ if (modal) modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; });
  if (modalBackdrop) modalBackdrop.addEventListener('click', ()=>{ if (modal) modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; });

  // Abrir/fechar carrinho
  btnCarrinhoEls.forEach(b => b.addEventListener('click', openCart));
  fecharCarrinhoBtns.forEach(b => b.addEventListener('click', closeCart));

  // Qty dentro do carrinho
  document.addEventListener('click', (e) => {
    if (e.target.matches('.qty-incr') || e.target.matches('.qty-decr')){
      const wrap = e.target.closest('.cart-qty');
      if (!wrap) return;
      const idx = parseInt(wrap.dataset.index,10);
      if (isNaN(idx) || !cart[idx]) return;
      if (e.target.matches('.qty-incr')) cart[idx].qty += 1;
      if (e.target.matches('.qty-decr')) cart[idx].qty -= 1;
      if (cart[idx].qty < 1) cart.splice(idx,1);
      persist();
    }
  });

  // Limpar / Finalizar
  if (limparCarrinhoBtn) limparCarrinhoBtn.addEventListener('click', ()=>{ cart = []; persist(); });
  if (finalizarBtn) finalizarBtn.addEventListener('click', ()=>{
    if (!cart.length) return alert('Seu carrinho está vazio.');
    const resumo = cart.map(i => `${i.name} x${i.qty} — ${fmt(i.qty*i.price)}`).join('\n');
    const total = cart.reduce((s,i)=>s+i.qty*i.price,0);
    alert(`Resumo do pedido:\n\n${resumo}\n\nTotal: ${fmt(total)}\n\n(Compra simulada)`);
    cart = []; persist(); closeCart();
  });

  // ESC fecha modal/carrinho
  document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape'){ if (modal) modal.setAttribute('aria-hidden','true'); closeCart(); document.body.style.overflow=''; }});

  // Reveal on scroll
  const reveal = () => {
    document.querySelectorAll('.card').forEach(card => {
      const r = card.getBoundingClientRect();
      if (r.top < window.innerHeight - 80) card.classList.add('visible');
    });
  };
  reveal(); window.addEventListener('scroll', reveal); window.addEventListener('resize', reveal);

  // sync entre abas
  window.addEventListener('storage', e => { if (e.key === cartKey){ cart = JSON.parse(e.newValue || '[]'); updateCartUI(); } });
});
