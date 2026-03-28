// ============================================================
// SIFOGRAPHE LOGISTIC PLATFORM - Frontend App
// ============================================================

// ========================
// STATE MANAGEMENT
// ========================
const STATE = {
  orders: [],        // commandes en attente/confirmation
  suivi: [],         // colis expédiés
  stock: [],         // stock par taille
  settings: {},      // paramètres boutique
  integrations: {},  // clés API
  currentPage: 'dashboard',
  ordersPage: 1,
  ordersPerPage: 20,
  filteredOrders: [],
  filteredSuivi: [],
  charts: {},
  autoRefreshInterval: null,
  wilayasData: []
};

// ========================
// WILAYAS ALGÉRIE
// ========================
const WILAYAS = [
  "Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Bejaia","Biskra","Bechar",
  "Blida","Bouira","Tamanrasset","Tebessa","Tlemcen","Tiaret","Tizi Ouzou","Alger",
  "Djelfa","Jijel","Setif","Saida","Skikda","Sidi Bel Abbes","Annaba","Guelma",
  "Constantine","Medea","Mostaganem","Msila","Mascara","Ouargla","Oran","El Bayadh",
  "Illizi","Bordj Bou Arreridj","Boumerdes","El Tarf","Tindouf","Tissemsilt",
  "El Oued","Khenchela","Souk Ahras","Tipaza","Mila","Ain Defla","Naama",
  "Ain Temouchent","Ghardaia","Relizane","Timimoun","Bordj Badji Mokhtar",
  "Ouled Djellal","Beni Abbes","In Salah","In Guezzam","Touggourt","Djanet",
  "El Meghaier","El Meniaa"
];

const WILAYA_CODES = {
  "Adrar":"1","Chlef":"2","Laghouat":"3","Oum El Bouaghi":"4","Batna":"5",
  "Bejaia":"6","Biskra":"7","Bechar":"8","Blida":"9","Bouira":"10",
  "Tamanrasset":"11","Tebessa":"12","Tlemcen":"13","Tiaret":"14",
  "Tizi Ouzou":"15","Alger":"16","Djelfa":"17","Jijel":"18","Setif":"19",
  "Saida":"20","Skikda":"21","Sidi Bel Abbes":"22","Annaba":"23",
  "Guelma":"24","Constantine":"25","Medea":"26","Mostaganem":"27",
  "Msila":"28","Mascara":"29","Ouargla":"30","Oran":"31","El Bayadh":"32",
  "Illizi":"33","Bordj Bou Arreridj":"34","Boumerdes":"35","El Tarf":"36",
  "Tindouf":"37","Tissemsilt":"38","El Oued":"39","Khenchela":"40",
  "Souk Ahras":"41","Tipaza":"42","Mila":"43","Ain Defla":"44","Naama":"45",
  "Ain Temouchent":"46","Ghardaia":"47","Relizane":"48","Timimoun":"49",
  "Bordj Badji Mokhtar":"50","Ouled Djellal":"51","Beni Abbes":"52",
  "In Salah":"53","In Guezzam":"54","Touggourt":"55","Djanet":"56",
  "El Meghaier":"57","El Meniaa":"58"
};

// ========================
// INIT
// ========================
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  populateWilayaSelect();
  setWebhookUrl();
  loadIntegrationFields();
  loadSettings();
  renderDashboard();
  renderOrders();
  renderSuivi();
  renderStock();
  startAutoRefresh();
  updateToggle();
});

function loadFromStorage() {
  try {
    STATE.orders = JSON.parse(localStorage.getItem('sif_orders') || '[]');
    STATE.suivi = JSON.parse(localStorage.getItem('sif_suivi') || '[]');
    STATE.stock = JSON.parse(localStorage.getItem('sif_stock') || '[]');
    STATE.settings = JSON.parse(localStorage.getItem('sif_settings') || '{}');
    STATE.integrations = JSON.parse(localStorage.getItem('sif_integrations') || '{}');
  } catch(e) {
    console.error('Storage load error:', e);
  }
}

function saveToStorage() {
  try {
    localStorage.setItem('sif_orders', JSON.stringify(STATE.orders));
    localStorage.setItem('sif_suivi', JSON.stringify(STATE.suivi));
    localStorage.setItem('sif_stock', JSON.stringify(STATE.stock));
    localStorage.setItem('sif_settings', JSON.stringify(STATE.settings));
    localStorage.setItem('sif_integrations', JSON.stringify(STATE.integrations));
  } catch(e) {
    console.error('Storage save error:', e);
  }
}

// ========================
// NAVIGATION
// ========================
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.getElementById('nav-' + name).classList.add('active');
  STATE.currentPage = name;

  const titles = {
    dashboard: ['Tableau de bord', "Vue d'ensemble de votre activité"],
    commandes: ['Commandes', 'Gérer vos commandes en attente'],
    suivi: ['Suivi colis', 'Suivre vos colis expédiés'],
    stock: ['Stock', 'Gérer votre inventaire'],
    integration: ['Intégration API', 'Configurer vos transporteurs'],
    parametres: ['Paramètres', 'Configurer votre compte']
  };
  const t = titles[name] || [name, ''];
  document.getElementById('page-title').textContent = t[0];
  document.getElementById('page-subtitle').textContent = t[1];

  if (name === 'dashboard') renderDashboard();
  if (name === 'commandes') renderOrders();
  if (name === 'suivi') renderSuivi();
  if (name === 'stock') renderStock();

  // Close mobile sidebar
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (window.innerWidth <= 768) {
    sidebar.classList.toggle('open');
  } else {
    const main = document.getElementById('main-content');
    sidebar.classList.toggle('sidebar-collapsed');
    main.classList.toggle('expanded');
  }
}

function refreshCurrentPage() {
  const icon = document.getElementById('refresh-icon');
  icon.classList.add('fa-spin');
  setTimeout(() => {
    if (STATE.currentPage === 'dashboard') renderDashboard();
    if (STATE.currentPage === 'commandes') renderOrders();
    if (STATE.currentPage === 'suivi') renderSuivi();
    if (STATE.currentPage === 'stock') renderStock();
    icon.classList.remove('fa-spin');
    showToast('Données actualisées', 'success');
  }, 600);
}

// ========================
// DASHBOARD
// ========================
function renderDashboard() {
  const all = [...STATE.orders, ...STATE.suivi];
  const total = all.length;
  const livre = all.filter(o => o.statut && (o.statut.includes('LIVRÉ') || o.statut.includes('LIVRE'))).length;
  const retour = all.filter(o => o.statut && (o.statut.includes('RETOURNÉ') || o.statut.includes('RETOURNE'))).length;
  const transit = [...STATE.suivi].filter(o => o.statut && !o.statut.includes('LIVRÉ') && !o.statut.includes('RETOURNÉ')).length;
  const ca = STATE.suivi.filter(o => o.statut && o.statut.includes('LIVRÉ')).reduce((acc, o) => acc + Number(o.prix || 0), 0);
  const livraisonRate = total > 0 ? Math.round((livre / total) * 100) : 0;
  const retourRate = total > 0 ? Math.round((retour / total) * 100) : 0;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-total-sub').textContent = `${STATE.orders.length} en attente + ${STATE.suivi.length} expédiés`;
  document.getElementById('stat-livre').textContent = livre;
  document.getElementById('stat-livre-rate').textContent = `Taux: ${livraisonRate}%`;
  document.getElementById('stat-transit').textContent = transit;
  document.getElementById('stat-retour').textContent = retour;
  document.getElementById('stat-retour-rate').textContent = `Taux: ${retourRate}%`;
  document.getElementById('stat-ca').textContent = ca.toLocaleString('fr-DZ') + ' DA';

  // Badge commandes
  const confirmed = STATE.orders.filter(o => o.statut === 'Confirmé' && !o.tracking).length;
  const badge = document.getElementById('badge-commandes');
  if (confirmed > 0) {
    badge.textContent = confirmed;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }

  // Recent orders
  const tbody = document.getElementById('recent-orders-tbody');
  const recent = [...STATE.orders].slice(-10).reverse();
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:30px;">Aucune commande</td></tr>';
  } else {
    tbody.innerHTML = recent.map(o => `
      <tr>
        <td style="font-weight:600;">${esc(o.nom)}</td>
        <td>${esc(o.produit)}</td>
        <td>${esc(o.wilaya)}</td>
        <td style="font-weight:600;">${Number(o.prix||0).toLocaleString('fr-DZ')} DA</td>
        <td>${statusBadge(o.statut)}</td>
        <td>${transporteurBadge(o.transporteur)}</td>
      </tr>`).join('');
  }

  renderCharts(all);
}

function renderCharts(all) {
  // Statuts chart
  const statutCounts = {};
  all.forEach(o => {
    const s = o.statut || 'EN ATTENTE';
    statutCounts[s] = (statutCounts[s] || 0) + 1;
  });

  const statutColors = {
    'LIVRÉ ✅': '#10b981', 'EN LIVRAISON': '#0ea5e9', 'EN TRANSIT': '#8b5cf6',
    'EXPÉDIÉ': '#3b82f6', 'RAMASSÉ': '#f59e0b', 'RETOURNÉ ❌': '#ef4444',
    'ANNULÉ': '#94a3b8', 'Confirmé': '#22c55e', 'EN ATTENTE': '#fbbf24',
    'PRÊT À EXPÉDIER': '#60a5fa'
  };

  const ctx1 = document.getElementById('chart-statuts');
  if (STATE.charts.statuts) STATE.charts.statuts.destroy();
  STATE.charts.statuts = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: Object.keys(statutCounts),
      datasets: [{ data: Object.values(statutCounts), backgroundColor: Object.keys(statutCounts).map(s => statutColors[s] || '#94a3b8'), borderWidth: 2, borderColor: '#fff' }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 8 } } } }
  });

  // Transporteurs chart
  const tCounts = { 'Yalidine': 0, 'ZR Express': 0, 'PDEX': 0 };
  all.forEach(o => {
    const t = (o.transporteur || '').toLowerCase();
    if (t.includes('yalidine')) tCounts['Yalidine']++;
    else if (t.includes('zr') || t.includes('express')) tCounts['ZR Express']++;
    else if (t.includes('pdex')) tCounts['PDEX']++;
  });

  const ctx2 = document.getElementById('chart-transporteurs');
  if (STATE.charts.transporteurs) STATE.charts.transporteurs.destroy();
  STATE.charts.transporteurs = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: Object.keys(tCounts),
      datasets: [{ data: Object.values(tCounts), backgroundColor: ['#fbbf24', '#3b82f6', '#10b981'], borderRadius: 6, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, grid: { color: '#f1f5f9' } }, x: { grid: { display: false } } }
    }
  });
}

// ========================
// ORDERS TABLE
// ========================
function renderOrders() {
  STATE.filteredOrders = filterOrdersList(STATE.orders);
  const total = STATE.filteredOrders.length;
  const totalPages = Math.ceil(total / STATE.ordersPerPage);
  const start = (STATE.ordersPage - 1) * STATE.ordersPerPage;
  const page = STATE.filteredOrders.slice(start, start + STATE.ordersPerPage);

  document.getElementById('orders-count').textContent = `${total} commande${total !== 1 ? 's' : ''}`;
  document.getElementById('pagination-info').textContent = total > 0 ? `Affichage ${start + 1}-${Math.min(start + STATE.ordersPerPage, total)} sur ${total}` : '';

  const tbody = document.getElementById('orders-tbody');
  if (page.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:#94a3b8;padding:40px;">Aucune commande trouvée</td></tr>';
    renderPagination(0, 1);
    return;
  }

  tbody.innerHTML = page.map(o => `
    <tr>
      <td><input type="checkbox" class="order-check" value="${o.id}" style="width:16px;height:16px;cursor:pointer;" /></td>
      <td><div style="font-weight:600;color:#1e293b;">${esc(o.nom)}</div></td>
      <td><div style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(o.produit)}">${esc(o.produit)}</div></td>
      <td style="font-family:monospace;font-size:13px;">${esc(o.telephone)}</td>
      <td><div style="font-size:13px;">${esc(o.commune)}<br><span style="color:#94a3b8;font-size:11px;">${esc(o.wilaya)}</span></div></td>
      <td style="font-weight:600;color:#1B2B6B;">${Number(o.prix||0).toLocaleString('fr-DZ')} DA</td>
      <td><span style="font-size:12px;background:${o.livraison==='Stop desk'?'#ede9fe':'#e0f2fe'};color:${o.livraison==='Stop desk'?'#5b21b6':'#075985'};padding:2px 8px;border-radius:10px;">${esc(o.livraison||'A domicile')}</span></td>
      <td>${transporteurBadge(o.transporteur)}</td>
      <td>${statusBadge(o.statut)}</td>
      <td style="font-family:monospace;font-size:12px;color:#64748b;">${o.tracking ? `<span style="color:#2563eb;">${esc(o.tracking)}</span>` : '-'}</td>
      <td>
        <div style="display:flex;gap:4px;">
          <button onclick="editOrder('${o.id}')" style="background:#eff6ff;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#2563eb;font-size:12px;" title="Modifier"><i class="fas fa-edit"></i></button>
          ${(!o.tracking && o.statut === 'Confirmé') ? `<button onclick="sendSingleOrder('${o.id}')" style="background:#f0fdf4;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#16a34a;font-size:12px;" title="Envoyer"><i class="fas fa-paper-plane"></i></button>` : ''}
          <button onclick="deleteOrder('${o.id}')" style="background:#fef2f2;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#dc2626;font-size:12px;" title="Supprimer"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');

  renderPagination(totalPages, STATE.ordersPage);
  updateSelectAll();
}

function filterOrdersList(orders) {
  const search = (document.getElementById('search-input')?.value || '').toLowerCase();
  const statut = document.getElementById('filter-statut')?.value || '';
  const transporteur = document.getElementById('filter-transporteur')?.value || '';
  return orders.filter(o => {
    const matchSearch = !search || [o.nom, o.produit, o.tracking, o.telephone, o.wilaya, o.commune].some(v => String(v||'').toLowerCase().includes(search));
    const matchStatut = !statut || o.statut === statut;
    const matchTrans = !transporteur || String(o.transporteur||'').toLowerCase().includes(transporteur);
    return matchSearch && matchStatut && matchTrans;
  });
}

function filterOrders() {
  STATE.ordersPage = 1;
  renderOrders();
}

function renderPagination(totalPages, current) {
  const container = document.getElementById('pagination-btns');
  if (totalPages <= 1) { container.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= Math.min(totalPages, 8); i++) {
    html += `<button onclick="goToPage(${i})" style="padding:6px 12px;border-radius:6px;border:1px solid ${i===current?'#2563eb':'#e5e7eb'};background:${i===current?'#2563eb':'white'};color:${i===current?'white':'#374151'};cursor:pointer;font-size:13px;">${i}</button>`;
  }
  if (totalPages > 8) html += `<span style="padding:6px 12px;color:#94a3b8;">... ${totalPages}</span>`;
  container.innerHTML = html;
}

function goToPage(p) { STATE.ordersPage = p; renderOrders(); }

function toggleSelectAll() {
  const checked = document.getElementById('select-all').checked;
  document.querySelectorAll('.order-check').forEach(c => c.checked = checked);
  updateSelectedCount();
}

function updateSelectAll() {
  const checks = document.querySelectorAll('.order-check');
  document.addEventListener('change', updateSelectedCount);
  checks.forEach(c => c.addEventListener('change', updateSelectedCount));
}

function updateSelectedCount() {
  const count = document.querySelectorAll('.order-check:checked').length;
  document.getElementById('selected-count').textContent = `${count} sélectionné(s)`;
}

// ========================
// SUIVI TABLE
// ========================
function renderSuivi() {
  const search = (document.getElementById('suivi-search')?.value || '').toLowerCase();
  const statut = document.getElementById('suivi-filter-statut')?.value || '';
  STATE.filteredSuivi = STATE.suivi.filter(o => {
    const matchSearch = !search || [o.nom, o.tracking, o.produit, o.wilaya].some(v => String(v||'').toLowerCase().includes(search));
    const matchStatut = !statut || o.statut === statut;
    return matchSearch && matchStatut;
  });

  const tbody = document.getElementById('suivi-tbody');
  if (STATE.filteredSuivi.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:40px;">Aucun colis en suivi</td></tr>';
    return;
  }

  tbody.innerHTML = STATE.filteredSuivi.map(o => `
    <tr>
      <td><div style="font-weight:600;">${esc(o.nom)}</div><div style="font-size:12px;color:#94a3b8;">${esc(o.telephone)}</div></td>
      <td><div style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(o.produit)}">${esc(o.produit)}</div></td>
      <td><span style="font-family:monospace;font-size:13px;background:#eff6ff;color:#2563eb;padding:3px 8px;border-radius:6px;">${esc(o.tracking||'-')}</span></td>
      <td>${transporteurBadge(o.transporteur)}</td>
      <td><div style="font-size:13px;">${esc(o.wilaya)}</div></td>
      <td style="font-weight:600;color:#1B2B6B;">${Number(o.prix||0).toLocaleString('fr-DZ')} DA</td>
      <td>${statusBadge(o.statut)}</td>
      <td>${situationBadge(o.situation)}</td>
      <td>
        <div style="display:flex;gap:4px;">
          <button onclick="refreshSingleTracking('${o.id}')" style="background:#eff6ff;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#2563eb;font-size:12px;" title="Rafraîchir"><i class="fas fa-sync-alt"></i></button>
          <button onclick="moveBackToOrders('${o.id}')" style="background:#fef3c7;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#d97706;font-size:12px;" title="Remettre en commandes"><i class="fas fa-undo"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function filterSuivi() { renderSuivi(); }

// ========================
// STOCK
// ========================
function renderStock() {
  const tbody = document.getElementById('stock-tbody');
  const threshold = Number(STATE.settings.stockThreshold || 5);

  if (STATE.stock.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:40px;">Aucun article en stock</td></tr>';
    renderStockStats();
    return;
  }

  tbody.innerHTML = STATE.stock.map(s => {
    const stockActuel = Number(s.stockActuel || 0);
    const sorties = Number(s.sorties || 0);
    const entrees = Number(s.entrees || 0);
    const initial = Number(s.stockInitial || 0);
    let statusHtml = '';
    if (stockActuel <= 0) {
      statusHtml = '<span class="badge badge-retour">Épuisé</span>';
    } else if (stockActuel <= threshold) {
      statusHtml = `<span class="badge" style="background:#fef3c7;color:#92400e;">⚠️ Faible (${stockActuel})</span>`;
    } else {
      statusHtml = '<span class="badge badge-livre">✅ OK</span>';
    }
    const pct = initial > 0 ? Math.min(100, Math.round((stockActuel / initial) * 100)) : 0;
    const barColor = stockActuel <= 0 ? '#ef4444' : stockActuel <= threshold ? '#f59e0b' : '#10b981';
    return `
      <tr>
        <td><span style="font-size:15px;font-weight:700;background:#f1f5f9;padding:4px 12px;border-radius:8px;">${esc(s.taille)}</span></td>
        <td style="font-weight:600;">${initial}</td>
        <td style="color:#10b981;font-weight:600;">+${entrees}</td>
        <td style="color:#ef4444;font-weight:600;">-${sorties}</td>
        <td>
          <div style="font-size:18px;font-weight:700;color:${barColor};margin-bottom:4px;">${stockActuel}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${barColor};"></div></div>
        </td>
        <td>${statusHtml}</td>
        <td>
          <div style="display:flex;gap:4px;">
            <button onclick="editStockItem('${s.id}')" style="background:#eff6ff;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#2563eb;font-size:12px;"><i class="fas fa-edit"></i></button>
            <button onclick="deleteStockItem('${s.id}')" style="background:#fef2f2;border:none;cursor:pointer;padding:5px 8px;border-radius:6px;color:#dc2626;font-size:12px;"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
  }).join('');

  renderStockStats();
}

function renderStockStats() {
  const threshold = Number(STATE.settings.stockThreshold || 5);
  const total = STATE.stock.reduce((a, s) => a + Number(s.stockActuel || 0), 0);
  const epuises = STATE.stock.filter(s => Number(s.stockActuel || 0) <= 0).length;
  const faibles = STATE.stock.filter(s => Number(s.stockActuel || 0) > 0 && Number(s.stockActuel || 0) <= threshold).length;
  const ok = STATE.stock.filter(s => Number(s.stockActuel || 0) > threshold).length;

  const container = document.getElementById('stock-stats');
  container.innerHTML = `
    <div class="stat-card" style="border-left:4px solid #3b82f6;">
      <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;">Total unités</div>
      <div style="font-size:26px;font-weight:700;color:#1e293b;">${total}</div>
    </div>
    <div class="stat-card" style="border-left:4px solid #10b981;">
      <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;">Stock OK</div>
      <div style="font-size:26px;font-weight:700;color:#10b981;">${ok}</div>
    </div>
    <div class="stat-card" style="border-left:4px solid #f59e0b;">
      <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;">Stock faible</div>
      <div style="font-size:26px;font-weight:700;color:#f59e0b;">${faibles}</div>
    </div>
    <div class="stat-card" style="border-left:4px solid #ef4444;">
      <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;">Épuisés</div>
      <div style="font-size:26px;font-weight:700;color:#ef4444;">${epuises}</div>
    </div>`;
}

// ========================
// ORDER MODAL
// ========================
function openAddModal() {
  document.getElementById('modal-title').textContent = 'Nouvelle commande';
  document.getElementById('btn-save-order').innerHTML = '<i class="fas fa-save"></i> Enregistrer';
  ['f-nom','f-tel','f-produit','f-prix','f-adresse','f-commune','f-notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('f-statut').value = 'EN ATTENTE';
  document.getElementById('f-wilaya').value = '';
  document.getElementById('f-livraison').value = 'A domicile';
  document.getElementById('f-transporteur').value = 'Yalidine';
  document.getElementById('f-id').value = '';
  document.getElementById('modal-order').classList.add('show');
}

function editOrder(id) {
  const o = STATE.orders.find(x => x.id === id);
  if (!o) return;
  document.getElementById('modal-title').textContent = 'Modifier commande';
  document.getElementById('f-nom').value = o.nom || '';
  document.getElementById('f-tel').value = o.telephone || '';
  document.getElementById('f-produit').value = o.produit || '';
  document.getElementById('f-prix').value = o.prix || '';
  document.getElementById('f-wilaya').value = o.wilaya || '';
  document.getElementById('f-commune').value = o.commune || '';
  document.getElementById('f-adresse').value = o.adresse || '';
  document.getElementById('f-livraison').value = o.livraison || 'A domicile';
  document.getElementById('f-transporteur').value = o.transporteur || 'Yalidine';
  document.getElementById('f-statut').value = o.statut || 'EN ATTENTE';
  document.getElementById('f-notes').value = o.notes || '';
  document.getElementById('f-id').value = id;
  document.getElementById('modal-order').classList.add('show');
}

function saveOrder() {
  const nom = document.getElementById('f-nom').value.trim();
  const telephone = document.getElementById('f-tel').value.trim();
  const produit = document.getElementById('f-produit').value.trim();
  const prix = document.getElementById('f-prix').value.trim();
  const wilaya = document.getElementById('f-wilaya').value;
  const commune = document.getElementById('f-commune').value.trim();

  if (!nom || !telephone || !produit || !prix || !wilaya) {
    showToast('Veuillez remplir tous les champs obligatoires (*)', 'error');
    return;
  }

  const id = document.getElementById('f-id').value;
  const orderData = {
    id: id || generateId(),
    nom, telephone, produit,
    prix: Number(prix),
    wilaya, commune,
    adresse: document.getElementById('f-adresse').value.trim(),
    livraison: document.getElementById('f-livraison').value,
    transporteur: document.getElementById('f-transporteur').value,
    statut: document.getElementById('f-statut').value,
    notes: document.getElementById('f-notes').value.trim(),
    tracking: '',
    createdAt: id ? undefined : new Date().toISOString()
  };

  if (id) {
    const existing = STATE.orders.find(x => x.id === id);
    Object.assign(existing, orderData, { createdAt: existing.createdAt });
    showToast('Commande mise à jour', 'success');
  } else {
    STATE.orders.push(orderData);
    showToast('Commande ajoutée', 'success');
  }

  saveToStorage();
  closeModal('modal-order');
  renderOrders();
  renderDashboard();
}

function deleteOrder(id) {
  if (!confirm('Supprimer cette commande ?')) return;
  STATE.orders = STATE.orders.filter(x => x.id !== id);
  saveToStorage();
  renderOrders();
  renderDashboard();
  showToast('Commande supprimée', 'warning');
}

// ========================
// EXPÉDITION
// ========================
async function sendSingleOrder(id) {
  const order = STATE.orders.find(x => x.id === id);
  if (!order) return;
  if (order.statut !== 'Confirmé') {
    showToast('Seules les commandes confirmées peuvent être envoyées', 'warning');
    return;
  }
  await sendOrderToCarrier(order);
}

async function sendSelectedOrders() {
  const confirmed = STATE.orders.filter(o => o.statut === 'Confirmé' && !o.tracking);
  if (confirmed.length === 0) {
    showToast('Aucune commande confirmée sans tracking', 'warning');
    return;
  }
  if (!confirm(`Envoyer ${confirmed.length} commande(s) confirmée(s) ?`)) return;

  let success = 0, failed = 0;
  showToast(`Envoi de ${confirmed.length} commandes...`, 'info');

  for (const order of confirmed) {
    try {
      const result = await sendOrderToCarrier(order);
      if (result) success++;
      else failed++;
    } catch(e) {
      failed++;
    }
    await sleep(800);
  }

  showToast(`✅ ${success} envoyées, ❌ ${failed} échouées`, success > 0 ? 'success' : 'error');
  renderOrders();
  renderSuivi();
  renderDashboard();
}

async function sendOrderToCarrier(order) {
  const integ = STATE.integrations;
  const transporteur = (order.transporteur || '').toLowerCase();

  try {
    let tracking = null;

    if (transporteur.includes('yalidine')) {
      if (!integ.yalApiId || !integ.yalApiToken) {
        showToast('Configurez Yalidine dans Intégration API', 'error');
        return false;
      }
      tracking = await sendYalidine(order, integ);
    } else if (transporteur.includes('zr') || transporteur.includes('express')) {
      if (!integ.zrApiKey || !integ.zrTenant) {
        showToast('Configurez ZR Express dans Intégration API', 'error');
        return false;
      }
      tracking = await sendZR(order, integ);
    } else if (transporteur.includes('pdex')) {
      if (!integ.pdexToken) {
        showToast('Configurez PDEX dans Intégration API', 'error');
        return false;
      }
      tracking = await sendPDEX(order, integ);
    }

    if (tracking) {
      order.tracking = tracking;
      order.statut = 'EXPÉDIÉ';
      order.expedieAt = new Date().toISOString();
      // Move to suivi
      STATE.suivi.push({ ...order, situation: '' });
      STATE.orders = STATE.orders.filter(x => x.id !== order.id);
      // Decrease stock
      diminuerStockProduit(order.produit);
      saveToStorage();
      showToast(`✅ Expédié ! Tracking: ${tracking}`, 'success');
      return true;
    }
    return false;
  } catch(e) {
    console.error('Send error:', e);
    showToast(`Erreur: ${e.message}`, 'error');
    return false;
  }
}

async function sendYalidine(order, integ) {
  const isStop = (order.livraison || '').toLowerCase().includes('stop');
  const payload = [{
    order_id: 'CMD-' + order.id + '-' + Date.now(),
    firstname: order.nom, familyname: '',
    contact_phone: order.telephone,
    address: order.adresse || order.commune,
    to_wilaya_name: order.wilaya,
    to_commune_name: order.commune,
    product_list: order.produit,
    price: Number(order.prix),
    is_stopdesk: isStop,
    center_id: '', has_exchange: 0, freeshipping: 0
  }];

  const resp = await fetch('/api/yalidine/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiId: integ.yalApiId, apiToken: integ.yalApiToken, payload })
  });
  const result = await resp.json();
  if (result.ok && result.data) {
    const parcel = result.data[Object.keys(result.data)[0]];
    if (parcel && parcel.success && parcel.tracking) return parcel.tracking;
    throw new Error(parcel?.message || 'Refusé par Yalidine');
  }
  throw new Error('Erreur Yalidine: ' + (result.status || 'inconnue'));
}

async function sendZR(order, integ) {
  // Get territory IDs
  const wResp = await fetch('/api/zr/territories/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant, keyword: order.wilaya })
  });
  const wData = await wResp.json();
  let cityId = null;
  if (wData.ok && wData.data?.items) {
    const found = wData.data.items.find(t => t.level === 'wilaya' && t.name.toLowerCase().includes(order.wilaya.toLowerCase()));
    if (found) cityId = found.id;
  }
  if (!cityId) throw new Error('Wilaya introuvable dans ZR Express');

  const cResp = await fetch('/api/zr/territories/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant, keyword: order.commune })
  });
  const cData = await cResp.json();
  let districtId = cityId;
  if (cData.ok && cData.data?.items) {
    const found = cData.data.items.find(t => t.level === 'commune' && t.name.toLowerCase().includes(order.commune.toLowerCase()));
    if (found) districtId = found.id;
  }

  const isStop = (order.livraison || '').toLowerCase().includes('stop');
  let tel = order.telephone.replace(/^'/, '').replace(/^0/, '+213');
  if (!tel.startsWith('+213')) tel = '+213' + tel;

  const payload = {
    customer: { customerId: generateId(), name: order.nom, phone: { number1: tel } },
    deliveryAddress: { street: order.adresse || order.commune, cityTerritoryId: cityId, districtTerritoryId: districtId },
    orderedProducts: [{ productName: order.produit, unitPrice: Number(order.prix), quantity: 1, stockType: 'none' }],
    amount: Number(order.prix),
    description: order.produit,
    deliveryType: isStop ? 'pickup-point' : 'home'
  };

  const resp = await fetch('/api/zr/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant, payload })
  });
  const result = await resp.json();
  if (result.ok && result.data) {
    const d = result.data;
    const tracking = d.trackingNumber || (d.parcel ? d.parcel.trackingNumber : null) || d.id;
    if (tracking) return String(tracking);
    throw new Error(JSON.stringify(d));
  }
  throw new Error('Erreur ZR: ' + result.status);
}

async function sendPDEX(order, integ) {
  const params = {
    nom_client: order.nom,
    telephone: order.telephone.replace(/^'/, '').replace(/^0/, ''),
    adresse: order.adresse || order.commune,
    commune: order.commune,
    code_wilaya: WILAYA_CODES[order.wilaya] || '16',
    montant: Number(order.prix),
    produit: order.produit,
    type: 1,
    stop_desk: (order.livraison || '').toLowerCase().includes('stop') ? 1 : 0
  };

  const resp = await fetch('/api/pdex/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: integ.pdexToken, params })
  });
  const result = await resp.json();
  if (result.ok && result.data) {
    const d = result.data;
    const tracking = d.tracking || (d.data ? d.data.tracking : null) || 'PDEX-OK';
    return tracking;
  }
  throw new Error('Erreur PDEX: ' + result.status);
}

// ========================
// ACTUALISER ZR TRACKING
// ========================
async function actualiserToutZR() {
  const btn = document.getElementById('btn-actualiser');
  const integ = STATE.integrations;
  if (!integ.zrApiKey || !integ.zrTenant) {
    showToast('Configurez ZR Express dans Intégration API', 'error');
    return;
  }

  btn.innerHTML = '<span class="loading"></span> Actualisation...';
  btn.disabled = true;

  let updated = 0, errors = 0;
  const zrItems = STATE.suivi.filter(o => {
    const t = (o.transporteur || '').toLowerCase();
    return o.tracking && (t.includes('zr') || t.includes('express'));
  });

  for (const item of zrItems) {
    try {
      const resp = await fetch(`/api/zr/tracking/${item.tracking}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant })
      });
      const result = await resp.json();
      if (result.ok && result.data) {
        const data = result.data;
        // Update statut
        if (data.state) {
          const stateName = typeof data.state === 'object' ? data.state.name : data.state;
          item.statut = translateZRStatus(stateName || '');
        }
        // Update situation
        if (data.situation) {
          let sit = typeof data.situation === 'object' ? (data.situation.name || data.situation.description || '') : String(data.situation);
          if (data.situation.metadata?.comment) sit += ` (${data.situation.metadata.comment})`;
          item.situation = sit;
        }
        updated++;
      } else {
        errors++;
      }
      await sleep(400);
    } catch(e) {
      errors++;
    }
  }

  saveToStorage();
  btn.innerHTML = '<i class="fas fa-sync-alt"></i> Actualiser statuts ZR';
  btn.disabled = false;
  renderSuivi();
  renderDashboard();
  showToast(`✅ ${updated} mis à jour${errors > 0 ? ` · ⚠️ ${errors} erreurs` : ''}`, updated > 0 ? 'success' : 'warning');
}

async function refreshSingleTracking(id) {
  const item = STATE.suivi.find(x => x.id === id);
  if (!item || !item.tracking) return;
  const integ = STATE.integrations;
  const t = (item.transporteur || '').toLowerCase();

  if ((t.includes('zr') || t.includes('express')) && integ.zrApiKey) {
    try {
      const resp = await fetch(`/api/zr/tracking/${item.tracking}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant })
      });
      const result = await resp.json();
      if (result.ok && result.data) {
        const data = result.data;
        if (data.state) {
          const stateName = typeof data.state === 'object' ? data.state.name : data.state;
          item.statut = translateZRStatus(stateName || '');
        }
        if (data.situation) {
          let sit = typeof data.situation === 'object' ? (data.situation.name || '') : String(data.situation);
          item.situation = sit;
        }
        saveToStorage();
        renderSuivi();
        showToast(`Tracking ${item.tracking} mis à jour: ${item.statut}`, 'success');
      }
    } catch(e) { showToast('Erreur tracking: ' + e.message, 'error'); }
  } else {
    showToast('Rafraîchissement non disponible pour ce transporteur', 'warning');
  }
}

function moveBackToOrders(id) {
  const item = STATE.suivi.find(x => x.id === id);
  if (!item) return;
  if (!confirm('Remettre ce colis dans les commandes ?')) return;
  item.tracking = '';
  item.statut = 'EN ATTENTE';
  item.situation = '';
  STATE.orders.push(item);
  STATE.suivi = STATE.suivi.filter(x => x.id !== id);
  saveToStorage();
  renderSuivi();
  renderOrders();
  showToast('Colis remis dans les commandes', 'success');
}

function translateZRStatus(stateName) {
  const s = stateName.toLowerCase().trim();
  const mapping = {
    'dispatch': 'PRÊT À EXPÉDIER', 'pret_a_expedier': 'PRÊT À EXPÉDIER', 'ready': 'PRÊT À EXPÉDIER',
    'confirme_au_bureau': 'RAMASSÉ', 'picked': 'RAMASSÉ', 'ramasse': 'RAMASSÉ',
    'vers_wilaya': 'EN TRANSIT', 'transit': 'EN TRANSIT', 'in_transit': 'EN TRANSIT', 'arrived_at_hub': 'EN TRANSIT',
    'sortie_en_livraison': 'EN LIVRAISON', 'en_livraison': 'EN LIVRAISON', 'out_for_delivery': 'EN LIVRAISON', 'delivery': 'EN LIVRAISON',
    'livre': 'LIVRÉ ✅', 'livré': 'LIVRÉ ✅', 'delivered': 'LIVRÉ ✅', 'encaisse': 'LIVRÉ ✅',
    'retour': 'RETOURNÉ ❌', 'returned': 'RETOURNÉ ❌', 'retourne': 'RETOURNÉ ❌', 'echec': 'RETOURNÉ ❌',
    'annule': 'ANNULÉ', 'cancelled': 'ANNULÉ', 'canceled': 'ANNULÉ'
  };
  if (mapping[s]) return mapping[s];
  for (const [key, val] of Object.entries(mapping)) {
    if (s.includes(key)) return val;
  }
  return stateName.toUpperCase();
}

// ========================
// STOCK MANAGEMENT
// ========================
function openStockModal() {
  document.getElementById('s-taille').value = '';
  document.getElementById('s-stock').value = '';
  document.getElementById('s-id').value = '';
  document.getElementById('modal-stock').classList.add('show');
}

function editStockItem(id) {
  const s = STATE.stock.find(x => x.id === id);
  if (!s) return;
  document.getElementById('s-taille').value = s.taille;
  document.getElementById('s-stock').value = s.stockInitial || s.stockActuel;
  document.getElementById('s-id').value = id;
  document.getElementById('modal-stock').classList.add('show');
}

function saveStockItem() {
  const taille = document.getElementById('s-taille').value.trim().toUpperCase();
  const stock = Number(document.getElementById('s-stock').value);
  const id = document.getElementById('s-id').value;

  if (!taille || isNaN(stock) || stock < 0) {
    showToast('Veuillez remplir tous les champs', 'error');
    return;
  }

  if (id) {
    const s = STATE.stock.find(x => x.id === id);
    if (s) {
      s.taille = taille;
      s.stockInitial = stock;
      s.stockActuel = stock;
    }
    showToast('Stock mis à jour', 'success');
  } else {
    if (STATE.stock.find(s => s.taille === taille)) {
      showToast('Cette taille existe déjà', 'error');
      return;
    }
    STATE.stock.push({ id: generateId(), taille, stockInitial: stock, stockActuel: stock, entrees: 0, sorties: 0 });
    showToast('Article ajouté au stock', 'success');
  }

  saveToStorage();
  closeModal('modal-stock');
  renderStock();
}

function deleteStockItem(id) {
  if (!confirm('Supprimer cet article ?')) return;
  STATE.stock = STATE.stock.filter(x => x.id !== id);
  saveToStorage();
  renderStock();
  showToast('Article supprimé', 'warning');
}

function openRestockModal() {
  const sel = document.getElementById('r-taille');
  sel.innerHTML = STATE.stock.map(s => `<option value="${s.id}">${s.taille} (actuellement: ${s.stockActuel})</option>`).join('');
  document.getElementById('r-quantite').value = '';
  document.getElementById('modal-restock').classList.add('show');
}

function restockItem() {
  const id = document.getElementById('r-taille').value;
  const qty = Number(document.getElementById('r-quantite').value);
  if (!id || !qty || qty <= 0) { showToast('Quantité invalide', 'error'); return; }
  const s = STATE.stock.find(x => x.id === id);
  if (!s) return;
  s.stockActuel += qty;
  s.entrees += qty;
  saveToStorage();
  closeModal('modal-restock');
  renderStock();
  showToast(`✅ +${qty} unités ajoutées à la taille ${s.taille}`, 'success');
}

function diminuerStockProduit(produit) {
  const tailles = ['2XL', 'XXL', 'XL', 'S', 'M', 'L'];
  const pUp = produit.toUpperCase();
  let found = null;
  for (const t of tailles) {
    if (pUp.includes('TAILLE:' + t) || pUp.includes('_' + t + '_') || pUp.includes(':' + t)) {
      found = t; break;
    }
  }
  if (!found) return;
  const s = STATE.stock.find(x => x.taille === found);
  if (!s || s.stockActuel <= 0) return;
  s.stockActuel--;
  s.sorties++;
  saveToStorage();
}

// ========================
// INTEGRATIONS
// ========================
function loadIntegrationFields() {
  const integ = STATE.integrations;
  if (integ.yalApiId) document.getElementById('yal-api-id').value = integ.yalApiId;
  if (integ.yalApiToken) document.getElementById('yal-api-token').value = integ.yalApiToken;
  if (integ.zrApiKey) document.getElementById('zr-api-key').value = integ.zrApiKey;
  if (integ.zrTenant) document.getElementById('zr-tenant').value = integ.zrTenant;
  if (integ.pdexToken) document.getElementById('pdex-token').value = integ.pdexToken;
  updateIntegrationBadges();
}

function saveIntegration(type) {
  if (type === 'yalidine') {
    STATE.integrations.yalApiId = document.getElementById('yal-api-id').value.trim();
    STATE.integrations.yalApiToken = document.getElementById('yal-api-token').value.trim();
  } else if (type === 'zr') {
    STATE.integrations.zrApiKey = document.getElementById('zr-api-key').value.trim();
    STATE.integrations.zrTenant = document.getElementById('zr-tenant').value.trim();
  } else if (type === 'pdex') {
    STATE.integrations.pdexToken = document.getElementById('pdex-token').value.trim();
  }
  saveToStorage();
  updateIntegrationBadges();
  showToast('Configuration sauvegardée ✅', 'success');
}

async function testIntegration(type) {
  const integ = STATE.integrations;
  showToast('Test en cours...', 'info');
  try {
    if (type === 'yalidine') {
      if (!integ.yalApiId || !integ.yalApiToken) { showToast('Configurez et sauvegardez d\'abord', 'error'); return; }
      const resp = await fetch('/api/yalidine/wilayas', {
        headers: { 'X-API-ID': integ.yalApiId, 'X-API-TOKEN': integ.yalApiToken }
      });
      const data = await resp.json();
      if (data.ok && data.data?.data?.length > 0) {
        showToast('✅ Yalidine: Connexion réussie ! ' + data.data.data.length + ' wilayas chargées', 'success');
      } else {
        showToast('❌ Yalidine: Identifiants invalides', 'error');
      }
    } else if (type === 'zr') {
      if (!integ.zrApiKey || !integ.zrTenant) { showToast('Configurez et sauvegardez d\'abord', 'error'); return; }
      const resp = await fetch('/api/zr/territories/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: integ.zrApiKey, tenant: integ.zrTenant, keyword: 'Alger' })
      });
      const data = await resp.json();
      if (data.ok && data.data?.items?.length > 0) {
        showToast('✅ ZR Express: Connexion réussie !', 'success');
      } else {
        showToast('❌ ZR Express: Identifiants invalides', 'error');
      }
    } else if (type === 'pdex') {
      showToast('⚠️ Test PDEX: Vérification manuelle nécessaire', 'warning');
    }
  } catch(e) {
    showToast('Erreur de connexion: ' + e.message, 'error');
  }
}

function updateIntegrationBadges() {
  const integ = STATE.integrations;
  const setBadge = (id, active, statusId) => {
    const badge = document.getElementById(id);
    const status = document.getElementById(statusId);
    if (badge) {
      badge.textContent = active ? 'Actif' : 'Inactif';
      badge.className = 'badge ' + (active ? 'badge-livre' : 'badge-attente');
    }
    if (status) {
      status.textContent = active ? '✅ Configuré' : 'Non configuré';
      status.style.color = active ? '#16a34a' : '#94a3b8';
    }
  };
  setBadge('yalidine-badge', integ.yalApiId && integ.yalApiToken, 'yalidine-status');
  setBadge('zr-badge', integ.zrApiKey && integ.zrTenant, 'zr-status');
  setBadge('pdex-badge', !!integ.pdexToken, 'pdex-status');
}

function setWebhookUrl() {
  const url = window.location.origin + '/api/webhook';
  const el = document.getElementById('webhook-url');
  if (el) el.value = url;
}

function copyWebhook() {
  const url = document.getElementById('webhook-url').value;
  navigator.clipboard.writeText(url).then(() => showToast('URL copiée !', 'success'));
}

function togglePassword(id) {
  const el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
}

// ========================
// SETTINGS
// ========================
function loadSettings() {
  const s = STATE.settings;
  if (s.shopName) document.getElementById('shop-name').value = s.shopName;
  if (s.shopEmail) document.getElementById('shop-email').value = s.shopEmail;
  if (s.shopPhone) document.getElementById('shop-phone').value = s.shopPhone;
  if (s.stockThreshold) document.getElementById('stock-threshold').value = s.stockThreshold;
  if (s.alertEmail) document.getElementById('alert-email').value = s.alertEmail;

  document.getElementById('sidebar-username').textContent = s.shopName || 'Mon Compte';

  const autoRef = s.autoRefresh !== false;
  document.getElementById('auto-refresh').checked = autoRef;
}

function saveSettings() {
  STATE.settings = {
    ...STATE.settings,
    shopName: document.getElementById('shop-name').value.trim(),
    shopEmail: document.getElementById('shop-email').value.trim(),
    shopPhone: document.getElementById('shop-phone').value.trim(),
    stockThreshold: Number(document.getElementById('stock-threshold').value) || 5,
    alertEmail: document.getElementById('alert-email').value.trim(),
    autoRefresh: document.getElementById('auto-refresh').checked
  };
  document.getElementById('sidebar-username').textContent = STATE.settings.shopName || 'Mon Compte';
  saveToStorage();
  showToast('Paramètres sauvegardés ✅', 'success');
}

function saveAutoRefresh() {
  STATE.settings.autoRefresh = document.getElementById('auto-refresh').checked;
  saveToStorage();
  updateToggle();
  if (STATE.settings.autoRefresh) startAutoRefresh();
  else stopAutoRefresh();
}

function updateToggle() {
  const checked = document.getElementById('auto-refresh')?.checked;
  const bg = document.getElementById('toggle-bg');
  if (bg) {
    bg.style.background = checked ? '#2563eb' : '#e5e7eb';
    bg.style.setProperty('--x', checked ? '20px' : '2px');
    bg.innerHTML = `<span style="position:absolute;width:18px;height:18px;background:white;border-radius:50%;top:3px;left:${checked ? '23px' : '3px'};transition:.3s;box-shadow:0 1px 3px rgba(0,0,0,.3);"></span>`;
  }
}

function startAutoRefresh() {
  stopAutoRefresh();
  if (STATE.settings.autoRefresh !== false) {
    STATE.autoRefreshInterval = setInterval(() => {
      if (STATE.currentPage === 'suivi' && STATE.integrations.zrApiKey) {
        // Silent refresh
      }
    }, 5 * 60 * 1000);
  }
}

function stopAutoRefresh() {
  if (STATE.autoRefreshInterval) {
    clearInterval(STATE.autoRefreshInterval);
    STATE.autoRefreshInterval = null;
  }
}

// ========================
// WILAYA SELECT
// ========================
function populateWilayaSelect() {
  const sel = document.getElementById('f-wilaya');
  if (!sel) return;
  WILAYAS.forEach(w => {
    const opt = document.createElement('option');
    opt.value = w; opt.textContent = w;
    sel.appendChild(opt);
  });
}

function updateCommunes() {
  const wilaya = document.getElementById('f-wilaya').value;
  const dl = document.getElementById('communes-list');
  if (!dl) return;
  dl.innerHTML = '';
  // Basic communes for each wilaya (simplified)
  const communesMap = {
    'Alger': ['Alger Centre','Bab El Oued','Kouba','Hussein Dey','El Harrach','Bir Mourad Raïs','Draria','Chéraga','Dar El Beïda','Rouiba','Bouzareah'],
    'Oran': ['Oran','Es-Sénia','Bir El Djir','Arzew','Ain Turck','Sidi Chami'],
    'Constantine': ['Constantine','Hamma Bouziane','El Khroub','Ibn Ziad'],
    'Annaba': ['Annaba','El Bouni','El Hadjar','Sidi Amar'],
    'Setif': ['Sétif','Ain El Kebira','El Eulma','Bougaa'],
    'Batna': ['Batna','Ain Touta','Barika','Tazoult'],
    'Tizi Ouzou': ['Tizi Ouzou','Azazga','Ain El Hammam','Draa El Mizan'],
    'Bejaia': ['Béjaïa','Akbou','Tazmalt','Kherrata']
  };
  const communes = communesMap[wilaya] || [];
  communes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    dl.appendChild(opt);
  });
}

// ========================
// EXPORT / IMPORT
// ========================
function exportCSV() {
  const orders = STATE.filteredOrders.length > 0 ? STATE.filteredOrders : STATE.orders;
  const headers = ['Nom','Téléphone','Produit','Prix','Wilaya','Commune','Adresse','Livraison','Transporteur','Statut','Tracking','Créé le'];
  const rows = orders.map(o => [
    o.nom, o.telephone, o.produit, o.prix, o.wilaya, o.commune, o.adresse,
    o.livraison, o.transporteur, o.statut, o.tracking, o.createdAt || ''
  ].map(v => `"${String(v||'').replace(/"/g, '""')}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  downloadFile(csv, 'commandes_sifographe.csv', 'text/csv');
}

function exportAllData() {
  const data = {
    orders: STATE.orders,
    suivi: STATE.suivi,
    stock: STATE.stock,
    exportDate: new Date().toISOString()
  };
  downloadFile(JSON.stringify(data, null, 2), 'sifographe_backup.json', 'application/json');
  showToast('Export terminé', 'success');
}

function importData() {
  document.getElementById('import-file').click();
}

function handleImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(e.target.result);
        if (data.orders) STATE.orders = [...STATE.orders, ...data.orders];
        if (data.suivi) STATE.suivi = [...STATE.suivi, ...data.suivi];
        if (data.stock) STATE.stock = [...STATE.stock, ...data.stock];
        saveToStorage();
        renderOrders(); renderSuivi(); renderStock(); renderDashboard();
        showToast(`Import réussi: ${(data.orders||[]).length} commandes`, 'success');
      } else if (file.name.endsWith('.csv')) {
        const lines = e.target.result.split('\n').filter(l => l.trim());
        lines.slice(1).forEach(line => {
          const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"'));
          if (cols[0] && cols[0] !== '') {
            STATE.orders.push({
              id: generateId(),
              nom: cols[0], telephone: cols[1], produit: cols[2],
              prix: Number(cols[3])||0, wilaya: cols[4], commune: cols[5],
              adresse: cols[6], livraison: cols[7], transporteur: cols[8],
              statut: cols[9]||'EN ATTENTE', tracking: cols[10]||'',
              createdAt: cols[11]||new Date().toISOString()
            });
          }
        });
        saveToStorage();
        renderOrders(); renderDashboard();
        showToast(`Import CSV: ${lines.length - 1} commandes importées`, 'success');
      }
    } catch(err) {
      showToast('Erreur import: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAllData() {
  if (!confirm('⚠️ ATTENTION: Supprimer TOUTES les données ?\n\nCette action est irréversible !')) return;
  if (!confirm('Êtes-vous vraiment sûr ? Toutes vos commandes et données seront perdues.')) return;
  STATE.orders = []; STATE.suivi = []; STATE.stock = [];
  saveToStorage();
  renderOrders(); renderSuivi(); renderStock(); renderDashboard();
  showToast('Toutes les données ont été supprimées', 'warning');
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ========================
// HELPERS / UI
// ========================
function statusBadge(statut) {
  const map = {
    'Confirmé': 'badge-confirme',
    'EXPÉDIÉ': 'badge-expedie',
    'PRÊT À EXPÉDIER': 'badge-expedie',
    'RAMASSÉ': 'badge-ramasse',
    'EN TRANSIT': 'badge-transit',
    'EN LIVRAISON': 'badge-livraison',
    'LIVRÉ ✅': 'badge-livre',
    'RETOURNÉ ❌': 'badge-retour',
    'ANNULÉ': 'badge-annule',
    'EN ATTENTE': 'badge-attente',
    'Ne repond pas': 'badge-annule',
    'Reporté': 'badge-attente',
    'Faux Numero': 'badge-annule',
    'Double': 'badge-annule',
    'Fermé': 'badge-annule'
  };
  const cls = map[statut] || 'badge-attente';
  return `<span class="badge ${cls}">${esc(statut || 'EN ATTENTE')}</span>`;
}

function transporteurBadge(transporteur) {
  const t = (transporteur || '').toLowerCase();
  if (t.includes('yalidine')) return `<span style="font-size:12px;background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:10px;font-weight:600;">🟡 Yalidine</span>`;
  if (t.includes('zr') || t.includes('express')) return `<span style="font-size:12px;background:#dbeafe;color:#1e40af;padding:2px 8px;border-radius:10px;font-weight:600;">🔵 ZR Express</span>`;
  if (t.includes('pdex')) return `<span style="font-size:12px;background:#d1fae5;color:#065f46;padding:2px 8px;border-radius:10px;font-weight:600;">🟢 PDEX</span>`;
  return `<span style="font-size:12px;background:#f3f4f6;color:#374151;padding:2px 8px;border-radius:10px;">${esc(transporteur||'-')}</span>`;
}

function situationBadge(situation) {
  if (!situation) return '<span style="color:#94a3b8;font-size:12px;">-</span>';
  const s = situation.toLowerCase();
  let bg = '#e0f2fe', color = '#075985';
  if (s.includes('annul') || s.includes('refus')) { bg = '#fee2e2'; color = '#991b1b'; }
  else if (s.includes('livr') || s.includes('ok') || s.includes('success')) { bg = '#d1fae5'; color = '#065f46'; }
  else if (s.includes('report') || s.includes('absent')) { bg = '#fef3c7'; color = '#92400e'; }
  return `<span style="font-size:12px;background:${bg};color:${color};padding:2px 10px;border-radius:10px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;" title="${esc(situation)}">${esc(situation)}</span>`;
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast show ' + type;
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
