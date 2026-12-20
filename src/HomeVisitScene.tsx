import { useEffect, useRef, useState } from 'react';
import type { HomeVisit } from '@/types';
import { MICROAREAS } from '@/types';
import { Home, Lightbulb, MapPin, X, CheckCircle2, Sparkles } from 'lucide-react';

interface Props {
  visit: HomeVisit;
  onClose: () => void;
  onComplete: (result: { vinculo: number; tip: string }) => void;
}

// Desenha a cena da casa em cartoon (parede, janela, chão, água parada etc.)
function Scene({ revealed }: { revealed: Set<number> }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, 480, 180);

    // parede exterior
    ctx.fillStyle = '#fde8cd';
    ctx.fillRect(0, 0, 480, 130);
    ctx.fillStyle = '#f5d9b4';
    for (let y = 0; y < 130; y += 26) ctx.fillRect(0, y, 480, 2);

    // chão
    ctx.fillStyle = '#d9c39a';
    ctx.fillRect(0, 130, 480, 50);

    // porta
    ctx.fillStyle = '#b98a5e';
    ctx.beginPath();
    ctx.roundRect(24, 40, 52, 90, 10);
    ctx.fill();
    ctx.fillStyle = '#8f6a45';
    ctx.beginPath();
    ctx.arc(66, 88, 4, 0, Math.PI * 2);
    ctx.fill();

    // janela
    ctx.fillStyle = '#cfeaf7';
    ctx.beginPath();
    ctx.roundRect(110, 48, 64, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#b98a5e';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(142, 48);
    ctx.lineTo(142, 94);
    ctx.stroke();

    // poça de água parada (pista 0)
    ctx.fillStyle = revealed.has(0) ? '#7ec8e3' : '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(240, 158, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5aa9c7';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (revealed.has(0)) {
      ctx.fillStyle = '#4a90a4';
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.fillText('larvas', 226, 161);
    }

    // caixa d'água (pista 1)
    ctx.fillStyle = '#b6bec9';
    ctx.beginPath();
    ctx.roundRect(320, 84, 62, 52, 10);
    ctx.fill();
    ctx.fillStyle = revealed.has(1) ? '#e0a3b0' : '#99a3ae';
    ctx.beginPath();
    ctx.roundRect(320, 78, 62, 14, 7);
    ctx.fill();
    if (revealed.has(1)) {
      ctx.fillStyle = '#8b4257';
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.fillText('sem tampa!', 326, 89);
    }

    // mofo / umidade na parede (pista 2)
    if (revealed.has(2)) {
      ctx.fillStyle = 'rgba(120, 130, 110, 0.5)';
      for (const [mx, my, r] of [[196, 100, 14], [210, 112, 9], [188, 116, 7]] as const) {
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ACS ao lado da casa
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.roundRect(428, 74, 26, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#9c6b43';
    ctx.beginPath();
    ctx.arc(441, 62, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath();
    ctx.arc(441, 58, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(430, 112, 8, 20);
    ctx.fillRect(444, 112, 8, 20);
  }, [revealed]);

  return <canvas ref={ref} width={480} height={180} className="w-full rounded-2xl" />;
}

export default function HomeVisitScene({ visit, onClose, onComplete }: Props) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [pick, setPick] = useState<number | null>(null);
  const micro = MICROAREAS[visit.micro];
  const done = pick !== null && visit.options[pick].correct;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl bg-slate-50 shadow-2xl ring-1 ring-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between bg-gradient-to-r from-sky-400 to-teal-400 px-5 py-3.5 text-white">
          <div>
            <h2 className="font-extrabold flex items-center gap-2"><Home className="h-4 w-4" /> {visit.sceneTitle}</h2>
            <p className="text-xs font-semibold opacity-85">{micro.acs} acompanha a visita</p>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="rounded-full bg-white/20 hover:bg-white/35 p-2 transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <p className="text-sm text-slate-600 leading-relaxed">{visit.sceneDesc}</p>

          <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
            <Scene revealed={revealed} />
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-teal-600 mb-2 flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> Pistas do ambiente (clique para investigar)
            </p>
            <div className="space-y-1.5">
              {visit.clues.map((clue, i) => {
                const open = revealed.has(i);
                return (
                  <div key={i} className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm">
                    <button
                      onClick={() => setRevealed((prev) => new Set(prev).add(i))}
                      disabled={open}
                      className={`flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                        open ? 'text-slate-400 cursor-default' : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                      }`}
                    >
                      <Sparkles className={`h-4 w-4 shrink-0 ${open ? 'text-sky-400' : 'text-amber-400'}`} />
                      {clue.label}
                    </button>
                    {open && (
                      <p className="border-t border-dashed border-slate-100 px-4 py-2.5 text-sm text-sky-800 bg-sky-50/60">{clue.reveal}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold text-slate-700 mb-2">{visit.prompt}</p>
            <div className="space-y-2">
              {visit.options.map((o, i) => {
                const picked = pick === i;
                const show = pick !== null;
                return (
                  <button
                    key={i}
                    onClick={() => setPick(i)}
                    disabled={show}
                    className={`w-full rounded-2xl border-2 px-4 py-3 text-left text-sm transition ${
                      show
                        ? o.correct ? 'border-emerald-300 bg-emerald-50' : picked ? 'border-rose-300 bg-rose-50' : 'border-slate-100 bg-white opacity-50'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <span className="font-bold">{o.text}</span>
                    {show && (o.correct
                      ? <span className="ml-2 inline text-emerald-500"><CheckCircle2 className="inline h-4 w-4" /></span>
                      : picked ? <span className="ml-2 inline text-rose-500"><X className="inline h-4 w-4" /></span> : null)}
                  </button>
                );
              })}
            </div>
            {pick !== null && (
              <p className={`mt-2 rounded-2xl p-3.5 text-sm ${visit.options[pick].correct ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200' : 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'}`}>
                {visit.options[pick].feedback}
              </p>
            )}
          </div>

          {done && (
            <div className="rounded-3xl bg-gradient-to-r from-amber-50 to-sky-50 p-4 ring-2 ring-sky-200">
              <p className="text-sm font-extrabold text-slate-700 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" /> {visit.bonusTip}
              </p>
              <p className="mt-2 text-xs font-bold text-sky-700">+8% Vínculo · +5 pts de clareza diagnóstica (bônus no próximo atendimento)</p>
              <button
                onClick={() => onComplete({ vinculo: 8, tip: visit.bonusTip })}
                className="mt-3 w-full rounded-2xl bg-gradient-to-r from-sky-400 to-teal-400 hover:from-sky-500 hover:to-teal-500 px-4 py-2.5 font-extrabold text-white transition active:scale-[0.98]"
              >
                Encerrar visita
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
