(async function() {
  const token = localStorage.getItem('ADMIN_TOKEN');

  // Guard: Redirect if no token
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  // API Helper
  async function api(endpoint) {
    const res = await fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.status === 401) {
      localStorage.removeItem('ADMIN_TOKEN');
      window.location.href = '/login.html';
      throw new Error('Unauthorized');
    }
    return res.json();
  }

  // Renderers
  function renderOverview(stats) {
    document.getElementById('pageTitle').innerText = 'Visão Geral';
    document.getElementById('actions').innerHTML = '';
    
    const content = document.getElementById('content');
    content.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <h3>Total Cadastros</h3>
          <div class="value">${stats.total}</div>
        </div>
        <div class="kpi-card">
          <h3>Prestadores</h3>
          <div class="value">${stats.prestadores}</div>
        </div>
        <div class="kpi-card">
          <h3>Contratantes</h3>
          <div class="value">${stats.contratantes}</div>
        </div>
        <div class="kpi-card">
          <h3>Assinantes Ativos</h3>
          <div class="value" style="color: green">${stats.activeSubs}</div>
        </div>
        <div class="kpi-card">
          <h3>Faturamento Mensal (Est.)</h3>
          <div class="value">R$ ${stats.faturamentoMensal.toFixed(2)}</div>
        </div>
      </div>

      <div class="widget">
        <h3>Último Cadastro</h3>
        <p style="font-size: 1.1rem">${new Date(stats.lastSignup).toLocaleString()}</p>
      </div>

      <div class="widget">
        <h3>Top 5 Cidades</h3>
        <ul style="list-style: none; padding: 0;">
          ${stats.topCities.map(c => 
            `<li style="padding: 8px 0; border-bottom: 1px solid #eee; display: flex; justify-content: space-between;">
               <span>${c.name}</span> <strong>${c.count}</strong>
             </li>`
          ).join('')}
        </ul>
      </div>
    `;
  }

  function renderData(rows) {
    document.getElementById('pageTitle').innerText = 'Base de Dados Completa';
    document.getElementById('actions').innerHTML = `
      <a href="/admin/export/csv" target="_blank" class="btn">Exportar CSV</a>
    `;

    const content = document.getElementById('content');
    if (!rows || rows.length === 0) {
      content.innerHTML = '<p>Nenhum dado encontrado.</p>';
      return;
    }

    const headers = Object.keys(rows[0]);
    
    content.innerHTML = `
      <div class="widget">
        <div class="table-container">
          <table>
            <thead>
              <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${rows.slice().reverse().map(row => `
                <tr>${headers.map(h => `<td>${row[h] || '-'}</td>`).join('')}</tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCities(ranking) {
    document.getElementById('pageTitle').innerText = 'Ranking de Cidades';
    document.getElementById('actions').innerHTML = '';
    
    const content = document.getElementById('content');
    content.innerHTML = `
      <div class="widget">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Cidade</th>
                <th>Total Usuários</th>
                <th>% do Total</th>
              </tr>
            </thead>
            <tbody>
              ${ranking.map(city => {
                // Calculate rough percentage if we stored total, or just render raw
                return `
                <tr>
                  <td>${city.name}</td>
                  <td><strong>${city.count}</strong></td>
                  <td>-</td>
                </tr>`
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Navigation Logic
  const navLinks = document.querySelectorAll('aside nav a[data-page]');
  
  async function navigate(page) {
    // UI Update
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector(`aside nav a[data-page="${page}"]`)?.classList.add('active');
    
    const content = document.getElementById('content');
    content.innerHTML = '<p>Carregando dados...</p>';

    try {
      if (page === 'overview') {
        const data = await api('/admin/stats');
        renderOverview(data.stats);
      } else if (page === 'data') {
        const data = await api('/admin/data');
        renderData(data.rows);
      } else if (page === 'cities') {
        const data = await api('/admin/cities');
        renderCities(data.ranking);
      }
    } catch (err) {
      console.error(err);
      content.innerHTML = `<p style="color:red">Erro ao carregar dados: ${err.message}</p>`;
    }
  }

  // Event Listeners
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigate(page);
    });
  });

  document.getElementById('logout').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('ADMIN_TOKEN');
    window.location.href = '/login.html';
  });

  // Init
  navigate('overview');
})();