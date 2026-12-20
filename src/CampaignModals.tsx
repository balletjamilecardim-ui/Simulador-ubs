import { useState } from 'react';
import type { MonthRecord } from '@/campaign';
import { MEDAL_DEFS, PC_CASE_GOALS, PHASES, UNLOCK_ITEMS } from '@/campaign';
import { Award, CalendarClock, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';

interface Props {
  mode: 'phases' | 'closing';
  phase: number;
  xp: number;
  pc: number;
  pcMes: number;
  unlockedCases: string[];
  medals: string[];
  unlockedItems: string[];
  monthLabel: string;
  monthDemands: number;
  avgScore: number;
  fichasSUS: number;
  icsaps: number;
  pendencias: string[];
  history: MonthRecord[];
  onClose: () => void;
  onAdvanceMonth: () => void;
}

const PEND_LABEL: Record<string, string> = {
  fichaSUS: 'Pendência de registro — Ficha SUS não concluída',
  visita: 'Visita domiciliar necessária não realizada',
  vigilancia: 'Vigilância: contatos não investigados',
  rede: 'Rede de proteção não acionada',
  estoque: 'Estoque da UBS não reposto',
};

export default function CampaignModals(props: Props) {
  const { mode, onClose } = props;
  const [tab, setTab] = useState<'fases' | 'medalhas' | 'itens' | 'historico'>(mode === 'closing' ? 'fases' : 'fases');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-slate-50 shadow-2xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between bg-gradient-to-r from-teal-400 to-emerald-400 px-5 py-3.5 text-white">
          <h2 className="font-extrabold flex items-center gap-2">
            {mode === 'closing' ? <CalendarClock className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            {mode === 'closing' ? `Fechamento de ${props.monthLabel}` : 'Fases & Conquistas'}
          </h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-full bg-white/20 hover:bg-white/35 p-2 transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex overflow-x-auto gap-1.5 border-b-2 border-slate-100 bg-white px-3 py-2">
          {([['fases', 'Fases'], ['medalhas', 'Medalhas'], ['itens', 'Itens'], ['historico', 'Histórico']] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                tab === id ? 'bg-teal-500 text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-4 p-5">
          {tab === 'fases' && <PhasesTab {...props} />}
          {tab === 'medalhas' && <MedalsTab medals={props.medals} />}
          {tab === 'itens' && <ItemsTab unlocked={props.unlockedItems} />}
          {tab === 'historico' && <HistoryTab history={props.history} pc={props.pc} />}
        </div>
      </div>
    </div>
  );
}

function PhasesTab({ phase, xp, pc, pcMes, unlockedCases, monthLabel, monthDemands, avgScore, fichasSUS, icsaps, pendencias, history, mode, onAdvanceMonth }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 ring-1 ring-slate-200 shadow-sm">
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-700">XP: {xp}</span>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-700">PC totais: {pc}</span>
        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-600 ring-1 ring-violet-200">PC no mês: {pcMes}</span>
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-700">Mês: {monthLabel}</span>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-700">Demandas: {monthDemands}/10</span>
      </div>
      {PHASES.map((p) => {
        const done = phase > p.id;
        const active = phase === p.id;
        return (
          <div
            key={p.id}
            className={`rounded-2xl p-3.5 ring-1 ${
              done ? 'bg-emerald-50 ring-emerald-200' : active ? 'bg-white ring-2 ring-teal-300 shadow-sm' : 'bg-slate-100 ring-slate-200 opacity-60'
            }`}
          >
            <p className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
              {done ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : active ? <Sparkles className="h-4 w-4 text-teal-500" /> : <Lock className="h-4 w-4 text-slate-400" />}
              {p.title}
            </p>
            <p className="mt-1 text-xs text-slate-500">{p.desc}</p>
            <p className="mt-1 text-xs font-bold text-teal-600">{p.goal}</p>
          </div>
        );
      })}
      {phase > 5 && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-100 to-yellow-50 p-3.5 text-sm font-extrabold text-amber-800 ring-2 ring-amber-300">
          Modo UBS Livre desbloqueado! Pacientes e eventos aleatórios, plantões contínuos.
        </div>
      )}

      {/* casos clínicos desbloqueados pelo saldo permanente de PC */}
      <div className="rounded-2xl bg-white p-3.5 ring-1 ring-slate-200 shadow-sm">
        <p className="text-sm font-extrabold text-slate-700 mb-2">Casos clínicos desbloqueados por PC</p>
        <div className="space-y-1.5">
          {PC_CASE_GOALS.map((g) => {
            const has = unlockedCases.includes(g.caseId);
            return (
              <div key={g.caseId} className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ring-1 ${has ? 'bg-emerald-50 ring-emerald-200' : 'bg-slate-50 ring-slate-200'}`}>
                <span className={`font-bold ${has ? 'text-emerald-800' : 'text-slate-500'}`}>
                  {has ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-500" /> : <Lock className="mr-1 inline h-3.5 w-3.5 text-slate-400" />}
                  {g.label}
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 font-extrabold ${has ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700'}`}>
                  {has ? 'disponível' : `${g.pc} PC`}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-slate-400">Casos desbloqueados por PC permanecem disponíveis em todos os meses seguintes, independentemente das fases.</p>
      </div>

      {mode === 'closing' && (
        <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
          <p className="text-sm font-extrabold text-slate-700">Relatório do mês</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 p-2 ring-1 ring-emerald-100">
              <p className="text-[10px] font-extrabold uppercase text-emerald-600">Média</p>
              <p className="text-lg font-extrabold text-slate-700">{avgScore}</p>
            </div>
            <div className="rounded-xl bg-rose-50 p-2 ring-1 ring-rose-100">
              <p className="text-[10px] font-extrabold uppercase text-rose-600">Fichas SUS</p>
              <p className="text-lg font-extrabold text-slate-700">{fichasSUS}</p>
            </div>
            <div className="rounded-xl bg-sky-50 p-2 ring-1 ring-sky-100">
              <p className="text-[10px] font-extrabold uppercase text-sky-600">ICSAPs</p>
              <p className="text-lg font-extrabold text-slate-700">{icsaps}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-violet-50 p-2 ring-1 ring-violet-100">
              <p className="text-[10px] font-extrabold uppercase text-violet-600">PC conquistados no mês</p>
              <p className="text-lg font-extrabold text-slate-700">{pcMes}</p>
            </div>
            <div className="rounded-xl bg-violet-100 p-2 ring-1 ring-violet-200">
              <p className="text-[10px] font-extrabold uppercase text-violet-700">Saldo geral de PC</p>
              <p className="text-lg font-extrabold text-slate-700">{pc}</p>
            </div>
          </div>
          {unlockedCases.length > 0 && (
            <div className="rounded-2xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
              <p className="text-xs font-extrabold uppercase text-emerald-700 mb-1">Casos clínicos desbloqueados (permanentes)</p>
              <ul className="list-disc pl-4 text-xs text-emerald-800 space-y-0.5">
                {PC_CASE_GOALS.filter((g) => unlockedCases.includes(g.caseId)).map((g) => (
                  <li key={g.caseId}>{g.label}</li>
                ))}
              </ul>
            </div>
          )}
          {pendencias.length > 0 ? (
            <div className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">
              <p className="text-xs font-extrabold uppercase text-amber-700 mb-1">Pendências territoriais</p>
              <ul className="list-disc pl-4 text-xs text-amber-800 space-y-0.5">
                {pendencias.map((p, i) => <li key={i}>{PEND_LABEL[p] ?? p}</li>)}
              </ul>
            </div>
          ) : (
            <p className="rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">Nenhuma pendência territorial neste mês. Parabéns!</p>
          )}
          {history.length > 0 && (
            <p className="text-xs text-slate-400">Meses anteriores: {history.map((h) => h.label).join(', ')}.</p>
          )}
          <button
            onClick={onAdvanceMonth}
            className="w-full rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 px-4 py-2.5 font-extrabold text-white transition active:scale-[0.98]"
          >
            Avançar para o próximo mês
          </button>
        </div>
      )}
    </div>
  );
}

function MedalsTab({ medals }: { medals: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {MEDAL_DEFS.map((m) => {
        const has = medals.includes(m.id);
        return (
          <div key={m.id} className={`rounded-2xl p-3 ring-1 ${has ? 'bg-amber-50 ring-amber-300' : 'bg-slate-100 ring-slate-200 opacity-60'}`}>
            <Award className={`h-5 w-5 ${has ? 'text-amber-500' : 'text-slate-300'}`} />
            <p className="mt-1 text-xs font-extrabold text-slate-700">{m.label}</p>
            <p className="text-[11px] text-slate-400 leading-snug">{m.desc}</p>
          </div>
        );
      })}
    </div>
  );
}

function ItemsTab({ unlocked }: { unlocked: string[] }) {
  return (
    <div className="space-y-2">
      {UNLOCK_ITEMS.map((it) => {
        const has = unlocked.includes(it.id);
        return (
          <div key={it.id} className={`flex items-center gap-2.5 rounded-2xl p-3 ring-1 ${has ? 'bg-sky-50 ring-sky-200' : 'bg-slate-100 ring-slate-200 opacity-60'}`}>
            {has ? <CheckCircle2 className="h-4 w-4 text-sky-500" /> : <Lock className="h-4 w-4 text-slate-400" />}
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-700">{it.label}</p>
              <p className="text-[11px] text-slate-400">Desbloqueia na {it.phase}ª fase</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HistoryTab({ history, pc }: { history: MonthRecord[]; pc: number }) {
  if (history.length === 0) {
    return (
      <p className="rounded-2xl bg-white p-5 text-center text-sm font-bold text-slate-400 ring-1 ring-slate-200">
        Nenhum mês fechado ainda. Conclua o plantão e feche o mês em "Fases & Conquistas" para começar seu histórico.
      </p>
    );
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between rounded-2xl bg-violet-100 p-3 ring-1 ring-violet-200">
        <span className="text-xs font-extrabold uppercase text-violet-700">Saldo geral de PC</span>
        <span className="text-lg font-extrabold text-violet-800 tabular-nums">{pc}</span>
      </div>
      {history.map((h) => (
        <div key={h.monthIndex} className="rounded-2xl bg-white p-3.5 ring-1 ring-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-sm font-extrabold text-slate-800">{h.label}</p>
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-700">+{h.pcGanhos} PC · saldo {h.pcSaldo}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="rounded-lg bg-slate-50 p-1.5">
              <p className="text-[9px] font-extrabold uppercase text-slate-400">Demandas</p>
              <p className="text-sm font-extrabold text-slate-700">{h.demandas}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <p className="text-[9px] font-extrabold uppercase text-slate-400">Média</p>
              <p className="text-sm font-extrabold text-slate-700">{h.media}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <p className="text-[9px] font-extrabold uppercase text-slate-400">Fichas</p>
              <p className="text-sm font-extrabold text-slate-700">{h.fichasSUS}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-1.5">
              <p className="text-[9px] font-extrabold uppercase text-slate-400">ICSAPs</p>
              <p className="text-sm font-extrabold text-slate-700">{h.icsaps}</p>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] font-bold text-teal-600">
            {h.fasesConcluidas > 0 ? `${h.fasesConcluidas} fase(s) concluída(s)` : 'Nenhuma fase concluída'}
            {h.novosCasos.length > 0 && ` · ${h.novosCasos.length} novo(s) caso(s) por PC`}
            {h.pendencias.length > 0 && ` · ${h.pendencias.length} pendência(s)`}
          </p>
        </div>
      ))}
    </div>
  );
}
