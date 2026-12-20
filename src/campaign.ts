export const SAVE_KEY = 'simulador-ubs-save-v1';

export interface MonthPending {
  kind: 'fichaSUS' | 'visita' | 'vigilancia' | 'rede' | 'estoque';
  label: string;
}

export interface MonthRecord {
  monthIndex: number;
  label: string;
  demandas: number;
  resolvidos: number;
  fichasSUS: number;
  icsaps: number;
  pcGanhos: number;
  pcSaldo: number;
  media: number;
  fasesConcluidas: number;
  novosCasos: string[];
  pendencias: MonthPending[];
}

export interface CampaignState {
  phase: number; // 1..5 (0 = UBS Livre)
  xp: number;
  pc: number; // saldo permanente de Pontos de Cuidado
  pcMes: number; // PC conquistados no mês corrente
  pcPrevMonth: number; // PC do mês anterior (para o relatório)
  unlockedCases: string[]; // casos extras desbloqueados pelo saldo de PC
  medals: string[]; // ids de medalhas por competência
  monthIndex: number;
  monthDemands: number; // atendimentos + ações coletivas do mês
  monthPendings: MonthPending[];
  history: MonthRecord[];
  unlockedItems: string[]; // roupas/jalecos/acessórios/melhorias da UBS
  visitedCases: string[]; // casos que já fizeram visita adequada
  stockResolved: boolean; // reunião de equipe resolveu estoque do mês
}

export const PHASES = [
  {
    id: 1,
    title: 'Fase 1 — Primeiros passos na UBS',
    desc: 'Acolhimento, anamnese direcionada e primeiros diagnósticos na rede básica.',
    goal: 'Conclua 2 atendimentos com média ≥ 60',
    demandas: 2,
  },
  {
    id: 2,
    title: 'Fase 2 — Cuidado além do consultório',
    desc: 'Visita domiciliar compartilhada, território e adesão ao tratamento.',
    goal: 'Conclua 3 atendimentos e realize 1 visita domiciliar',
    demandas: 4,
  },
  {
    id: 3,
    title: 'Fase 3 — Vigilância em Saúde',
    desc: 'Fichas SUS, SINAN, contatos e controle vetorial sem pendências.',
    goal: 'Conclua 4 demandas com 2 Fichas SUS e nenhuma pendência de registro',
    demandas: 5,
  },
  {
    id: 4,
    title: 'Fase 4 — Gestão e trabalho multiprofissional',
    desc: 'Matriciamento, grupo operativo, estoque RENAME e indicadores da equipe.',
    goal: 'Conclua 5 demandas com reunião de equipe e média ≥ 70',
    demandas: 6,
  },
  {
    id: 5,
    title: 'Fase 5 — Desafio final',
    desc: 'Tudo junto: casos complexos, gestão e zero pendências territoriais.',
    goal: 'Feche o mês com 10 demandas, sem pendências e média ≥ 75',
    demandas: 10,
  },
] as const;

export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const MEDAL_DEFS: { id: string; label: string; desc: string }[] = [
  { id: 'acolhimento', label: 'Acolhimento Humano', desc: 'Concluiu um caso com pontuação ≥ 90' },
  { id: 'territorio', label: 'Guardião do Território', desc: 'Realizou uma visita domiciliar compartilhada' },
  { id: 'vigilancia', label: 'Sentinela da Vigilância', desc: 'Concluiu 2 Fichas SUS sem pendências' },
  { id: 'gestao', label: 'Gestor da RENAME', desc: 'Resolveu uma falta de estoque com a Reunião de Equipe' },
  { id: 'rede_protecao', label: 'Rede que Protege', desc: 'Articulou CAPS/CRAS via Matriciamento' },
  { id: 'integracao', label: 'Integração da Equipe', desc: 'Vínculo e Equipe cresceram juntos na escuta multiprofissional' },
  { id: 'plantao_perfeito', label: 'Plantão Nota 10', desc: 'Média do mês ≥ 85' },
];

export const UNLOCK_ITEMS: { id: string; label: string; kind: 'roupa' | 'jaleco' | 'acessorio' | 'ubs'; phase: number }[] = [
  { id: 'jaleco_teal', label: 'Jaleco Verde-Água', kind: 'jaleco', phase: 1 },
  { id: 'estetoscopio_prata', label: 'Estetoscópio Prateado', kind: 'acessorio', phase: 2 },
  { id: 'quadro_painel', label: 'Painel de Indicadores na Recepção', kind: 'ubs', phase: 2 },
  { id: 'scrub_azul', label: 'Scrub Azul-Céu', kind: 'roupa', phase: 3 },
  { id: 'planta_recepcao', label: 'Plantas na Recepção', kind: 'ubs', phase: 3 },
  { id: 'jaleco_dourado', label: 'Jaleco Dourado (Elite)', kind: 'jaleco', phase: 4 },
  { id: 'consultorio_vip', label: 'Consultório Reformado', kind: 'ubs', phase: 5 },
];

export function defaultCampaign(): CampaignState {
  return {
    phase: 1,
    xp: 0,
    pc: 0,
    pcMes: 0,
    pcPrevMonth: 0,
    unlockedCases: [],
    medals: [],
    monthIndex: 0,
    monthDemands: 0,
    monthPendings: [],
    history: [],
    unlockedItems: [],
    visitedCases: [],
    stockResolved: false,
  };
}

export function loadCampaign(): CampaignState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultCampaign();
    const parsed = JSON.parse(raw) as Partial<CampaignState>;
    return { ...defaultCampaign(), ...parsed };
  } catch {
    return defaultCampaign();
  }
}

export function saveCampaign(state: CampaignState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // armazenamento indisponível: jogo segue em memória
  }
}

export function clearCampaign() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function phaseGoalMet(state: CampaignState, avgScore: number): boolean {
  const phase = PHASES.find((p) => p.id === state.phase);
  if (!phase) return false;
  const demandas = state.monthDemands;
  const semPendenciaRegistro = !state.monthPendings.some((p) => p.kind === 'fichaSUS');
  switch (phase.id) {
    case 1: return demandas >= 2 && avgScore >= 60;
    case 2: return demandas >= 4 && state.visitedCases.length >= 1;
    case 3: return demandas >= 5 && state.history[state.history.length - 1].fichasSUS >= 2 && semPendenciaRegistro;
    case 4: return demandas >= 6 && state.stockResolved && avgScore >= 70;
    case 5: return demandas >= 10 && state.monthPendings.length === 0 && avgScore >= 75;
    default: return false;
  }
}

export function monthLabel(monthIndex: number): string {
  return MONTH_NAMES[monthIndex % MONTH_NAMES.length];
}

// ===== Pontos de Cuidado (PC) =====
// Metas permanentes de PC que desbloqueiam novos casos clínicos,
// independentemente da fase mensal da campanha.
export const PC_CASE_GOALS: { pc: number; caseId: string; label: string }[] = [
  { pc: 300, caseId: 'jose_retorno', label: 'Sr. José (retorno) — consequência da visita não realizada' },
  { pc: 700, caseId: 'camila_rede', label: 'Camila (acompanhamento) — rede de proteção pendente' },
  { pc: 1200, caseId: 'tb_contato', label: 'Contato de TB — investigação de conviventes' },
  { pc: 2000, caseId: 'raimundo_avancado', label: 'Sr. Raimundo (caso avançado) — desafio de vigilância' },
];

// Novos casos desbloqueados por um saldo de PC (casos ainda não desbloqueados antes)
export function newlyUnlockedCases(pcBefore: number, pcAfter: number, alreadyUnlocked: string[]): string[] {
  return PC_CASE_GOALS
    .filter((g) => g.pc > pcBefore && g.pc <= pcAfter && !alreadyUnlocked.includes(g.caseId))
    .map((g) => g.caseId);
}
