import { Phone } from 'lucide-react';
import { WEDDING, formatPhone } from '../data/wedding';
import { hapticTap } from '../utils/haptics';
import MonogramSeal from './MonogramSeal';

export default function Footer() {
  return (
    <footer
      id="footer"
      className="relative z-10 w-full overflow-hidden px-5 pb-20 pt-20 text-center"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <div className="mb-6 flex items-center justify-center gap-4 sm:gap-7">
          <img
            src={WEDDING.media.elephant}
            alt=""
            aria-hidden="true"
            className="elephant-float pointer-events-none h-auto w-[72px] drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)] sm:w-[100px]"
          />
          <span className="font-display text-[11px] font-semibold tracking-[4px] uppercase text-gold-light">
            With Love
          </span>
          <img
            src={WEDDING.media.elephant}
            alt=""
            aria-hidden="true"
            className="elephant-float pointer-events-none h-auto w-[72px] -scale-x-100 drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)] sm:w-[100px]"
          />
        </div>

        <p className="gold-foil-text max-w-lg font-display text-xl font-bold leading-relaxed tracking-wide sm:text-2xl">
          {WEDDING.footer.blessing}
        </p>

        <div className="gold-rule my-5" />

        <p className="font-serif text-lg italic font-medium tracking-wide text-ivory/90 sm:text-xl">
          {WEDDING.couple.short} &nbsp;·&nbsp; {WEDDING.event.dateDisplay}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 font-body text-base font-semibold">
          <span className="font-display text-[11px] font-bold tracking-[3px] uppercase text-gold-light">
            {WEDDING.rsvp.heading}
          </span>
          {WEDDING.rsvp.phones.map((raw) => {
            const { tel, label } = formatPhone(raw);
            return (
              <a
                key={raw}
                href={tel}
                onClick={() => hapticTap(12)}
                className="inline-flex items-center gap-1.5 text-gold-pale underline decoration-gold/45 underline-offset-4 transition-colors hover:text-marigold-light"
              >
                <Phone className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{label}</span>
              </a>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
          <MonogramSeal
            size={74}
            variant="dark"
            className="drop-shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
          />
          <p className="font-display text-[11px] font-medium tracking-[3px] uppercase text-gold-light/70">
            With Blessings &nbsp;·&nbsp; Rustagi &amp; Gupta Families
          </p>
        </div>
      </div>
    </footer>
  );
}
