import { UBS_STOCK, type StockStatus } from '@/stock';

// ===== Gestão da Disponibilidade RENAME na UBS =====
// O percentual representa a DISPONIBILIDADE DE MEDICAMENTOS ESSENCIAIS
// na prateleira da UBS (não a RENAME em si), de 0 a 100.

export interface StockManagementState {
  monthActions: ('reuniao' | 'educacao' | 'visita_gestao')[]; // ações de gestão já realizadas no mês
  reposicoesMes: number; // solicitações de reposição usadas no mês
  consumos: string[]; // medicamentos consumidos nos atendimentos do mês
  inicial: number; // % de disponibilidade no início do mês
}

export const DEFAULT_STOCK_MGMT: StockManagementState = {
  monthActions: [],
  reposicoesMes: 0,
  consumos: [],
  inicial: 62,
};

export const MAX_REPOSICOES_MES = 2; // limite mensal de solicitações de reposição
export const REPOSICAO_BONUS = 15; // cada solicitação repõe até 15% de disponibilidade

// % de disponibilidade calculada a partir do estoque atual da UBS
export function disponibilidadeAtual(stock: Record<string, StockStatus>): number {
  const rename = UBS_STOCK.filter((s) => s.rename);
  const pontos = rename.reduce((acc, s) => {
    const st = stock[s.id] ?? 'ok';
    return acc + (st === 'ok' ? 1 : st === 'low' ? 0.5 : 0);
  }, 0);
  return Math.round((pontos / rename.length) * 100);
}

// medicamentos essenciais que permanecem em falta (out ou low)
export function faltasAtuais(stock: Record<string, StockStatus>): string[] {
  return UBS_STOCK.filter((s) => s.rename && (stock[s.id] ?? 'ok') !== 'ok').map((s) => s.name);
}

// consome medicamento prescrito em atendimento: ok -> low, low -> out
export function consumirMedicamento(stock: Record<string, StockStatus>, stockId: string): Record<string, StockStatus> {
  const atual = stock[stockId] ?? 'ok';
  if (atual === 'ok') return { ...stock, [stockId]: 'low' };
  if (atual === 'low') return { ...stock, [stockId]: 'out' };
  return stock;
}

// solicitação de reposição: melhora o status dos itens em falta (out -> low -> ok)
export function aplicarReposicao(stock: Record<string, StockStatus>): { stock: Record<string, StockStatus>; melhorou: string[] } {
  const next = { ...stock };
  const melhorou: string[] = [];
  for (const s of UBS_STOCK) {
    const st = next[s.id] ?? 'ok';
    if (st === 'out') {
      next[s.id] = 'low';
      melhorou.push(s.name);
    } else if (st === 'low') {
      next[s.id] = 'ok';
      melhorou.push(s.name);
    }
  }
  return { stock: next, melhorou };
}
