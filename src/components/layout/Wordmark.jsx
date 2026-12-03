import { company } from '../../constants/companies/CompanyConstants';

/**
 * The name is HTML text, not part of the image, so it wraps and is readable by
 * search engines and screen readers. `dark` and `light` name the background it sits on.
 */
export default function Wordmark({ tone = 'dark', compact = false }) {
  const nameTone = tone === 'light' ? 'text-ink-inverse' : 'text-wordmark';
  const subTone = tone === 'light' ? 'text-ink-inverse-muted' : 'text-wordmark-sub';

  return (
    <span className="flex items-center gap-3">
      <img
        src="/brand/mark.svg"
        alt=""
        width="40"
        height="40"
        className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
      />
      <span className="flex min-w-0 flex-col gap-1">
        <span
          className={`font-display text-sm font-extrabold leading-tight tracking-tight sm:text-base lg:text-lg ${nameTone}`}
        >
          {company.name}
        </span>
        {/* The compact version drops the strapline so the bar stays within its height. */}
        {!compact && (
          <span
            className={`block font-display text-micro font-bold uppercase tracking-eyebrow ${subTone}`}
          >
            Calibration · Repair · Parts
          </span>
        )}
      </span>
    </span>
  );
}
