import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import EditableText from '../components/EditableText';

const ValueIcon = ({ name }) => {
  if (name === 'leaf') {
    return (
      <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    );
  }
  if (name === 'lab') {
    return (
      <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
        <path d="M8.5 2h7" />
        <path d="M7 16h10" />
      </svg>
    );
  }
  if (name === 'community') {
    return (
      <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
      <path d="M11 19h8.2a1.8 1.8 0 0 0 1.7-1.2 1.8 1.8 0 0 0-.4-2l-3.5-3.8" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
};

export default function About() {
  const { siteContent, editMode, updateContentField } = useData();
  const about = siteContent.about || {};
  const storyParagraphs = Array.isArray(about.storyParagraphs) ? about.storyParagraphs : [];
  const values = Array.isArray(about.values) ? about.values : [];
  const whyPoints = Array.isArray(about.whyPoints) ? about.whyPoints : [];

  return (
    <div data-font-section="about" className="bg-paper text-ink">
      {/* Hero */}
      <section className="bg-card border-b border-rule py-16 text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <nav className="text-xs text-muted mb-4 flex justify-center items-center gap-2">
            <Link to="/" className="hover:text-accent transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-medium">
              <EditableText
                label="About Breadcrumb"
                value={about.breadcrumb}
                onSave={(val) => updateContentField('about', 'breadcrumb', val)}
              />
            </span>
          </nav>
          <span className="inline-block text-xs font-semibold text-accent border border-rule-2 rounded-pill px-3 py-1 mb-3">
            <EditableText
              label="About Badge"
              value={about.badge}
              onSave={(val) => updateContentField('about', 'badge', val)}
            />
          </span>
          <h1 className="text-display-s sm:text-display font-display font-semibold text-ink tracking-tight mb-4 mx-auto">
            <EditableText
              label="About Hero Title"
              value={about.heroTitle}
              onSave={(val) => updateContentField('about', 'heroTitle', val)}
            />
          </h1>
          <p className="lead text-muted max-w-2xl mx-auto">
            <EditableText
              label="About Hero Subtitle"
              value={about.heroSubtitle}
              multiline
              onSave={(val) => updateContentField('about', 'heroSubtitle', val)}
            />
          </p>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-16 md:py-20 border-b border-rule">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs font-semibold text-accent mb-2 block">
                <EditableText
                  label="Story Eyebrow"
                  value={about.storyEyebrow}
                  onSave={(val) => updateContentField('about', 'storyEyebrow', val)}
                />
              </span>
              <h2 className="text-section font-display font-semibold text-ink mb-6">
                <EditableText
                  label="Story Heading"
                  value={about.storyHeading}
                  onSave={(val) => updateContentField('about', 'storyHeading', val)}
                />
              </h2>
              <div className="space-y-4 text-sm text-muted leading-relaxed">
                {storyParagraphs.map((para, idx) => (
                  <p key={idx}>
                    <EditableText
                      label={`Story Paragraph ${idx + 1}`}
                      value={para}
                      multiline
                      onSave={(val) =>
                        updateContentField('about', ['storyParagraphs', idx], val)
                      }
                    />
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-card overflow-hidden border border-rule bg-card relative">
              <img
                src={about.storyImage}
                alt="Cloud kitchen prep station with fresh organic ingredients"
                className="w-full h-80 object-cover"
                loading="lazy"
              />
              {editMode && (
                <div className="p-2.5 bg-card/95 border-t border-rule text-xs text-center">
                  <EditableText
                    label="Story Image URL"
                    value={about.storyImage}
                    onSave={(val) => updateContentField('about', 'storyImage', val)}
                  >
                    <span className="text-primary font-semibold">✎ Change story image URL</span>
                  </EditableText>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-20 bg-paper-2 border-b border-rule">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-10 sm:mb-12 text-center">
            <h2 className="font-display text-section font-semibold mb-3 text-ink mx-auto">
              <EditableText
                label="Values Heading"
                value={about.valuesHeading}
                onSave={(val) => updateContentField('about', 'valuesHeading', val)}
              />
            </h2>
            <div className="h-0.5 w-10 bg-accent rounded-pill mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-muted max-w-xl mx-auto">
              <EditableText
                label="Values Subtitle"
                value={about.valuesSubtitle}
                multiline
                onSave={(val) => updateContentField('about', 'valuesSubtitle', val)}
              />
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {values.map((v, index) => (
              <div
                key={index}
                className="bg-card rounded-card border border-rule p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-pill bg-paper border border-rule flex items-center justify-center mb-4">
                    <ValueIcon name={v.iconName} />
                  </div>
                  <h3 className="text-base font-display font-semibold text-ink mb-2">
                    <EditableText
                      label={`Value ${index + 1} Title`}
                      value={v.title}
                      onSave={(val) =>
                        updateContentField('about', ['values', index, 'title'], val)
                      }
                    />
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    <EditableText
                      label={`Value ${index + 1} Description`}
                      value={v.description}
                      multiline
                      onSave={(val) =>
                        updateContentField('about', ['values', index, 'description'], val)
                      }
                    />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-20 border-b border-rule">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10 sm:mb-12 text-center">
            <h2 className="font-display text-section font-semibold mb-3 text-ink mx-auto">
              <EditableText
                label="Why Us Heading"
                value={about.whyHeading}
                onSave={(val) => updateContentField('about', 'whyHeading', val)}
              />
            </h2>
            <div className="h-0.5 w-10 bg-accent rounded-pill mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-muted max-w-xl mx-auto">
              <EditableText
                label="Why Us Subtitle"
                value={about.whySubtitle}
                multiline
                onSave={(val) => updateContentField('about', 'whySubtitle', val)}
              />
            </p>
          </div>

          <div className="mt-10 space-y-3.5">
            {whyPoints.map((point, index) => (
              <div
                key={index}
                className="flex items-start justify-between gap-3.5 bg-card rounded-control p-4 border border-rule"
              >
                <div className="flex items-start gap-3.5 flex-1">
                  <div className="w-6 h-6 rounded-pill bg-accent/10 text-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <p className="text-sm text-ink leading-relaxed font-medium flex-1">
                    <EditableText
                      label={`Trust Point ${index + 1}`}
                      value={point}
                      onSave={(val) =>
                        updateContentField('about', ['whyPoints', index], val)
                      }
                    />
                  </p>
                </div>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = whyPoints.filter((_, i) => i !== index);
                      updateContentField('about', 'whyPoints', next);
                    }}
                    className="text-[11px] text-error hover:underline shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {editMode && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() =>
                  updateContentField('about', 'whyPoints', [
                    ...whyPoints,
                    'New quality commitment point',
                  ])
                }
                className="px-4 py-1.5 rounded-pill border border-dashed border-primary text-primary text-xs font-semibold hover:bg-primary/10 cursor-pointer"
              >
                + Add point
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-card text-center">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-section font-display font-semibold text-ink mb-3 mx-auto">
            <EditableText
              label="About CTA Heading"
              value={about.ctaHeading}
              onSave={(val) => updateContentField('about', 'ctaHeading', val)}
            />
          </h2>
          <p className="lead text-muted mx-auto mb-8">
            <EditableText
              label="About CTA Subtitle"
              value={about.ctaSubtitle}
              multiline
              onSave={(val) => updateContentField('about', 'ctaSubtitle', val)}
            />
          </p>
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
            <Link
              to="/custom-plan"
              onClick={(e) => {
                if (editMode) e.preventDefault();
              }}
              className="bg-accent hover:bg-primary-dark text-accent-ink font-medium text-xs px-8 py-3.5 rounded-pill transition-colors shadow-sm"
            >
              <EditableText
                label="About Primary CTA"
                value={about.ctaPrimaryLabel}
                onSave={(val) => updateContentField('about', 'ctaPrimaryLabel', val)}
              />
            </Link>
            <Link
              to="/contact"
              onClick={(e) => {
                if (editMode) e.preventDefault();
              }}
              className="border border-rule-2 hover:border-accent text-ink hover:text-accent font-medium text-xs px-8 py-3.5 rounded-pill transition-colors bg-paper"
            >
              <EditableText
                label="About Secondary CTA"
                value={about.ctaSecondaryLabel}
                onSave={(val) => updateContentField('about', 'ctaSecondaryLabel', val)}
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
