/**
 * Gaps live on containers, not on children, because three of the four
 * children are optional and a child's margin would leave a hole.
 */
export default function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <section data-hero="band" className="relative overflow-hidden bg-surface-inverse-wash">
      <div className="absolute inset-0 bg-grid bg-grid-tile opacity-60" aria-hidden="true" />
      <div className="container-page relative flex flex-col items-start gap-8 pb-16 pt-12 lg:pb-24 lg:pt-16">
        <div className="flex flex-col items-start gap-5">
          <div className="flex flex-col items-start gap-3">
            {/* The shared eyebrow accent is tuned for the light pages; the dark
                band needs the lighter step to stay readable. */}
            {eyebrow && (
              <p data-hero="eyebrow" className="eyebrow text-accent-inverse">
                {eyebrow}
              </p>
            )}
            <h1 className="max-w-3xl text-3xl text-ink-inverse sm:text-4xl lg:text-5xl">{title}</h1>
          </div>
          {intro && (
            <p
              data-hero="intro"
              className="max-w-prose text-lg leading-relaxed text-ink-inverse-muted"
            >
              {intro}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
