
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import NodeCache from 'node-cache';
import { getRawRows, parseRows, initSheetsClient } from './sheets-client.js';
import { generateToken, verifyToken, checkAdminCredentials } from './auth.js';
import { stringify } from 'csv-stringify/sync';

const app = express();
// Cache reduzido para 60 segundos padrão, mas lógica de login irá forçar refresh se necessário
const cache = new NodeCache({ stdTTL: 60 }); 

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Middleware: Protect Routes
function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Token missing' });
  
  const token = auth.split(' ')[1];
  const decoded = verifyToken(token);
  
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });
  req.admin = decoded;
  next();
}

// Helper para encontrar valor em objeto ignorando case keys
function getValue(obj, keyPartial) {
  if (!obj) return '';
  const key = Object.keys(obj).find(k => k.toLowerCase().includes(keyPartial.toLowerCase()));
  return key ? obj[key] : '';
}

async function fetchAndCacheData() {
  await initSheetsClient();
  const rows = await getRawRows();
  const parsed = parseRows(rows);
  cache.set('allrows', parsed);
  return parsed;
}

// Route: User Login (Public) - Check credentials against Google Sheets
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios' });

  try {
    const cacheKey = 'allrows';
    let parsed = cache.get(cacheKey);
    let fromCache = true;
    
    // Se não tiver cache, busca agora
    if (!parsed) {
      console.log('Cache miss. Fetching from Sheets...');
      parsed = await fetchAndCacheData();
      fromCache = false;
    }

    // Função de busca
    const findUser = (data) => {
      return data.find(row => {
        // Busca flexível: procura por chaves que contenham "email" ou "senha"
        const rowEmail = (getValue(row, 'email') || '').toString().trim().toLowerCase();
        const rowPass = (getValue(row, 'senha') || getValue(row, 'password') || '').toString().trim();
        
        // Comparação: Email lowercase, senha exata
        return rowEmail === email.toLowerCase() && rowPass === password;
      });
    };

    let user = findUser(parsed);

    // Lógica crucial: Se veio do cache e NÃO achou o usuário, pode ser um cadastro novo.
    // Força atualização da planilha e tenta de novo.
    if (!user && fromCache) {
      console.log('User not found in cache. Refreshing data to check for new signups...');
      parsed = await fetchAndCacheData();
      user = findUser(parsed);
    }

    if (!user) {
      return res.status(401).json({ error: 'Email ou senha incorretos. Verifique se o cadastro foi concluído.' });
    }

    // Map Sheet Columns to App User Interface
    const nome = getValue(user, 'nome') || 'Usuário';
    const telefone = getValue(user, 'telefone') || '';
    const cidade = getValue(user, 'cidade') || '';
    const estado = getValue(user, 'estado') || getValue(user, 'uf') || '';
    
    // Normalize Type
    const tipoRaw = (getValue(user, 'tipo') || '').toString().toLowerCase();
    const tipo = tipoRaw.includes('prest') ? 'prestador' : 'contratante';
    
    // Parse Categories
    const areaAtuacao = getValue(user, 'area') || getValue(user, 'categoria') || '';
    const categories = areaAtuacao ? areaAtuacao.split(',').map(s => s.trim()) : [];
    
    const dataCadastro = getValue(user, 'data') || new Date().toISOString();

    // Calculate Subscription Status
    const statusRaw = (getValue(user, 'status') || '').toString().toLowerCase();
    let subscription_status = 'trial';

    if (statusRaw.includes('ativo') || statusRaw.includes('pago')) {
      subscription_status = 'active';
    } else if (statusRaw.includes('bloq') || statusRaw.includes('canc')) {
      subscription_status = 'blocked';
    } else {
      const created = new Date(dataCadastro);
      const now = new Date();
      const diffTime = Math.abs(now - created);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Se passou de 7 dias e não pagou, bloqueia (lógica local, idealmente seria no sheet)
      if (diffDays > 7 && tipo === 'prestador') {
        subscription_status = 'blocked'; 
      }
    }

    // Generate response object
    const userPayload = {
      id: 'sheet-user-' + email,
      nome,
      email: (getValue(user, 'email') || email).toString(),
      telefone,
      cidade,
      estado,
      tipo,
      subscription_status,
      categories,
      criado_em: dataCadastro,
      token: generateToken({ email, tipo })
    };

    res.json(userPayload);

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Erro interno ao processar login. Verifique o servidor.' });
  }
});

// Route: Admin Login
app.post('/admin/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });
  
  const ok = await checkAdminCredentials(email, password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  
  const token = generateToken({ email });
  res.json({ token });
});

// Route: Get Raw Data (for tables)
app.get('/admin/data', requireAuth, async (req, res) => {
  try {
    let parsed = cache.get('allrows');
    if (!parsed) parsed = await fetchAndCacheData();
    res.json({ rows: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: Get Statistics
app.get('/admin/stats', requireAuth, async (req, res) => {
  try {
    const cacheKey = 'stats';
    let stats = cache.get(cacheKey);
    
    if (!stats) {
      let data = cache.get('allrows');
      if (!data) data = await fetchAndCacheData();

      // Calculations
      const total = data.length;
      let contratantes = 0;
      let prestadores = 0;
      let activeSubs = 0;
      let trialSubs = 0;
      
      const byCity = {};
      
      let faturamentoMensal = 0;
      let faturamentoAnual = 0;
      const price = parseFloat(process.env.SUBSCRIPTION_PRICE || '47.00');

      data.forEach(d => {
        const tipo = (getValue(d, 'tipo') || '').toString().toLowerCase();
        const status = (getValue(d, 'status') || '').toString().toLowerCase();
        const city = (getValue(d, 'cidade') || '').toString().trim();

        if (tipo.includes('prest')) prestadores++;
        else if (tipo.includes('contr')) contratantes++;

        if (status.includes('ativo') || status.includes('pago')) activeSubs++;
        if (status.includes('trial') || status.includes('teste')) trialSubs++;

        if (city) byCity[city] = (byCity[city] || 0) + 1;

        if ((tipo.includes('prest')) && (status.includes('ativo') || status.includes('pago'))) {
           faturamentoMensal += price;
           faturamentoAnual += (price * 12);
        }
      });

      const topCities = Object.entries(byCity)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

      const lastSignup = data.length > 0 
        ? (getValue(data[data.length-1], 'data') || 'N/A') 
        : '-';

      stats = {
        total,
        contratantes,
        prestadores,
        activeSubs,
        trialSubs,
        faturamentoMensal,
        faturamentoAnual,
        topCities,
        lastSignup
      };
      
      cache.set(cacheKey, stats);
    }
    
    res.json({ stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Route: Cities Ranking
app.get('/admin/cities', requireAuth, async (req, res) => {
  try {
    let data = cache.get('allrows');
    if (!data) data = await fetchAndCacheData();
    
    const byCity = {};
    data.forEach(d => {
      const city = (getValue(d, 'cidade') || '').toString().trim();
      if (city) byCity[city] = (byCity[city] || 0) + 1;
    });
    
    const ranking = Object.entries(byCity)
      .sort((a,b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
      
    res.json({ ranking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// Route: Export CSV
app.get('/admin/export/csv', requireAuth, async (req, res) => {
  try {
    let data = cache.get('allrows');
    if (!data) data = await fetchAndCacheData();
    
    const csvData = stringify(data, { header: true });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="cadastros.csv"');
    res.send(csvData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Export failed' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Admin server listening on port', port));
