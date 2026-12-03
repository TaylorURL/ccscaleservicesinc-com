/**
 * Copies PageHeader's band at the same size so the page doesn't jump when the
 * chunk lands. Change it in the same edit as PageHeader's container. Hidden for
 * the first 200 ms so a fast load shows no grey flash.
 */
export default function RouteFallback() {
  return (
    <section
      role="status"
      aria-busy="true"
      data-skeleton="hero"
      className="skeleton-in relative overflow-hidden bg-surface-inverse-wash"
    >
      <div className="absolute inset-0 bg-grid bg-grid-tile opacity-60" aria-hidden="true" />
      <div className="container-page relative flex flex-col items-start gap-8 pb-16 pt-12 lg:pb-24 lg:pt-16">
        <span className="sr-only">Loading the page</span>
        <div className="flex w-full flex-col items-start gap-5">
          <div className="flex w-full flex-col items-start gap-3">
            {/* Sized to the eyebrows the routes set: 47 to 80 px at this step. */}
            <div data-skeleton="eyebrow" className="media-frame h-4 w-20" aria-hidden="true" />
            {/* w-full: the column shrinks to its content, and a bar has none. */}
            <div
              data-skeleton="headline"
              className="media-frame h-24 w-full max-w-3xl"
              aria-hidden="true"
            />
          </div>
          {/* Set in the intro's own type so max-w-prose measures the same width. */}
          <div
            data-skeleton="intro"
            className="media-frame h-[calc(2*1.625*1.125rem)] w-full max-w-prose text-lg"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
