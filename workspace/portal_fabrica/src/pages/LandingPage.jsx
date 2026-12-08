import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarSync, Check, Columns3, CreditCard, Loader2, LockOpen, MessageCircle, Plus, QrCode, Table } from 'lucide-react';
import { apiFetch, formatBrazilianPhone, isValidBrazilianPhone } from '../lib/api';
import { WHATSAPP_URL } from '../lib/contact';
import EcosDeLuzBackdrop from '../components/EcosDeLuzBackdrop';
import RotatingHeadline from '../components/RotatingHeadline';
import PriceGrid from '../components/PriceGrid';
// A mesma tabela de preços que o backend usa para gravar o Orçamento (ADR 0013)
import { DESCONTO_PIX, PARCELAS, quoteProject } from '../../backend/pricing.js';

// Sites que a Aether já fez (PRODUCT.md, Evidence on Hand): nome, tipo de negócio e captura de tela, sem links.
const TRABALHOS = [
  {
    name: 'Flor e Ser',
    kind: 'Espaço terapêutico e massagens',
    image: '/assets/trabalhos/flor-e-ser.jpg',
    // Prévia em movimento: a abertura com a flor de lótus e a rolagem até as massagens
    video: {
      webm: '/assets/trabalhos/flor-e-ser.webm',
      mp4: '/assets/trabalhos/flor-e-ser.mp4'
    }
  },
  {
    name: 'Lotus',
    kind: 'Espaço de massagem',
    image: '/assets/trabalhos/lotus.jpg',
    // Prévia em movimento: o filme de abertura da flor e a rolagem até "Onde você sente?"
    video: {
      webm: '/assets/trabalhos/lotus.webm',
      mp4: '/assets/trabalhos/lotus.mp4'
    }
  },
  {
    name: 'Mariana Veiga',
    kind: 'Consultoria de imagem e estilo pessoal',
    image: '/assets/trabalhos/mv-consultoria.jpg',
    // Prévia em movimento: a abertura do site e um trecho da rolagem
    video: {
      webm: '/assets/trabalhos/mv-consultoria.webm',
      mp4: '/assets/trabalhos/mv-consultoria.mp4'
    }
  },
  {
    name: 'Porto Café',
    kind: 'Cafeteria de cafés especiais',
    image: '/assets/trabalhos/porto-cafe.jpg',
    // Prévia em movimento: o topo do site e a rolagem até o cardápio
    video: {
      webm: '/assets/trabalhos/porto-cafe.webm',
      mp4: '/assets/trabalhos/porto-cafe.mp4'
    }
  }
];

/**
 * Captura de um trabalho. Com vídeo, toca sem som e em loop só enquanto o card está na tela
 * e só baixa quando chega perto dela. Com "reduzir movimento" ligado, fica a imagem parada.
 */
function TrabalhoPreview({ trabalho, alt = `Página inicial do site ${trabalho.name}`, mediaClass = 'aspect-[16/10] w-full object-cover object-top' }) {
  const videoRef = useRef(null);
  const [reduceMotion, setReduceMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduceMotion(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);


  if (!trabalho.video || reduceMotion) {
    return (
      <img src={trabalho.image} alt={alt} width={trabalho.width ?? 800} height={trabalho.height ?? 500} loading="lazy" className={mediaClass} />
    );
  }

  return (
    <video
      ref={videoRef}
      poster={trabalho.image}
      muted
      loop
      playsInline
      preload="none"
      width={trabalho.width ?? 800}
      height={trabalho.height ?? 500}
      aria-label={alt}
      className={mediaClass}
    >
      <source src={trabalho.video.webm} type="video/webm" />
      <source src={trabalho.video.mp4} type="video/mp4" />
    </video>
  );
}

const PASSOS = [
  {
    title: 'Você pede a proposta',
    text: 'Seu nome, e-mail, WhatsApp e, se tiver, o Instagram do seu negócio. Leva menos de um minuto.'
  },
  {
    title: 'A gente estuda o seu negócio',
    text: 'Analisamos o seu perfil, o que os clientes dizem nas avaliações e o que faz o seu negócio ser escolhido.'
  },
  {
    title: 'Você aprova a proposta',
    text: 'Com o valor final e o prazo. No Pix, 50% para começar e 50% na entrega; no cartão, em até 10x sem juros.'
  },
  {
    title: 'Seu projeto no ar',
    text: 'O site em até 7 dias úteis e a agenda em até 10, contados do seu material, com 2 rodadas de ajuste.'
  }
];

// Site ou Agenda: o que cada um resolve (o texto só descreve o que o Master Prompt manda construir)
const SOLUCOES = [
  {
    titulo: 'Site',
    resumo: 'Para quem precisa ser encontrado.',
    problema:
      'Sem um lugar seu, quem procura o seu negócio depende do que estiver espalhado no Google e no Instagram, e nem sempre acha preço, horário ou caminho.',
    solucao:
      'Uma página criada do zero com a sua cara: o cardápio ou os serviços, as fotos, o horário e o mapa, e um botão que leva direto ao seu WhatsApp.',
    ideal: 'Restaurantes, cafés, lojas e qualquer negócio que vive de ser encontrado.'
  },
  {
    titulo: 'Agenda',
    resumo: 'Para quem trabalha com horário marcado.',
    problema:
      'Combinar horário por mensagem toma o seu dia, e quem escreve fora do expediente fica esperando resposta.',
    solucao:
      'O cliente escolhe o serviço, o dia e um horário livre pelo celular, a qualquer hora. Você confirma ou cancela cada um num painel só seu.',
    ideal: 'Barbearias, salões, clínicas, estúdios e espaços de massagem.',
    // Uma reserva gravada de verdade no Marcianos, em tela de celular: 2 pessoas, um horário e a confirmação
    demo: {
      name: 'Marcianos',
      image: '/assets/agenda/marcianos-reserva.jpg',
      width: 540,
      height: 1168,
      video: {
        webm: '/assets/agenda/marcianos-reserva.webm',
        mp4: '/assets/agenda/marcianos-reserva.mp4'
      },
      alt: 'Uma reserva para 2 pessoas sendo feita pelo celular na agenda online do Marcianos, até a confirmação',
      legenda: 'Uma reserva de verdade na agenda do Marcianos, feita pelo celular.'
    }
  }
];

// Perguntas frequentes: só o que a ADR 0013 e o glossário definem (domínio, mensalidade, ajustes, cancelamento)
const PERGUNTAS = [
  {
    pergunta: 'O domínio fica no nome de quem?',
    resposta:
      'No seu. O endereço do site (como seunegocio.com.br) é registrado no seu nome, e o custo dele já está na mensalidade.'
  },
  {
    pergunta: 'O que a mensalidade cobre?',
    resposta:
      'Tudo o que mantém o projeto no ar: hospedagem, domínio, manutenção e pequenos ajustes. Na Agenda, também o banco de dados e o painel. O primeiro mês já vem incluso, e a cobrança começa 30 dias depois da entrega, no Pix Automático ou no cartão.'
  },
  {
    pergunta: 'E se eu quiser mudar alguma coisa?',
    resposta:
      'Durante a criação você tem 2 rodadas de ajuste. Depois da entrega, pequenos ajustes entram na mensalidade. Textos escritos do zero, fotos profissionais ou itens além do combinado são orçados à parte, antes de começar.'
  },
  {
    pergunta: 'Posso cancelar quando quiser?',
    resposta:
      'Pode. Não tem fidelidade. Se cancelar, você recebe os arquivos do projeto (na Agenda, também a exportação dos seus dados), e o domínio continua no seu nome.'
  }
];

const STORAGE_KEY = 'portal_fabrica_submitted_lead';

// Com "reduzir movimento" ligado, a rolagem pula direto em vez de deslizar
const scrollBehavior = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

const fieldClass =
  'mt-1.5 block w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-2 text-[15px] text-bone placeholder:text-bone-faint transition-[border-color,box-shadow] focus:border-signal focus:shadow-[0_1px_0_0_var(--color-signal)] focus:outline-none';
const labelClass = 'block text-xs font-medium tracking-wide text-bone-muted transition-colors';
const fieldWrapClass = 'focus-within:[&>label]:text-bone';

// Revela cada seção uma vez, quando ela entra na tela. Sem IntersectionObserver, tudo fica visível.
function useScrollReveal() {
  useEffect(() => {
    const groups = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) return undefined;
    const root = document.documentElement;
    root.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    groups.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, []);
}

// Atraso da cascata: cada item entra 70ms depois do anterior
const stagger = (i) => ({ '--i': i });

// Tipos de projeto do formulário (múltipla escolha). As chaves são as que o backend aceita.
// `hint` aparece ao passar o mouse (ou focar pelo teclado) e só descreve o que o
// Master Prompt manda construir para cada tipo (backend/master_prompt.js).
// O Dashboard não entra aqui: ele é oferecido só na proposta, junto com a Agenda (GLOSSARY.md, Combinação).
const PROJECT_TYPE_OPTIONS = [
  {
    key: 'site',
    label: 'Site',
    hint: 'Uma página do seu negócio, criada do zero: mostra o que você faz e leva o cliente direto para o seu WhatsApp.'
  },
  {
    key: 'agenda',
    label: 'Agenda',
    hint: 'Seus clientes escolhem o serviço, o dia e um horário livre pelo celular. Você confirma ou cancela cada um num painel só seu.'
  }
];

// Reais sem centavos quando o valor é inteiro (R$ 2.990), com centavos quando não (R$ 2.840,50)
const formatBRL = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2
  }).format(value);

// Colunas de preço da página (ADR 0013). Os números vêm da tabela de preços; aqui fica só o texto.
// O Dashboard não aparece na página pública: é oferecido só na proposta.
const PRICE_COLUMNS = [
  {
    tipos: ['site'],
    titulo: 'Site',
    texto:
      'Uma página do seu negócio, criada do zero com as suas fotos, os seus horários e o seu cardápio ou lista de serviços. Quem visita chama você no WhatsApp com um toque.',
    itens: (q) => [
      'Feita do zero, sem modelo pronto',
      'Cardápio ou serviços com até 60 itens',
      'Botão do WhatsApp, mapa e horários',
      `Pronto em até ${q.prazo_dias_uteis} dias úteis, com 2 rodadas de ajuste`
    ],
    acao: 'Quero o meu site'
  },
  {
    tipos: ['agenda'],
    titulo: 'Agenda',
    texto:
      'Seus clientes escolhem o serviço, o dia e um horário livre pelo celular, a qualquer hora. Você confirma ou cancela cada um num painel só seu.',
    itens: (q) => [
      'Seus serviços e profissionais cadastrados',
      'Horários do jeito que você trabalha',
      'Painel para confirmar e cancelar',
      `Pronta em até ${q.prazo_dias_uteis} dias úteis, com 2 rodadas de ajuste`
    ],
    acao: 'Quero a minha agenda'
  },
  {
    tipos: ['site', 'agenda'],
    titulo: 'Site + Agenda',
    recomendada: true,
    texto:
      'O site e a agenda com a mesma cara, ligados um ao outro: quem conhece o seu negócio pelo site já marca o horário ali mesmo.',
    itens: (q) => [
      'Tudo do Site e da Agenda',
      `Site pronto no ${q.entregas.site}º dia útil e Agenda no ${q.entregas.agenda}º`
    ],
    acao: 'Quero os dois'
  }
];

// Pontos abaixo de uma fileira que desliza para o lado no celular: mostram em qual card você está
// e levam até ele com um toque. Somem quando a fileira vira grade (className decide o ponto de corte).
function SwipeDots({ rowRef, labels, className = '' }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const items = [...row.children];
        const left = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).scrollPaddingLeft || 0);
        let best = 0;
        let bestDistance = Infinity;
        items.forEach((item, i) => {
          const distance = Math.abs(item.getBoundingClientRect().left - left);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = i;
          }
        });
        setActive(best);
      });
    };
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [rowRef]);

  const goTo = (i) => {
    const row = rowRef.current;
    const item = row?.children[i];
    if (!row || !item) return;
    const padding = parseFloat(getComputedStyle(row).scrollPaddingLeft || 0);
    const left = row.scrollLeft + item.getBoundingClientRect().left - row.getBoundingClientRect().left - padding;
    row.scrollTo({ left, behavior: scrollBehavior() });
  };

  return (
    <div className={`mt-6 flex justify-center gap-1 ${className}`}>
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => goTo(i)}
          aria-label={`Ver ${label}`}
          aria-current={i === active ? 'true' : undefined}
          className="grid size-9 place-items-center"
        >
          <span
            aria-hidden
            className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out ${
              i === active ? 'w-5 bg-bone' : 'w-1.5 bg-bone/30'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

// Um card de preço (vidro): nome, valor em destaque, filete, o que inclui e a ação que já marca os tipos no formulário.
function PriceColumn({ column, index, onChoose }) {
  const q = quoteProject({ tipos: column.tipos });
  const combinacao = column.tipos.length > 1;
  const aPartirDe = q.mensalidade_a_partir_de ? 'a partir de ' : '';
  return (
    <li style={stagger(index + 2)} className="r-up glass-card flex flex-col max-lg:w-[86%] max-lg:max-w-[24rem] max-lg:shrink-0 max-lg:snap-start lg:row-span-3 lg:grid lg:grid-rows-subgrid">
      <div className="px-6 pt-6 pb-7 sm:px-7">
        <p className="flex items-center justify-between gap-3 text-[15px] font-semibold text-bone">
          {column.titulo}
          {column.recomendada && (
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-bone-muted">
              <span aria-hidden className="size-[7px] rounded-full bg-signal shadow-[0_0_0_4px_rgb(198_244_50/0.18)]" />
              Recomendada
            </span>
          )}
        </p>
        <p className="mt-5 text-xs text-bone-faint">{combinacao ? 'Os dois juntos' : 'A partir de'}</p>
        <p className="glass-price mt-1 font-sans text-[clamp(2.4rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.03em] whitespace-nowrap">
          {formatBRL(q.implantacao)}
        </p>
        <p className="mt-3 text-sm text-bone-muted">
          ou {q.parcelas}x de {formatBRL(q.parcela_10x)} sem juros
        </p>
        <p className="mt-1 text-sm text-bone-muted">
          + {aPartirDe}
          {formatBRL(q.mensalidade)}/mês
          {/* O valor por dia só quando a Mensalidade é fixa: na Agenda ela sobe com o número de profissionais */}
          {!combinacao && !q.mensalidade_a_partir_de && <> (menos de {formatBRL(q.mensalidade_por_dia_menos_de)} por dia)</>}
          <span className="text-bone-faint"> · 1º mês incluso</span>
        </p>
        {combinacao && <p className="mt-1 text-sm font-semibold text-bone">Você economiza {formatBRL(q.economia)}</p>}
      </div>
      <div aria-hidden className="h-px bg-white/[0.07] shadow-[0_1px_0_rgb(0_0_0/0.5)]" />
      <div className="flex flex-1 flex-col px-6 pt-7 pb-6 sm:px-7">
        <p className="text-sm leading-relaxed text-bone-muted">{column.texto}</p>
        <ul className="mt-6 space-y-3.5 text-[13px] font-medium text-bone/85">
          {column.itens(q).map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span aria-hidden className="grid size-[22px] shrink-0 place-items-center rounded-full bg-white/[0.16] text-bone">
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-8">
        <button
          type="button"
          onClick={() => onChoose(column.tipos)}
          className={`press inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold ${
            column.recomendada ? 'bg-signal text-void hover:bg-signal-hover' : 'glass-button'
          }`}
        >
          {column.acao}
          <ArrowRight className="size-4" aria-hidden />
        </button>
        </div>
      </div>
    </li>
  );
}

// Como você paga (ADR 0013): as condições valem para qualquer escolha.
const PAGAMENTO = [
  { titulo: 'Pix', Icone: QrCode, texto: `50% para começar e 50% na entrega, com ${Math.round(DESCONTO_PIX * 100)}% de desconto.` },
  { titulo: 'Cartão', Icone: CreditCard, texto: `Em até ${PARCELAS}x sem juros.` },
  { titulo: 'Mensalidade', Icone: CalendarSync, texto: 'Começa 30 dias depois da entrega, no Pix Automático ou no cartão.' },
  { titulo: 'Sem fidelidade', Icone: LockOpen, texto: 'O domínio fica no seu nome e, se você cancelar, recebe os arquivos do projeto.' }
];

// Total do pedido, calculado na hora enquanto o cliente marca os tipos.
// A região viva existe sempre (vazia sem escolha) para o leitor de tela anunciar cada mudança.
function QuoteSummary({ projectTypes }) {
  const quote = quoteProject({ tipos: projectTypes });
  // Sem display:none: uma região viva escondida até a primeira escolha não anuncia o primeiro total
  return (
    <div aria-live="polite" aria-atomic="true">
      {quote && (
        <div className="mt-3 border-l border-line-strong pl-3.5 text-[13px] leading-relaxed text-bone-muted">
          <p className="text-sm text-bone">
            A partir de <strong className="font-semibold">{formatBRL(quote.implantacao)}</strong>
            <span className="text-bone-muted">
              {' '}· ou {quote.parcelas}x de {formatBRL(quote.parcela_10x)} sem juros · {formatBRL(quote.pix)} no Pix
            </span>
          </p>
          <p>
            + {quote.mensalidade_a_partir_de ? 'a partir de ' : ''}
            {formatBRL(quote.mensalidade)}/mês, 1º mês incluso · pronto em até {quote.prazo_dias_uteis} dias úteis
            depois do seu material
          </p>
          <p className="text-bone-faint">
            {quote.economia > 0 && <span className="text-bone-muted">Juntos, você economiza {formatBRL(quote.economia)}. </span>}
            O valor final vem na sua proposta.
          </p>
        </div>
      )}
    </div>
  );
}

// "site", "site e agenda", "site, app mobile e agenda"
const joinPt = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;

export default function LandingPage() {
  const trabalhosRowRef = useRef(null);
  const precosRowRef = useRef(null);
  // Preços em cards (um por tipo) ou em grade (todos lado a lado, linha por linha)
  const [modoPrecos, setModoPrecos] = useState('cards');
  useScrollReveal();

  // Form State
  const [formData, setFormData] = useState({
    projectTypes: [],
    name: '',
    company: '',
    email: '',
    phone: '',
    website: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // true quando o envio falhou (não a validação): mostra a saída pelo WhatsApp
  const [sendFailed, setSendFailed] = useState(false);

  // Mantém os dados da solicitação persistidos para que a tela não suma mesmo em recargas
  const [submittedData, setSubmittedData] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handlePhoneChange = (e) => {
    const formatted = formatBrazilianPhone(e.target.value);
    setFormData((prev) => ({ ...prev, phone: formatted }));
    if (errorMessage) setErrorMessage('');
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errorMessage) setErrorMessage('');
  };

  const handleProjectTypeToggle = (key) => () => {
    setFormData((prev) => ({
      ...prev,
      projectTypes: prev.projectTypes.includes(key)
        ? prev.projectTypes.filter((k) => k !== key)
        : [...prev.projectTypes, key]
    }));
    if (errorMessage) setErrorMessage('');
  };

  const handleResetForm = () => {
    setSubmittedData(null);
    setFormData({
      projectTypes: [],
      name: '',
      company: '',
      email: '',
      phone: '',
      website: ''
    });
    setErrorMessage('');
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    // Scroll suave de volta para o topo do formulário
    setTimeout(() => {
      const el = document.getElementById('formulario');
      if (el) el.scrollIntoView({ behavior: scrollBehavior() });
    }, 50);
  };

  // Botão de uma coluna de preço: marca os tipos dela no formulário e leva o cliente até ele
  const handleChoosePrice = (tipos) => {
    // Depois de um envio o formulário está fechado: reabre (handleResetForm já rola até ele)
    if (submittedData) handleResetForm();
    else document.getElementById('formulario')?.scrollIntoView({ behavior: scrollBehavior() });
    setFormData((prev) => ({ ...prev, projectTypes: tipos }));
    setErrorMessage('');
    // O campo só existe depois que o formulário renderiza de novo
    setTimeout(() => document.getElementById('field-name')?.focus({ preventScroll: true }), 60);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSendFailed(false);

    const trimmedName = formData.name.trim();
    const trimmedCompany = formData.company.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedWebsite = formData.website.trim();

    // Na ordem fixa das opções, não na ordem dos cliques
    const projectTypes = PROJECT_TYPE_OPTIONS.filter((o) => formData.projectTypes.includes(o.key));

    if (projectTypes.length === 0) {
      setErrorMessage('Escolha pelo menos um tipo de projeto.');
      return;
    }
    if (!trimmedName) {
      setErrorMessage('Por favor, informe seu nome completo.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Por favor, informe um e-mail de contato válido.');
      return;
    }
    if (!trimmedPhone || !isValidBrazilianPhone(trimmedPhone)) {
      setErrorMessage('Por favor, informe um WhatsApp válido com DDD (ex: (51) 99999-9999).');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: trimmedName,
        company: trimmedCompany || null,
        email: trimmedEmail,
        phone: trimmedPhone,
        website: trimmedWebsite || null,
        project_types: projectTypes.map((o) => o.key)
      };

      const res = await apiFetch('/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(`Envio recusado (HTTP ${res.status})`);
      }

      const submitted = {
        name: trimmedName,
        company: trimmedCompany,
        email: trimmedEmail,
        phone: trimmedPhone,
        website: trimmedWebsite,
        projectTypes: projectTypes.map((o) => o.label.toLowerCase())
      };

      setSubmittedData(submitted);
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(submitted));
      } catch {}

      // Garante que o scroll fique posicionado no container de sucesso
      setTimeout(() => {
        const el = document.getElementById('formulario');
        if (el) el.scrollIntoView({ behavior: scrollBehavior() });
      }, 50);
    } catch (err) {
      console.error('Erro ao enviar lead:', err);
      setSendFailed(true);
      setErrorMessage('Não conseguimos enviar o seu contato agora. Tente de novo em instantes ou fale com a gente direto no WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };


  // Economia real da Combinação Site + Agenda (tabela de preços), citada em Site ou Agenda
  const economiaCombinacao = quoteProject({ tipos: ['site', 'agenda'] })?.economia ?? 0;

  return (
    <div id="topo">
      {/* 1. Primeira dobra: a escultura Ecos de Luz ao fundo; o que é, para quem e o próximo passo */}
      <section className="relative isolate overflow-hidden" aria-labelledby="titulo-aether">
        <div className="absolute inset-x-0 top-0 -z-10 h-[50svh] lg:h-[100svh] lg:min-h-[640px]">
          <EcosDeLuzBackdrop />
          {/* Escurece o lado do texto para a leitura; não bloqueia o ponteiro sobre a escultura */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(5_5_7/0.85)_85%,#050507_100%)] lg:bg-[linear-gradient(90deg,#050507_0%,rgb(5_5_7/0.9)_34%,rgb(5_5_7/0.15)_58%,transparent_70%)]"
          />
          {/* Esmaece o topo para o menu não disputar com a escultura */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,#050507_10%,transparent)]" />
        </div>

        <div className="pointer-events-none mx-auto grid min-h-[100svh] max-w-[1400px] items-end px-5 pb-20 pt-[46svh] sm:px-8 lg:items-center lg:pb-12 lg:pt-24 lg:px-12">
          <div className="aether-rise w-full max-w-[34rem]">
            <RotatingHeadline id="titulo-aether" />
            <p className="mt-6 max-w-[31rem] text-base leading-relaxed text-bone-muted [text-wrap:pretty] sm:text-[17px]">
              Sites e agendas online criados do zero a partir do seu negócio real, para restaurantes, cafés, barbearias,
              clínicas e espaços de beleza.
            </p>
            <div className="pointer-events-auto mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <a
                href="#formulario"
                className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-signal px-6 py-3 text-sm font-semibold text-void press hover:bg-signal-hover"
              >
                Solicitar serviço
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-bone-muted transition-colors hover:text-bone"
              >
                <MessageCircle className="size-4" aria-hidden />
                Ou chame no WhatsApp
              </a>
            </div>
            <p className="mt-5 text-xs text-bone-faint">Sem compromisso. O valor final vem na sua proposta.</p>
          </div>
        </div>
      </section>

      {/* 2. Trabalhos: a prova vem logo depois da promessa */}
      <section id="trabalhos" aria-labelledby="titulo-trabalhos" className="scroll-mt-16 border-t border-line">
        <div data-reveal className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <h2 id="titulo-trabalhos" className="r-up text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02]">
            Alguns sites que já fizemos.
          </h2>
          {/* No celular os sites deslizam para o lado (o próximo aparece na borda); do md em diante, grade de duas colunas */}
          <ul
            ref={trabalhosRowRef}
            tabIndex={0}
            aria-label="Sites que já fizemos: deslize para o lado para ver mais"
            className="swipe-row mt-14 max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:gap-4 max-md:px-5 max-md:scroll-px-5 sm:max-md:-mx-8 sm:max-md:px-8 sm:max-md:scroll-px-8 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-12"
          >
            {TRABALHOS.map((t, i) => (
              <li key={t.name} style={stagger(i + 1)} className="r-up max-md:w-[84%] max-md:shrink-0 max-md:snap-start sm:max-md:w-[70%]">
                <figure>
                  <div className="r-image overflow-hidden border border-line bg-void-raised">
                    <TrabalhoPreview trabalho={t} />
                  </div>
                  <figcaption className="mt-4">
                    <p className="font-display text-2xl leading-tight">{t.name}</p>
                    <p className="mt-1 text-sm text-bone-muted">{t.kind}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <SwipeDots rowRef={trabalhosRowRef} labels={TRABALHOS.map((t) => t.name)} className="md:hidden" />
        </div>
      </section>

      {/* 3. Site ou Agenda: duas colunas abertas, separadas por um filete, com o problema e o que muda */}
      <section
        id="site-ou-agenda"
        aria-labelledby="titulo-solucoes"
        className="scroll-mt-16 border-t border-line bg-void bg-[radial-gradient(ellipse_70%_90%_at_8%_0%,rgb(198_244_50/0.07),transparent_70%)]"
      >
        <div data-reveal className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <h2 id="titulo-solucoes" className="r-up max-w-[20ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02]">
            Site ou Agenda:{' '}
            <span className="block">o que cada um <em className="font-medium italic">resolve</em>.</span>
          </h2>
          <div className="mt-14 grid gap-5 lg:grid-cols-2 lg:gap-6">
            {SOLUCOES.map((s, i) => (
              <article
                key={s.titulo}
                style={stagger(i + 1)}
                className={`r-up glass-card px-6 py-8 sm:px-8 sm:py-9 ${
                  s.demo ? 'sm:grid sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8 xl:grid-cols-[minmax(0,1fr)_13rem]' : ''
                }`}
              >
                <div>
                <h3 className="font-display text-[2rem] leading-tight">{s.titulo}</h3>
                <p className="mt-1 text-[15px] text-bone">{s.resumo}</p>
                <dl className="mt-8 space-y-6">
                  <div>
                    <dt className="text-xs font-medium tracking-wide text-bone-faint">O problema</dt>
                    <dd className="mt-1.5 max-w-[48ch] text-[15px] leading-relaxed text-bone-muted">{s.problema}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium tracking-wide text-bone-faint">O que muda</dt>
                    <dd className="mt-1.5 max-w-[48ch] text-[15px] leading-relaxed text-bone">{s.solucao}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium tracking-wide text-bone-faint">Ideal para</dt>
                    <dd className="mt-1.5 max-w-[48ch] text-[15px] leading-relaxed text-bone-muted">{s.ideal}</dd>
                  </div>
                </dl>
                </div>
                {/* Ao lado do texto no computador, abaixo dele no celular: a agenda funcionando, do toque à confirmação */}
                {s.demo && (
                  <figure className="mt-10 max-w-[15rem] sm:mt-1">
                    <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-void-raised">
                      <TrabalhoPreview trabalho={s.demo} alt={s.demo.alt} mediaClass="aspect-[540/1168] w-full object-cover object-top" />
                    </div>
                    <figcaption className="mt-3 text-xs leading-relaxed text-bone-faint">{s.demo.legenda}</figcaption>
                  </figure>
                )}
              </article>
            ))}
          </div>
          <p style={stagger(3)} className="r-up mt-8 max-w-[60ch] text-[15px] leading-relaxed text-bone-muted">
            Precisa dos dois? Site e Agenda saem juntos, com a mesma cara e ligados um ao outro
            {economiaCombinacao > 0 && <>, e você economiza {formatBRL(economiaCombinacao)}</>}.{' '}
            <a href="#precos" className="text-bone underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal">
              Ver preços
            </a>
          </p>
        </div>
      </section>

      {/* 4. Como funciona: quatro pontos ligados por um fio; o último acende quando o fio chega */}
      <section id="como-funciona" aria-labelledby="titulo-como" className="scroll-mt-16 border-t border-line">
        <div data-reveal className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          <h2 id="titulo-como" className="r-up max-w-[18ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02]">
            Do seu negócio real ao projeto no ar, em quatro passos.
          </h2>
          <ol className="relative mt-16 grid gap-12 lg:grid-cols-4 lg:gap-10">
            <span aria-hidden style={stagger(1)} className="r-line absolute left-[5px] top-2 bottom-2 w-px bg-line-strong lg:inset-x-0 lg:top-[5px] lg:bottom-auto lg:h-px lg:w-auto" />
            {PASSOS.map((passo, i) => (
              <li key={passo.title} style={stagger(i + 1)} className="r-up relative pl-8 lg:pl-0 lg:pt-10">
                <span
                  aria-hidden
                  className={`absolute left-0 top-1.5 size-[11px] rounded-full lg:top-0 ${
                    i === PASSOS.length - 1 ? 'r-lit bg-signal shadow-[0_0_0_4px_rgb(198_244_50/0.18)]' : 'bg-bone'
                  }`}
                />
                <h3 className="text-[1.65rem] leading-tight">{passo.title}</h3>
                <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-bone-muted">{passo.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Preços: a palavra gigante fica atrás; os cards de vidro sobem sobre a parte de baixo dela */}
      <section id="precos" aria-labelledby="titulo-precos" className="scroll-mt-16 overflow-hidden border-t border-line">
        <div data-reveal className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
          {/* Cards ou Grade: a grade mostra os três tipos numa tabela só, para comparar o que cada um tem */}
          <div className="mb-10 flex justify-center sm:mb-14">
            <div role="group" aria-label="Como ver os preços" className="glass-card inline-flex gap-1 rounded-full p-1">
              {[
                { id: 'cards', rotulo: 'Cards', Icone: Columns3 },
                { id: 'grade', rotulo: 'Grade', Icone: Table }
              ].map(({ id, rotulo, Icone }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModoPrecos(id)}
                  aria-pressed={modoPrecos === id}
                  className={`press inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                    modoPrecos === id ? 'bg-bone text-void' : 'text-bone-muted hover:text-bone'
                  }`}
                >
                  <Icone className="size-4" aria-hidden />
                  {rotulo}
                </button>
              ))}
            </div>
          </div>
          <h2
            id="titulo-precos"
            aria-label="Valores: quanto custa o seu projeto"
            className="r-up select-none text-center font-sans text-[clamp(4rem,16.5vw,15rem)] font-extrabold leading-[0.8] tracking-[-0.055em] text-bone"
          >
            {/* "Valores" e não "Preços": a palavra não tem descendentes, então o card cobre só a base das letras sem esconder o ç */}
            Valores
          </h2>
          {modoPrecos === 'grade' ? (
            <div className="relative mx-auto -mt-1 max-w-[1180px] sm:-mt-[clamp(0.9rem,3.6vw,3.3rem)]">
              <PriceGrid onChoose={handleChoosePrice} />
            </div>
          ) : (
          <>
          {/* No celular e no tablet os cards deslizam para o lado; do lg em diante, três colunas alinhadas */}
          <ul
            ref={precosRowRef}
            tabIndex={0}
            aria-label="Preços: deslize para o lado para comparar"
            className="swipe-row relative mx-auto -mt-1 max-w-[1180px] sm:-mt-[clamp(0.9rem,3.6vw,3.3rem)] max-lg:-mx-5 max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto max-lg:items-stretch max-lg:gap-4 max-lg:px-5 max-lg:pb-10 max-lg:scroll-px-5 sm:max-lg:-mx-8 sm:max-lg:px-8 sm:max-lg:scroll-px-8 lg:grid lg:grid-cols-3 lg:gap-x-6 lg:gap-y-0"
          >
            {PRICE_COLUMNS.map((column, i) => (
              <PriceColumn key={column.titulo} column={column} index={i} onChoose={handleChoosePrice} />
            ))}
          </ul>
          <SwipeDots rowRef={precosRowRef} labels={PRICE_COLUMNS.map((c) => c.titulo)} className="-mt-4 lg:hidden" />
          </>
          )}
          <p style={stagger(5)} className="r-up mx-auto mt-10 max-w-[60ch] text-center text-[15px] leading-relaxed text-bone-muted">
            Você paga uma vez para criar e uma mensalidade que mantém tudo no ar: hospedagem, domínio e ajustes pequenos. O valor
            final vem na sua proposta.
          </p>

          {/* Como você paga: grupo de revelação próprio, para animar quando os cards entram na tela (não junto com os preços).
              Os quatro sobem em sequência e uma luz passa por eles, da esquerda para a direita, acendendo cada um. */}
          <div data-reveal className="mx-auto mt-20 max-w-[1180px]">
            <h3 className="r-up font-display text-[1.65rem] leading-tight">Como você paga</h3>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PAGAMENTO.map((p, i) => (
                <div key={p.titulo} style={{ '--n': i + 1 }} className="pay-card glass-card px-5 py-5">
                  <span aria-hidden className="pay-icon mb-4 grid size-9 place-items-center rounded-full bg-white/[0.1] text-bone">
                    <p.Icone className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <dt className="font-display text-xl leading-tight">{p.titulo}</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-bone-muted">{p.texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 6. Perguntas frequentes: lista aberta com filetes; cada pergunta abre a resposta no lugar */}
      <section id="duvidas" aria-labelledby="titulo-duvidas" className="scroll-mt-16 border-t border-line">
        <div
          data-reveal
          className="mx-auto grid max-w-[1400px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-12"
        >
          <h2 id="titulo-duvidas" className="r-up max-w-[12ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02]">
            Perguntas frequentes.
          </h2>
          <div className="border-t border-line">
            {PERGUNTAS.map((item, i) => (
              <details key={item.pergunta} style={stagger(i + 1)} className="faq r-up group border-b border-line">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-[1.45rem] leading-snug text-bone">{item.pergunta}</span>
                  <Plus
                    aria-hidden
                    className="mt-1.5 size-5 shrink-0 text-bone-muted transition-transform duration-200 group-open:rotate-45 group-open:text-bone"
                  />
                </summary>
                <p className="max-w-[60ch] pb-7 pr-11 text-[15px] leading-relaxed text-bone-muted">{item.resposta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Formulário: a mão da escultura volta, parada, sobre o campo lima, ao lado do pedido */}
      <section
        id="pedido"
        data-reveal
        aria-labelledby="titulo-fechamento"
        className="relative isolate overflow-hidden border-t border-line bg-void bg-[radial-gradient(ellipse_60%_100%_at_85%_30%,rgb(198_244_50/0.09),transparent_72%)]"
      >
        <img
          src="/assets/ecos-de-luz.jpg"
          alt=""
          aria-hidden
          loading="lazy"
          className="r-fade pointer-events-none relative -z-10 block h-64 w-full object-cover object-[75%_8%] opacity-70 mix-blend-screen [mask-image:linear-gradient(180deg,black_50%,transparent)] sm:h-80 lg:absolute lg:right-0 lg:top-0 lg:h-full lg:w-[48%] lg:[mask-image:linear-gradient(90deg,transparent,black_40%)]"
        />
        {/* Texto e formulário sempre sobre o campo escuro: no celular a arte fica acima, no desktop à direita */}
        <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-2 sm:px-8 sm:pb-32 lg:px-12 lg:py-32">
          <div className="w-full max-w-[36rem]">
            <h2 id="titulo-fechamento" style={stagger(1)} className="r-up max-w-[16ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02]">
              O seu negócio já tem o que é preciso. Vamos acender.
            </h2>

            <div style={stagger(2)} className="r-up relative isolate mt-10">
              <div id="formulario" className="glass-card scroll-mt-24 p-6 sm:px-8 sm:py-7">
                {submittedData ? (
                  <div role="status" className="aether-enter space-y-5">
                    <span className="aether-pop grid size-10 place-items-center rounded-full border border-signal text-signal">
                      <Check className="size-5" aria-hidden />
                    </span>
                    <div className="space-y-2">
                      <h3 className="text-3xl leading-tight">Recebemos, {submittedData.name.split(' ')[0]}.</h3>
                      <p className="text-sm leading-relaxed text-bone-muted">
                        Vamos estudar {submittedData.company ? <strong className="text-bone">{submittedData.company}</strong> : 'o seu negócio'} e
                        chamar você no WhatsApp <strong className="text-bone">{submittedData.phone}</strong> com a proposta
                        {submittedData.projectTypes?.length > 0 && (
                          <>
                            {' '}de <strong className="text-bone">{joinPt(submittedData.projectTypes)}</strong>
                          </>
                        )}
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="text-sm text-bone-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-bone"
                    >
                      Enviar outro pedido
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="whitespace-nowrap text-2xl leading-none sm:text-[1.75rem]">Peça a sua proposta</h3>
                      <span className="text-xs text-bone-faint">Sem compromisso</span>
                    </div>

                    {/* Tipo de projeto: múltipla escolha, cada opção é um checkbox de verdade com cara de chip */}
                    <fieldset>
                      <legend className={labelClass}>
                        O que você quer criar? <span className="text-bone-faint">(pode escolher os dois)</span>
                      </legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PROJECT_TYPE_OPTIONS.map((option) => {
                          const checked = formData.projectTypes.includes(option.key);
                          return (
                            <label key={option.key} className="group press relative cursor-pointer">
                              <input
                                type="checkbox"
                                name="project_types"
                                value={option.key}
                                checked={checked}
                                onChange={handleProjectTypeToggle(option.key)}
                                aria-describedby={`tipo-${option.key}-dica`}
                                className="peer absolute inset-0 cursor-pointer opacity-0"
                              />
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-1.5 text-sm text-bone-muted transition-colors peer-hover:border-bone-muted peer-hover:text-bone peer-checked:border-signal peer-checked:bg-signal/10 peer-checked:text-bone peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal">
                                {/* Marcador: círculo vazio que se preenche com o ✓ ao marcar */}
                                <span
                                  aria-hidden
                                  className={`grid size-3.5 place-items-center rounded-full border transition-colors duration-150 ${checked ? 'border-signal bg-signal' : 'border-line-strong'}`}
                                >
                                  <Check
                                    strokeWidth={3}
                                    className={`size-2.5 text-void transition-[opacity,transform] duration-150 ${checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
                                  />
                                </span>
                                {option.label}
                              </span>
                              {/* Dica: plaqueta de hairline sobre o chip, ligada ao marcador por um filamento */}
                              <span
                                id={`tipo-${option.key}-dica`}
                                role="tooltip"
                                className="tipo-dica pointer-events-none absolute bottom-full left-0 z-20 mb-3 block w-[15.5rem] border border-line-strong bg-void px-3.5 py-3 text-left text-xs leading-relaxed text-bone-muted group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-none peer-focus-visible:visible peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100 peer-focus-visible:blur-none"
                              >
                                <span className="mb-1 block font-medium text-bone">{option.label}</span>
                                {option.hint}
                                <span aria-hidden className="absolute left-[1.3rem] top-full h-3 w-px bg-line-strong" />
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <QuoteSummary projectTypes={formData.projectTypes} />
                    </fieldset>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className={fieldWrapClass}>
                        <label htmlFor="field-name" className={labelClass}>
                          Seu nome
                        </label>
                        <input
                          id="field-name"
                          type="text"
                          autoComplete="name"
                          value={formData.name}
                          onChange={handleChange('name')}
                          className={fieldClass}
                          required
                        />
                      </div>
                      <div className={fieldWrapClass}>
                        <label htmlFor="field-company" className={labelClass}>
                          Nome do negócio <span className="text-bone-faint">(opcional)</span>
                        </label>
                        <input
                          id="field-company"
                          type="text"
                          autoComplete="organization"
                          value={formData.company}
                          onChange={handleChange('company')}
                          className={fieldClass}
                        />
                      </div>
                      <div className={fieldWrapClass}>
                        <label htmlFor="field-email" className={labelClass}>
                          E-mail
                        </label>
                        <input
                          id="field-email"
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange('email')}
                          className={fieldClass}
                          required
                        />
                      </div>
                      <div className={fieldWrapClass}>
                        <label htmlFor="field-phone" className={labelClass}>
                          WhatsApp
                        </label>
                        <input
                          id="field-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          placeholder="(51) 99999-9999"
                          className={fieldClass}
                          required
                        />
                      </div>
                    </div>
                    <div className={fieldWrapClass}>
                      <label htmlFor="field-website" className={labelClass}>
                        Site ou Instagram <span className="text-bone-faint">(opcional)</span>
                      </label>
                      <input
                        id="field-website"
                        type="text"
                        inputMode="url"
                        value={formData.website}
                        onChange={handleChange('website')}
                        placeholder="seunegocio.com.br ou @seunegocio"
                        className={fieldClass}
                      />
                    </div>

                    {errorMessage && (
                      <p key={errorMessage} role="alert" className="aether-drop text-sm text-signal">
                        {errorMessage}
                        {sendFailed && (
                          <>
                            {' '}
                            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="font-medium text-bone underline underline-offset-4">
                              Abrir o WhatsApp
                            </a>
                          </>
                        )}
                      </p>
                    )}

                    <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-signal px-6 py-3 text-sm font-semibold text-void press hover:bg-signal-hover disabled:cursor-wait disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" aria-hidden />
                            Enviando...
                          </>
                        ) : (
                          <>
                            Solicitar serviço
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </>
                        )}
                      </button>
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-sm text-bone-muted transition-colors hover:text-bone"
                      >
                        <MessageCircle className="size-4" aria-hidden />
                        Ou chame no WhatsApp
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
