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
    id: 'igrejas',
    nome: 'Igrejas & Eventos',
    dor: 'Membros e visitantes perdem horários de cultos, congressos e inscrições espalhados em vários grupos de WhatsApp e posts antigos.',
    busca: '"igreja perto de mim", "horário de culto [nome]" ou "inscrição congresso [evento]"',
    solucao: 'Portal centralizado com agenda atualizada, inscrições online rápidas, localização no mapa, transmissões e página dedicada para cada evento.'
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

const resposta = await fetch('/api/contato', {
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
// 6. Efeito de Decodificação de Texto + Animação por Estágio (IntersectionObserver)
const CARACTERES_CIPHER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#<>[]';
const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function decodificarTexto(elemento) {
  if (!elemento) return;

  // Guarda o texto verdadeiro no atributo data-* para nunca perdê-lo
  if (!elemento.dataset.textoOriginal) {
    elemento.dataset.textoOriginal = elemento.textContent.trim();
  }

  const textoOriginal = elemento.dataset.textoOriginal;
  if (prefereMenosMovimento) {
    elemento.textContent = textoOriginal;
    return;
  }

  // Se já existir uma animação rodando nesse elemento, cancela antes de iniciar outra
  if (elemento._timerDecode) {
    clearInterval(elemento._timerDecode);
  }

  let progresso = 0;
  // Calcula a velocidade proporcional ao tamanho do texto (termina em ~0.65s)
  const passo = Math.max(0.5, textoOriginal.length / 26);

  elemento.classList.add('decodificando');

  elemento._timerDecode = setInterval(() => {
    const textoAtual = textoOriginal
      .split('')
      .map((letra, indice) => {
        if (letra === ' ') return ' '; // Preserva espaços para não quebrar o layout
        if (indice < progresso) return textoOriginal[indice];
        const aleatorio = Math.floor(Math.random() * CARACTERES_CIPHER.length);
        return CARACTERES_CIPHER[aleatorio];
      })
      .join('');

    elemento.textContent = textoAtual;
    progresso += passo;

    if (progresso >= textoOriginal.length) {
      clearInterval(elemento._timerDecode);
      elemento.textContent = textoOriginal;
      elemento.classList.remove('decodificando');
    }
  }, 25);
}

// Observa cada seção (<section>) conforme o usuário navega pela página
const secoes = document.querySelectorAll('main section');

const observadorEstagios = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      const secao = entrada.target;

      if (entrada.isIntersecting) {
        secao.classList.add('visivel');

        // Decodifica os títulos e etiquetas técnicas daquele estágio
        const alvos = secao.querySelectorAll('h1, h2, .eyebrow, .processo-step span');
        alvos.forEach((alvo, indice) => {
          setTimeout(() => decodificarTexto(alvo), indice * 120);
        });
      } else {
        // Quando a seção sai da tela, reseta para animar de novo ao voltar
        secao.classList.remove('visivel');
      }
    });
  },
  { threshold: 0.15 }
);
secoes.forEach((secao) => {
  secao.classList.add('revelar');
  observadorEstagios.observe(secao);
});