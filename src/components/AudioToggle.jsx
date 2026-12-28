import { Volume2, VolumeX } from 'lucide-react';
import { hapticTap } from '../utils/haptics';

export default function AudioToggle({ visible, isPlaying, isMuted, onToggle }) {
  if (!visible) return null;
  const active = isPlaying && !isMuted;

  return (
    <button
      type="button"
      data-audio-toggle="true"
      onClick={() => {
        hapticTap(10);
        onToggle();
      }}
      aria-label={active ? 'Mute music' : 'Play music'}
      title={active ? 'Mute music' : 'Play music'}
      className={`fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold-light/55 bg-gradient-to-b from-maroon-royal/90 to-maroon-deep/95 text-gold-light shadow-[0_10px_28px_rgba(0,0,0,0.42)] backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 ${
        active ? 'audio-pulse' : ''
      }`}
    >
      {active ? <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.9} /> : <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.9} />}
    </button>
  );
}
