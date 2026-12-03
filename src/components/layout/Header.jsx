/**
 * The strip above the bar scrolls away and only the bar sticks, so the header
 * height token counts the bar alone.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, ClipboardList, MapPin, Phone, Wrench } from 'lucide-react';
import {
  addressLine,
  company,
  hasAddress,
  phoneHref,
} from '../../constants/company/CompanyConstants';
import { services } from '../../constants/services/ServiceConstants';
import { partCategories } from '../../constants/parts/PartCategoryConstants';
import { useQuote } from '../../context/quotes/QuoteContext';
import Wordmark from './Wordmark';
import { iconSize } from '../../utils/icons/IconSizeUtility';

const primary = [
  { key: 'services', label: 'Services' },
  { key: 'parts', label: 'Parts' },
];

const flat = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

// Built once, not per render. The services menu drops the entry for Parts,
// which has its own button in the bar.
const serviceMenu = services.filter((service) => service.slug !== 'parts');
const serviceLinks = serviceMenu.map((service) => ({
  to: `/services#${service.slug}`,
  label: service.name,
}));
const partLinks = partCategories.map((category) => ({
  to: `/parts#${category.slug}`,
  label: category.name,
}));

const desktopLink = ({ isActive }) =>
  `relative py-1 font-display text-sm font-bold tracking-wide transition-colors duration-fast ` +
  `after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-accent-inverse ` +
  `after:content-[''] after:transition-transform after:duration-base after:ease-quart-out ${
    isActive
      ? 'text-ink-inverse after:scale-x-100'
      : 'text-ink-inverse-muted after:scale-x-0 hover:text-ink-inverse'
  }`;

const triggerClass = (open) =>
  `relative flex items-center gap-1 py-1 font-display text-sm font-bold tracking-wide transition-colors duration-fast ` +
  `after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-accent-inverse ` +
  `after:content-[''] after:transition-transform after:duration-base after:ease-quart-out ${
    open
      ? 'text-ink-inverse after:scale-x-100'
      : 'text-ink-inverse-muted after:scale-x-0 hover:text-ink-inverse'
  }`;

const mobileLink = ({ isActive }) =>
  `drop-in relative flex items-center py-4 pl-3 font-display font-bold transition-colors duration-fast ` +
  `before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-md before:bg-accent-inverse ` +
  `before:content-[''] before:transition-opacity before:duration-fast ${
    isActive ? 'text-ink-inverse before:opacity-100' : 'text-ink-inverse-muted before:opacity-0'
  }`;

const menuLine =
  'h-0.5 w-5 rounded-md bg-current transition-[transform,opacity] duration-base ease-quart-out';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openPanel, setOpenPanel] = useState(null);
  const { count } = useQuote();
  const toggleRef = useRef(null);
  const closeMobile = () => setMobileOpen(false);
  const closePanel = () => setOpenPanel(null);
  useEffect(() => {
    if (!openPanel && !mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      closePanel();
      setMobileOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openPanel, mobileOpen]);

  return (
    <>
      <UtilityBar />

      {/* Height sits on the bar so the hairline stays inside --header-height. */}
      <header className="sticky top-0 z-sticky-nav h-header border-b border-line-inverse bg-[color:var(--surface-inverse)] text-ink-inverse">
        <div className="container-page flex h-full items-center justify-between gap-6">
          <Link to="/" className="min-w-0" aria-label={`${company.name} Home`}>
            <Wordmark compact tone="light" />
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {primary.map((item) => (
              <NavPanel
                key={item.key}
                label={item.label}
                open={openPanel === item.key}
                onOpen={() => setOpenPanel(item.key)}
                // Closes this panel only, so a close still pending from the
                // panel the pointer just left cannot shut the one it moved to.
                onClose={() => setOpenPanel((current) => (current === item.key ? null : current))}
              >
                {item.key === 'services' ? (
                  <ServicesPanel onNavigate={closePanel} />
                ) : (
                  <PartsPanel onNavigate={closePanel} count={count} />
                )}
              </NavPanel>
            ))}
            {flat.map((link) => (
              <NavLink key={link.to} to={link.to} className={desktopLink}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/quote"
              onClick={closeMobile}
              className="btn btn-md btn-primary relative whitespace-nowrap"
            >
              <ClipboardList size={iconSize.text} aria-hidden="true" />
              {/* Visually hidden, not removed, below the small breakpoint: the icon is
                  decorative, so the link needs this text for its name. nowrap is
                  restated because returning to the flow resets wrapping. */}
              <span className="sr-only sm:not-sr-only sm:inline sm:whitespace-nowrap">
                Quote List
              </span>
              {count > 0 && (
                <span
                  key={count}
                  className="pop-in absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded bg-accent px-2 text-xs font-bold tabular-nums text-accent-ink"
                  aria-label={`${count} parts on the quote list`}
                >
                  {count}
                </span>
              )}
            </Link>

            <button
              type="button"
              ref={toggleRef}
              onClick={() => setMobileOpen((current) => !current)}
              className="icon-btn text-ink-inverse-muted hover:bg-white/10 hover:text-ink-inverse md:hidden"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close Menu' : 'Open Menu'}
            >
              <span
                className="flex h-5 w-5 flex-col items-center justify-center gap-1"
                aria-hidden="true"
              >
                <span className={`${menuLine} ${mobileOpen ? 'translate-y-1.5 rotate-45' : ''}`} />
                <span className={`${menuLine} ${mobileOpen ? 'scale-x-0 opacity-0' : ''}`} />
                <span
                  className={`${menuLine} ${mobileOpen ? '-translate-y-1.5 -rotate-45' : ''}`}
                />
              </span>
            </button>
          </div>
        </div>

        {openPanel && (
          <button
            type="button"
            tabIndex={-1}
            onClick={closePanel}
            aria-hidden="true"
            className="fade-in fixed inset-0 top-header z-behind hidden bg-overlay active:transform-none md:block"
          />
        )}

        {mobileOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              onClick={closeMobile}
              aria-hidden="true"
              className="fade-in fixed inset-0 z-behind bg-overlay active:transform-none md:hidden"
            />
            {/* Scrolls inside itself so long lists stay reachable on short screens;
                overscroll containment keeps the page behind from moving. */}
            <nav
              className="drop-in relative max-h-[calc(100dvh-var(--header-height))] overflow-y-auto overscroll-contain shadow-card-hover md:hidden"
              aria-label="Main"
            >
              <div className="container-page flex flex-col py-2">
                <MobileGroup title="Services" items={serviceLinks} onNavigate={closeMobile} />
                <MobileGroup title="Parts" items={partLinks} onNavigate={closeMobile} />
                {flat.map((link) => (
                  <NavLink key={link.to} to={link.to} onClick={closeMobile} className={mobileLink}>
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </nav>
          </>
        )}
      </header>
    </>
  );
}

/** Each item shows only when its value in `company` is set; no values, no strip. */
function UtilityBar() {
  if (!company.phone && !company.email.sales && !hasAddress) return null;

  return (
    <div className="utility-bar">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {company.phone && (
            <a href={phoneHref}>
              <Phone size={iconSize.chrome} aria-hidden="true" />
              {company.phone}
            </a>
          )}
          <a href={`mailto:${company.email.sales}`}>{company.email.sales}</a>
        </div>
        {hasAddress && (
          <p className="flex items-center gap-2">
            <MapPin size={iconSize.chrome} aria-hidden="true" />
            {addressLine}
          </p>
        )}
      </div>
    </div>
  );
}

/** Grace period before closing, so a curved pointer path to the panel doesn't shut it. */
const CLOSE_DELAY_MS = 200;

function NavPanel({ label, open, onOpen, onClose, children }) {
  const triggerRef = useRef(null);
  const closeTimer = useRef(null);
  const cancelClose = () => clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(onClose, CLOSE_DELAY_MS);
  };
  useEffect(() => cancelClose, []);
  return (
    <div
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        onOpen();
      }}
      onMouseLeave={scheduleClose}
      onFocus={onOpen}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={triggerClass(open)}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => (open ? onClose() : onOpen())}
      >
        {label}
        <ChevronDown
          size={iconSize.chrome}
          aria-hidden="true"
          className={`transition-transform duration-fast ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        // Opaque rather than veiled: the panel covers a page of type with a
        // page of type, and anything showing through puts the two on top of
        // each other at the moment a visitor is reading to choose. The width
        // is capped against the viewport so a centred panel cannot run off
        // the screen at the narrow end of the desktop range. The space between
        // the trigger and the panel is padding on a wrapper rather than a
        // margin on the panel, so the pointer crossing it is still inside the
        // element that holds the panel open.
        <div className="absolute left-1/2 top-full z-dropdown w-[44rem] max-w-[calc(100vw-2.5rem)] -translate-x-1/2 pt-2">
          <div
            role="menu"
            className="drop-in rounded-lg border border-line-inverse bg-[color:var(--surface-inverse)] shadow-card-hover"
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

function PanelRows({ items, onNavigate }) {
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            onClick={onNavigate}
            className="flex flex-col gap-1 rounded-md px-3 py-2 transition-colors duration-fast hover:bg-white/5"
          >
            <span className="font-display text-sm font-bold text-ink-inverse">{item.label}</span>
            {item.blurb && (
              <span className="text-xs leading-snug text-ink-inverse-muted">{item.blurb}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PanelFeature({ eyebrow, title, body, children }) {
  return (
    <aside className="flex flex-col gap-4 border-t border-line-inverse pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
      <div className="flex flex-col gap-2">
        <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-accent-inverse">
          {eyebrow}
        </p>
        <p className="font-display text-base font-bold text-ink-inverse">{title}</p>
        <p className="text-xs leading-relaxed text-ink-inverse-muted">{body}</p>
      </div>
      {children}
    </aside>
  );
}

function ServicesPanel({ onNavigate }) {
  return (
    <div className="grid gap-6 p-5 md:grid-cols-[1.35fr_1fr]">
      <PanelRows
        items={serviceMenu.map((service) => ({
          to: `/services#${service.slug}`,
          label: service.name,
          blurb: service.summary,
        }))}
        onNavigate={onNavigate}
      />
      <PanelFeature
        eyebrow="Book a Visit"
        title="Get a technician out"
        body="Send the make, the model, and the symptom, and the likely parts come out on the truck."
      >
        <div className="flex flex-col gap-2">
          <Link
            to="/contact"
            onClick={onNavigate}
            className="btn btn-md btn-ghost-light w-full"
            role="menuitem"
          >
            <Wrench size={iconSize.text} aria-hidden="true" />
            Request Service
          </Link>
          {company.phone && (
            <a href={phoneHref} className="btn btn-md btn-ghost-light w-full" role="menuitem">
              <Phone size={iconSize.text} aria-hidden="true" />
              {company.phone}
            </a>
          )}
        </div>
      </PanelFeature>
    </div>
  );
}

function PartsPanel({ onNavigate, count }) {
  return (
    <div className="grid gap-6 p-5 md:grid-cols-[1.35fr_1fr]">
      <PanelRows
        items={partCategories.map((category) => ({
          to: `/parts#${category.slug}`,
          label: category.name,
          blurb: category.blurb,
        }))}
        onNavigate={onNavigate}
      />
      <PanelFeature
        eyebrow="Quote List"
        title={count > 0 ? `${count} on your list` : 'Collect, then send once'}
        body="Every part is priced against the make, model, and capacity of the scale it goes into."
      >
        <div className="flex flex-col gap-2">
          <Link
            to={count > 0 ? '/quote' : '/parts'}
            onClick={onNavigate}
            className="btn btn-md btn-ghost-light w-full"
            role="menuitem"
          >
            <ClipboardList size={iconSize.text} aria-hidden="true" />
            {count > 0 ? 'Review Quote List' : 'Browse All Parts'}
          </Link>
        </div>
      </PanelFeature>
    </div>
  );
}

function MobileGroup({ title, items, onNavigate }) {
  return (
    <div className="border-b border-line-inverse py-2">
      <div className="px-3 pb-1 pt-2 text-micro font-bold uppercase tracking-eyebrow text-ink-inverse-faint">
        {title}
      </div>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className="flex items-center py-3 pl-3 font-display text-sm font-bold text-ink-inverse-muted hover:text-ink-inverse"
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
