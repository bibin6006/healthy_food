import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import EditableText from './EditableText';

function TrustIcon({ icon }) {
  if (icon === 'truck') {
    return (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="1" y="6" width="14" height="10" rx="2" />
        <path d="M15 9h4l3 4v3h-7V9z" />
        <circle cx="5.5" cy="17.5" r="2" />
        <circle cx="17.5" cy="17.5" r="2" />
      </svg>
    );
  }
  if (icon === 'clipboard') {
    return (
      <svg viewBox="0 0 24 24" className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 2h6v4H9z" />
        <path d="M9 12h6M9 16h4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export default function PlansShowcaseSection() {
  const {
    plans,
    siteContent,
    editMode,
    updateContentField,
    updatePlan,
  } = useData();
  const [billing, setBilling] = useState('weekly');
  const home = siteContent.home || {};
  const trustItems = Array.isArray(home.trustItems) ? home.trustItems : [];
  const displayPlans = plans.filter((p) => p.id !== 'combo').slice(0, 3);

  return (
    <>
      <section
        data-font-section="plans"
        className="relative z-10 -mt-10 sm:-mt-14 bg-paper rounded-t-[28px] pt-14 pb-20 md:pt-20 md:pb-24 shadow-[0_-18px_40px_-24px_rgba(11,61,36,0.16)]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display font-bold text-ink text-section tracking-tight mx-auto">
              <EditableText
                label="Plans Section Heading"
                value={home.plansHeading}
                onSave={(val) => updateContentField('home', 'plansHeading', val)}
              />
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed mt-2">
              <EditableText
                label="Plans Section Subtitle"
                value={home.plansSubtitle}
                multiline
                onSave={(val) => updateContentField('home', 'plansSubtitle', val)}
              />
            </p>

            {/* Weekly / Monthly switch */}
            <div className="inline-flex items-center p-1 rounded-pill bg-paper-2 border border-rule mt-6">
              <button
                type="button"
                onClick={() => setBilling('weekly')}
                className={`interactive-pill min-h-[40px] px-5 py-2 rounded-pill text-xs font-semibold ${
                  billing === 'weekly' ? 'bg-primary text-accent-ink' : 'text-ink-2 hover:text-primary'
                }`}
              >
                <EditableText
                  label="Weekly Toggle Label"
                  value={home.weeklyLabel || 'Weekly'}
                  onSave={(val) => updateContentField('home', 'weeklyLabel', val)}
                />
              </button>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`interactive-pill min-h-[40px] px-5 py-2 rounded-pill text-xs font-semibold flex items-center gap-1.5 ${
                  billing === 'monthly' ? 'bg-primary text-accent-ink' : 'text-ink-2 hover:text-primary'
                }`}
              >
                <span>
                  <EditableText
                    label="Monthly Toggle Label"
                    value={home.monthlyLabel || 'Monthly'}
                    onSave={(val) => updateContentField('home', 'monthlyLabel', val)}
                  />
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-pill text-[10px] font-bold ${
                    billing === 'monthly' ? 'bg-warm text-obsidian' : 'bg-card text-primary'
                  }`}
                >
                  <EditableText
                    label="Save Badge"
                    value={home.saveBadge || 'Save'}
                    onSave={(val) => updateContentField('home', 'saveBadge', val)}
                  />
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8 items-stretch">
            {displayPlans.map((plan, idx) => {
              const price = billing === 'weekly' ? plan.pricing.weekly : plan.pricing.monthly;
              return (
                <article
                  key={plan.id}
                  className="stock-sheet p-7 sm:p-8 flex flex-col justify-between text-center h-full hover:-translate-y-1"
                >
                  <div>
                    <div className="mx-auto mb-6 max-w-[240px] rounded-[16px] overflow-hidden bg-paper-2 aspect-[4/3]">
                      <img
                        src={plan.image}
                        alt={plan.title}
                        width="480"
                        height="360"
                        className="w-full h-full object-cover block"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                      />
                    </div>

                    <h3 className="font-display font-bold text-ink text-xl sm:text-2xl tracking-tight">
                      <EditableText
                        label={`${plan.title} — Title`}
                        value={plan.title}
                        onSave={(val) => updatePlan(plan.id, { title: val })}
                      />
                    </h3>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed mt-2.5 max-w-xs mx-auto">
                      <EditableText
                        label={`${plan.title} — Short Description`}
                        value={plan.shortDescription}
                        multiline
                        onSave={(val) => updatePlan(plan.id, { shortDescription: val })}
                      />
                    </p>

                    <p className="fig-mono font-semibold text-primary text-lg mt-4">
                      ₹
                      <EditableText
                        label={`${plan.title} — ${billing === 'weekly' ? 'Weekly' : 'Monthly'} Price`}
                        value={String(price)}
                        onSave={(val) => {
                          const num = Number(String(val).replace(/[^0-9.]/g, '')) || 0;
                          updatePlan(plan.id, {
                            pricing: {
                              ...plan.pricing,
                              [billing]: num,
                            },
                          });
                        }}
                      />
                      <span className="text-xs font-sans font-normal text-muted">
                        /{billing === 'weekly' ? 'week' : 'month'}
                      </span>
                    </p>
                    {billing === 'monthly' && (plan.pricing.weekly * 4 - plan.pricing.monthly) > 0 && (
                      <p className="inline-block mt-1.5 text-[11px] font-semibold text-primary bg-paper-2 border border-rule px-2.5 py-0.5 rounded-pill">
                        Save ₹{plan.pricing.weekly * 4 - plan.pricing.monthly}/mo
                      </p>
                    )}

                    <ul className="mt-5 space-y-2.5 text-left max-w-[240px] mx-auto">
                      {(plan.benefits || []).slice(0, 3).map((benefit, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-2">
                          <span className="mt-0.5 h-4 w-4 rounded-pill bg-paper-2 text-primary flex items-center justify-center shrink-0">
                            <svg viewBox="0 0 16 16" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                            </svg>
                          </span>
                          <span>
                            <EditableText
                              label={`${plan.title} — Benefit ${bIdx + 1}`}
                              value={benefit}
                              onSave={(val) => {
                                const next = [...(plan.benefits || [])];
                                next[bIdx] = val;
                                updatePlan(plan.id, { benefits: next });
                              }}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-1">
                    <Link
                      to={`/${plan.slug}`}
                      onClick={(e) => {
                        if (editMode) e.preventDefault();
                      }}
                      className="btn-ink text-xs sm:text-sm !min-h-[42px] !px-6"
                    >
                      <EditableText
                        label="View Plan Button Label"
                        value={home.viewPlanCta || 'View Plan'}
                        onSave={(val) => updateContentField('home', 'viewPlanCta', val)}
                      />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean 3-column benefit strip directly beneath plans */}
      <section data-font-section="trust" className="bg-paper-2 border-y border-rule py-14 md:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          {trustItems.map((item, idx) => (
            <div key={idx} className="flex items-start gap-4">
              <div className="shrink-0 mt-0.5">
                <TrustIcon icon={item.icon} />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink text-lg tracking-tight">
                  <EditableText
                    label={`Trust Item ${idx + 1} Title`}
                    value={item.title}
                    onSave={(val) =>
                      updateContentField('home', ['trustItems', idx, 'title'], val)
                    }
                  />
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed mt-1.5">
                  <EditableText
                    label={`Trust Item ${idx + 1} Description`}
                    value={item.description}
                    multiline
                    onSave={(val) =>
                      updateContentField('home', ['trustItems', idx, 'description'], val)
                    }
                  />
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
