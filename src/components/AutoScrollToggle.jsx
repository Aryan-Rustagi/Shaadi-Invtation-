import { Pause, Play } from 'lucide-react';
import { hapticTap } from '../utils/haptics';

export default function AutoScrollToggle({ visible, active, onToggle }) {
  if (!visible) return null;

  return (
    <button
      type="button"
      data-autoscroll-toggle="true"
      onClick={() => {
        hapticTap(10);
        onToggle();
      }}
      aria-label={active ? 'Pause auto scroll' : 'Resume auto scroll'}
      title={active ? 'Pause auto scroll' : 'Resume auto scroll'}
      className={`fixed left-4 top-4 z-50 flex h-11 items-center gap-2 rounded-full border border-gold-light/55 bg-gradient-to-b from-maroon-royal/90 to-maroon-deep/95 px-3.5 text-gold-light shadow-[0_10px_28px_rgba(0,0,0,0.42)] backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 ${
        active ? 'audio-pulse' : ''
      }`}
    >
      {active ? (
        <Pause className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
      ) : (
        <Play className="h-3.5 w-3.5 shrink-0 translate-x-[1px]" strokeWidth={2.2} />
      )}
      <span className="font-display text-[10px] font-semibold tracking-[2px] uppercase text-gold-pale">
        {active ? 'Auto' : 'Glide'}
      </span>
    </button>
  );
}
