// 1. Dados do diagnóstico (um Arre de O bjetos)
const diagnosticos = [
   {
    id: 'comercio',
    nome: 'Comércio & Lojas',
    dor: 'Clientes comparam preços e produtos no Google antes de sair de casa. Sem site, você perde vendas fora do horário comercial.',
    busca: '"loja de [seu produto] perto de mim" ou "comprar [produto] online"',
    solucao: 'Catálogo rápido com busca, vitrine otimizadsa para celular e pedido direto no WhatsApp ou checkout online.'
    },
 {
    id: 'saude',
    nome: 'Saúde & Clínicas',
    dor: 'Pacientes pesquisam credenciais e especialidades antes de confiar a saúde a alguém. Só um perfil em rede social passa menos autoridade.',
    busca: '"clínica / especialista em [área] na minha cidade"',
    solucao: 'Site institucional seguro (HTTPS), apresentação da equipe, especialidades e agendamento simples em 1 clique.'
  },
  {
    id: 'servicos',
    nome: 'Serviços & Autônomos',
    dor: 'Quem precisa resolver um problema urgente pesquisa no Google — não rola o feed do Instagram. Você fica invisível para clientes prontos para contratar.',
    busca: '"orçamento [seu serviço] profissional"',
    solucao: 'Página focada em conversão com portfólio real, provas de confiança e formulário inteligente de orçamento.'
  },
  {
    id: 'alimentacao',
    nome: 'Alimentação & Delivery',
    dor: 'Plataformas de terceiros cobram taxas altas por pedido e ficam com os dados dos seus próprios clientes.',
    busca: '"cardápio [nome do restaurante]" ou "delivery [tipo de comida]"',
    solucao: 'Cardápio digital ultra rápido, fácil de abrir no celular, sem intermediários e com pedido direto.'
  },
  {
    id: 'outro',
    nome: 'Outro Ramo / Empresa',
    dor: 'Todo negócio que depende apenas de indicação ou algoritmo tem um teto de crescimento e fica vulnerável a bloqueios ou queda de alcance.',
    busca: '"[seu segmento] empresa confiável"',
    solucao: 'Arquitetura web sob medida pela Mr.Locust: rápida, segura e desenhada exatamente para o seu modelo de negócio.'
  }
];
  // 2. Conectando o JavaScript aos elementos do HTML (DOM)
const ramosContainer = document.getElementById('ramos-container');
const resultadoBox = document.getElementById('resultado-diagnostico');
const formContato = document.getElementById('form-contato');
const ramoSelect = document.getElementById('ramo-select');
const formFeedback = document.getElementById('form-feedback');
// Estado inicial antes de o usuário clicar
resultadoBox.innerHTML = '<p class="diag-placeholder">// Selecione um segmento acima para executar o diagnóstico técnico...</p>';

// 3. Função que desenha o diagnóstico na tela de forma segura
function mostrarDiagnostico(item) {
  resultadoBox.innerHTML = '';

  const tag = document.createElement('p');
  tag.className = 'diag-tag';
  tag.textContent = `// DIAGNÓSTICO TÉCNICO :: ${item.nome.toUpperCase()}`;

  const grid = document.createElement('div');
  grid.className = 'diag-grid';

  const blocos = [
    { titulo: '01. O QUE VOCÊ PERDE HOJE', texto: item.dor },
    { titulo: '02. COMO CLIENTES TE BUSCAM', texto: item.busca },
    { titulo: '03. ARQUITETURA RECOMENDADA', texto: item.solucao }
  ];

  blocos.forEach((bloco) => {
    const card = document.createElement('div');
    card.className = 'diag-card';

    const h3 = document.createElement('h3');
    h3.textContent = bloco.titulo;

    const p = document.createElement('p');
    p.textContent = bloco.texto;

    card.appendChild(h3);
    card.appendChild(p);
    grid.appendChild(card);
  });

  const cta = document.createElement('a');
  cta.href = '#contato';
  cta.addEventListener('click',() => {
    ramoSelect.value = item.id;
  });
  cta.className = 'btn-primary';
  cta.textContent = `Quero um site para ${item.nome}`;

  resultadoBox.appendChild(tag);
  resultadoBox.appendChild(grid);
  resultadoBox.appendChild(cta);
}

// 4. Criando os botões automaticamente e ouvindo os cliques
diagnosticos.forEach((item) => {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'ramo-btn';
  botao.textContent = item.nome;

  botao.addEventListener('click', () => {
    // Remove o destaque de todos os botões e ativa só o clicado
    document.querySelectorAll('.ramo-btn').forEach((btn) => btn.classList.remove('ativo'));
    botao.classList.add('ativo');

    mostrarDiagnostico(item);
  });

  ramosContainer.appendChild(botao);
});
// 5. Enviando o formulário de verdade para o Back-end (API REST com fetch)
formContato.addEventListener('submit', async (event) => {
  event.preventDefault(); // Impede o navegador de recarregar a página

  const botaoSubmit = formContato.querySelector('button[type="submit"]');

  const dados = {
    nome: formContato.nome.value.trim(),
    contato: formContato.contato.value.trim(),
    ramo: formContato.ramo.value,
    mensagem: formContato.mensagem.value.trim()
  };

  if (!dados.nome || !dados.contato || !dados.ramo || !dados.mensagem) {
    formFeedback.className = 'form-feedback erro';
    formFeedback.textContent = '// Preencha todos os campos antes de enviar.';
    return;
  }

  try {
    // Bloqueia o botão para evitar envios duplicados
    botaoSubmit.disabled = true;
    botaoSubmit.textContent = 'Enviando...';
    formFeedback.className = 'form-feedback';
    formFeedback.textContent = '// Conectando ao servidor Mr.Locust...';

    const resposta = await fetch('http://localhost:3000/api/contato', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
      formFeedback.className = 'form-feedback erro';
      formFeedback.textContent = `// Erro: ${resultado.erro || 'Não foi possível enviar.'}`;
      return;
    }

    formFeedback.className = 'form-feedback sucesso';
    formFeedback.textContent = `// ${resultado.mensagem} (Protocolo: ${resultado.id.slice(0, 8)})`;
    formContato.reset();
  } catch (erro) {
    console.error('Erro de conexão com a API:', erro);
    formFeedback.className = 'form-feedback erro';
    formFeedback.textContent = '// Servidor offline. Verifique se o Back-end está rodando.';
  } finally {
    botaoSubmit.disabled = false;
    botaoSubmit.textContent = 'Solicitar proposta técnica';
  }
});