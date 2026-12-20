import { useState } from 'react';
import type { CaseImpact } from '@/types';
import { Home, Users, HeartHandshake, Presentation, X, Zap, CheckCircle2 } from 'lucide-react';

interface Props {
  pam: number;
  stockActionsDone: string[]; // ações de gestão de estoque já realizadas no mês
  onAction: (id: string, result: { title: string; text: string; impacts: CaseImpact }) => void;
  onClose: () => void;
}

const ACTIONS: {
  id: string;
  title: string;
  desc: string;
  icon: typeof Home;
  tone: string;
  detail: string;
  impacts: CaseImpact;
}[] = [
  {
    id: 'visita',
    title: 'Visita Domiciliar Médica Compartilhada',
    desc: 'Busca ativa com ACS e Téc. Enfermagem: acamados, puérperas, curativos e vulneráveis.',
    icon: Home,
    tone: 'from-sky-400 to-blue-400',
    detail: 'A visita identificou 2 pacientes acamados sem acompanhamento regular, 1 puérpera com dificuldade de amamentação e curativos em necessidade de troca de técnica. As pistas domiciliares (condições de moradia, adesão real aos medicamentos e rede de apoio) foram registradas no prontuário.',
    impacts: { vinculo: 8 },
  },
  {
    id: 'matriciamento',
    title: 'Matriciamento eMulti / CAPS / CRAS',
    desc: 'Discussão intersetorial de casos de violência doméstica, saúde mental e proteção social.',
    icon: HeartHandshake,
    tone: 'from-violet-400 to-purple-400',
    detail: 'A equipe discutiu 3 casos em comum acordo com a assistente social do CRAS e a psicóloga do CAPS. Foram construídos planos de proteção, agendadas escutas qualificadas e acionadas medidas de proteção para as famílias em situação de violência.',
    impacts: { vinculo: 8, equipe: 10 },
  },
  {
    id: 'grupo',
    title: 'Grupo Operativo Hiperdia, Gestantes & PNI',
    desc: 'Educação em saúde, busca ativa vacinal (Téc. Enf.) e triagem odontológica (Dentista eSB).',
    icon: Users,
    tone: 'from-emerald-400 to-teal-400',
    detail: 'O grupo reuniu 12 usuários hipertensos e diabéticos para educação em saúde sobre dieta e adesão. A enfermagem atualizou 4 cadernetas vacinais pendentes e a dentista realizou triagem de 6 usuários, identificado 2 com necessidade de tratamento odontológico urgente.',
    impacts: { vinculo: 8, icsap: 1 },
  },
  {
    id: 'reuniao',
    title: 'Reunião de Equipe & Educação Permanente',
    desc: 'Acesso Avançado, revisão de estoque RENAME e prevenção de burnout da eSF/eSB.',
    icon: Presentation,
    tone: 'from-amber-400 to-orange-400',
    detail: 'A equipe revisou o acesso avançado, organizou a dispensação da RENAME (repornimento disponível para os medicamentos em falta) e alinhou estratégias de prevenção ao burnout, com rodízio de atividades e escuta de equipe.',
    impacts: { equipe: 8, rename: 15 },
  },
];

export default function CollectivePanel({ pam, stockActionsDone, onAction, onClose }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-slate-50 shadow-2xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between bg-gradient-to-r from-teal-400 to-emerald-400 px-5 py-3.5 text-white">
          <div>
            <h2 className="font-extrabold">Ações Coletivas & Intersetoriais</h2>
            <p className="text-xs font-semibold opacity-85">Saúde coletiva na APS — 1 PAM por turno</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${pam > 0 ? 'bg-white/25' : 'bg-black/20'}`}>
              <Zap className="h-3.5 w-3.5" /> PAM: {pam}
            </span>
            <button onClick={onClose} aria-label="Fechar" className="rounded-full bg-white/20 hover:bg-white/35 p-2 transition">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[65vh] space-y-2.5 overflow-y-auto p-4">
          {ACTIONS.map((a) => {
            const Icon = a.icon;
            const isSel = selected === a.id;
            const disabled = pam <= 0;
            // ações de gestão de estoque só podem uma vez por mês
            const jaFeita = (a.id === 'reuniao' && stockActionsDone.includes('reuniao'))
              || (a.id === 'grupo' && stockActionsDone.includes('educacao'))
              || (a.id === 'visita' && stockActionsDone.includes('visita_gestao'));
            return (
              <div key={a.id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm">
                <button
                  onClick={() => !disabled && !jaFeita && setSelected(isSel ? null : a.id)}
                  disabled={disabled || jaFeita}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition ${
                    (disabled || jaFeita) ? 'opacity-40 cursor-not-allowed' : isSel ? 'bg-teal-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${a.tone} text-white shadow`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-slate-700">{a.title}</span>
                    <span className="block text-xs text-slate-400 leading-snug">{a.desc}</span>
                  </span>
                  {jaFeita && (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> já realizada no mês
                    </span>
                  )}
                </button>
                {isSel && !disabled && !jaFeita && (
                  <div className="border-t border-slate-100 bg-teal-50/50 p-4">
                    <p className="text-sm text-slate-600 leading-relaxed">{a.detail}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {a.impacts.vinculo && <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-extrabold text-sky-700">Vínculo +{a.impacts.vinculo}%</span>}
                      {a.impacts.equipe && <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-700">Equipe +{a.impacts.equipe}%</span>}
                      {a.impacts.rename && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-700">RENAME +{a.impacts.rename}%</span>}
                      {a.impacts.icsap && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700">+{a.impacts.icsap} ICSAP Evitada</span>}
                    </div>
                    <button
                      onClick={() => onAction(a.id, { title: a.title, text: a.detail, impacts: a.impacts })}
                      className="mt-3 w-full rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-500 hover:to-emerald-500 px-4 py-2.5 font-extrabold text-white transition active:scale-[0.98]"
                    >
                      Realizar ação (usa 1 PAM)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {pam <= 0 && (
            <p className="rounded-2xl bg-amber-50 p-3 text-center text-sm font-bold text-amber-700 ring-1 ring-amber-200">
              PAM esgotado neste turno! Ele recarrega ao concluir o próximo paciente.
            </p>
          )}
          <p className="rounded-2xl bg-sky-50 p-3 text-center text-xs font-bold text-sky-700 ring-1 ring-sky-200">
            Cada ação de gestão pode ser realizada 1 vez por mês. A Reunião de Equipe libera o botão "Solicitar reposição" no topo da tela.
          </p>
        </div>
      </div>
    </div>
  );
}
