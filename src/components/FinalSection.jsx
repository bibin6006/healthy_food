import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FINAL_FRAME_URL } from '../config/frameSequence';
import { useData } from '../context/DataContext';
import EditableText from './EditableText';

export default function FinalSection() {
  const {
    contactInfo,
    faqs,
    siteContent,
    editMode,
    updateContentField,
    updateContentSection,
  } = useData();
  const [openIdx, setOpenIdx] = useState(0);
  const home = siteContent.home || {};
  const cleanPhone = (contactInfo.phone || '+917559903413').replace(/\s+/g, '');

  const handleAddFaq = () => {
    const next = [
      ...faqs,
      {
        question: 'New question here?',
        answer: 'Click to edit this answer.',
      },
    ];
    updateContentSection('faqs', next);
    setOpenIdx(next.length - 1);
  };

  const handleDeleteFaq = (idx) => {
    if (!window.confirm('Delete this FAQ?')) return;
    const next = faqs.filter((_, i) => i !== idx);
    updateContentSection('faqs', next);
  };

  return (
    <>
      {/* Interactive FAQ section */}
      <section data-font-section="faq" className="bg-paper py-20 md:py-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className="font-display font-bold text-ink text-section text-center tracking-tight mb-3 mx-auto">
            <EditableText
              label="FAQ Section Heading"
              value={home.faqHeading}
              onSave={(val) => updateContentField('home', 'faqHeading', val)}
            />
          </h2>
          <p className="text-sm text-muted text-center mb-10">
            <EditableText
              label="FAQ Section Subtitle"
              value={home.faqSubtitle}
              onSave={(val) => updateContentField('home', 'faqSubtitle', val)}
            />
          </p>
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = editMode ? true : openIdx === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-card border transition-colors bg-card ${
                    isOpen ? 'border-primary shadow-card' : 'border-rule hover:border-rule-2'
                  }`}
                >
                  <div className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left text-sm sm:text-base font-semibold text-ink">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <EditableText
                        label={`FAQ ${idx + 1} Question`}
                        value={faq.question}
                        onSave={(val) => updateContentField('faqs', [idx, 'question'], val)}
                      />
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      {editMode && (
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(idx)}
                          className="text-[11px] font-medium text-error border border-error/30 px-2 py-0.5 rounded-pill hover:bg-error/10 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                        className={`h-9 w-9 rounded-pill flex items-center justify-center text-base font-bold transition-colors cursor-pointer ${
                          isOpen ? 'bg-primary text-accent-ink' : 'bg-paper-2 text-primary'
                        }`}
                        aria-label={isOpen ? 'Collapse FAQ' : 'Expand FAQ'}
                      >
                        {isOpen ? '−' : '+'}
                      </button>
                    </div>
                  </div>
                  {isOpen && (
                    <p className="px-6 pb-5 text-sm text-ink-2 leading-relaxed border-t border-rule pt-3">
                      <EditableText
                        label={`FAQ ${idx + 1} Answer`}
                        value={faq.answer}
                        multiline
                        onSave={(val) => updateContentField('faqs', [idx, 'answer'], val)}
                      />
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {editMode && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={handleAddFaq}
                className="px-4 py-2 rounded-pill border border-dashed border-primary text-primary text-xs font-semibold hover:bg-primary/10 cursor-pointer"
              >
                + Add new FAQ
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Deep emerald closing CTA band */}
      <section data-font-section="closing" className="bg-board text-board-type border-t border-board-type/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <span className="inline-block bg-warm text-obsidian text-xs font-bold px-3.5 py-1 rounded-pill mb-4">
              <EditableText
                label="Closing Section Badge"
                value={home.closingBadge}
                onSave={(val) => updateContentField('home', 'closingBadge', val)}
              />
            </span>
            <h2 className="font-display font-bold text-board-type text-display-s leading-tight tracking-tight">
              <EditableText
                label="Closing Section Heading"
                value={home.closingHeading}
                onSave={(val) => updateContentField('home', 'closingHeading', val)}
              />
            </h2>
            <p className="text-sm text-board-type/80 leading-relaxed mt-4 max-w-md">
              <EditableText
                label="Closing Section Body"
                value={home.closingBody}
                multiline
                onSave={(val) => updateContentField('home', 'closingBody', val)}
              />
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/custom-plan"
                onClick={(e) => {
                  if (editMode) e.preventDefault();
                }}
                className="inline-flex items-center justify-center min-h-[48px] px-7 rounded-pill bg-warm hover:bg-warm-dark text-obsidian font-bold text-sm transition-colors shadow-card"
              >
                <EditableText
                  label="Closing Primary Button"
                  value={home.closingPrimaryCta}
                  onSave={(val) => updateContentField('home', 'closingPrimaryCta', val)}
                />
              </Link>
              <a
                href={`tel:${cleanPhone}`}
                onClick={(e) => {
                  if (editMode) e.preventDefault();
                }}
                className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-pill border border-board-type/35 hover:border-board-type text-board-type text-sm font-semibold transition-colors"
              >
                <EditableText
                  label="Closing Call Prefix"
                  value={home.closingSecondaryPrefix || 'Call'}
                  onSave={(val) => updateContentField('home', 'closingSecondaryPrefix', val)}
                />{' '}
                <EditableText
                  label="Phone Number"
                  value={contactInfo.phone}
                  onSave={(val) => updateContentField('contact', 'phone', val)}
                />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0">
            <div className="rounded-card overflow-hidden border border-board-type/15 shadow-elevated bg-cyclorama">
              <img
                src={FINAL_FRAME_URL}
                alt="Completed FitFuel Nutrition meal box sealed with clear cover and white branded sleeve"
                width="1280"
                height="720"
                className="w-full h-auto aspect-[16/9] object-cover block"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
