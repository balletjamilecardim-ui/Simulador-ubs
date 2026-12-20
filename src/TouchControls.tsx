import { useRef, useCallback } from 'react';
import type { Dir } from '@/sprites';

interface Props {
  onMove: (dir: Dir) => void;
  onAction: () => void;
}

const HOLD_MS = 160;

export default function TouchControls({ onMove, onAction }: Props) {
  const timer = useRef<number | null>(null);
  const interval = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    if (interval.current) window.clearInterval(interval.current);
    timer.current = null;
    interval.current = null;
  }, []);

  const start = useCallback(
    (dir: Dir) => {
      stop();
      onMove(dir);
      timer.current = window.setTimeout(() => {
        interval.current = window.setInterval(() => onMove(dir), HOLD_MS);
      }, HOLD_MS);
    },
    [onMove, stop],
  );

  const btn =
    'select-none active:scale-90 transition-all flex items-center justify-center w-14 h-14 rounded-2xl bg-white text-[#264653] text-xl font-bold btn-cartoon-shadow';

  return (
    <div className="flex items-end justify-between gap-4 px-4 pb-3 pt-1 md:hidden" data-testid="touch-controls">
      <div className="grid grid-cols-3 grid-rows-3 gap-1">
        <span />
        <button className={btn} onPointerDown={(e) => { e.preventDefault(); start('up'); }} onPointerUp={stop} onPointerLeave={stop} aria-label="Mover para cima">
          ▲
        </button>
        <span />
        <button className={btn} onPointerDown={(e) => { e.preventDefault(); start('left'); }} onPointerUp={stop} onPointerLeave={stop} aria-label="Mover para a esquerda">
          ◀
        </button>
        <span />
        <button className={btn} onPointerDown={(e) => { e.preventDefault(); start('right'); }} onPointerUp={stop} onPointerLeave={stop} aria-label="Mover para a direita">
          ▶
        </button>
        <span />
        <button className={btn} onPointerDown={(e) => { e.preventDefault(); start('down'); }} onPointerUp={stop} onPointerLeave={stop} aria-label="Mover para baixo">
          ▼
        </button>
        <span />
      </div>

      <button
        onPointerDown={(e) => {
          e.preventDefault();
          onAction();
        }}
        className="select-none active:scale-90 transition-all h-20 w-20 rounded-full bg-[#2A9D8F] border-[3px] border-[#264653] text-white font-extrabold shadow-lg shadow-teal-200 ring-4 ring-white text-sm"
        style={{ boxShadow: '0 3px 0 #264653' }}
        aria-label="Conversar"
      >
        AÇÃO
      </button>
    </div>
  );
}
