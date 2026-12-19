const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Camadas de segurança e leitura de JSON
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Onde os pedidos serão salvos
const DATA_DIR = path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const RAMOS_PERMITIDOS = ['comercio', 'saude', 'servicos', 'alimentacao', 'outro'];

// Função auxiliar para salvar um novo pedido em arquivo JSON
async function salvarLead(novoLead) {
  await fs.mkdir(DATA_DIR, { recursive: true });

  let leads = [];
  try {
    const conteudo = await fs.readFile(LEADS_FILE, 'utf-8');
    leads = JSON.parse(conteudo);
  } catch (erro) {
    // Se o arquivo ainda não existir, começamos com lista vazia
    if (erro.code !== 'ENOENT') throw erro;
  }

  leads.push(novoLead);
  await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf-8');
}

// Rota 1: Health Check (padrão DevOps para conferir se a API está viva)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Mr.Locust API',
    timestamp: new Date().toISOString()
  });
});

// Rota 2: Receber e salvar pedidos de orçamento do formulário
app.post('/api/contato', async (req, res) => {
  try {
    const { nome, contato, ramo, mensagem } = req.body || {};

    // Validação rigorosa no servidor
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

    await salvarLead(leadLimpo);
    console.log(`[NOVO LEAD] ${leadLimpo.nome} (${leadLimpo.ramo})`);

    return res.status(201).json({
      mensagem: 'Pedido recebido com sucesso pela Mr.Locust!',
      id: leadLimpo.id
    });
  } catch (erro) {
    console.error('Erro ao salvar pedido:', erro);
    return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Mr.Locust rodando em http://localhost:${PORT}`);
});