import { useState } from 'react';
import type { UbsState } from '@/state/ubsState';
import { ACHIEVEMENTS, attendedCaseIds, uid, logEntry } from '@/state/ubsState';
import { CASES, getCase } from '@/gameData';
import { Award, CheckCircle2, Stethoscope, ClipboardList, Activity, Lock, Users, UserRoundCheck, MapPin, Sparkles, NotebookText, Plus, Flag } from 'lucide-react';

interface PanelProps {
  state: UbsState;
  update: (updater: (prev: UbsState) => UbsState) => void;
}

function PanelShell({ icon: Icon, title, empty, children }: { icon: typeof Users; title: string; empty?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
      <p className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-teal-600">
        <Icon className="h-4 w-4" /> {title}
      </p>
      {children}
      {empty}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-slate-400">{text}</p>;
}

function section(active: boolean) {
  return `flex min-w-fit flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs md:text-sm font-bold transition ${
    active ? 'text-teal-600 bg-teal-50 border-b-4 border-teal-400' : 'text-slate-400 hover:text-slate-600'
  }`;
}

// ===== Equipe de saúde =====
export function TeamPanel({ state }: PanelProps) {
  const TEAM: { id: string; name: string; role: string; heard: boolean }[] = [
    { id: 'enfermeira', name: 'Enf. Paula', role: 'Enfermagem', heard: state.teamHeard.includes('enfermeira') },
    { id: 'acs', name: 'ACS', role: 'Agente Comunitário de Saúde', heard: state.teamHeard.includes('acs') },
    { id: 'dentista', name: 'Dent. Sandra', role: 'Odontologia (eSB)', heard: state.teamHeard.includes('dentista') },
  ];
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={Users} title="Profissionais da equipe">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {TEAM.map((m) => (
            <div key={m.id} className="rounded-2xl bg-slate-50 p-4 text-center ring-1 ring-slate-100">
              <span className={`mx-auto flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm ${m.heard ? 'bg-gradient-to-br from-emerald-400 to-teal-400' : 'bg-slate-300'}`}>
                {m.heard ? <CheckCircle2 className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </span>
              <p className="mt-2 text-sm font-extrabold text-slate-700">{m.name}</p>
              <p className="text-xs font-semibold text-slate-400">{m.role}</p>
              <p className={`mt-1.5 text-[10px] font-extrabold uppercase ${m.heard ? 'text-emerald-600' : 'text-slate-400'}`}>
                {m.heard ? 'escuta registrada' : 'fale com ele(a) na UBS'}
              </p>
            </div>
          ))}
        </div>
      </PanelShell>
      <PanelShell icon={ClipboardList} title="Tarefas da equipe (geradas nos atendimentos)">
        {state.teamTasks.length === 0 ? (
          <Empty text="Nenhuma tarefa ainda. Ao finalizar atendimentos, tarefas para a enfermagem, ACS e rede aparecem aqui." />
        ) : (
          <div className="space-y-1.5">
            {state.teamTasks.map((t) => (
              <div key={t.id} className="rounded-xl bg-teal-50 px-3.5 py-2.5 text-sm text-teal-900 ring-1 ring-teal-100">
                <CheckCircle2 className="mr-1.5 inline h-3.5 w-3.5 text-teal-500" />
                <strong>{t.patientName.split(' ')[0]}:</strong> {t.text}
              </div>
            ))}
          </div>
        )}
      </PanelShell>
    </div>
  );
}

// ===== Vínculo e acompanhamento =====
export function FollowUpPanel({ state }: PanelProps) {
  const attended = attendedCaseIds(state);
  const following = CASES.filter((c) => state.followUps.includes(c.id));
  const attendedCases = CASES.filter((c) => attended.includes(c.id));
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={UserRoundCheck} title="Pacientes em acompanhamento contínuo">
        {following.length === 0 ? (
          <Empty text="Nenhum paciente em acompanhamento contínuo ainda. Casos crônicos atendidos (hipertensão, tuberculose, saúde mental) aparecem aqui." />
        ) : (
          <div className="space-y-1.5">
            {following.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl bg-sky-50 px-3.5 py-2 ring-1 ring-sky-100">
                <span className="text-sm font-bold text-sky-900">{getCase(c.id).name}</span>
                <span className="text-xs font-extrabold text-sky-600">acompanhamento</span>
              </div>
            ))}
          </div>
        )}
      </PanelShell>
      <PanelShell icon={Stethoscope} title="Histórico de atendimentos">
        {attendedCases.length === 0 ? (
          <Empty text="Nenhum atendimento registrado ainda." />
        ) : (
          <div className="space-y-1.5">
            {state.attendances
              .slice()
              .reverse()
              .map((a) => (
                <div key={a.id ?? a.at} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 ring-1 ring-slate-100">
                  <span className="text-sm font-bold text-slate-700">{a.patientName}</span>
                  <span className={`text-sm font-extrabold ${a.score >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>{a.score}/100</span>
                </div>
              ))}
          </div>
        )}
      </PanelShell>
    </div>
  );
}

// ===== Território e visitas domiciliares =====
export function TerritoryPanel({ state, update }: PanelProps) {
  const [note, setNote] = useState('');
  const addVisit = () => {
    const text = note.trim();
    if (!text) return;
    update((prev) => ({
      ...prev,
      visits: [{ id: uid(), caseId: '', note: text, at: new Date().toISOString() }, ...prev.visits],
      log: [logEntry('visita', `Visita domiciliar registrada: ${text}`), ...prev.log],
    }));
    setNote('');
  };
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={MapPin} title="Visitas domiciliares realizadas">
        <div className="mb-3 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Registrar visita domiciliar (ex.: visita à casa do Sr. José)..."
            className="w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400"
          />
          <button onClick={addVisit} className="btn-cartoon flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm">
            <Plus className="h-4 w-4" /> Registrar
          </button>
        </div>
        {state.visits.length === 0 ? (
          <Empty text="Nenhuma visita domiciliar registrada ainda." />
        ) : (
          <div className="space-y-1.5">
            {state.visits.map((v) => (
              <div key={v.id} className="rounded-xl bg-sky-50 px-3.5 py-2.5 text-sm text-sky-900 ring-1 ring-sky-100">
                <MapPin className="mr-1.5 inline h-3.5 w-3.5 text-sky-500" />
                {v.note}
              </div>
            ))}
          </div>
        )}
      </PanelShell>
    </div>
  );
}

// ===== Ações coletivas =====
export function CollectiveActionsPanel({ state, update }: PanelProps) {
  const [note, setNote] = useState('');
  const addAction = () => {
    const text = note.trim();
    if (!text) return;
    update((prev) => ({
      ...prev,
      collectiveActions: [{ id: uid(), kind: 'acao', note: text, at: new Date().toISOString() }, ...prev.collectiveActions],
      log: [logEntry('acao', `Ação coletiva registrada: ${text}`), ...prev.log],
    }));
    setNote('');
  };
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={Sparkles} title="Ações coletivas da unidade">
        <div className="mb-3 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Registrar ação coletiva (ex.: grupo de puericultura, mutirão de limpeza)..."
            className="w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400"
          />
          <button onClick={addAction} className="btn-cartoon flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm">
            <Plus className="h-4 w-4" /> Registrar
          </button>
        </div>
        {state.collectiveActions.length === 0 ? (
          <Empty text="Nenhuma ação coletiva registrada ainda." />
        ) : (
          <div className="space-y-1.5">
            {state.collectiveActions.map((a) => (
              <div key={a.id} className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 ring-1 ring-amber-100">
                <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-amber-500" />
                {a.note}
              </div>
            ))}
          </div>
        )}
      </PanelShell>
    </div>
  );
}

// ===== Registros =====
export function RecordsPanel({ state, update }: PanelProps) {
  const [text, setText] = useState('');
  const addNote = () => {
    const t = text.trim();
    if (!t) return;
    update((prev) => ({
      ...prev,
      notes: [{ id: uid(), text: t, at: new Date().toISOString() }, ...prev.notes],
      log: [logEntry('registro', 'Novo registro na caderneta da unidade.'), ...prev.log],
    }));
    setText('');
  };
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={NotebookText} title="Caderneta de registros">
        <div className="mb-3 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escreva um registro da unidade..."
            className="w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400"
          />
          <button onClick={addNote} className="btn-cartoon flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm">
            <Plus className="h-4 w-4" /> Salvar
          </button>
        </div>
        {state.notes.length === 0 ? (
          <Empty text="Nenhum registro salvo ainda." />
        ) : (
          <div className="space-y-1.5">
            {state.notes.map((n) => (
              <div key={n.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 ring-1 ring-slate-100">
                {n.text}
              </div>
            ))}
          </div>
        )}
      </PanelShell>
    </div>
  );
}

// ===== Progressão e conquistas =====
export function ProgressPanel({ state }: PanelProps) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={Award} title="Conquistas desbloqueadas">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = state.achievements.includes(a.id);
            return (
              <div key={a.id} className={`rounded-2xl p-3.5 ring-1 ${unlocked ? 'bg-amber-50 ring-amber-200' : 'bg-slate-50 ring-slate-100'}`}>
                <div className="flex items-center gap-2">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${unlocked ? 'bg-gradient-to-br from-amber-300 to-yellow-400 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    {unlocked ? <Award className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </span>
                  <p className={`text-sm font-extrabold ${unlocked ? 'text-amber-800' : 'text-slate-500'}`}>{a.name}</p>
                </div>
                <p className="mt-1.5 text-xs text-slate-500 leading-snug">{a.description}</p>
              </div>
            );
          })}
        </div>
      </PanelShell>
      <PanelShell icon={Flag} title="Progresso na carreira">
        <div className="flex items-center gap-3 rounded-2xl bg-teal-50 p-3.5 ring-1 ring-teal-100">
          <Sparkles className="h-5 w-5 shrink-0 text-teal-600" />
          <div>
            <p className="text-sm font-extrabold text-teal-800">Pontos de Cuidado acumulados: {state.pc}</p>
            <p className="text-xs text-teal-600">Cada atendimento bem concluído soma PC para a unidade.</p>
          </div>
        </div>
      </PanelShell>
    </div>
  );
}

// Painel de atendimentos: espelha a fila do jogo com o estado central
export function AttendancePanel({ state }: PanelProps) {
  const attended = attendedCaseIds(state);
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      <PanelShell icon={ClipboardList} title="Fila de hoje">
        <div className="space-y-1.5">
          {CASES.map((c) => {
            const done = attended.includes(c.id);
            return (
              <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 ring-1 ring-slate-100">
                <span className="text-sm font-bold text-slate-700">{getCase(c.id).name}</span>
                {done ? (
                  <span className="flex items-center gap-1 text-sm font-extrabold text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" /> atendido
                  </span>
                ) : (
                  <span className="text-xs font-extrabold uppercase text-slate-400">na fila — atenda no mapa</span>
                )}
              </div>
            );
          })}
        </div>
      </PanelShell>
      <p className="flex items-center gap-1.5 px-1 text-xs text-slate-400">
        <Activity className="h-3.5 w-3.5" /> Para atender, volte à aba "Atendimentos" e use o mapa da UBS.
      </p>
    </div>
  );
}
