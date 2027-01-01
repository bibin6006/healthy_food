import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import EditableText from './EditableText';
import logoImg from '../assets/logo.jpg';

function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const {
    brand,
    contactInfo,
    navContent,
    editMode,
    updateContentField,
  } = useData();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    if (mobileOpen) window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  const navLinks = Array.isArray(navContent?.links) ? navContent.links : [];
  const cleanPhone = (contactInfo.phone || '+917559903413').replace(/\s+/g, '');
  const logoSrc = brand.logoUrl?.trim() || logoImg;

  const linkClasses = ({ isActive }) =>
    `relative text-sm font-medium transition-colors py-1.5 px-3 rounded-pill whitespace-nowrap ${
      isActive
        ? 'bg-paper-2 text-primary font-semibold'
        : 'text-ink-2 hover:text-primary hover:bg-paper-2/60'
    }`;

  return (
    <>
      <nav
        data-font-section="navbar"
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-200 ${
          isHome && !scrolled
            ? 'bg-card/55 backdrop-blur-md border-b border-card/40'
            : scrolled
              ? 'bg-card border-b border-rule shadow-card'
              : 'bg-card border-b border-rule/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand wordmark */}
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0"
              aria-label={`${brand.name || 'FitFuel Nutrition'} Home`}
            >
              <img
                src={logoSrc}
                alt={brand.name || 'FitFuel Nutrition'}
                className="h-9 w-9 object-cover rounded-[10px]"
                width="36"
                height="36"
              />
              <div>
                <span className="text-lg font-display font-bold text-ink tracking-tight leading-none block">
                  <EditableText
                    label="Header Brand Name"
                    value={brand.shortName || 'FitFuel'}
                    onSave={(val) => updateContentField('brand', 'shortName', val)}
                  />
                </span>
                <span className="text-[11px] font-medium text-primary leading-tight block">
                  <EditableText
                    label="Header Location"
                    value={brand.location || 'Pala, Kerala'}
                    onSave={(val) => updateContentField('brand', 'location', val)}
                  />
                </span>
              </div>
            </Link>

            {/* Desktop navigation */}
            <div className="hidden lg:flex items-center gap-1.5">
              {navLinks.map((link, idx) => (
                <div key={`${link.path}-${idx}`} className="inline-flex items-center">
                  <NavLink
                    to={link.path}
                    end={link.path === '/'}
                    className={linkClasses}
                  >
                    {link.label}
                  </NavLink>
                  {editMode && (
                    <EditableText
                      label={`Nav Link ${idx + 1} Label`}
                      value={link.label}
                      onSave={(val) => updateContentField('nav', ['links', idx, 'label'], val)}
                    >
                      <span
                        className="ml-0.5 inline-flex items-center justify-center w-5 h-5 rounded-pill bg-primary/15 text-primary hover:bg-primary hover:text-accent-ink text-[10px] font-bold transition-colors"
                        title={`Rename "${link.label}"`}
                      >
                        ✎
                      </span>
                    </EditableText>
                  )}
                </div>
              ))}
            </div>

            {/* Action CTA */}
            <div className="hidden md:flex items-center gap-2.5">
              <a
                href={`tel:${cleanPhone}`}
                onClick={(e) => {
                  if (editMode) e.preventDefault();
                }}
                className="btn-ink text-xs !min-h-[40px] !px-5"
              >
                <EditableText
                  label="Header Button Label"
                  value={navContent?.ctaLabel || 'Call kitchen'}
                  onSave={(val) => updateContentField('nav', 'ctaLabel', val)}
                />
              </a>
            </div>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[12px] text-ink hover:bg-paper-2 focus:outline-none cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 bg-board/45 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMobile}
        aria-hidden="true"
      />

      {/* Mobile slide-in sheet */}
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-72 bg-card border-l border-rule shadow-elevated transform transition-transform duration-200 ease-out lg:hidden flex flex-col justify-between ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-5 h-16 border-b border-rule">
            <div className="flex items-center gap-2">
              <img
                src={logoSrc}
                alt={brand.name || 'FitFuel Nutrition'}
                className="h-8 w-8 object-cover rounded-[8px]"
                width="32"
                height="32"
              />
              <span className="text-base font-display font-bold text-ink">
                {brand.name || 'FitFuel Nutrition'}
              </span>
            </div>
            <button
              type="button"
              onClick={closeMobile}
              className="p-1.5 rounded-[8px] text-muted hover:text-ink cursor-pointer"
              aria-label="Close menu"
            >
              ×
            </button>
          </div>

          <nav className="flex flex-col gap-1 px-3 py-4">
            {navLinks.map((link, idx) => (
              <NavLink
                key={`mobile-${link.path}-${idx}`}
                to={link.path}
                end={link.path === '/'}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-[12px] text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-paper-2 text-primary font-semibold'
                      : 'text-ink hover:bg-paper-2/60'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-5 border-t border-rule bg-paper-2/50 space-y-2.5">
          <Link
            to="/custom-plan"
            onClick={closeMobile}
            className="btn-card w-full text-xs !min-h-[44px]"
          >
            Design custom plan
          </Link>
          <a href={`tel:${cleanPhone}`} className="btn-ink w-full text-xs !min-h-[44px]">
            Call {contactInfo.phone}
          </a>
        </div>
      </aside>

      {!isHome && <div className="h-16" />}
    </>
  );
}

export default Navbar;
