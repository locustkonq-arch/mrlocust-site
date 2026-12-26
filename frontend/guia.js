const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Barra de Progresso de Leitura
const barraProgresso = document.getElementById('scroll-progress');
window.addEventListener(
  'scroll',
  () => {
    if (!barraProgresso) return;
    const alturaRolavel = document.documentElement.scrollHeight - window.innerHeight;
    if (alturaRolavel <= 0) return;
    const percentual = Math.min(100, Math.max(0, (window.scrollY / alturaRolavel) * 100));
    barraProgresso.style.width = `${percentual}%`;
  },
  { passive: true }
);

// 2. Menu Mobile
const menuToggle = document.getElementById('menu-toggle');
const siteNav = document.getElementById('site-nav');
if (menuToggle && siteNav) {
  const fecharMenu = () => {
    menuToggle.classList.remove('aberto');
    siteNav.classList.remove('aberto');
    menuToggle.setAttribute('aria-expanded', 'false');
  };
  menuToggle.addEventListener('click', () => {
    const aberto = siteNav.classList.toggle('aberto');
    menuToggle.classList.toggle('aberto', aberto);
    menuToggle.setAttribute('aria-expanded', String(aberto));
  });
  siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', fecharMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharMenu();
  });
}

// 3. Holofote seguindo o mouse nos cards do Guia
if (!prefereMenosMovimento) {
  document.addEventListener('mousemove', (event) => {
    const card = event.target.closest('.guia-card, #pilares li');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });
}

// 4. Fundo Matrix leve (mesma paleta Mr.Locust)
const canvasMatrix = document.getElementById('matrix-bg');
if (canvasMatrix) {
  const ctx = canvasMatrix.getContext('2d');
  const CHARS = '01<>{}[]/\\$#=+*;:MRLOCUST';
  const fontSize = 15;
  let gotas = [];

  function ajustarCanvas() {
    canvasMatrix.width = window.innerWidth;
    canvasMatrix.height = window.innerHeight;
    const colunas = Math.floor(canvasMatrix.width / fontSize);
    gotas = Array.from({ length: colunas }, () =>
      Math.floor(Math.random() * (canvasMatrix.height / fontSize))
    );
  }
  ajustarCanvas();
  window.addEventListener('resize', ajustarCanvas);

  let ultimo = 0;
  function desenhar(agora) {
    if (!prefereMenosMovimento) requestAnimationFrame(desenhar);
    if (agora - ultimo < 50) return;
    ultimo = agora;
    ctx.fillStyle = 'rgba(13, 18, 20, 0.08)';
    ctx.fillRect(0, 0, canvasMatrix.width, canvasMatrix.height);
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    for (let i = 0; i < gotas.length; i++) {
      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      ctx.fillStyle = i % 3 === 0 ? '#38d9f5' : '#7fa686';
      ctx.fillText(char, i * fontSize, gotas[i] * fontSize);
      if (gotas[i] * fontSize > canvasMatrix.height && Math.random() > 0.975) gotas[i] = 0;
      gotas[i]++;
    }
  }
  requestAnimationFrame(desenhar);
}

// 5. Teste Interativo de Independência Digital (0% a 100%)
const perguntasTeste = [
  {
    titulo: 'Meu negócio tem endereço próprio (.com.br) fora das redes sociais',
    risco: 'Sem domínio próprio, um bloqueio ou invasão no Instagram apaga anos de trabalho em 1 minuto.'
  },
  {
    titulo: 'Quem pesquisa pelo meu serviço no Google encontra minha página',
    risco: 'Você perde diariamente os clientes mais quentes: aqueles que já estão pesquisando para comprar agora.'
  },
  {
    titulo: 'Consigo receber pedidos de orçamento mesmo de madrugada ou domingo',
    risco: 'Depender de responder Direct/WhatsApp manualmente faz o cliente esfriar e fechar com o concorrente.'
  },
  {
    titulo: 'Tenho controle sobre a lista e os dados dos meus próprios contatos',
    risco: 'Nas redes sociais, o algoritmo entrega seu post para cerca de 5% dos seguidores — você paga para falar com quem já te segue.'
  },
  {
    titulo: 'Meu link transmite segurança (HTTPS) e abre rápido no 4G do celular',
    risco: 'Mais de 70% dos acessos vêm do celular; páginas lentas ou sem HTTPS geram desconfiança imediata.'
  }
];

const checklistContainer = document.getElementById('checklist-container');
const scoreValor = document.getElementById('score-valor');
const scoreBarFill = document.getElementById('score-bar-fill');
const scoreDiagnostico = document.getElementById('score-diagnostico');

function atualizarScore() {
  const marcados = checklistContainer.querySelectorAll('input:checked').length;
  const percentual = Math.round((marcados / perguntasTeste.length) * 100);

  scoreValor.textContent = `${percentual}%`;
  scoreBarFill.style.width = `${percentual}%`;

  if (percentual <= 40) {
    scoreValor.style.color = '#f08a8a';
    scoreBarFill.style.background = '#f08a8a';
    scoreDiagnostico.textContent =
      '// ALERTA CRÍTICO: Seu negócio está quase 100% refém de algoritmos e invisível no Google. Um site próprio é prioridade imediata.';
  } else if (percentual <= 60) {
    scoreValor.style.color = '#ffbd2e';
    scoreBarFill.style.backgroundColor = '#ffbd2e';
    scoreDiagnostico.textContent =
      '// ATENÇÃO: Você já deu os primeiros passos, mas ainda perde clientes prontos todos os dias por falta de estrutura completa.';
  } else {
    scoreValor.style.color = '#38d9f5';
    scoreBarFill.style.backgroundColor = 'linear-gradient(90deg, #38d9f5, #7fa686)';
    scoreBarFill.style.background = 'linear-gradient(90deg, #38d9f5, #7fa686)';
    scoreDiagnostico.textContent =
      '// BOA BASE: Você já entende o valor de um território próprio — agora vale otimizar velocidade, segurança e conversão para escalar!';
  }
}

if (checklistContainer) {
  perguntasTeste.forEach((item, idx) => {
    const label = document.createElement('label');
    label.className = 'check-item';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = `check-${idx}`;

    const textoDiv = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = item.titulo;
    const small = document.createElement('small');
    small.textContent = item.risco;

    textoDiv.appendChild(strong);
    textoDiv.appendChild(small);
    label.appendChild(input);
    label.appendChild(textoDiv);

    input.addEventListener('change', () => {
      label.classList.toggle('marcado', input.checked);
      atualizarScore();
    });

    checklistContainer.appendChild(label);
  });

  atualizarScore();
}
// 6. Calculadora de Custo Invisível em Tempo Real (Intl.NumberFormat)
const sliderTicket = document.getElementById('slider-ticket');
const sliderClientes = document.getElementById('slider-clientes');
const ticketValorEl = document.getElementById('ticket-valor');
const clientesValorEl = document.getElementById('clientes-valor');
const perdaMensalEl = document.getElementById('perda-mensal');
const perdaAnualEl = document.getElementById('perda-anual');

const formatarBRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0
});

function atualizarCalculadora() {
  if (!sliderTicket || !sliderClientes) return;

  const ticket = Number(sliderTicket.value);
  const clientes = Number(sliderClientes.value);
  const perdaMensal = ticket * clientes;
  const perdaAnual = perdaMensal * 12;

  ticketValorEl.textContent = formatarBRL.format(ticket);
  clientesValorEl.textContent = `${clientes} ${clientes === 1 ? 'cliente/mês' : 'clientes/mês'}`;
  perdaMensalEl.textContent = formatarBRL.format(perdaMensal);
  perdaAnualEl.textContent = formatarBRL.format(perdaAnual);
}

if (sliderTicket && sliderClientes) {
  // O evento 'input' dispara continuamente enquanto o usuário arrasta o slider
  sliderTicket.addEventListener('input', atualizarCalculadora);
  sliderClientes.addEventListener('input', atualizarCalculadora);
  atualizarCalculadora();
}