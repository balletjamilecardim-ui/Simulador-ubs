import { useState } from 'react';
import type { TeamProfessionalId } from '@/types';
import type { UbsState, TaskStatus, TeamTaskRecord } from '@/state/ubsState';
import { ACHIEVEMENTS, PROFESSIONALS, professionalOf, attendedCaseIds, uid, logEntry } from '@/state/ubsState';
import { CASES, getCase } from '@/gameData';
import { Award, CheckCircle2, Stethoscope, ClipboardList, Activity, Clock, PlayCircle, Lock, Users, UserRoundCheck, MapPin, Sparkles, NotebookText, Plus, Flag, Search } from 'lucide-react';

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

// Resultados realistas por tarefa (informações que voltam para o histórico do paciente)
const RESULT_FOR_TASK: Record<string, string> = {
  'Organizar caixa de remédios e visita domiciliar para adesão ao tratamento': 'ACS visitou o domicílio: caixa de remédios reorganizada com horários marcados; Sr. José relatou que agora consegue pegar os medicamentos na UBS. Adesão em acompanhamento.',
  'Aferir PA nas consultas de enfermagem e reavaliar adesão': 'PA de 142/88 mmHg na consulta de enfermagem. Enf. Paula reforçou a importância do uso diário da medicação e agendou retorno em 15 dias.',
  'Busca ativa de casos febris na rua e mutirão de limpeza dos focos': 'ACS identificou 3 novos casos febris na rua e o mutirão eliminou 7 focos de água parada. Resultados enviados para vigilância.',
  'Acionar vigilância sobre qualidade da água na Vila Nova': 'Vigilância sanitária coletou amostras da cacimba: água imprópria para consumo. Dado registrado no histórico e comunicado à comunidade.',
  'Educação em saúde sobre higiene e hidratação na consulta de enfermagem': 'Enf. Paula realizou orientação sobre higiene, hidratação e pausas para urinar no trabalho. Dona Maria demonstrou compreensão do plano de prevenção.',
  'Acompanhamento domiciliar semanal e apoio ao plano de segurança': 'ACS Rosângela realizou visita semanal: plano de segurança revisado com Camila, com contatos de emergência acessíveis. Situação monitorada sem agravamento.',
  'Matriciamento do caso na eMulti/CAPS e construção do plano terapêutico': 'eMulti/CAPS realizou matriciamento: Camila iniciou acompanhamento psicológico no CAPS e plano terapêutico singular construído em conjunto com a família.',
  'TDO quinzenal e investigação dos 5 contatos domiciliares (neto de 4 anos prioritário)': 'TDO em andamento com adesão total. Os 5 contatos foram investigados: neto de 4 anos com prova tubergínica positiva, já em avaliação pelo serviço.',
  'Acompanhamento de efeitos adversos do RIPE nas consultas de enfermagem': 'Enf. Paula identificou náusea leve, sem necessidade de suspensão. Orientado uso após alimentação. Esquema RIPE mantido sem interrupções.',
  'Coleta de escarro para controle de cura mensal': 'Coleta de escarro realizada: BAAR negativo no 2º mês de tratamento. Evolução compatível com cura, conforme cronograma do RIPE.',
};

function section(active: boolean) {
  return `flex min-w-fit flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs md:text-sm font-bold transition ${
    active ? 'text-teal-600 bg-teal-50 border-b-4 border-teal-400' : 'text-slate-400 hover:text-slate-600'
  }`;
}

// ===== Equipe de saúde (quadro de tarefas multiprofissionais) =====
export function TeamPanel({ state, update }: PanelProps) {
  const [caseId, setCaseId] = useState('');
  const [professional, setProfessional] = useState('');
  const [taskText, setTaskText] = useState('');
  const [openResults, setOpenResults] = useState<Set<string>>(new Set());

  const STATUS_META: Record<TaskStatus, { tone: string; icon: typeof Users }> = {
    'pendente': { tone: 'bg-slate-100 text-slate-500', icon: Clock },
    'em andamento': { tone: 'bg-sky-100 text-sky-700', icon: PlayCircle },
    'concluída': { tone: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  };

  const addTask = () => {
    const text = taskText.trim();
    if (!caseId || !professional || !text) return;
    const patientName = getCase(caseId).name;
    update((prev) => ({
      ...prev,
      teamTasks: [
        { id: uid(), caseId, patientName, professional: professional as TeamProfessionalId, text, status: 'pendente', at: new Date().toISOString() },
        ...prev.teamTasks,
      ],
      log: [logEntry('registro', `Tarefa solicitada a ${professionalOf(professional as TeamProfessionalId).role} para ${patientName.split(' ')[0]}: ${text}`), ...prev.log],
    }));
    setTaskText('');
    setCaseId('');
    setProfessional('');
  };

  const advanceTask = (t: TeamTaskRecord) => {
    const now = new Date().toISOString();
    if (t.status === 'pendente') {
      update((prev) => ({
        ...prev,
        teamTasks: prev.teamTasks.map((x) => (x.id === t.id ? { ...x, status: 'em andamento' } : x)),
        log: [logEntry('registro', `Tarefa em andamento (${professionalOf(t.professional).role}): ${t.text}`), ...prev.log],
      }));
    } else if (t.status === 'em andamento') {
      const result = RESULT_FOR_TASK[t.text] ?? 'Atividade concluída sem intercorrências; informações registradas no histórico do paciente.';
      update((prev) => ({
        ...prev,
        teamTasks: prev.teamTasks.map((x) => (x.id === t.id ? { ...x, status: 'concluída', result, doneAt: now } : x)),
        pc: prev.pc + 1,
        log: [logEntry('registro', `Tarefa concluída (${professionalOf(t.professional).role}): ${t.text} — resultado registrado no histórico do paciente.`), ...prev.log],
      }));
    }
  };

  const toggleResult = (id: string) => {
    setOpenResults((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const attended = attendedCaseIds(state);
  const taskCounts = {
    pendente: state.teamTasks.filter((t) => t.status === 'pendente').length,
    andamento: state.teamTasks.filter((t) => t.status === 'em andamento').length,
    concluida: state.teamTasks.filter((t) => t.status === 'concluída').length,
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-3 md:p-4">
      {/* profissionais com disponibilidade e atribuições */}
      <PanelShell icon={Users} title="Profissionais da equipe">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PROFESSIONALS.map((p) => {
            const openTasks = state.teamTasks.filter((t) => t.professional === p.id && t.status !== 'concluída').length;
            const doneTasks = state.teamTasks.filter((t) => t.professional === p.id && t.status === 'concluída').length;
            return (
              <div key={p.id} className="rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-slate-700">{p.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${p.available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                    {p.available ? 'disponível' : 'indisponível'}
                  </span>
                </div>
                <p className="text-xs font-bold text-teal-600">{p.role}</p>
                <p className="mt-1 text-xs text-slate-500 leading-snug">{p.duties}</p>
                <div className="mt-2 flex gap-1.5">
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">{openTasks} pendente(s)</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">{doneTasks} concluída(s)</span>
                </div>
              </div>
            );
          })}
        </div>
      </PanelShell>

      {/* solicitar participação de profissional */}
      <PanelShell icon={Plus} title="Solicitar participação de profissional">
        <p className="mb-3 text-xs text-slate-500">
          Solicite tarefas com base nas necessidades reais dos pacientes atendidos, respeitando as atribuições de cada categoria.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Paciente</span>
            <select value={caseId} onChange={(e) => setCaseId(e.target.value)} className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400">
              <option value="">Selecione...</option>
              {CASES.filter((c) => attended.includes(c.id)).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Profissional</span>
            <select value={professional} onChange={(e) => setProfessional(e.target.value)} className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400">
              <option value="">Selecione...</option>
              {PROFESSIONALS.filter((p) => p.id !== 'medico' && p.available).map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {p.role}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-2 flex gap-2">
          <input
            value={taskText}
            onChange={(e) => setTaskText(e.target.value)}
            placeholder="Ex.: verificar condições de adesão ao tratamento no domicílio..."
            className="w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 focus:outline-teal-400"
          />
          <button
            onClick={addTask}
            disabled={!caseId || !professional || !taskText.trim()}
            className={`btn-cartoon flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm ${!caseId || !professional || !taskText.trim() ? 'opacity-40 cursor-not-allowed' : ''}`}
          >
            <Plus className="h-4 w-4" /> Solicitar
          </button>
        </div>
      </PanelShell>

      {/* quadro de tarefas */}
      <PanelShell icon={ClipboardList} title="Quadro de tarefas da equipe">
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-500">{taskCounts.pendente} pendente(s)</span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-700">{taskCounts.andamento} em andamento</span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">{taskCounts.concluida} concluída(s)</span>
        </div>
        {state.teamTasks.length === 0 ? (
          <Empty text="Nenhuma tarefa ainda. Finalize atendimentos (tarefas automáticas) ou solicite acima a participação de um profissional." />
        ) : (
          <div className="space-y-2">
            {state.teamTasks.map((t) => {
              const meta = STATUS_META[t.status] ?? STATUS_META['pendente'];
              const StatusIcon = meta.icon;
              const prof = professionalOf(t.professional) ?? PROFESSIONALS[0];
              return (
                <div key={t.id} className="rounded-2xl bg-white p-3.5 ring-1 ring-slate-200 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${meta.tone}`}>
                      <StatusIcon className="h-3.5 w-3.5" /> {t.status.toUpperCase()}
                    </span>
                    {t.status !== 'concluída' && (
                      <button onClick={() => advanceTask(t)} className="btn-cartoon px-3 py-1 text-[11px]">
                        {t.status === 'pendente' ? 'Iniciar' : 'Concluir'}
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-slate-700">{t.text}</p>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500">
                    <span><strong>Profissional:</strong> {prof.name} ({prof.role})</span>
                    <span><strong>Paciente:</strong> {t.patientName}</span>
                  </div>
                  {t.status === 'concluída' && t.result && (
                    <div className="mt-2">
                      <button onClick={() => toggleResult(t.id)} className="text-xs font-extrabold text-teal-600 hover:text-teal-700 flex items-center gap-1">
                        <Search className="h-3.5 w-3.5" /> Consultar resultado
                      </button>
                      {openResults.has(t.id) && (
                        <p className="mt-1.5 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900 ring-1 ring-emerald-100">{t.result}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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
