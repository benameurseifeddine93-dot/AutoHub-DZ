import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import apiRoutes from './routes/api'

const app = new Hono()

app.use('/api/*', cors())
app.use('/static/*', serveStatic({ root: './' }))

// API routes
app.route('/api', apiRoutes)

// Main SPA - serve index for all routes
app.get('*', (c) => {
  return c.html(renderApp())
})

function renderApp(): string {
  return `<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SIFOGRAPHE LOGISTIC</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📦</text></svg>" />
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: { 50:'#eff6ff',100:'#dbeafe',200:'#bfdbfe',300:'#93c5fd',400:'#60a5fa',500:'#3b82f6',600:'#2563eb',700:'#1d4ed8',800:'#1e40af',900:'#1e3a8a' },
            brand: { DEFAULT:'#1B2B6B', light:'#2563eb', dark:'#0f1a45' }
          }
        }
      }
    }
  </script>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f1f5f9; }
    .sidebar { width: 260px; min-height: 100vh; background: linear-gradient(180deg, #1B2B6B 0%, #0f1a45 100%); position: fixed; left: 0; top: 0; z-index: 50; transition: transform .3s; }
    .sidebar-collapsed { transform: translateX(-260px); }
    .main-content { margin-left: 260px; transition: margin .3s; }
    .main-content.expanded { margin-left: 0; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 10px 20px; color: rgba(255,255,255,0.7); cursor: pointer; border-radius: 8px; margin: 2px 8px; transition: all .2s; font-size: 14px; }
    .nav-item:hover, .nav-item.active { background: rgba(255,255,255,0.15); color: #fff; }
    .nav-item.active { background: rgba(37,99,235,0.6); color: #fff; }
    .nav-item i { width: 20px; text-align: center; }
    .page { display: none; }
    .page.active { display: block; }
    .card { background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04); }
    .badge { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge-confirme { background:#dcfce7; color:#166534; }
    .badge-expedie { background:#dbeafe; color:#1e40af; }
    .badge-livre { background:#d1fae5; color:#065f46; }
    .badge-retour { background:#fee2e2; color:#991b1b; }
    .badge-annule { background:#f3f4f6; color:#374151; }
    .badge-transit { background:#ede9fe; color:#5b21b6; }
    .badge-livraison { background:#e0f2fe; color:#075985; }
    .badge-ramasse { background:#fef3c7; color:#92400e; }
    .badge-attente { background:#fef9c3; color:#854d0e; }
    .btn-primary { background: linear-gradient(135deg,#2563eb,#1B2B6B); color: white; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; transition: all .2s; }
    .btn-primary:hover { opacity: .9; transform: translateY(-1px); }
    .btn-secondary { background: white; color: #374151; padding: 8px 18px; border-radius: 8px; border: 1px solid #e5e7eb; cursor: pointer; font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px; transition: all .2s; }
    .btn-secondary:hover { background: #f9fafb; }
    .btn-danger { background: #ef4444; color: white; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer; font-size: 13px; font-weight: 600; transition: all .2s; }
    .btn-success { background: #16a34a; color: white; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer; font-size: 13px; font-weight: 600; transition: all .2s; }
    .stat-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    input, select, textarea { border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 12px; font-size: 14px; width: 100%; outline: none; transition: border-color .2s; }
    input:focus, select:focus, textarea:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    table { width: 100%; border-collapse: collapse; }
    thead th { background: #f8fafc; padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: .05em; border-bottom: 1px solid #e5e7eb; }
    tbody tr { border-bottom: 1px solid #f1f5f9; transition: background .15s; }
    tbody tr:hover { background: #f8fafc; }
    tbody td { padding: 12px 16px; font-size: 14px; color: #1e293b; }
    .modal-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; align-items: center; justify-content: center; }
    .modal-overlay.show { display: flex; }
    .modal { background: white; border-radius: 16px; padding: 28px; width: 90%; max-width: 560px; max-height: 90vh; overflow-y: auto; }
    .tabs { display: flex; border-bottom: 2px solid #e5e7eb; gap: 0; margin-bottom: 20px; }
    .tab { padding: 10px 20px; cursor: pointer; color: #64748b; font-size: 14px; font-weight: 500; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all .2s; }
    .tab.active { color: #2563eb; border-bottom-color: #2563eb; }
    .toast { position: fixed; bottom: 24px; right: 24px; background: #1e293b; color: white; padding: 14px 20px; border-radius: 10px; font-size: 14px; z-index: 1000; transform: translateY(100px); opacity: 0; transition: all .3s; max-width: 380px; }
    .toast.show { transform: translateY(0); opacity: 1; }
    .toast.success { background: #16a34a; }
    .toast.error { background: #dc2626; }
    .toast.warning { background: #d97706; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
    .loading { display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin .7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .progress-bar { height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 3px; transition: width .5s; }
    @media (max-width:768px) { .sidebar { transform: translateX(-260px); } .main-content { margin-left: 0; } .sidebar.open { transform: translateX(0); } }
  </style>
</head>
<body>

<!-- SIDEBAR -->
<div class="sidebar" id="sidebar">
  <div style="padding:20px 16px 16px;">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px;padding:0 8px;">
      <div style="width:38px;height:38px;background:linear-gradient(135deg,#3b82f6,#1B2B6B);border-radius:10px;display:flex;align-items:center;justify-content:center;">
        <i class="fas fa-box" style="color:white;font-size:16px;"></i>
      </div>
      <div>
        <div style="color:white;font-weight:700;font-size:15px;line-height:1.2;">SIFOGRAPHE</div>
        <div style="color:rgba(255,255,255,0.5);font-size:11px;">Logistic Platform</div>
      </div>
    </div>
    <div style="color:rgba(255,255,255,0.4);font-size:11px;font-weight:600;padding:0 12px;margin-bottom:6px;letter-spacing:.08em;">PRINCIPAL</div>
    <div class="nav-item active" onclick="showPage('dashboard')" id="nav-dashboard">
      <i class="fas fa-chart-pie"></i><span>Tableau de bord</span>
    </div>
    <div class="nav-item" onclick="showPage('commandes')" id="nav-commandes">
      <i class="fas fa-shopping-cart"></i><span>Commandes</span>
      <span id="badge-commandes" style="margin-left:auto;background:rgba(239,68,68,0.8);color:white;font-size:10px;padding:1px 7px;border-radius:10px;display:none;"></span>
    </div>
    <div class="nav-item" onclick="showPage('suivi')" id="nav-suivi">
      <i class="fas fa-truck"></i><span>Suivi colis</span>
    </div>
    <div style="color:rgba(255,255,255,0.4);font-size:11px;font-weight:600;padding:0 12px;margin-bottom:6px;margin-top:16px;letter-spacing:.08em;">GESTION</div>
    <div class="nav-item" onclick="showPage('stock')" id="nav-stock">
      <i class="fas fa-warehouse"></i><span>Stock</span>
    </div>
    <div class="nav-item" onclick="showPage('integration')" id="nav-integration">
      <i class="fas fa-plug"></i><span>Intégration API</span>
    </div>
    <div style="color:rgba(255,255,255,0.4);font-size:11px;font-weight:600;padding:0 12px;margin-bottom:6px;margin-top:16px;letter-spacing:.08em;">COMPTE</div>
    <div class="nav-item" onclick="showPage('parametres')" id="nav-parametres">
      <i class="fas fa-cog"></i><span>Paramètres</span>
    </div>
  </div>

  <!-- Sidebar footer -->
  <div style="position:absolute;bottom:0;left:0;right:0;padding:16px;border-top:1px solid rgba(255,255,255,0.1);">
    <div style="display:flex;align-items:center;gap:10px;">
      <div style="width:34px;height:34px;background:linear-gradient(135deg,#3b82f6,#60a5fa);border-radius:50%;display:flex;align-items:center;justify-content:center;">
        <i class="fas fa-user" style="color:white;font-size:13px;"></i>
      </div>
      <div>
        <div style="color:white;font-size:13px;font-weight:600;" id="sidebar-username">Mon Compte</div>
        <div style="color:rgba(255,255,255,0.5);font-size:11px;" id="sidebar-plan">Plan Gratuit</div>
      </div>
    </div>
  </div>
</div>

<!-- MAIN CONTENT -->
<div class="main-content" id="main-content">

  <!-- TOP BAR -->
  <div style="background:white;border-bottom:1px solid #e5e7eb;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:40;">
    <div style="display:flex;align-items:center;gap:14px;">
      <button onclick="toggleSidebar()" style="background:none;border:none;cursor:pointer;color:#64748b;font-size:18px;" class="mobile-menu-btn">
        <i class="fas fa-bars"></i>
      </button>
      <div>
        <h1 style="font-size:18px;font-weight:700;color:#1e293b;margin:0;" id="page-title">Tableau de bord</h1>
        <p style="font-size:12px;color:#94a3b8;margin:0;" id="page-subtitle">Vue d'ensemble de votre activité</p>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:12px;">
      <button onclick="refreshCurrentPage()" style="background:#f8fafc;border:1px solid #e5e7eb;color:#64748b;padding:8px 14px;border-radius:8px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:6px;" id="refresh-btn">
        <i class="fas fa-sync-alt" id="refresh-icon"></i> Actualiser
      </button>
      <button onclick="showPage('commandes'); openAddModal()" class="btn-primary">
        <i class="fas fa-plus"></i> Nouvelle commande
      </button>
    </div>
  </div>

  <!-- PAGES -->
  <div style="padding:24px;">

    <!-- ===== DASHBOARD ===== -->
    <div id="page-dashboard" class="page active">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
        <div class="stat-card" style="border-left:4px solid #3b82f6;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Total Commandes</div>
              <div style="font-size:28px;font-weight:700;color:#1e293b;margin-top:4px;" id="stat-total">0</div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;" id="stat-total-sub">En attente + confirmées</div>
            </div>
            <div style="background:#eff6ff;width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-shopping-cart" style="color:#3b82f6;font-size:18px;"></i>
            </div>
          </div>
        </div>
        <div class="stat-card" style="border-left:4px solid #10b981;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Livrés</div>
              <div style="font-size:28px;font-weight:700;color:#1e293b;margin-top:4px;" id="stat-livre">0</div>
              <div style="font-size:12px;color:#10b981;margin-top:4px;" id="stat-livre-rate">Taux de livraison</div>
            </div>
            <div style="background:#d1fae5;width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-check-circle" style="color:#10b981;font-size:18px;"></i>
            </div>
          </div>
        </div>
        <div class="stat-card" style="border-left:4px solid #f59e0b;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">En transit</div>
              <div style="font-size:28px;font-weight:700;color:#1e293b;margin-top:4px;" id="stat-transit">0</div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Expédiés + en cours</div>
            </div>
            <div style="background:#fef3c7;width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-truck" style="color:#f59e0b;font-size:18px;"></i>
            </div>
          </div>
        </div>
        <div class="stat-card" style="border-left:4px solid #ef4444;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Retournés</div>
              <div style="font-size:28px;font-weight:700;color:#1e293b;margin-top:4px;" id="stat-retour">0</div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;" id="stat-retour-rate">Taux de retour</div>
            </div>
            <div style="background:#fee2e2;width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-undo" style="color:#ef4444;font-size:18px;"></i>
            </div>
          </div>
        </div>
        <div class="stat-card" style="border-left:4px solid #8b5cf6;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">CA Total (DZD)</div>
              <div style="font-size:24px;font-weight:700;color:#1e293b;margin-top:4px;" id="stat-ca">0</div>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Commandes livrées</div>
            </div>
            <div style="background:#ede9fe;width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-coins" style="color:#8b5cf6;font-size:18px;"></i>
            </div>
          </div>
        </div>
      </div>
      <!-- Charts row -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;">
        <div class="card" style="padding:20px;">
          <h3 style="font-size:14px;font-weight:600;color:#1e293b;margin:0 0 16px;">Répartition des statuts</h3>
          <div style="height:220px;display:flex;align-items:center;justify-content:center;">
            <canvas id="chart-statuts"></canvas>
          </div>
        </div>
        <div class="card" style="padding:20px;">
          <h3 style="font-size:14px;font-weight:600;color:#1e293b;margin:0 0 16px;">Transporteurs utilisés</h3>
          <div style="height:220px;display:flex;align-items:center;justify-content:center;">
            <canvas id="chart-transporteurs"></canvas>
          </div>
        </div>
      </div>
      <!-- Recent orders -->
      <div class="card">
        <div style="padding:16px 20px;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:14px;font-weight:600;color:#1e293b;margin:0;">Commandes récentes</h3>
          <button onclick="showPage('commandes')" style="background:none;border:none;color:#2563eb;font-size:13px;cursor:pointer;">Voir tout →</button>
        </div>
        <div id="recent-orders-list" style="overflow-x:auto;">
          <table>
            <thead><tr><th>Client</th><th>Produit</th><th>Wilaya</th><th>Prix</th><th>Statut</th><th>Transporteur</th></tr></thead>
            <tbody id="recent-orders-tbody"><tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:30px;">Aucune commande</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ===== COMMANDES ===== -->
    <div id="page-commandes" class="page">
      <!-- Filters -->
      <div class="card" style="padding:16px 20px;margin-bottom:16px;">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <div style="position:relative;flex:1;min-width:200px;">
            <i class="fas fa-search" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94a3b8;font-size:13px;"></i>
            <input type="text" id="search-input" placeholder="Rechercher client, produit, tracking..." style="padding-left:32px;" oninput="filterOrders()" />
          </div>
          <select id="filter-statut" onchange="filterOrders()" style="width:auto;min-width:160px;">
            <option value="">Tous les statuts</option>
            <option value="EN ATTENTE">En attente</option>
            <option value="Confirmé">Confirmé</option>
            <option value="EXPÉDIÉ">Expédié</option>
            <option value="PRÊT À EXPÉDIER">Prêt à expédier</option>
            <option value="RAMASSÉ">Ramassé</option>
            <option value="EN TRANSIT">En transit</option>
            <option value="EN LIVRAISON">En livraison</option>
            <option value="LIVRÉ ✅">Livré</option>
            <option value="RETOURNÉ ❌">Retourné</option>
            <option value="ANNULÉ">Annulé</option>
          </select>
          <select id="filter-transporteur" onchange="filterOrders()" style="width:auto;min-width:150px;">
            <option value="">Tous transporteurs</option>
            <option value="yalidine">Yalidine</option>
            <option value="zr">ZR Express</option>
            <option value="pdex">PDEX</option>
          </select>
          <button class="btn-primary" onclick="openAddModal()"><i class="fas fa-plus"></i> Ajouter</button>
          <button class="btn-secondary" onclick="exportCSV()"><i class="fas fa-download"></i> Export CSV</button>
          <button onclick="sendSelectedOrders()" style="background:linear-gradient(135deg,#f59e0b,#d97706);color:white;padding:8px 18px;border-radius:8px;border:none;cursor:pointer;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;">
            <i class="fas fa-paper-plane"></i> Envoyer confirmées
          </button>
        </div>
      </div>
      <!-- Table -->
      <div class="card" style="overflow-x:auto;">
        <div style="padding:14px 20px;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;">
          <div style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" id="select-all" onchange="toggleSelectAll()" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:13px;color:#64748b;" id="selected-count">0 sélectionné(s)</span>
          </div>
          <span style="font-size:13px;color:#94a3b8;" id="orders-count">0 commandes</span>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:40px;"></th>
              <th>Client</th>
              <th>Produit</th>
              <th>Tél</th>
              <th>Commune/Wilaya</th>
              <th>Prix</th>
              <th>Livraison</th>
              <th>Transporteur</th>
              <th>Statut</th>
              <th>Tracking</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="orders-tbody">
            <tr><td colspan="11" style="text-align:center;color:#94a3b8;padding:40px;">Aucune commande. Cliquez sur "Ajouter" pour commencer.</td></tr>
          </tbody>
        </table>
      </div>
      <!-- Pagination -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:0 4px;">
        <span style="font-size:13px;color:#94a3b8;" id="pagination-info"></span>
        <div style="display:flex;gap:6px;" id="pagination-btns"></div>
      </div>
    </div>

    <!-- ===== SUIVI ===== -->
    <div id="page-suivi" class="page">
      <div class="card" style="padding:16px 20px;margin-bottom:16px;">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <div style="position:relative;flex:1;min-width:200px;">
            <i class="fas fa-search" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94a3b8;font-size:13px;"></i>
            <input type="text" id="suivi-search" placeholder="Rechercher tracking, client..." oninput="filterSuivi()" style="padding-left:32px;" />
          </div>
          <select id="suivi-filter-statut" onchange="filterSuivi()" style="width:auto;min-width:160px;">
            <option value="">Tous les statuts</option>
            <option value="EXPÉDIÉ">Expédié</option>
            <option value="PRÊT À EXPÉDIER">Prêt à expédier</option>
            <option value="RAMASSÉ">Ramassé</option>
            <option value="EN TRANSIT">En transit</option>
            <option value="EN LIVRAISON">En livraison</option>
            <option value="LIVRÉ ✅">Livré</option>
            <option value="RETOURNÉ ❌">Retourné</option>
          </select>
          <button onclick="actualiserToutZR()" style="background:linear-gradient(135deg,#10b981,#059669);color:white;padding:8px 18px;border-radius:8px;border:none;cursor:pointer;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;" id="btn-actualiser">
            <i class="fas fa-sync-alt"></i> Actualiser statuts ZR
          </button>
        </div>
      </div>
      <div class="card" style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Client</th>
              <th>Produit</th>
              <th>Tracking</th>
              <th>Transporteur</th>
              <th>Wilaya</th>
              <th>Prix</th>
              <th>Statut</th>
              <th>Situation</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="suivi-tbody">
            <tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:40px;">Aucun colis en suivi</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ===== STOCK ===== -->
    <div id="page-stock" class="page">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:20px;" id="stock-stats"></div>
      <div class="card">
        <div style="padding:16px 20px;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:14px;font-weight:600;color:#1e293b;margin:0;">Gestion du stock par taille</h3>
          <div style="display:flex;gap:8px;">
            <button onclick="openStockModal()" class="btn-primary"><i class="fas fa-plus"></i> Ajouter</button>
            <button onclick="openRestockModal()" class="btn-secondary"><i class="fas fa-boxes"></i> Réapprovisionner</button>
          </div>
        </div>
        <table>
          <thead>
            <tr><th>Taille</th><th>Stock Initial</th><th>Entrées</th><th>Sorties</th><th>Stock Actuel</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody id="stock-tbody">
            <tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:40px;">Aucun article en stock</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ===== INTEGRATION ===== -->
    <div id="page-integration" class="page">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;">
        <!-- Yalidine -->
        <div class="card" style="padding:24px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:42px;height:42px;background:linear-gradient(135deg,#fbbf24,#f59e0b);border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-truck" style="color:white;font-size:16px;"></i>
            </div>
            <div>
              <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0;">Yalidine</h3>
              <div id="yalidine-status" style="font-size:12px;color:#94a3b8;">Non configuré</div>
            </div>
            <div style="margin-left:auto;">
              <span id="yalidine-badge" class="badge badge-attente">Inactif</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">API ID</label>
              <input type="text" id="yal-api-id" placeholder="89782948956669005458" />
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">API TOKEN</label>
              <div style="position:relative;">
                <input type="password" id="yal-api-token" placeholder="Votre token Yalidine" />
                <button onclick="togglePassword('yal-api-token')" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#94a3b8;"><i class="fas fa-eye"></i></button>
              </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;">
              <button onclick="saveIntegration('yalidine')" class="btn-primary" style="flex:1;justify-content:center;"><i class="fas fa-save"></i> Sauvegarder</button>
              <button onclick="testIntegration('yalidine')" class="btn-secondary"><i class="fas fa-vial"></i> Tester</button>
            </div>
          </div>
        </div>

        <!-- ZR Express -->
        <div class="card" style="padding:24px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:42px;height:42px;background:linear-gradient(135deg,#3b82f6,#1B2B6B);border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-shipping-fast" style="color:white;font-size:16px;"></i>
            </div>
            <div>
              <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0;">ZR Express</h3>
              <div id="zr-status" style="font-size:12px;color:#94a3b8;">Non configuré</div>
            </div>
            <div style="margin-left:auto;">
              <span id="zr-badge" class="badge badge-attente">Inactif</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">API Key</label>
              <div style="position:relative;">
                <input type="password" id="zr-api-key" placeholder="Votre clé API ZR Express" />
                <button onclick="togglePassword('zr-api-key')" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#94a3b8;"><i class="fas fa-eye"></i></button>
              </div>
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Tenant ID</label>
              <input type="text" id="zr-tenant" placeholder="b3f9314b-85c9-478e-bd9a-..." />
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;">
              <button onclick="saveIntegration('zr')" class="btn-primary" style="flex:1;justify-content:center;"><i class="fas fa-save"></i> Sauvegarder</button>
              <button onclick="testIntegration('zr')" class="btn-secondary"><i class="fas fa-vial"></i> Tester</button>
            </div>
          </div>
        </div>

        <!-- PDEX -->
        <div class="card" style="padding:24px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:42px;height:42px;background:linear-gradient(135deg,#10b981,#059669);border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-box-open" style="color:white;font-size:16px;"></i>
            </div>
            <div>
              <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0;">PDEX / EcoTrack</h3>
              <div id="pdex-status" style="font-size:12px;color:#94a3b8;">Non configuré</div>
            </div>
            <div style="margin-left:auto;">
              <span id="pdex-badge" class="badge badge-attente">Inactif</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Bearer Token</label>
              <div style="position:relative;">
                <input type="password" id="pdex-token" placeholder="Votre token PDEX" />
                <button onclick="togglePassword('pdex-token')" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#94a3b8;"><i class="fas fa-eye"></i></button>
              </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;">
              <button onclick="saveIntegration('pdex')" class="btn-primary" style="flex:1;justify-content:center;"><i class="fas fa-save"></i> Sauvegarder</button>
              <button onclick="testIntegration('pdex')" class="btn-secondary"><i class="fas fa-vial"></i> Tester</button>
            </div>
          </div>
        </div>

        <!-- Webhook -->
        <div class="card" style="padding:24px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <div style="width:42px;height:42px;background:linear-gradient(135deg,#8b5cf6,#7c3aed);border-radius:10px;display:flex;align-items:center;justify-content:center;">
              <i class="fas fa-webhook" style="color:white;font-size:16px;"></i>
            </div>
            <div>
              <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0;">Webhook URL</h3>
              <div style="font-size:12px;color:#94a3b8;">Pour les mises à jour automatiques</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Votre URL Webhook</label>
              <div style="position:relative;">
                <input type="text" id="webhook-url" readonly style="background:#f8fafc;padding-right:80px;" />
                <button onclick="copyWebhook()" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:#e5e7eb;border:none;cursor:pointer;padding:4px 10px;border-radius:6px;font-size:12px;">Copier</button>
              </div>
            </div>
            <div style="background:#eff6ff;padding:12px;border-radius:8px;font-size:12px;color:#1e40af;">
              <i class="fas fa-info-circle"></i> Configurez cette URL dans votre transporteur pour recevoir les mises à jour de statut en temps réel.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== PARAMÈTRES ===== -->
    <div id="page-parametres" class="page">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
        <div class="card" style="padding:24px;">
          <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0 0 20px;">Informations du compte</h3>
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Nom de la boutique</label>
              <input type="text" id="shop-name" placeholder="SIFOGRAPHE" />
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Email</label>
              <input type="email" id="shop-email" placeholder="contact@sifographe.com" />
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Téléphone</label>
              <input type="tel" id="shop-phone" placeholder="+213..." />
            </div>
            <button onclick="saveSettings()" class="btn-primary" style="justify-content:center;"><i class="fas fa-save"></i> Sauvegarder</button>
          </div>
        </div>
        <div class="card" style="padding:24px;">
          <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0 0 20px;">Paramètres de livraison</h3>
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Seuil alerte stock</label>
              <input type="number" id="stock-threshold" value="5" min="1" />
            </div>
            <div>
              <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Email alertes stock</label>
              <input type="email" id="alert-email" placeholder="alerts@sifographe.com" />
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid #f1f5f9;">
              <span style="font-size:13px;color:#374151;">Actualisation automatique</span>
              <label style="position:relative;display:inline-block;width:44px;height:24px;">
                <input type="checkbox" id="auto-refresh" checked style="opacity:0;width:0;height:0;" onchange="saveAutoRefresh()">
                <span style="position:absolute;cursor:pointer;inset:0;background:#e5e7eb;border-radius:24px;transition:.3s;" id="toggle-bg" onclick="document.getElementById('auto-refresh').click();updateToggle()"></span>
              </label>
            </div>
            <button onclick="saveSettings()" class="btn-primary" style="justify-content:center;"><i class="fas fa-save"></i> Sauvegarder</button>
          </div>
        </div>
        <div class="card" style="padding:24px;">
          <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0 0 16px;">Données</h3>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button onclick="exportAllData()" class="btn-secondary" style="justify-content:center;"><i class="fas fa-file-export"></i> Exporter toutes les données</button>
            <button onclick="importData()" class="btn-secondary" style="justify-content:center;"><i class="fas fa-file-import"></i> Importer données (CSV/JSON)</button>
            <hr style="border:none;border-top:1px solid #f1f5f9;margin:4px 0;">
            <button onclick="clearAllData()" style="background:#fee2e2;color:#dc2626;padding:8px 18px;border-radius:8px;border:none;cursor:pointer;font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-trash-alt"></i> Réinitialiser toutes les données</button>
          </div>
        </div>
        <div class="card" style="padding:24px;">
          <h3 style="font-size:15px;font-weight:700;color:#1e293b;margin:0 0 16px;">À propos</h3>
          <div style="font-size:13px;color:#64748b;line-height:1.8;">
            <p><strong>SIFOGRAPHE Logistic Platform</strong></p>
            <p>Version 1.0.0</p>
            <p>Plateforme de gestion logistique pour e-commerce Algérien</p>
            <p>Supports: Yalidine · ZR Express · PDEX</p>
            <hr style="border:none;border-top:1px solid #f1f5f9;margin:12px 0;">
            <p style="color:#94a3b8;font-size:12px;">© 2026 Sifographe. Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </div>

  </div><!-- end padding -->
</div><!-- end main-content -->

<!-- TOAST -->
<div class="toast" id="toast"></div>

<!-- MODAL: Ajouter/Modifier commande -->
<div class="modal-overlay" id="modal-order">
  <div class="modal">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
      <h3 style="font-size:16px;font-weight:700;color:#1e293b;margin:0;" id="modal-title">Nouvelle commande</h3>
      <button onclick="closeModal('modal-order')" style="background:none;border:none;cursor:pointer;color:#64748b;font-size:18px;"><i class="fas fa-times"></i></button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Nom client *</label>
        <input type="text" id="f-nom" placeholder="Nom complet" />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Téléphone *</label>
        <input type="tel" id="f-tel" placeholder="0550000000" />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Produit *</label>
        <input type="text" id="f-produit" placeholder="Nom du produit" />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Prix (DZD) *</label>
        <input type="number" id="f-prix" placeholder="2500" />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Wilaya *</label>
        <select id="f-wilaya" onchange="updateCommunes()">
          <option value="">Choisir wilaya...</option>
        </select>
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Commune *</label>
        <input type="text" id="f-commune" placeholder="Commune" list="communes-list" />
        <datalist id="communes-list"></datalist>
      </div>
      <div style="grid-column:1/-1;">
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Adresse</label>
        <input type="text" id="f-adresse" placeholder="Adresse complète" />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Mode livraison</label>
        <select id="f-livraison">
          <option value="A domicile">À domicile</option>
          <option value="Stop desk">Stop desk</option>
        </select>
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Transporteur</label>
        <select id="f-transporteur">
          <option value="Yalidine">Yalidine</option>
          <option value="ZR Express">ZR Express</option>
          <option value="PDEX">PDEX</option>
        </select>
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Statut</label>
        <select id="f-statut">
          <option value="EN ATTENTE">En attente</option>
          <option value="Confirmé">Confirmé</option>
          <option value="Ne repond pas">Ne répond pas</option>
          <option value="Fermé">Fermé</option>
          <option value="Annulé">Annulé</option>
          <option value="Reporté">Reporté</option>
          <option value="Faux Numero">Faux numéro</option>
          <option value="Double">Double</option>
        </select>
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Notes</label>
        <input type="text" id="f-notes" placeholder="Notes optionnelles" />
      </div>
    </div>
    <input type="hidden" id="f-id" />
    <div style="display:flex;gap:10px;margin-top:20px;">
      <button onclick="saveOrder()" class="btn-primary" style="flex:1;justify-content:center;" id="btn-save-order">
        <i class="fas fa-save"></i> Enregistrer
      </button>
      <button onclick="closeModal('modal-order')" class="btn-secondary">Annuler</button>
    </div>
  </div>
</div>

<!-- MODAL: Stock -->
<div class="modal-overlay" id="modal-stock">
  <div class="modal" style="max-width:420px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
      <h3 style="font-size:16px;font-weight:700;color:#1e293b;margin:0;">Ajouter article stock</h3>
      <button onclick="closeModal('modal-stock')" style="background:none;border:none;cursor:pointer;color:#64748b;font-size:18px;"><i class="fas fa-times"></i></button>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Taille / Référence</label>
        <input type="text" id="s-taille" placeholder="XL, 2XL, Ref-001..." />
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Stock initial</label>
        <input type="number" id="s-stock" placeholder="100" min="0" />
      </div>
    </div>
    <input type="hidden" id="s-id" />
    <div style="display:flex;gap:10px;margin-top:20px;">
      <button onclick="saveStockItem()" class="btn-primary" style="flex:1;justify-content:center;"><i class="fas fa-save"></i> Enregistrer</button>
      <button onclick="closeModal('modal-stock')" class="btn-secondary">Annuler</button>
    </div>
  </div>
</div>

<!-- MODAL: Réapprovisionner -->
<div class="modal-overlay" id="modal-restock">
  <div class="modal" style="max-width:420px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
      <h3 style="font-size:16px;font-weight:700;color:#1e293b;margin:0;">Réapprovisionner le stock</h3>
      <button onclick="closeModal('modal-restock')" style="background:none;border:none;cursor:pointer;color:#64748b;font-size:18px;"><i class="fas fa-times"></i></button>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Taille / Référence</label>
        <select id="r-taille" style="width:100%;"></select>
      </div>
      <div>
        <label style="font-size:12px;font-weight:600;color:#64748b;display:block;margin-bottom:4px;">Quantité à ajouter</label>
        <input type="number" id="r-quantite" placeholder="50" min="1" />
      </div>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px;">
      <button onclick="restockItem()" class="btn-success" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;"><i class="fas fa-plus"></i> Réapprovisionner</button>
      <button onclick="closeModal('modal-restock')" class="btn-secondary">Annuler</button>
    </div>
  </div>
</div>

<!-- Import input hidden -->
<input type="file" id="import-file" accept=".csv,.json" style="display:none;" onchange="handleImport(event)" />

<script src="/static/app.js"></script>
</body>
</html>`
}

export default app
