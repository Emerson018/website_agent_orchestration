import { Fragment, useEffect, useState } from 'react';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { DESCONTO_PIX, PARCELAS, quoteProject } from '../../backend/pricing.js';

// Modo Grade dos preços: os três tipos lado a lado numa tabela, linha por linha,
// para o cliente ver o que um tem e o outro não. Todos os números vêm da tabela de preços (ADR 0013).

const formatBRL = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2
  }).format(value);

const COLUNAS = [
  { titulo: 'Site', tipos: ['site'] },
  { titulo: 'Agenda', tipos: ['agenda'] },
  { titulo: 'Site + Agenda', tipos: ['site', 'agenda'], recomendada: true }
];

// A Mensalidade da Agenda muda com o número de profissionais: as três faixas da tabela.
const FAIXAS = [
  { profissionais: 1, rotulo: '1' },
  { profissionais: 2, rotulo: '2 a 5' },
  { profissionais: 6, rotulo: '6 ou mais' }
];

const sim = true;
const nao = false;

// Cada linha devolve um valor por coluna: true (incluso), false (não incluso) ou um texto.
function grupos() {
  const q = COLUNAS.map((c) => quoteProject({ tipos: c.tipos }));
  const porFaixa = (i) =>
    FAIXAS.map((f) => quoteProject({ tipos: COLUNAS[i].tipos, profissionais: f.profissionais }).mensalidade);
  const mensalidade = (i) => {
    if (!q[i].mensalidade_a_partir_de) return `${formatBRL(q[i].mensalidade)}/mês`;
    return porFaixa(i)
      .map((valor, f) => `${formatBRL(valor)} · ${FAIXAS[f].rotulo}`)
      .join('\n');
  };
  const prazo = (i) => {
    const { entregas, prazo_dias_uteis } = q[i];
    if (COLUNAS[i].tipos.length === 1) return `${prazo_dias_uteis} dias úteis`;
    return `Site no ${entregas.site}º dia útil\nAgenda no ${entregas.agenda}º`;
  };
  const cada = (fn) => COLUNAS.map((_, i) => fn(i));

  return [
    {
      titulo: 'Valores',
      linhas: [
        { rotulo: 'Implantação (paga uma vez)', valores: cada((i) => formatBRL(q[i].implantacao)), destaque: true },
        { rotulo: `Em ${PARCELAS}x sem juros`, valores: cada((i) => `${PARCELAS}x de ${formatBRL(q[i].parcela_10x)}`) },
        { rotulo: `No Pix, com ${Math.round(DESCONTO_PIX * 100)}% de desconto`, valores: cada((i) => formatBRL(q[i].pix)) },
        { rotulo: 'Mensalidade (com Agenda, pelo número de profissionais)', valores: cada(mensalidade) },
        { rotulo: 'Economia por levar os dois', valores: cada((i) => (q[i].economia > 0 ? formatBRL(q[i].economia) : nao)) }
      ]
    },
    {
      titulo: 'Site',
      linhas: [
        { rotulo: 'Página do negócio feita do zero, sem modelo pronto', valores: [sim, nao, sim] },
        { rotulo: 'Cardápio ou serviços com até 60 itens', valores: [sim, nao, sim] },
        { rotulo: 'Botão do WhatsApp, mapa e horários', valores: [sim, nao, sim] }
      ]
    },
    {
      titulo: 'Agenda',
      linhas: [
        { rotulo: 'Clientes marcam horário pelo celular, a qualquer hora', valores: [nao, sim, sim] },
        { rotulo: 'Seus serviços e profissionais cadastrados', valores: [nao, sim, sim] },
        { rotulo: 'Horários do jeito que você trabalha', valores: [nao, sim, sim] },
        { rotulo: 'Painel para confirmar e cancelar', valores: [nao, sim, sim] }
      ]
    },
    {
      titulo: 'Juntos',
      linhas: [{ rotulo: 'Site e agenda com a mesma cara, ligados um ao outro', valores: [nao, nao, sim] }]
    },
    {
      titulo: 'Prazo e condições',
      linhas: [
        { rotulo: 'Pronto em', valores: cada(prazo) },
        { rotulo: '2 rodadas de ajuste', valores: [sim, sim, sim] },
        { rotulo: 'Hospedagem, domínio e ajustes pequenos na mensalidade', valores: [sim, sim, sim] },
        { rotulo: '1º mês de mensalidade incluso', valores: [sim, sim, sim] },
        { rotulo: 'Sem fidelidade: o domínio fica no seu nome', valores: [sim, sim, sim] }
      ]
    }
  ];
}

function Celula({ valor, destaque }) {
  if (valor === true) {
    return (
      <span className="inline-grid size-[22px] place-items-center rounded-full bg-white/[0.16] text-bone">
        <Check className="size-3" strokeWidth={3} aria-hidden />
        <span className="sr-only">Incluso</span>
      </span>
    );
  }
  if (valor === false) {
    return (
      <span className="inline-grid size-[22px] place-items-center text-bone-faint/60">
        <Minus className="size-3.5" aria-hidden />
        <span className="sr-only">Não incluso</span>
      </span>
    );
  }
  return (
    <span
      className={`whitespace-pre-line ${
        destaque ? 'glass-price font-sans text-[clamp(1.05rem,2.4vw,1.6rem)] font-extrabold tracking-[-0.02em]' : 'text-bone'
      }`}
    >
      {valor}
    </span>
  );
}

// No celular a tabela tem 3 colunas (a de rótulos some); do sm em diante, 4.
// O título de cada grupo ocupa a linha inteira, então precisa saber quantas são.
function useColunasDaTabela() {
  const consulta = '(min-width: 640px)';
  const [largo, setLargo] = useState(() => typeof window === 'undefined' || window.matchMedia(consulta).matches);
  useEffect(() => {
    const mql = window.matchMedia(consulta);
    const onChange = () => setLargo(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return largo ? 4 : 3;
}

export default function PriceGrid({ onChoose }) {
  const colunas = useColunasDaTabela();
  return (
    <div className="glass-card aether-enter overflow-hidden">
      <table className="w-full table-fixed border-collapse text-left text-[13px] sm:text-sm">
        <caption className="sr-only">Comparação dos tipos de projeto: valores, o que cada um inclui, prazo e condições</caption>
        <thead>
          <tr className="align-bottom">
            {/* No celular a coluna de rótulos some: cada rótulo vira uma linha inteira acima dos três valores */}
            <td className="px-3 pt-6 pb-5 max-sm:hidden sm:w-[40%] sm:px-7" />
            {COLUNAS.map((c) => (
              <th key={c.titulo} scope="col" className="px-3 pt-6 pb-5 font-sans text-[13px] font-semibold text-bone sm:px-4 sm:text-[15px]">
                {c.recomendada && (
                  <span className="mb-2 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-bone-muted sm:text-xs">
                    <span aria-hidden className="size-[6px] shrink-0 rounded-full bg-signal shadow-[0_0_0_3px_rgb(198_244_50/0.18)]" />
                    <span className="max-sm:sr-only">Recomendada</span>
                  </span>
                )}
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        {grupos().map((g) => (
          <tbody key={g.titulo}>
            <tr>
              <th
                scope="colgroup"
                colSpan={colunas}
                className="border-t border-white/[0.07] px-3 pt-6 pb-2 font-display text-[1.3rem] font-medium text-bone sm:px-7 sm:text-[1.45rem]"
              >
                {g.titulo}
              </th>
            </tr>
            {g.linhas.map((linha) => (
              <Fragment key={linha.rotulo}>
              <tr className="sm:hidden">
                <td colSpan={3} className="px-3 pt-3 text-[12px] leading-snug text-bone-faint">
                  {linha.rotulo}
                </td>
              </tr>
              <tr className="transition-colors hover:bg-white/[0.025]">
                <th scope="row" className="px-3 py-3 align-top font-normal leading-snug text-bone-muted max-sm:hidden sm:px-7">
                  {linha.rotulo}
                </th>
                {linha.valores.map((valor, i) => (
                  <td key={COLUNAS[i].titulo} className="px-3 pt-1.5 pb-3 align-top leading-snug sm:px-4 sm:py-3">
                    <Celula valor={valor} destaque={linha.destaque} />
                  </td>
                ))}
              </tr>
              </Fragment>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t border-white/[0.07]">
            <td className="px-3 py-6 max-sm:hidden sm:px-7" />
            {COLUNAS.map((c) => (
              <td key={c.titulo} className="px-1.5 py-6 align-top sm:px-3">
                <button
                  type="button"
                  onClick={() => onChoose(c.tipos)}
                  aria-label={`Quero ${c.titulo}`}
                  className={`press inline-flex w-full items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-[12px] font-semibold sm:px-4 sm:text-sm ${
                    c.recomendada ? 'bg-signal text-void hover:bg-signal-hover' : 'glass-button'
                  }`}
                >
                  Quero
                  <ArrowRight className="size-3.5 max-sm:hidden" aria-hidden />
                </button>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
