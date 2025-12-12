document.addEventListener('DOMContentLoaded', () => {
  // data berita lokal (static, bisa diganti API nanti)
  const beritaData = [
    { id:1, title:"IHSG Menguat Jelang Rilis Data Inflasi", excerpt:"Sektor perbankan memimpin penguatan.", content:"IHSG menguat menjelang rilis inflasi; investor antisipasi kebijakan BI.", image:"ihsg.jpeg", date: new Date().toISOString() },
    { id:2, title:"Rupiah Menguat di Tengah Sentimen Ekspor", excerpt:"Arus modal dan ekspor dorong IDR.", content:"Rupiah menguat moderat setelah data perdagangan positif.", image:"sntmen.jpeg", date: new Date().toISOString() },
    { id:3, title:"Harga Minyak Dunia Naik Setelah Penurunan Stok", excerpt:"Penurunan stok mendorong kenaikan harga minyak.", content:"Investor energi menilai prospek permintaan meningkat.", image:"mdunia.jpeg", date: new Date().toISOString() },
    { id:4, title:"Bank Sentral Menjaga Sikap Hati-hati", excerpt:"Kebijakan moneter tetap waspada.", content:"Bank sentral siap menyesuaikan kebijakan jika inflasi naik.", image:"bank.jpeg", date: new Date().toISOString() },
    { id:5, title:"Saham Energi Melonjak Pasca Laporan Keuangan", excerpt:"Laba lebih baik dorong reli sektor energi.", content:"Perusahaan energi laporkan hasil lebih baik, analis revisi proyeksi.", image:"energy.jpeg", date: new Date().toISOString() }
  ];

  const perPage = 3;
  let page = 0;
  const beritaListEl = document.getElementById('berita-list');
  const loadMoreBtn = document.getElementById('load-more');

  function renderBeritaBatch() {
    const start = page * perPage;
    const batch = beritaData.slice(start, start + perPage);
    batch.forEach(item => {
      const card = document.createElement('article');
      card.className = 'news-card';
      card.tabIndex = 0;
      card.innerHTML = `
        <img loading="lazy" src="${item.image}" alt="${escapeHtml(item.title)}">
        <div class="news-body">
          <h3 class="news-title">${escapeHtml(item.title)}</h3>
          <p class="news-excerpt">${escapeHtml(item.excerpt)}</p>
          <p class="news-meta muted">${new Date(item.date).toLocaleString()}</p>
        </div>
      `;
      card.addEventListener('click', () => openModal(item));
      card.addEventListener('keypress', (e) => { if (e.key === 'Enter') openModal(item); });
      beritaListEl.appendChild(card);
    });
    page++;
    if (page * perPage >= beritaData.length) loadMoreBtn.style.display = 'none';
  }

  loadMoreBtn.addEventListener('click', renderBeritaBatch);
  renderBeritaBatch();

  // Modal
  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalDate = document.getElementById('modal-date');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  function openModal(item) {
    modalImg.src = item.image;
    modalImg.alt = item.title;
    modalTitle.textContent = item.title;
    modalBody.textContent = item.content;
    modalDate.textContent = new Date(item.date).toLocaleString();
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Market simulasi (dynamic: banyak instrumen, update tiap 5s)
  const marketRow = document.querySelector('.market-row');
  if (marketRow) {
    // definisi instrumen pasar
    const markets = [
      { id: 'ihsg', label: 'IHSG', unit: '', value: 7000, step: 30, higherIsGood: true, fmtDecimals: 0 },
      { id: 'lq45', label: 'LQ45', unit: '', value: 980, step: 6, higherIsGood: true, fmtDecimals: 0 },
      { id: 'sp500', label: 'S&P 500', unit: '', value: 5200, step: 8, higherIsGood: true, fmtDecimals: 0 },
      { id: 'nasdaq', label: 'Nasdaq', unit: '', value: 17000, step: 40, higherIsGood: true, fmtDecimals: 0 },
      { id: 'usd', label: 'USD/IDR', unit: 'IDR', value: 16700, step: 25, higherIsGood: false, fmtDecimals: 0 }, // lower = IDR menguat
      { id: 'eur', label: 'EUR/IDR', unit: 'IDR', value: 18000, step: 30, higherIsGood: false, fmtDecimals: 0 },
      { id: 'brent', label: 'Brent Crude', unit: 'USD/bbl', value: 86, step: 1.2, higherIsGood: true, fmtDecimals: 2 },
      { id: 'emas', label: 'Harga Emas', unit: 'IDR/g', value: 100000, step: 300, higherIsGood: true, fmtDecimals: 0 },
      { id: 'bond10y', label: 'Yield 10Y (IDR gov)', unit: '%', value: 6.5, step: 0.07, higherIsGood: false, fmtDecimals: 2 },
      { id: 'btc', label: 'Bitcoin', unit: 'USD', value: 60000, step: 800, higherIsGood: true, fmtDecimals: 0 }
    ];

    // render card untuk setiap instrumen
    marketRow.innerHTML = '';
    markets.forEach(m => {
      const el = document.createElement('div');
      el.className = 'market-card';
      el.id = `card-${m.id}`;
      el.innerHTML = `
        <h4>${m.label}</h4>
        <p id="${m.id}" class="market-value">-</p>
        <p class="muted market-unit">${m.unit}</p>
      `;
      marketRow.appendChild(el);
    });

    // update loop
    function formatVal(val, decimals=0) {
      if (decimals === 0) return Math.round(val).toLocaleString('id-ID');
      return val.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }

    function updateMarketMulti() {
      markets.forEach(m => {
        const prev = m.value;
        // random walk with magnitude scaled by step
        const delta = (Math.random() - 0.5) * m.step * (1 + Math.random() * 0.8);
        m.value = Math.max( (m.unit === '%' ? 0 : 0.0001), m.value + delta );

        // formatting
        const valueText = `${formatVal(m.value, m.fmtDecimals)}${m.unit ? ' ' + m.unit : ''}`;
        const el = document.getElementById(m.id);
        if (!el) return;
        // show delta for index-like instruments (exclude forex percent)
        const deltaText = (m.fmtDecimals === 0) ? ` (${delta >= 0 ? '+' : ''}${delta.toFixed(1)})` : ` (${delta >= 0 ? '+' : ''}${delta.toFixed(m.fmtDecimals)})`;
        el.textContent = valueText + deltaText;

        // color: if higherIsGood true -> green when up; if false (e.g. USD/IDR) green when down
        if (m.value > prev) {
          el.style.color = m.higherIsGood ? '#0a0' : '#c00';
        } else if (m.value < prev) {
          el.style.color = m.higherIsGood ? '#c00' : '#0a0';
        } else {
          el.style.color = '';
        }
      });
    }

    // initial render + interval
    updateMarketMulti();
    setInterval(updateMarketMulti, 5000);
  }

  // Nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  navToggle.addEventListener('click', () => {
    mainNav.classList.toggle('open');
    const expanded = mainNav.classList.contains('open');
    navToggle.setAttribute('aria-expanded', expanded);
  });

  // Marquee pause on hover (best effort)
  const marquee = document.getElementById('breaking-marquee');
  if (marquee){
    marquee.addEventListener('mouseenter', ()=>{ try{ marquee.stop && marquee.stop(); }catch(e){}});
    marquee.addEventListener('mouseleave', ()=>{ try{ marquee.start && marquee.start(); }catch(e){}});
  }

  // Smooth scroll for main nav links and close mobile nav after click
  document.querySelectorAll('#main-nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      // close mobile nav if open
      const mainNav = document.getElementById('main-nav');
      if (mainNav && mainNav.classList.contains('open')) mainNav.classList.remove('open');
      const navToggle = document.getElementById('nav-toggle');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Optional: set active nav item on scroll (simple)
  const navLinks = Array.from(document.querySelectorAll('#main-nav a'));
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function onScroll() {
    const y = window.scrollY + 120;
    let current = sections[0];
    for (const s of sections) if (s.offsetTop <= y) current = s;
    navLinks.forEach(a => a.classList.toggle('active', document.querySelector(a.getAttribute('href')) === current));
  }
  window.addEventListener('scroll', onScroll);
  onScroll();

  // AUTH GATE logic
  const AUTH_KEY = 'finasia_user';
  function getStoredUser(){ try{ return JSON.parse(localStorage.getItem(AUTH_KEY)); }catch(e){return null} }
  function setStoredUser(user){ if(user) localStorage.setItem(AUTH_KEY, JSON.stringify(user)); else localStorage.removeItem(AUTH_KEY); updateAuthUI(); }

  const authGate = document.getElementById('auth-gate');
  const gateForm = document.getElementById('gate-form');
  const gateError = document.getElementById('gate-error');
  const authBtn = document.getElementById('auth-btn');

  function showGate(){ if(authGate){ authGate.style.display='flex'; authGate.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; } }
  function hideGate(){ if(authGate){ authGate.style.display='none'; authGate.setAttribute('aria-hidden','true'); document.body.style.overflow=''; } }

  // reuse updateAuthUI from earlier code (if exists) otherwise define minimal
  function updateAuthUI(){
    const user = getStoredUser();
    if(!authBtn) return;
    if(user && user.name){
      authBtn.textContent = user.name + ' • Keluar';
      authBtn.classList.add('signed-in');
      hideGate();
    } else {
      authBtn.textContent = 'Masuk';
      authBtn.classList.remove('signed-in');
      showGate();
    }
  }

  // gate form submit (required before seeing homepage)
  gateForm && gateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (gateForm.username.value || '').trim();
    const pass = (gateForm.password.value || '').trim();
    if(!name || !pass){
      gateError.textContent = 'Nama pengguna dan kata sandi diperlukan.';
      gateError.style.display = 'block';
      return;
    }
    // Demo auth: terima semua kredensial non-kosong
    setStoredUser({ name: name, loggedAt: new Date().toISOString() });
    gateError.style.display = 'none';
    hideGate();
  });

  // auth button toggles: if signed in => logout, else open small modal (optional)
  authBtn && authBtn.addEventListener('click', () => {
    const user = getStoredUser();
    if(user && user.name){
      // konfirmasi logout
      if(confirm('Keluar dari akun?')){
        setStoredUser(null);
        // show gate to require login again
        showGate();
      }
    } else {
      // jika masih ingin modal login selain gate, buka modal (existing auth modal)
      const authModal = document.getElementById('auth-modal');
      if(authModal) { authModal.style.display = 'flex'; authModal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
    }
  });

  // Inisialisasi saat load
  updateAuthUI();

  // Make category cards interactive: open modal with detail (reuse modal) or navigate to page
  const catCards = document.querySelectorAll('.cat-card');

  function openCategoryModal(title, content) {
    if (!modal) return;
    modalImg.style.display = 'none'; // no image for category summary
    modalTitle.textContent = title;
    modalBody.textContent = content;
    modalDate.textContent = ''; // optional
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModalCategory() {
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }

  catCards.forEach(card => {
    card.addEventListener('click', () => {
      const slug = card.dataset.slug;
      if (slug) {
        // navigate to dedicated page
        window.location.href = `pages/${slug}.html`;
        return;
      }
      const title = card.dataset.title || card.querySelector('h3')?.textContent || '';
      const content = card.dataset.content || card.querySelector('p')?.textContent || '';
      openCategoryModal(title, content);
    });
    card.addEventListener('keypress', (e) => { if (e.key === 'Enter') { card.click(); } });
  });

  modalClose && modalClose.addEventListener('click', closeModalCategory);
  modalBackdrop && modalBackdrop.addEventListener('click', closeModalCategory);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModalCategory(); });

  /* IHSG page behaviors */
  (function initIHSGPage(){
    const page = document.getElementById('page-ihsg');
    if (!page) return;

    // simulated data (replace later with real API)
    let ihsg = { value:7028, history: generateHistory(40,7028,30) };
    const sectors = [
      { name:'Perbankan', weight:23 },
      { name:'Konsumer', weight:18 },
      { name:'Energi', weight:12 },
      { name:'Industri', weight:9 }
    ];
    const gainers = [
      { name:'ABC', price:3200, change:+8.2 },
      { name:'DEF', price:1200, change:+6.1 },
      { name:'GHI', price:540, change:+5.3 }
    ];
    const losers = [
      { name:'XYZ', price:4200, change:-7.4 },
      { name:'MNO', price:2100, change:-5.6 },
      { name:'PQR', price:150, change:-4.2 }
    ];

    // helpers
    function formatNum(v){ return v.toLocaleString('id-ID'); }
    function formatPercent(v){ return (v>0?'+':'') + v.toFixed(1) + '%'; }

    // render sector list
    const sectorListEl = document.getElementById('sector-list');
    sectorListEl.innerHTML = sectors.map(s => `<div class="sector-item"><span>${s.name}</span><span>${s.weight}%</span></div>`).join('');

    // render tables
    function renderMovers(){
      const gBody = document.querySelector('#gainers-table tbody');
      const lBody = document.querySelector('#losers-table tbody');
      gBody.innerHTML = gainers.map(g => `<tr><td>${g.name}</td><td>${formatNum(g.price)}</td><td class="up">${formatPercent(g.change)}</td></tr>`).join('');
      lBody.innerHTML = losers.map(l => `<tr><td>${l.name}</td><td>${formatNum(l.price)}</td><td class="down">${formatPercent(l.change)}</td></tr>`).join('');
    }
    renderMovers();

    // render metrics
    const ihsgValueEl = document.getElementById('ihsg-value');
    const ihsgDeltaEl = document.getElementById('ihsg-delta');
    const volEl = document.getElementById('vol');
    const turnEl = document.getElementById('turn');
    const sentimentEl = document.getElementById('sentiment');

    function updateMetrics(){
      // random walk
      const delta = (Math.random()-0.5) * 22;
      const last = ihsg.value;
      ihsg.value = Math.max(100, ihsg.value + delta);
      ihsg.history.push(ihsg.value);
      if (ihsg.history.length > 60) ihsg.history.shift();

      ihsgValueEl.textContent = formatNum(Math.round(ihsg.value)) + ' (' + (delta >=0 ? '+' : '') + Math.round(delta) + ')';
      ihsgDeltaEl.textContent = ((delta>=0)?'▲ ':'▼ ') + (delta>=0?'+':'') + delta.toFixed(1);
      ihsgDeltaEl.style.color = delta >=0 ? '#0a8f3d' : '#d0322f';

      // activity
      const vol = (100 + Math.random()*80).toFixed(1);
      const turn = (5 + Math.random()*8).toFixed(2);
      volEl.textContent = vol;
      turnEl.textContent = turn;

      // sentiment simple rule
      const s = delta > 6 ? 'positive' : (delta < -6 ? 'negative' : 'neutral');
      sentimentEl.className = 'sentiment ' + s;
      sentimentEl.textContent = s === 'positive' ? 'Bullish' : s === 'negative' ? 'Bearish' : 'Netral';

      // redraw sparkline
      drawSparkline(document.querySelector('.sparkline'), ihsg.history);
    }

    // sparkline draw using canvas
    function drawSparkline(canvas, data){
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0,0,w,h);

      const min = Math.min(...data);
      const max = Math.max(...data);
      const range = Math.max(1, max - min);

      ctx.lineWidth = 2;
      // background poly shadow
      ctx.beginPath();
      for (let i=0;i<data.length;i++){
        const x = (i/(data.length-1)) * w;
        const y = h - ((data[i]-min)/range) * h;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.strokeStyle = 'rgba(14,97,198,0.12)';
      ctx.stroke();

      // main line
      ctx.beginPath();
      for (let i=0;i<data.length;i++){
        const x = (i/(data.length-1)) * w;
        const y = h - ((data[i]-min)/range) * h;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      // color based on last direction
      const color = data[data.length-1] >= data[data.length-2] ? '#0a8f3d' : '#d0322f';
      ctx.strokeStyle = color;
      ctx.stroke();

      // last dot
      ctx.fillStyle = color;
      ctx.beginPath();
      const lx = w;
      const ly = h - ((data[data.length-1]-min)/range) * h;
      ctx.arc(lx, ly, 3, 0, Math.PI*2);
      ctx.fill();
    }

    function generateHistory(n, start, mag){
      const arr = [];
      let v = start;
      for (let i=0;i<n;i++){
        v = v + (Math.random()-0.5)*mag;
        arr.push(Math.round(v));
      }
      return arr;
    }

    // initial draw
    ihsg.history = ihsg.history || generateHistory(40, ihsg.value, 30);
    updateMetrics();

    // update loop
    const loop = setInterval(updateMetrics, 3000);

    // cleanup if navigate away (single page reloads still fine)
    window.addEventListener('beforeunload', () => clearInterval(loop));
  })();

  /* Energi page behaviors: simulate Brent/WTI, inventory, rig count, and update tables */
  (function initEnergyPage(){
    const page = document.getElementById('page-energy');
    if (!page) return;

    // simulated values
    const brent = { value: 86.2, history: generate(50,86.2,1.2) };
    const wti   = { value: 79.5, history: generate(50,79.5,1.4) };
    let inventory = 420000; // kb
    let rigs = 460;

    // dom refs
    const brentValEl = document.getElementById('brent-value');
    const brentDeltaEl = document.getElementById('brent-delta');
    const wtiValEl = document.getElementById('wti-value');
    const wtiDeltaEl = document.getElementById('wti-delta');
    const invEl = document.getElementById('inventory-value');
    const rigEl = document.getElementById('rig-value');

    const movers = [
      { id:'adro', elPrice: document.getElementById('adro-price'), elCh: document.getElementById('adro-change'), price:2350 },
      { id:'itmg', elPrice: document.getElementById('itmg-price'), elCh: document.getElementById('itmg-change'), price:12400 },
      { id:'medc', elPrice: document.getElementById('medc-price'), elCh: document.getElementById('medc-change'), price:1030 },
      { id:'antm', elPrice: document.getElementById('antm-price'), elCh: document.getElementById('antm-change'), price:2100 },
      { id:'toba', elPrice: document.getElementById('toba-price'), elCh: document.getElementById('toba-change'), price:680 },
      { id:'pgas', elPrice: document.getElementById('pgas-price'), elCh: document.getElementById('pgas-change'), price:1050 }
    ];

    function fmt(n){ return Number(n).toLocaleString('id-ID'); }
    function pct(v){ return (v>0?'+':'') + v.toFixed(1) + '%'; }

    function updateMarket(){
      const dB = (Math.random()-0.45) * 1.8;
      const dW = (Math.random()-0.5) * 1.6;
      const prevB = brent.value, prevW = wti.value;
      brent.value = Math.max(10, brent.value + dB);
      wti.value = Math.max(10, wti.value + dW);
      brent.history.push(brent.value); if (brent.history.length>80) brent.history.shift();
      wti.history.push(wti.value); if (wti.history.length>80) wti.history.shift();

      inventory += Math.round((Math.random()-0.5)*1600);
      rigs += Math.round((Math.random()-0.5)*4);

      // write DOM
      if (brentValEl) brentValEl.textContent = brent.value.toFixed(2) + ' USD/bbl';
      if (brentDeltaEl) { brentDeltaEl.textContent = (brent.value - prevB >=0 ? '▲ ' : '▼ ') + (brent.value - prevB).toFixed(2); brentDeltaEl.style.color = (brent.value - prevB >=0 ? '#0a8f3d' : '#d0322f'); }
      if (wtiValEl) wtiValEl.textContent = wti.value.toFixed(2) + ' USD/bbl';
      if (wtiDeltaEl) { wtiDeltaEl.textContent = (wti.value - prevW >=0 ? '▲ ' : '▼ ') + (wti.value - prevW).toFixed(2); wtiDeltaEl.style.color = (wti.value - prevW >=0 ? '#0a8f3d' : '#d0322f'); }
      if (invEl) invEl.textContent = fmt(inventory) + ' kb';
      if (rigEl) rigEl.textContent = rigs + ' rigs';

      movers.forEach(m=>{
        const changePct = (Math.random()-0.45) * 6;
        m.price = Math.max(1, Math.round(m.price * (1 + changePct/100)));
        if (m.elPrice) m.elPrice.textContent = fmt(m.price);
        if (m.elCh) { m.elCh.textContent = pct(changePct); m.elCh.className = changePct >= 0 ? 'up' : 'down'; }
      });

      drawSparkline(document.querySelector('[data-target="brent-spark"]'), brent.history);
      drawSparkline(document.querySelector('[data-target="wti-spark"]'), wti.history);
    }

    function drawSparkline(canvas, data){
      if (!canvas || !canvas.getContext || !data || data.length < 2) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0,0,w,h);
      const min = Math.min(...data), max = Math.max(...data), range = Math.max(0.0001, max-min);
      ctx.beginPath();
      for (let i=0;i<data.length;i++){
        const x = (i/(data.length-1))*w;
        const y = h - ((data[i]-min)/range) * h;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.strokeStyle = 'rgba(255,140,0,0.14)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      for (let i=0;i<data.length;i++){
        const x = (i/(data.length-1))*w;
        const y = h - ((data[i]-min)/range) * h;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      const color = data[data.length-1] >= data[data.length-2] ? '#0a8f3d' : '#d0322f';
      ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = color; ctx.beginPath();
      const lx = w - 1; const ly = h - ((data[data.length-1]-min)/range) * h;
      ctx.arc(lx, ly, 3, 0, Math.PI*2); ctx.fill();
    }

    function generate(n, start, mag){
      const arr = []; let v = start;
      for (let i=0;i<n;i++){ v = v + (Math.random()-0.5)*mag; arr.push(Number(v.toFixed(2))); }
      return arr;
    }

    // initial and loop
    updateMarket();
    const loop = setInterval(updateMarket, 3500);
    window.addEventListener('beforeunload', ()=> clearInterval(loop));
  })();
  
  // Small util
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[m]; }); }
});
