export type StockStatus = 'ok' | 'low' | 'out';

export interface StockItem {
  id: string;
  name: string;
  rename: boolean; // faz parte da RENAME
  status: StockStatus;
  alternatives: string[]; // ids de itens válidos quando este está indisponível
}

// RENAME = relação nacional de medicamentos essenciais (referência).
// Estoque Local = o que a UBS tem na prateleira hoje.
export const UBS_STOCK: StockItem[] = [
  {
    id: 'losartana',
    name: 'Losartana 50mg',
    rename: true,
    status: 'ok',
    alternatives: ['hidroclorotiazida'],
  },
  {
    id: 'hidroclorotiazida',
    name: 'Hidroclorotiazida 25mg',
    rename: true,
    status: 'ok',
    alternatives: ['losartana'],
  },
  {
    id: 'nitrofurantoina',
    name: 'Nitrofurantoína 100mg',
    rename: true,
    status: 'low',
    alternatives: ['fosfomicina'],
  },
  {
    id: 'fosfomicina',
    name: 'Fosfomicina 3g',
    rename: true,
    status: 'out',
    alternatives: ['nitrofurantoina'],
  },
  {
    id: 'ripe',
    name: 'Esquema RIPE',
    rename: true,
    status: 'low',
    alternatives: [],
  },
  {
    id: 'dipirona',
    name: 'Dipirona 500mg',
    rename: true,
    status: 'ok',
    alternatives: [],
  },
  {
    id: 'piridoxina',
    name: 'Piridoxina (B6) 50mg',
    rename: true,
    status: 'ok',
    alternatives: [],
  },
  {
    id: 'sais_reidratacao',
    name: 'Sais de reidratação oral',
    rename: true,
    status: 'ok',
    alternatives: [],
  },
];

export function stockById(id: string): StockItem | undefined {
  return UBS_STOCK.find((s) => s.id === id);
}

// Mapa de nome do medicamento na conduta -> id do estoque local
export const MED_NAME_TO_STOCK: { match: string; stockId: string }[] = [
  { match: 'losartana', stockId: 'losartana' },
  { match: 'hidroclorotiazida', stockId: 'hidroclorotiazida' },
  { match: 'nitrofurantoína', stockId: 'nitrofurantoina' },
  { match: 'fosfomicina', stockId: 'fosfomicina' },
  { match: 'ripe', stockId: 'ripe' },
  { match: 'dipirona', stockId: 'dipirona' },
  { match: 'piridoxina', stockId: 'piridoxina' },
  { match: 'sais de reidratação', stockId: 'sais_reidratacao' },
];

export function stockIdForMedName(name: string): string | null {
  const lower = name.toLowerCase();
  const found = MED_NAME_TO_STOCK.find((m) => lower.includes(m.match));
  return found ? found.stockId : null;
}

export function stockLabel(status: StockStatus): string {
  switch (status) {
    case 'ok': return 'Disponível';
    case 'low': return 'Estoque baixo';
    case 'out': return 'Indisponível';
  }
}
