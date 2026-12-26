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
    // Se rodar no PC (localhost), chama a API local; na internet (Vercel), chama a API no Render
    const API_URL =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? '/api/contato'
        : 'https://mrlocust.onrender.com/api/contato';

    const resposta = await fetch(API_URL, {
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
        const alvos = secao.querySelectorAll('.decode-part, h2, .eyebrow, .processo-step span');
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

// 7. Efeito 3D Tilt interativo no mascote seguindo o cursor do mouse
const mascotStage = document.getElementById('mascot-stage');
const heroMascot = document.querySelector('.hero-mascot');

if (mascotStage && heroMascot && !prefereMenosMovimento) {
  mascotStage.addEventListener('mousemove', (event) => {
    const rect = mascotStage.getBoundingClientRect();
    // Converte a posição do mouse para um intervalo de -1 a +1 a partir do centro
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    const rotateY = x * 16;  // Inclina horizontalmente (até ±8 graus)
    const rotateX = -y * 16; // Inclina verticalmente (até ±8 graus)

    heroMascot.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  });

  mascotStage.addEventListener('mouseleave', () => {
    heroMascot.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
  });
}

// 8. Chuva de Código estilo Matrix com HTML5 Canvas (paleta Mr.Locust)
const canvasMatrix = document.getElementById('matrix-bg');

if (canvasMatrix) {
  const ctx = canvasMatrix.getContext('2d');
  const CARACTERES_MATRIX = '01<>{}[]/\\$#=+*;:MRLOCUST';
  const tamanhoFonte = 15;
  let colunas = 0;
  let gotas = [];

  function ajustarCanvas() {
    canvasMatrix.width = window.innerWidth;
    canvasMatrix.height = window.innerHeight;
    colunas = Math.floor(canvasMatrix.width / tamanhoFonte);

    // Espalha as gotas em alturas aleatórias para não cair tudo em bloco no 1º segundo
    gotas = Array.from({ length: colunas }, () =>
      Math.floor(Math.random() * (canvasMatrix.height / tamanhoFonte))
    );
  }

  ajustarCanvas();
  window.addEventListener('resize', ajustarCanvas);

  let ultimoQuadro = 0;
  const intervaloMs = 50; // ~20 FPS: movimento clássico de terminal sem pesar a CPU

  function desenharMatrix(tempoAtual) {
    if (!prefereMenosMovimento) {
      requestAnimationFrame(desenharMatrix);
    }

    if (tempoAtual - ultimoQuadro < intervaloMs) return;
    ultimoQuadro = tempoAtual;

    // Véu translúcido com a cor exata do fundo (#0d1214) cria o rastro luminoso das letras
    ctx.fillStyle = 'rgba(13, 18, 20, 0.08)';
    ctx.fillRect(0, 0, canvasMatrix.width, canvasMatrix.height);

    ctx.font = `${tamanhoFonte}px "JetBrains Mono", monospace`;

    for (let i = 0; i < gotas.length; i++) {
      const char = CARACTERES_MATRIX[Math.floor(Math.random() * CARACTERES_MATRIX.length)];
      const x = i * tamanhoFonte;
      const y = gotas[i] * tamanhoFonte;

      // Alterna entre ciano e verde-sálvia da identidade Mr.Locust
      ctx.fillStyle = i % 3 === 0 ? '#38d9f5' : '#7fa686';
      ctx.fillText(char, x, y);

      // Quando chega no fim da tela, reinicia no topo em momentos aleatórios
      if (y > canvasMatrix.height && Math.random() > 0.975) {
        gotas[i] = 0;
      }

      gotas[i]++;
    }
  }

  requestAnimationFrame(desenharMatrix);
}
// 9. Menu Mobile interativo (abre/fecha e fecha automaticamente ao escolher uma seção)
const menuToggle = document.getElementById('menu-toggle');
const siteNav = document.getElementById('site-nav');

if (menuToggle && siteNav) {
  function fecharMenu() {
    menuToggle.classList.remove('aberto');
    siteNav.classList.remove('aberto');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', () => {
    const estaAberto = siteNav.classList.toggle('aberto');
    menuToggle.classList.toggle('aberto', estaAberto);
    menuToggle.setAttribute('aria-expanded', String(estaAberto));
  });

  // Fecha o menu automaticamente quando o visitante clica em qualquer link
  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', fecharMenu);
  });

  // Fecha também se apertar a tecla ESC
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') fecharMenu();
  });
}
// 11. Efeito Holofote (Spotlight) seguindo o mouse nos sub-painéis (com Event Delegation)
if (!prefereMenosMovimento) {
  document.addEventListener('mousemove', (event) => {
    const painel = event.target.closest('#pilares li, .processo-step, .diag-card, .ramo-btn');
    if (!painel) return;

    const rect = painel.getBoundingClientRect();
    painel.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    painel.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
}
// 12. Barra de Progresso + Régua Lateral 01-05 + Scroll Spy no Menu
const barraProgresso = document.getElementById('scroll-progress');
const itensRegua = document.querySelectorAll('.rail-item');
const linksMenu = document.querySelectorAll('.site-nav a[href^="#"]');

function atualizarProgressoLeitura() {
  if (!barraProgresso) return;
  const alturaRolavel = document.documentElement.scrollHeight - window.innerHeight;
  if (alturaRolavel <= 0) return;
  const percentual = Math.min(100, Math.max(0, (window.scrollY / alturaRolavel) * 100));
  barraProgresso.style.width = `${percentual}%`;
}

// { passive: true } melhora a fluidez da rolagem no celular
window.addEventListener('scroll', atualizarProgressoLeitura, { passive: true });
atualizarProgressoLeitura();

function marcarSecaoAtiva(idSecao) {
  itensRegua.forEach((item) => {
    item.classList.toggle('ativo', item.dataset.target === idSecao);
  });

  linksMenu.forEach((link) => {
    link.classList.toggle('ativo', link.getAttribute('href') === `#${idSecao}`);
  });
}

// Observa qual seção está atravessando a faixa central da tela
const observadorMenu = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        marcarSecaoAtiva(entrada.target.id);
      }
    });
  },
  { rootMargin: '-35% 0px -45% 0px' }
);

secoes.forEach((secao) => observadorMenu.observe(secao));

// 13. Botões Magnéticos no Hero (apenas em dispositivos com mouse)
const temMouse = window.matchMedia('(pointer: fine)').matches;

if (!prefereMenosMovimento && temMouse) {
  document.querySelectorAll('.hero-actions a').forEach((botao) => {
    botao.addEventListener('mousemove', (event) => {
      const rect = botao.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
      botao.style.transform = `translate(${x}px, ${y}px)`;
    });

    botao.addEventListener('mouseleave', () => {
      botao.style.transform = 'translate(0px, 0px)';
    });
  });
}