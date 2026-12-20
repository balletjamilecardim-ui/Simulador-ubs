import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DoctorConfig, CaseImpact, HomeVisit, Indicators, MapEntity, NpcId } from '@/types';
import { CASES, NPCS, QUEUE, RETURN_CASES, getCase, randomFreeQueue } from '@/gameData';
import { SEATS, NPC_POS, DOCTOR_START, CADEIRA_PACIENTE, RECEPCAO_PORTA, CORREDOR_CENTRO, MEDICO_PORTA, pctRoom, type Pt } from '@/gameMap';
import { type Dir } from '@/sprites';
import { UserRound, CheckCircle2, LogOut, Users, Zap, FileText, Activity, ClipboardCheck, TrendingUp, Award, Stethoscope, Lock, Trophy, CalendarClock } from 'lucide-react';
import RecordModal from '@/RecordModal';
import NpcDialog from '@/NpcDialog';
import CollectivePanel from '@/CollectivePanel';
import HomeVisitScene from '@/HomeVisitScene';
import CampaignModals from '@/CampaignModals';
import TeamworkMedal from '@/TeamworkMedal';
import GameScene, { type Camera } from '@/GameScene';
import { loadCampaign, saveCampaign, monthLabel, phaseGoalMet, newlyUnlockedCases, PC_CASE_GOALS, UNLOCK_ITEMS, type CampaignState, type MonthPending } from '@/campaign';
import { UBS_STOCK, stockIdForMedName, type StockStatus } from '@/stock';
import { DEFAULT_STOCK_MGMT, MAX_REPOSICOES_MES, disponibilidadeAtual, faltasAtuais, consumirMedicamento, aplicarReposicao, type StockManagementState } from '@/stockManagement';

const CONSULT_SPOT = CADEIRA_PACIENTE;

// passo constante de caminhada em % da planta
const STEP = 5;
const near = (a: Pt, b: Pt, tol = 4) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;

function stepTowardPoint(p: Pt, dest: Pt): Pt {
  if (!p) return dest ? { ...dest } : { x: 50, y: 50 };
  if (!dest) return p;
  const dx = dest.x - p.x;
  const dy = dest.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d <= STEP) return dest;
  return { x: p.x + (dx / d) * STEP, y: p.y + (dy / d) * STEP };
}

function dirOfStep(from: Pt, to: Pt): Dir {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'down' : 'up';
}

interface Props {
  doctor: DoctorConfig;
  onExit: () => void;
}

const INITIAL_INDICATORS: Indicators = {
  vinculo: 0,
  rename: 60,
  equipe: 0,
  resolvidos: 0,
  fichas: 0,
  icsaps: 0,
};

type Phase = 'idle' | 'calling' | 'walking' | 'inConsult' | 'leaving';
type StepKey = 'escuta' | 'investigacao' | 'visita' | 'ficha' | 'matriciamento' | 'grupo';
const EMPTY_STEPS: Record<StepKey, boolean> = { escuta: false, investigacao: false, visita: false, ficha: false, matriciamento: false, grupo: false };

// Modo UBS Livre: fase 6 = fila aleatória com reentradas por consequências
const isFreeMode = (phase: number) => phase >= 6;

const TEST_RESULTS: Record<string, string> = {
  jose: 'Testes rápidos sem alterações relevantes para o quadro do Sr. José. Veja os exames oficiais no prontuário.',
  lucas: 'Teste Rápido Dengue (NS1): POSITIVO / Reagente. Compatível com fase aguda.',
  maria: 'Teste Rápido de Gravidez: NEGATIVO.',
  camila: 'Testes rápidos sem alterações. O caso de Camila é de saúde mental — veja ECG e TSH no prontuário.',
  raimundo: 'Teste Rápido HIV: Não reagente. Baciloscopia e TRM-TB disponíveis no prontuário.',
};

function Gauge({ label, value, tone, icon: Icon }: { label: string; value: number; tone: string; icon: typeof Users }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
        <Icon className="h-3 w-3" /> {label}
      </span>
      <div className="mt-0.5 h-2 w-full min-w-14 overflow-hidden rounded-full bg-slate-200/70">
        <div className={`h-full rounded-full bg-gradient-to-r ${tone} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      <span className="text-[10px] font-extrabold text-slate-500">{value}%</span>
    </div>
  );
}

function Counter({ label, value, tone, icon: Icon }: { label: string; value: string | number; tone: string; icon: typeof Users }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-sm`}>
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{label}</span>
        <span className="block text-xs font-extrabold text-slate-700 tabular-nums">{value}</span>
      </span>
    </div>
  );
}

export default function GameScreen({ doctor, onExit }: Props) {
  const [pos, setPos] = useState<Pt>(DOCTOR_START);
  const [dir, setDir] = useState<Dir>('down');
  const [walking, setWalking] = useState(false);
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);
  const [nearId, setNearId] = useState<string | null>(null);
  const [nearRoom, setNearRoom] = useState('');
  const [openRecord, setOpenRecord] = useState<string | null>(null);
  const [openNpc, setOpenNpc] = useState<NpcId | null>(null);
  const [openCollective, setOpenCollective] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, string>>({});

  const [indicators, setIndicators] = useState<Indicators>(INITIAL_INDICATORS);
  const [pam, setPam] = useState(1);
  const [queueIdx, setQueueIdx] = useState(0);
  const [finished, setFinished] = useState<Set<string>>(new Set());
  const [scores, setScores] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<Phase>('idle');
  const [patientPos, setPatientPos] = useState<Record<string, Pt>>({});
  const [walkingIds, setWalkingIds] = useState<string[]>([]);
  const [openVisit, setOpenVisit] = useState<HomeVisit | null>(null);
  const [clarityBonus, setClarityBonus] = useState(0);
  const [camp, setCamp] = useState<CampaignState>(() => loadCampaign());
  const [openCampaign, setOpenCampaign] = useState<null | 'phases' | 'closing'>(null);
  const [stockState, setStockState] = useState<Record<string, StockStatus>>(() =>
    Object.fromEntries(UBS_STOCK.map((s) => [s.id, s.status])),
  );
  const [caseSteps, setCaseSteps] = useState<Record<string, Record<StepKey, boolean>>>({});
  const [stockMgmt, setStockMgmt] = useState<StockManagementState>(DEFAULT_STOCK_MGMT);
  const [freeQueue, setFreeQueue] = useState<string[] | null>(null);
  const [showTeamMedal, setShowTeamMedal] = useState(false);
  const [jumpId, setJumpId] = useState<string | null>(null);
  const jumpTimer = useRef<number | null>(null);
  const [balloon, setBalloon] = useState<{ id: string; text: string } | null>(null);
  const balloonTimer = useRef<number | null>(null);
  const [camera, setCamera] = useState<Camera>('mapa');

  // câmera: zoom no consultório durante o atendimento, mapa inteiro fora dele
  useEffect(() => {
    if (phase === 'inConsult') setCamera('consultorio');
    else if (phase === 'idle' || phase === 'leaving') setCamera('mapa');
  }, [phase]);

  // zona do piso a partir do clique (x%, y% da planta)
  const zoneAt = (x: number, y: number): Camera => {
    if (x >= 46 && x <= 62 && y >= 34 && y <= 64) return 'corredor';
    if (x >= 58 && y >= 58) return 'consultorio';
    if (x >= 58) return 'odontologia';
    if (x < 58 && y < 55) return 'enfermagem';
    return 'recepcao';
  };

  // clicar no piso: caminha até o ponto e aplica zoom suave na zona clicada
  const handleGroundClick = useCallback(
    (x: number, y: number) => {
      if (openRecordRef.current) return;
      startWalkToRef.current(x, y);
      setCamera(zoneAt(x, y));
    },
    [],
  );

  const showBalloon = useCallback((id: string, text: string) => {
    setBalloon({ id, text });
    if (balloonTimer.current) window.clearTimeout(balloonTimer.current);
    balloonTimer.current = window.setTimeout(() => setBalloon(null), 2600);
  }, []);

  const freeMode = isFreeMode(camp.phase);
  // casos extras desbloqueados pelo saldo permanente de PC entram na fila do dia
  const pcQueue = PC_CASE_GOALS
    .filter((g) => camp.pc >= g.pc || camp.unlockedCases.includes(g.caseId))
    .map((g) => g.caseId)
    .filter((id) => !finished.has(id));
  const activeQueue = useMemo(
    () => (freeMode ? (freeQueue ?? QUEUE) : [...QUEUE, ...pcQueue]),
    [freeMode, freeQueue, pcQueue.join(',')], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Modo UBS Livre: gera fila aleatória ao entrar no modo (fase ≥ 6)
  useEffect(() => {
    if (freeMode && freeQueue === null) setFreeQueue(randomFreeQueue());
  }, [freeMode, freeQueue]);

  useEffect(() => saveCampaign(camp), [camp]);

  const markStep = useCallback((pid: string, key: StepKey) => {
    setCaseSteps((prev) => ({ ...prev, [pid]: { ...EMPTY_STEPS, ...prev[pid], [key]: true } }));
  }, []);

  const campRef = useRef(camp);
  campRef.current = camp;

  const queueIdxRef = useRef(queueIdx);
  const phaseRef = useRef(phase);
  queueIdxRef.current = queueIdx;
  phaseRef.current = phase;

  const entities = useMemo(
    () => [
      ...NPCS.map((n) => ({ ...n, x: NPC_POS[n.id]?.x ?? 50, y: NPC_POS[n.id]?.y ?? 50 })),
      ...activeQueue.map((id, i) => {
        const seat = SEATS[i % SEATS.length];
        return { id, kind: 'patient' as const, name: getCase(id).name, x: seat.x, y: seat.y, sprite: getCase(id).sprite };
      }),
    ],
    [activeQueue],
  );

  // entities + posições dinâmicas dos pacientes (% da planta)
  const liveEntities: MapEntity[] = useMemo(() => {
    return entities.map((e) => {
      if (e.kind !== 'patient') return e;
      if (finished.has(e.id)) {
        // saiu da UBS (fora da cena)
        return { ...e, x: -20, y: -20 };
      }
      if (patientPos[e.id]) return { ...e, ...patientPos[e.id] };
      const seatIdx = activeQueue.indexOf(e.id);
      const seat = SEATS[seatIdx % SEATS.length];
      return { ...e, x: seat.x, y: seat.y };
    });
  }, [entities, finished, patientPos, activeQueue]);

  const liveRef = useRef(liveEntities);
  liveRef.current = liveEntities;

  const toastTimer = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const applyImpacts = useCallback((impacts: CaseImpact) => {
    setIndicators((prev) => ({
      ...prev,
      vinculo: clamp(prev.vinculo + (impacts.vinculo ?? 0)),
      rename: clamp(prev.rename + (impacts.rename ?? 0)),
      equipe: clamp(prev.equipe + (impacts.equipe ?? 0)),
      resolvidos: prev.resolvidos,
      fichas: prev.fichas + (impacts.fichaSUS ?? 0),
      icsaps: prev.icsaps + (impacts.icsap ?? 0),
    }));
  }, []);

  const currentId = queueIdx < activeQueue.length ? activeQueue[queueIdx] : null;
  const currentPatient = currentId ? liveEntities.find((e) => e.id === currentId) ?? null : null;
  // Prontuário só destrava com o paciente sentado na cadeira do consultório e médico por perto
  const canOpenRecord =
    phase === 'inConsult' &&
    !!currentPatient &&
    near(currentPatient, CADEIRA_PACIENTE, 3) &&
    near(pos, currentPatient, 18);

  // fila de waypoints: recepcaoPorta -> corredorCentro -> medicoPorta -> cadeiraPaciente
  const CALL_PATH = [RECEPCAO_PORTA, CORREDOR_CENTRO, MEDICO_PORTA, CADEIRA_PACIENTE];

  const walkPatientTo = useCallback(
    (pid: string, path: Pt[], onArrive: () => void) => {
      setWalkingIds((prev) => [...prev, pid]);
      let i = 0;
      const walkLeg = () => {
        const dest = path[i];
        if (!dest) return;
        const legTimer = window.setInterval(() => {
          setPatientPos((prevPos) => {
            const seatIdx = Math.max(0, activeQueue.indexOf(pid)) % SEATS.length;
            const cur = prevPos[pid] ?? SEATS[seatIdx];
            if (!cur) {
              window.clearInterval(legTimer);
              return prevPos;
            }
            const next = stepTowardPoint(cur, dest);
            setDir(dirOfStep(cur, next));
            if (next === dest) {
              window.clearInterval(legTimer);
              i += 1;
              if (i >= path.length) {
                setWalkingIds((w) => w.filter((w2) => w2 !== pid));
                onArrive();
              } else {
                window.setTimeout(walkLeg, 60);
              }
            }
            return { ...prevPos, [pid]: next };
          });
        }, 90);
      };
      walkLeg();
    },
    [activeQueue],
  );

  const callNextPatient = useCallback(() => {
    const idx = queueIdxRef.current;
    if (campRef.current.monthDemands >= 10) {
      showToast('Limite de 10 demandas do mês atingido. Feche o mês em "Fases & Conquistas" para continuar.');
      return;
    }
    if (idx >= activeQueue.length) {
      showToast('Não há mais pacientes na fila hoje. Encerre o plantão para ver o resumo.');
      return;
    }
    const pid = activeQueue[idx];
    setPhase('calling');
    showToast(`Chamando ${getCase(pid).name} para o consultório...`);
    walkPatientTo(pid, CALL_PATH, () => {
      setPhase('inConsult');
      showToast('Paciente no consultório. Toque nele(a) para iniciar o atendimento.');
    });
  }, [showToast, walkPatientTo, activeQueue]);

  // caminhada do jogador por clique/toque: passos suaves e retos até o destino
  const moveInterval = useRef<number | null>(null);
  const stopWalking = useCallback(() => {
    if (moveInterval.current) window.clearInterval(moveInterval.current);
    moveInterval.current = null;
    setClickTarget(null);
    setWalking(false);
  }, []);

  const startWalkTo = useCallback(
    (x: number, y: number) => {
      if (moveInterval.current) window.clearInterval(moveInterval.current);
      setClickTarget({ x, y });
      setWalking(true);
      moveInterval.current = window.setInterval(() => {
        setPos((p) => {
          const next = stepTowardPoint(p, { x, y });
          setDir(dirOfStep(p, next));
          if (next.x === p.x && next.y === p.y) {
            stopWalking();
          }
          return next;
        });
      }, 90);
    },
    [stopWalking],
  );

  const startWalkToRef = useRef(startWalkTo);
  startWalkToRef.current = startWalkTo;

  const interact = useCallback((id?: string) => {
    const nid = id ?? nearIdRef.current;
    if (!nid) return;
    setJumpId(nid);
    if (jumpTimer.current) window.clearTimeout(jumpTimer.current);
    jumpTimer.current = window.setTimeout(() => setJumpId(null), 380);
    const target = liveRef.current.find((e) => e.id === nid);
    if (!target) return;
    // balão de status/interação ao selecionar alguém
    if (finished.has(target.id)) showBalloon(target.id, 'Já fui atendido(a) hoje. Obrigada, doutor(a)!');
    else if (target.kind === 'patient') showBalloon(target.id, 'Aguardando minha consulta. Pode me acompanhar?');
    else showBalloon(target.id, 'Estou por aqui se precisar!');
    if (target.kind === 'patient') {
      const pid = target.id;
      if (finished.has(pid)) {
        showToast(`${target.name} já foi atendido(a) neste plantão.`);
        return;
      }
      const qIdx = activeQueue.indexOf(pid);
      if (qIdx > queueIdxRef.current) {
        showToast('Este(a) paciente ainda não foi chamado(a). Chame a fila primeiro (balcão da recepção).');
        return;
      }
      if (pid === activeQueue[queueIdxRef.current]) {
        const inRoom = phaseRef.current === 'inConsult' && near(target, CADEIRA_PACIENTE, 3);
        if (!inRoom) {
          showToast('Aguarde: o(a) paciente ainda está na recepção ou a caminho do Consultório.');
          return;
        }
        if (!near(posRef.current, target, 22)) {
          showToast('Aproxime-se do(a) paciente no Consultório para abrir o prontuário.');
          return;
        }
      }
      setOpenRecord(pid);
    } else {
      setOpenNpc(target.id as NpcId);
    }
  }, [finished, showToast, showBalloon]);

  const nearIdRef = useRef(nearId);
  nearIdRef.current = nearId;
  const posRef = useRef(pos);
  posRef.current = pos;
  const openRecordRef = useRef(openRecord);
  openRecordRef.current = openRecord;
  const currentIdRef = useRef(currentId);
  currentIdRef.current = currentId;

  const finishCase = useCallback(
    (caseId: string, score: number, susConfirmed: boolean) => {
      const kase = getCase(caseId);
      markStep(caseId, 'escuta');
      markStep(caseId, 'investigacao');
      const req = kase.requirements;
      const doneSteps = caseSteps[caseId];
      const missingVisita = !!req?.visita && !doneSteps?.visita && !camp.visitedCases.includes(caseId);
      const missingFicha = !!req?.fichaSUS && !susConfirmed;
      const missingMatric = !!req?.matriciamento && !doneSteps?.matriciamento;
      const missingGrupo = !!req?.grupo && !doneSteps?.grupo;
      setOpenRecord(null);
      const finalScore = Math.min(100, score + clarityBonusRef.current);
      if (clarityBonusRef.current > 0) showToast(`+${clarityBonusRef.current} pts de clareza diagnóstica (bônus da visita domiciliar)!`);
      setClarityBonus(0);
      setScores((prev) => ({ ...prev, [caseId]: finalScore }));
      setFinished((prev) => new Set(prev).add(caseId));
      setQueueIdx((q) => Math.max(q, activeQueue.indexOf(caseId) + 1));
      setPam(1); // PAM recarrega entre pacientes
      // paciente sai da UBS pela recepção
      setPhase('leaving');
      walkPatientTo(caseId, [CORREDOR_CENTRO, RECEPCAO_PORTA, { x: 12, y: 70 }, { x: 5, y: 85 }], () => setPatientPos((prev) => ({ ...prev, [caseId]: { x: -20, y: -20 } })));
      window.setTimeout(() => setPhase('idle'), 2200);

      const { fichaSUS: _ficha, ...rest } = kase.impact;
      void _ficha;
      applyImpacts(rest);
      if (susConfirmed) {
        applyImpacts({ fichaSUS: 1 });
        showToast('Ficha SUS registrada! +1 Ficha para a UBS.');
      }
      setIndicators((prev) => ({ ...prev, resolvidos: prev.resolvidos + 1 }));
      if (kase.impact.vinculo) showToast(`+${kase.impact.vinculo}% Vínculo`);

      // consumo real de medicamentos prescritos na conduta correta
      if (kase.conduct.find((c) => c.correct)?.meds) {
        const meds = kase.conduct.find((c) => c.correct)!.meds!;
        const consumidos: string[] = [];
        setStockState((prev) => {
          let next = prev;
          for (const m of meds) {
            const sid = stockIdForMedName(m.name);
            if (sid) {
              next = consumirMedicamento(next, sid);
              consumidos.push(UBS_STOCK.find((s) => s.id === sid)?.name ?? sid);
            }
          }
          return next;
        });
        setStockMgmt((prev) => ({ ...prev, consumos: [...prev.consumos, ...consumidos] }));
      }

      // Pontos de Cuidado: a nota do atendimento vira PC permanente
      const pcGanhos = finalScore;
      const pcAntes = campRef.current.pc;
      const pcDepois = pcAntes + pcGanhos;
      const novosCasos = newlyUnlockedCases(pcAntes, pcDepois, campRef.current.unlockedCases);
      if (novosCasos.length > 0) {
        showToast(`Novo caso clínico desbloqueado pelo saldo de PC! Confira em Fases & Conquistas.`);
      }
      if (pcGanhos > 0) showToast(`+${pcGanhos} PC (Pontos de Cuidado)`);

      // campanha: XP, demandas do mês e pendências por requisitos não cumpridos
      const newPendings: MonthPending[] = [];
      if (missingVisita) {
        newPendings.push({ kind: 'visita', label: kase.consequences?.semVisita ?? 'Visita domiciliar necessária não realizada' });
        if (kase.consequences?.semVisita) showToast(kase.consequences.semVisita);
      }
      if (missingFicha) {
        newPendings.push({ kind: 'fichaSUS', label: kase.consequences?.semFicha ?? 'Ficha SUS não concluída' });
        if (kase.consequences?.semFicha) showToast(kase.consequences.semFicha);
      }
      if (missingMatric) {
        newPendings.push({ kind: 'rede', label: kase.consequences?.semMatriciamento ?? 'Matriciamento não acionado' });
        if (kase.consequences?.semMatriciamento) showToast(kase.consequences.semMatriciamento);
      }
      if (missingGrupo) {
        newPendings.push({ kind: 'rede', label: kase.consequences?.semGrupo ?? 'Ação coletiva/grupo não realizada' });
        if (kase.consequences?.semGrupo) showToast(kase.consequences.semGrupo);
      }
      setCamp((prev) => ({
        ...prev,
        xp: prev.xp + 10 + (finalScore >= 90 ? 25 : 0),
        pc: pcDepois,
        pcMes: prev.pcMes + pcGanhos,
        unlockedCases: Array.from(new Set([...prev.unlockedCases, ...novosCasos])),
        monthDemands: prev.monthDemands + 1,
        monthPendings: [...prev.monthPendings, ...newPendings],
        visitedCases: doneSteps?.visita || missingVisita === false && req?.visita ? Array.from(new Set([...prev.visitedCases, caseId])) : prev.visitedCases,
        medals: Array.from(new Set([...prev.medals, ...(finalScore >= 90 ? ['acolhimento'] : []), ...(doneSteps?.visita ? ['territorio'] : []), ...(susConfirmed ? ['vigilancia'] : [])])),
      }));
    },
    [applyImpacts, showToast, markStep, caseSteps, camp.visitedCases],
  );

  const clarityBonusRef = useRef(0);
  clarityBonusRef.current = clarityBonus;

  const handleTestResult = useCallback((patientId: string, test: string) => {
    setTestResults((prev) => ({ ...prev, [patientId]: TEST_RESULTS[patientId] ?? 'Resultado não disponível.' }));
    void test;
  }, []);

  // Tabela fixa de impactos — escuta multiprofissional (cartões dos registros da equipe)
  const npcOpenedRef = useRef<Set<string>>(new Set());
  const [heardCount, setHeardCount] = useState(0);
  const registerHeard = useCallback((npc: NpcId, impact: CaseImpact) => {
    const key = `${npc}:${currentIdRef.current ?? 'geral'}`;
    if (npcOpenedRef.current.has(key)) return;
    npcOpenedRef.current.add(key);
    setHeardCount((c) => c + 1);
    // quantos profissionais distintos já foram ouvidos neste plantão
    if (npcOpenedRef.current.size >= 3) {
      setShowTeamMedal(true);
      setCamp((prev) => ({ ...prev, medals: Array.from(new Set([...prev.medals, 'integracao'])), xp: prev.xp + 15 }));
    }
    applyImpacts(impact);
    showToast('Escuta multiprofissional registrada! Indicadores da equipe atualizados.');
  }, [applyImpacts, showToast]);

  const handleNpcClose = useCallback((npc: NpcId) => {
    setOpenNpc(null);
    const perNpc: Partial<Record<NpcId, CaseImpact>> = {
      acs: { vinculo: 4 },
      dentista: { equipe: 3 },
      enfermeira: { equipe: 4 },
    };
    const impact = perNpc[npc];
    if (!impact) return;
    registerHeard(npc, impact);
  }, [registerHeard]);

  // abre cartões da equipe dentro do prontuário (triagem, ACS, odontologia)
  const handleTeamBlockOpen = useCallback((npc: NpcId) => {
    const perNpc: Partial<Record<NpcId, CaseImpact>> = {
      acs: { vinculo: 4 },
      dentista: { equipe: 3 },
      enfermeira: { equipe: 4 },
    };
    const impact = perNpc[npc];
    if (!impact) return;
    registerHeard(npc, impact);
  }, [registerHeard]);

  const handleCollective = useCallback(
    (id: string, result: { title: string; text: string; impacts: CaseImpact }) => {
      if (camp.monthDemands >= 10) {
        showToast('Limite de 10 demandas do mês atingido. Feche o mês em "Fases & Conquistas" para continuar.');
        return;
      }
      setOpenCollective(false);
      setPam((p) => Math.max(0, p - 1));
      // registra ações de gestão de estoque (1x/mês, sem ganho repetido)
      if (id === 'reuniao') registerStockAction('reuniao');
      if (id === 'grupo') registerStockAction('educacao');
      if (id === 'visita') registerStockAction('visita_gestao');
      if (id === 'visita') {
        const target = CASES.find((c) => !finishedRef.current.has(c.id) && c.homeVisit) ?? CASES.find((c) => c.homeVisit);
        if (target?.homeVisit) {
          setOpenVisit({ ...target.homeVisit, caseId: target.id } as HomeVisit & { caseId?: string });
          return;
        }
      }
      if (id === 'matriciamento') {
        const pending = CASES.find((c) => !finishedRef.current.has(c.id) && c.requirements?.matriciamento);
        if (pending) markStep(pending.id, 'matriciamento');
      }
      if (id === 'grupo') {
        const pending = CASES.find((c) => !finishedRef.current.has(c.id) && c.requirements?.grupo);
        if (pending) markStep(pending.id, 'grupo');
      }
      if (id === 'reuniao') {
        setCamp((prev) => ({ ...prev, medals: Array.from(new Set([...prev.medals, 'gestao'])) }));
        setIndicators((p) => ({ ...p, equipe: clamp(p.equipe + 5) }));
      }
      applyImpacts(result.impacts);
      setCamp((prev) => ({ ...prev, monthDemands: prev.monthDemands + 1 }));
      showToast(`${result.title} realizada! Indicadores atualizados.`);
    },
    [applyImpacts, showToast, camp.monthDemands],
  );

  // ===== Ações de gestão de estoque (1x por mês cada, sem ganho repetido) =====
  const stockMgmtRef = useRef(stockMgmt);
  stockMgmtRef.current = stockMgmt;

  // registra uma das 3 ações de gestão (reunião, educação permanente, visita p/ gestão)
  const registerStockAction = useCallback((action: StockManagementState['monthActions'][number]) => {
    if (stockMgmtRef.current.monthActions.includes(action)) return false;
    setStockMgmt((prev) => ({ ...prev, monthActions: [...prev.monthActions, action] }));
    return true;
  }, []);

  const finishedRef = useRef(finished);
  finishedRef.current = finished;

  const handleVisitComplete = useCallback(
    (res: { vinculo: number; tip: string }) => {
      setOpenVisit(null);
      applyImpacts({ vinculo: res.vinculo });
      setClarityBonus(5);
      const pending = CASES.find((c) => !finishedRef.current.has(c.id) && c.homeVisit);
      if (pending) markStep(pending.id, 'visita');
      setCamp((prev) => ({ ...prev, visitedCases: Array.from(new Set([...prev.visitedCases, pending?.id ?? ''])).filter(Boolean) }));
      showToast(res.tip);
    },
    [applyImpacts, showToast, markStep],
  );

  // keyboard removido — movimentação agora é por clique/toque no chão

  // proximidade: quem está perto do médico na cena (em %)
  useEffect(() => {
    const found = liveEntities.find((e) => near(e, pos, 10));
    setNearId(found ? found.id : null);
    setNearRoom(pctRoom(pos));
  }, [pos, liveEntities]);

  // para o balanço do personagem ao parar de andar
  useEffect(() => {
    if (!walking) return;
    const t = window.setTimeout(() => setWalking(false), 260);
    return () => window.clearTimeout(t);
  }, [walking, pos]);

  useEffect(() => stopWalking, [stopWalking]);

  // resumo final
  const allDone = finished.size >= activeQueue.length;
  const avgScore = useMemo(() => {
    const vals = Object.values(scores);
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [scores]);

  const caseById = (id: string) => getCase(id);
  const openCase = openRecord ? caseById(openRecord) : null;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-sky-100 via-teal-50 to-emerald-50">
      {/* HUD */}
      <header className="bg-white/85 px-3 py-2.5 text-slate-700 shadow-md shadow-slate-200/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-inner">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-800">{doctor.name}</p>
              <p className="truncate text-xs font-semibold text-teal-600">{nearRoom}</p>
            </div>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-x-5 gap-y-2">
            <Gauge label="Vínculo" value={indicators.vinculo} tone="from-sky-400 to-blue-400" icon={FileText} />
            <Gauge label="Disponibilidade RENAME na UBS" value={indicators.rename} tone="from-amber-300 to-orange-400" icon={Activity} />
            <Gauge label="Equipe" value={indicators.equipe} tone="from-violet-400 to-purple-400" icon={Users} />
            <div className="flex items-center gap-4">
              <Counter label="Resolvidos" value={`${indicators.resolvidos}/${activeQueue.length}`} tone="from-emerald-400 to-teal-400" icon={ClipboardCheck} />
              <Counter label="Fichas SUS" value={indicators.fichas} tone="from-rose-400 to-pink-400" icon={FileText} />
              <Counter label="ICSAPs Evitadas" value={indicators.icsaps} tone="from-teal-400 to-cyan-400" icon={TrendingUp} />
            </div>
            <button
              onClick={() => setOpenCampaign('phases')}
              className="btn-cartoon flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Trophy className="h-3.5 w-3.5" />
              Fases & Conquistas ({camp.monthDemands}/10)
            </button>
            {camp.monthDemands >= 3 && (
              <button
                onClick={() => setOpenCampaign('closing')}
                className="btn-cartoon flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Fechar o mês
              </button>
            )}
            {/* reposição de estoque: etapa separada, liberada pela Reunião de Equipe */}
            {stockMgmt.monthActions.includes('reuniao') && (
              <button
                onClick={() => {
                  if (stockMgmt.reposicoesMes >= MAX_REPOSICOES_MES) {
                    showToast(`Limite de ${MAX_REPOSICOES_MES} solicitações de reposição por mês atingido.`);
                    return;
                  }
                  const { melhorou } = aplicarReposicao(stockState);
                  setStockState((prev) => aplicarReposicao(prev).stock);
                  setStockMgmt((prev) => ({ ...prev, reposicoesMes: prev.reposicoesMes + 1 }));
                  setIndicators((p) => ({ ...p, rename: clamp(p.rename + 15) }));
                  showToast(`Reposição solicitada! Melhoraram: ${melhorou.join(', ') || 'nenhum item'}.`);
                }}
                className="btn-cartoon flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Activity className="h-3.5 w-3.5" />
                Solicitar reposição ({stockMgmt.reposicoesMes}/{MAX_REPOSICOES_MES})
              </button>
            )}
            <button
              onClick={() => setOpenCollective(true)}
              className="btn-cartoon flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Zap className="h-3.5 w-3.5" />
              Ações Coletivas
              <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] ${pam > 0 ? 'bg-white/25' : 'bg-black/20'}`}>{pam}</span>
            </button>
            <button onClick={onExit} aria-label="Encerrar plantão" className="rounded-2xl bg-slate-100 hover:bg-red-100 hover:text-red-500 text-slate-500 p-2.5 transition shadow-sm">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* mapa com cenários isométricos e personagens posicionados em % */}
      <main className="flex flex-1 flex-col items-center justify-center p-2">
        <div className="relative w-full max-w-3xl">
          <GameScene
            entities={liveEntities}
            player={pos}
            playerDir={dir}
            doctorGender={doctor.gender}
            walkingPlayer={walking}
            walkingIds={walkingIds}
            currentId={phase === 'inConsult' ? currentId : null}
            target={clickTarget}
            balloonId={balloon?.id ?? null}
            balloonText={balloon?.text ?? ''}
            camera={camera}
            charactersHidden={!!openRecord}
            onGroundClick={handleGroundClick}
            onCharacterClick={(id) => {
              stopWalking();
              interact(id);
            }}
          />
          {camera !== 'mapa' && !openRecord && (
            <button
              onClick={() => setCamera('mapa')}
              className="btn-cartoon absolute bottom-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              Visão geral
            </button>
          )}
        </div>

        {/* status da fila */}
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {activeQueue.map((pid, i) => {
            const c = caseById(pid);
            const isDone = finished.has(pid);
            const isCurrent = i === queueIdx && !isDone;
            return (
              <span
                key={pid}
                className={`rounded-full px-3.5 py-1 text-xs font-extrabold shadow-sm ${
                  isDone
                    ? 'bg-emerald-400 text-white'
                    : isCurrent
                      ? 'bg-teal-500 text-white ring-2 ring-teal-200'
                      : 'bg-white text-slate-400 ring-1 ring-slate-200'
                }`}
              >
                {c.name} {isDone ? '✓' : isCurrent ? '• na consulta' : ''}
              </span>
            );
          })}
        </div>

        {phase === 'idle' && queueIdx < activeQueue.length && !openRecord && (
          <button
            onClick={callNextPatient}
            className="btn-cartoon mt-3 px-5 py-2.5 text-sm"
          >
            Chamar próximo paciente ({activeQueue[queueIdx] ? caseById(activeQueue[queueIdx]).name : ''})
          </button>
        )}

        {currentId && !finished.has(currentId) && (
          canOpenRecord ? (
            <button
              onClick={() => {
                setCamera('consultorio');
                setOpenRecord(currentId);
              }}
              className="btn-cartoon mt-3 flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Stethoscope className="h-4 w-4" /> Atender / Abrir Prontuário
            </button>
          ) : (
            <span className="mt-3 flex items-center gap-2 rounded-full bg-slate-200/90 px-5 py-2.5 text-sm font-extrabold text-slate-500 shadow-sm">
              <Lock className="h-4 w-4" /> Atender / Abrir Prontuário — chegue ao paciente no Consultório
            </span>
          )
        )}

        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 max-w-sm rounded-2xl bg-white px-5 py-2.5 text-center text-sm font-bold text-slate-700 shadow-xl ring-2 ring-emerald-300 z-40">
            {toast}
          </div>
        )}
      </main>

      <footer className="md:hidden" />

      {/* modals */}
      {openCase && (
        <RecordModal
          kase={openCase}
          stock={stockState}
          teamHeard={heardCount >= 2}
          onTeamBlockOpen={handleTeamBlockOpen}
          onReuniao={() => {
            handleCollective('reuniao', { title: 'Reunião de Equipe & Educação Permanente', text: '', impacts: { rename: 15, equipe: 5 } });
          }}
          onClose={() => setOpenRecord(null)}
          onFinish={finishCase}
        />
      )}
      {openNpc && (
        <NpcDialog npc={openNpc} onClose={() => handleNpcClose(openNpc)} onTestResult={handleTestResult} testResults={testResults} />
      )}
      {openCollective && (
        <CollectivePanel pam={pam} stockActionsDone={stockMgmt.monthActions} onAction={handleCollective} onClose={() => setOpenCollective(false)} />
      )}
      {openVisit && (
        <HomeVisitScene visit={openVisit} onClose={() => setOpenVisit(null)} onComplete={handleVisitComplete} />
      )}
      {openCampaign && (
        <CampaignModals
          mode={openCampaign}
          phase={camp.phase}
          xp={camp.xp}
          pc={camp.pc}
          pcMes={camp.pcMes}
          unlockedCases={camp.unlockedCases}
          medals={camp.medals}
          unlockedItems={camp.unlockedItems}
          monthLabel={monthLabel(camp.monthIndex)}
          monthDemands={camp.monthDemands}
          avgScore={avgScore}
          fichasSUS={indicators.fichas}
          icsaps={indicators.icsaps}
          pendencias={camp.monthPendings.map((p) => p.kind)}
          estoqueBalanco={{
            inicial: stockMgmt.inicial,
            final: disponibilidadeAtual(stockState),
            consumidos: stockMgmt.consumos,
            acoesGestao: [...stockMgmt.monthActions],
            reposicoes: stockMgmt.reposicoesMes,
            faltas: faltasAtuais(stockState),
          }}
          history={camp.history}
          onClose={() => setOpenCampaign(null)}
          onAdvanceMonth={() => {
            const fichaPend = camp.monthPendings.some((p) => p.kind === 'fichaSUS');
            const estoquePend = camp.monthPendings.some((p) => p.kind === 'estoque');
            if (fichaPend) setIndicators((p) => ({ ...p, vinculo: clamp(p.vinculo - 5) }));
            if (estoquePend) setIndicators((p) => ({ ...p, rename: clamp(p.rename - 10) }));
            const nextPhase = phaseGoalMet(camp, avgScore) ? Math.min(6, camp.phase + 1) : camp.phase;
            const record = {
              monthIndex: camp.monthIndex,
              label: monthLabel(camp.monthIndex),
              demandas: camp.monthDemands,
              resolvidos: indicators.resolvidos,
              fichasSUS: indicators.fichas,
              icsaps: indicators.icsaps,
              pcGanhos: camp.pcMes,
              pcSaldo: camp.pc,
              media: avgScore,
              fasesConcluidas: nextPhase > camp.phase ? camp.phase : Math.max(0, camp.phase - 1),
              novosCasos: camp.unlockedCases.filter((id) => !camp.history.some((h) => h.novosCasos.includes(id))),
              pendencias: camp.monthPendings,
              estoque: {
                inicial: stockMgmt.inicial,
                final: disponibilidadeAtual(stockState),
                consumidos: stockMgmt.consumos,
                acoesGestao: [...stockMgmt.monthActions],
                reposicoes: stockMgmt.reposicoesMes,
                faltas: faltasAtuais(stockState),
              },
            };
            setCamp((prev) => ({
              ...prev,
              // fases/demandas reiniciam a cada mês; PC, casos desbloqueados e histórico permanecem
              phase: 1,
              monthIndex: prev.monthIndex + 1,
              monthDemands: 0,
              monthPendings: [],
              pcMes: 0,
              pcPrevMonth: prev.pcMes,
              stockResolved: false,
              history: [...prev.history, record],
            }));
            // reinicia o ciclo de gestão do estoque para o novo mês
            setStockMgmt({ monthActions: [], reposicoesMes: 0, consumos: [], inicial: disponibilidadeAtual(stockState) });
            setOpenCampaign(null);
            // reinicia a fila do dia: pacientes do novo mês voltam disponíveis e a média mensal zera
            setFinished(new Set());
            setScores({});
            setQueueIdx(0);
            setPatientPos({});
            setIndicators((p) => ({ ...p, resolvidos: 0 }));
            showToast('Mês fechado! Fases reiniciadas — seu saldo de PC e casos desbloqueados foram preservados.');
          }}
        />
      )}

      {showTeamMedal && (
        <TeamworkMedal onEarn={() => setShowTeamMedal(false)} />
      )}

      {/* resumo final do plantão */}
      {allDone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-slate-50 shadow-2xl ring-1 ring-slate-200">
            <div className="bg-gradient-to-r from-teal-400 to-emerald-400 px-5 py-4 text-white">
              <h2 className="text-xl font-extrabold">Fim do Plantão!</h2>
              <p className="text-sm font-semibold opacity-90">Resumo do desempenho clínico e dos indicadores da UBS</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-400 text-white shadow">
                  <Award className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-slate-400">Pontuação média dos pacientes</p>
                  <p className="text-2xl font-extrabold text-slate-800">{avgScore}/100</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Pacientes resolvidos', value: `${indicators.resolvidos}/${activeQueue.length}` },
                  { label: 'Fichas SUS preenchidas', value: indicators.fichas },
                  { label: 'ICSAPs evitadas', value: indicators.icsaps },
                  { label: 'Ações coletivas PAM', value: '1 por turno' },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl bg-white p-3 text-center ring-1 ring-slate-200">
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">{s.label}</p>
                    <p className="text-lg font-extrabold text-slate-700">{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Vínculo', value: indicators.vinculo, tone: 'from-sky-400 to-blue-400' },
                  { label: 'RENAME', value: indicators.rename, tone: 'from-amber-300 to-orange-400' },
                  { label: 'Equipe', value: indicators.equipe, tone: 'from-violet-400 to-purple-400' },
                ].map((g) => (
                  <div key={g.label}>
                    <div className="flex justify-between text-xs font-extrabold text-slate-500">
                      <span>{g.label}</span>
                      <span>{g.value}%</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full bg-gradient-to-r ${g.tone}`} style={{ width: `${g.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                {activeQueue.map((pid) => (
                  <div key={pid} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-slate-100">
                    <span className="text-sm font-bold text-slate-600">{caseById(pid).name}</span>
                    <span className={`flex items-center gap-1 text-sm font-extrabold ${scores[pid] >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      <CheckCircle2 className="h-4 w-4" /> {scores[pid] ?? 0} pts
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={onExit}
                className="w-full rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 px-4 py-3 font-extrabold text-white transition active:scale-[0.98]"
              >
                Encerrar plantão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
