require('dotenv').config(); // Sempre na linha 1 para carregar o arquivo .env

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const { inserirLead, listarLeads } = require('./database');
const crypto = require('crypto');
const path = require('path'); 

const app = express();
const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

// Necessário atrás de proxies HTTPS na nuvem (para o Rate Limit ler o IP real)
app.set('trust proxy', 1);

// 1. Camadas globais de segurança (CSP liberando apenas nosso site + Google Fonts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        scriptSrc: ["'self'"]
      }
    }
  })
);
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: '10kb' }));

// Serve o Front-end (HTML, CSS, JS e imagens) a partir do próprio Express
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));

// 2. Proteção anti-spam exclusiva para o formulário de contato
const contatoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Janela de 15 minutos
  limit: 5, // Máximo de 5 envios por IP nessa janela
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.' }
});

// 3. Middleware de autenticação da área administrativa (Bearer Token)
function autenticarAdmin(req, res, next) {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken) {
    return res.status(500).json({ erro: 'Token administrativo não configurado no servidor.' });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Acesso não autorizado.' });
  }

  const tokenRecebido = authHeader.slice(7); // Remove o prefixo "Bearer "
  const bufRecebido = Buffer.from(tokenRecebido);
  const bufEsperado = Buffer.from(adminToken);

  const valido =
    bufRecebido.length === bufEsperado.length &&
    crypto.timingSafeEqual(bufRecebido, bufEsperado);

  if (!valido) {
    return res.status(401).json({ erro: 'Token inválido.' });
  }

  next(); // Token válido! Libera a entrada na rota
}

// 4. Armazenamento de leads (reaproveitando leitura e escrita)
const RAMOS_PERMITIDOS = ['comercio', 'saude', 'servicos', 'alimentacao', 'igrejas', 'outro'];
// Envia notificação em tempo real para o Discord (isolada para nunca quebrar o formulário)
async function notificarDiscord(lead) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return; // Se não estiver configurado, segue normalmente

  try {
    const resposta = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000), // Timeout de 5s para não travar o cliente
      body: JSON.stringify({
        username: 'Mr.Locust',
        embeds: [
          {
            title: 'Novo pedido de orçamento recebido!',
            color: 0x38d9f5, // Ciano oficial da Mr.Locust
            fields: [
              { name: 'Cliente', value: lead.nome, inline: true },
              { name: 'Segmento', value: lead.ramo.toUpperCase(), inline: true },
              { name: 'WhatsApp / E-mail', value: lead.contato, inline: false },
              { name: 'Mensagem', value: lead.mensagem, inline: false }
            ],
            footer: { text: `Protocolo: ${lead.id.slice(0, 8)}` },
            timestamp: lead.criadoEm
          }
        ]
      })
    });

    if (!resposta.ok) {
      console.error('Discord respondeu com erro:', resposta.status);
    }
  } catch (erro) {
    console.error('Falha ao notificar Discord:', erro.message);
  }
}
async function lerLeads() {
  try {
    const conteudo = await fs.readFile(LEADS_FILE, 'utf-8');
    return JSON.parse(conteudo);
  } catch (erro) {
    if (erro.code === 'ENOENT') return [];
    throw erro;
  }
}

async function salvarLead(novoLead) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const leads = await lerLeads();
  leads.push(novoLead);
  await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf-8');
}

// Rota 1: Health Check (pública)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Mr.Locust API',
    timestamp: new Date().toISOString()
  });
});

// Rota 2: Receber pedidos do formulário (pública, protegida por Rate Limit)
app.post('/api/contato', contatoLimiter, async (req, res) => {
  try {
    const { nome, contato, ramo, mensagem } = req.body || {};

    if (
      typeof nome !== 'string' ||
      typeof contato !== 'string' ||
      typeof ramo !== 'string' ||
      typeof mensagem !== 'string'
    ) {
      return res.status(400).json({ erro: 'Formato de dados inválido.' });
    }

    const leadLimpo = {
      id: crypto.randomUUID(),
      nome: nome.trim(),
      contato: contato.trim(),
      ramo: ramo.trim(),
      mensagem: mensagem.trim(),
      criadoEm: new Date().toISOString()
    };

    if (leadLimpo.nome.length < 2 || leadLimpo.nome.length > 80) {
      return res.status(400).json({ erro: 'Informe um nome entre 2 e 80 caracteres.' });
    }

    if (leadLimpo.contato.length < 5 || leadLimpo.contato.length > 100) {
      return res.status(400).json({ erro: 'Informe um WhatsApp ou e-mail válido.' });
    }

    if (!RAMOS_PERMITIDOS.includes(leadLimpo.ramo)) {
      return res.status(400).json({ erro: 'Segmento inválido.' });
    }

    if (leadLimpo.mensagem.length < 5 || leadLimpo.mensagem.length > 600) {
      return res.status(400).json({ erro: 'A mensagem deve ter entre 5 e 600 caracteres.' });
    }

    inserirLead(leadLimpo);
    console.log(`[NOVO LEAD] ${leadLimpo.nome} (${leadLimpo.ramo})`);
    
    await notificarDiscord(leadLimpo);

    return res.status(201).json({
      mensagem: 'Pedido recebido com sucesso pela Mr.Locust!',
      id: leadLimpo.id
    });
  } catch (erro) {
    console.error('Erro ao salvar pedido:', erro);
    return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente.' });
  }
});

// Rota 3: Listar leads do banco SQL (PRIVADA — aceita filtro ?ramo=...)
app.get('/api/leads', autenticarAdmin, (req, res) => {
  try {
    const { ramo } = req.query;

    if (ramo && !RAMOS_PERMITIDOS.includes(ramo)) {
      return res.status(400).json({ erro: 'Filtro de segmento inválido.' });
    }

    const leads = listarLeads(ramo);
    return res.json({
      total: leads.length,
      filtro: ramo || 'todos',
      leads
    });
  } catch (erro) {
    console.error('Erro ao listar pedidos:', erro);
    return res.status(500).json({ erro: 'Erro interno ao buscar pedidos.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Mr.Locust rodando em http://localhost:${PORT}`);
});