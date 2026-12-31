import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import EditableText from './EditableText';
import logoImg from '../assets/logo.jpg';

export default function Footer() {
  const {
    brand,
    contactInfo,
    footerContent,
    editMode,
    updateContentField,
  } = useData();

  const cleanPhone = (contactInfo.phone || '+917559903413').replace(/\s+/g, '');
  const logoSrc = brand.logoUrl?.trim() || logoImg;
  const navLinks = Array.isArray(footerContent?.navLinks) ? footerContent.navLinks : [];
  const deliveryWindows = Array.isArray(footerContent?.deliveryWindows)
    ? footerContent.deliveryWindows
    : [];

  return (
    <footer data-font-section="footer" className="bg-board text-board-type">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10 md:pt-20 md:pb-12">
        {/* Mast wordmark */}
        <div className="border-b border-board-type/15 pb-10 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <Link
            to="/"
            onClick={(e) => {
              if (editMode) e.preventDefault();
            }}
            className="flex items-center gap-4"
            aria-label={`${brand.name || 'FitFuel Nutrition'} Home`}
          >
            <img
              src={logoSrc}
              alt={brand.name || 'FitFuel Nutrition'}
              className="h-12 w-12 object-cover rounded-[8px]"
              width="48"
              height="48"
            />
            <span className="font-display font-semibold text-3xl sm:text-5xl tracking-tight text-board-type leading-none">
              <EditableText
                label="Brand Full Name"
                value={brand.name || 'FitFuel Nutrition'}
                onSave={(val) => updateContentField('brand', 'name', val)}
              />
            </span>
          </Link>
          <p className="text-sm text-board-type/75 max-w-xs leading-relaxed">
            <EditableText
              label="Footer Tagline"
              value={footerContent?.tagline}
              multiline
              onSave={(val) => updateContentField('footer', 'tagline', val)}
            />
          </p>
        </div>

        {/* Clean index columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          <div>
            <h3 className="text-sm font-medium text-board-type/60 mb-4">
              <EditableText
                label="Footer Navigation Heading"
                value={footerContent?.navHeading || 'Navigation'}
                onSave={(val) => updateContentField('footer', 'navHeading', val)}
              />
            </h3>
            <ul className="space-y-2 text-sm">
              {navLinks.map((item, idx) => (
                <li key={`${item.to}-${idx}`} className="flex items-center gap-2">
                  <Link
                    to={item.to}
                    className="text-board-type/85 hover:text-board-type transition-colors"
                  >
                    {item.label}
                  </Link>
                  {editMode && (
                    <EditableText
                      label={`Footer Link ${idx + 1} Label`}
                      value={item.label}
                      onSave={(val) =>
                        updateContentField('footer', ['navLinks', idx, 'label'], val)
                      }
                    >
                      <span
                        className="inline-flex items-center justify-center w-4 h-4 rounded-pill bg-board-type/15 text-board-type hover:bg-warm hover:text-obsidian text-[9px] font-bold transition-colors"
                        title={`Rename "${item.label}"`}
                      >
                        ✎
                      </span>
                    </EditableText>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-board-type/60 mb-4">
              <EditableText
                label="Footer Contact Heading"
                value={footerContent?.contactHeading || 'Contact'}
                onSave={(val) => updateContentField('footer', 'contactHeading', val)}
              />
            </h3>
            <ul className="space-y-2.5 text-sm text-board-type/85">
              <li>
                <a
                  href={`tel:${cleanPhone}`}
                  onClick={(e) => {
                    if (editMode) e.preventDefault();
                  }}
                  className="fig-mono hover:text-board-type transition-colors"
                >
                  <EditableText
                    label="Phone Number"
                    value={contactInfo.phone}
                    onSave={(val) => updateContentField('contact', 'phone', val)}
                  />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contactInfo.email}`}
                  onClick={(e) => {
                    if (editMode) e.preventDefault();
                  }}
                  className="hover:text-board-type transition-colors break-all"
                >
                  <EditableText
                    label="Email Address"
                    value={contactInfo.email}
                    onSave={(val) => updateContentField('contact', 'email', val)}
                  />
                </a>
              </li>
              <li className="text-board-type/70 max-w-xs leading-relaxed">
                <EditableText
                  label="Kitchen Address"
                  value={contactInfo.address}
                  multiline
                  onSave={(val) => updateContentField('contact', 'address', val)}
                />
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-board-type/60 mb-4">
              <EditableText
                label="Footer Delivery Heading"
                value={footerContent?.deliveryHeading || 'Delivery windows'}
                onSave={(val) => updateContentField('footer', 'deliveryHeading', val)}
              />
            </h3>
            <dl className="space-y-2 text-sm text-board-type/85">
              {deliveryWindows.map((win, idx) => (
                <div
                  key={`${win.label}-${idx}`}
                  className={`flex justify-between gap-4 ${
                    idx < deliveryWindows.length - 1 ? 'border-b border-board-type/10 pb-2' : ''
                  }`}
                >
                  <dt className="font-medium">
                    <EditableText
                      label={`Delivery Window ${idx + 1} Label`}
                      value={win.label}
                      onSave={(val) =>
                        updateContentField('footer', ['deliveryWindows', idx, 'label'], val)
                      }
                    />
                  </dt>
                  <dd className="fig-mono text-board-type/70">
                    <EditableText
                      label={`Delivery Window ${idx + 1} Time`}
                      value={win.time}
                      onSave={(val) =>
                        updateContentField('footer', ['deliveryWindows', idx, 'time'], val)
                      }
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Colophon line */}
        <div className="border-t border-board-type/15 mt-12 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-board-type/60">
          <p>
            <EditableText
              label="Footer Copyright"
              value={footerContent?.copyright}
              onSave={(val) => updateContentField('footer', 'copyright', val)}
            />
          </p>
          <p>
            <EditableText
              label="Footer Subtext"
              value={footerContent?.subtext}
              onSave={(val) => updateContentField('footer', 'subtext', val)}
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
