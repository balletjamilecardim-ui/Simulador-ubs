import { useEffect, useState } from 'react';
import { Award, X } from 'lucide-react';

interface Props {
  onEarn: () => void;
}

export default function TeamworkMedal({ onEarn }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setVisible(false);
      onEarn();
    }, 8000);
    return () => window.clearTimeout(t);
  }, [onEarn]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 left-1/2 z-[60] w-[min(92vw,26rem)] -translate-x-1/2 animate-[fadein_.3s_ease-out]">
      <div className="relative overflow-hidden rounded-3xl bg-white/95 p-5 shadow-2xl ring-4 ring-amber-300">
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-200/60 blur-xl" />
        <div className="absolute -left-8 -bottom-8 h-24 w-24 rounded-full bg-teal-200/60 blur-xl" />
        <button
          onClick={() => { setVisible(false); onEarn(); }}
          aria-label="Fechar medalha"
          className="absolute right-3 top-3 rounded-full bg-slate-100 p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="relative flex items-center gap-4">
          {/* medalha cartoon 2D */}
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <div className="absolute bottom-0 left-1/2 h-6 w-8 -translate-x-[70%] rotate-[24deg] rounded-sm bg-rose-400" />
            <div className="absolute bottom-0 left-1/2 h-6 w-8 translate-x-[-30%] rotate-[-24deg] rounded-sm bg-sky-400" />
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 shadow-lg ring-4 ring-amber-200">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-yellow-300 ring-2 ring-amber-400/60">
                <Award className="h-7 w-7 text-amber-600" />
              </div>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-600">Medalha da Integração da Equipe</p>
            <p className="mt-1 text-sm font-bold leading-snug text-slate-700">
              "Você provou que o médico da família brilha muito mais quando joga em time. Parabéns com estar construindo vínculos."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
