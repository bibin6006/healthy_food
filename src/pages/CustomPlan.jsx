import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import EditableText from '../components/EditableText';

export default function CustomPlan() {
  const {
    addInquiry,
    contactInfo,
    brand,
    siteContent,
    updateContentField,
  } = useData();
  const page = siteContent.customPlanPage || {};

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    height: '',
    weight: '',
    goal: 'Weight Loss',
    customGoal: '',
    foodPreference: 'Non-Vegetarian',
    customFoodPreference: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState('');

  const goalOptions = [
    { id: 'Weight Loss', label: 'Weight Loss', description: 'Calorie deficit with high satiety' },
    { id: 'Muscle Gain', label: 'Muscle Gain', description: 'High-protein meals for lean mass' },
    { id: 'Maintain Weight', label: 'Maintain Weight', description: 'Balanced energy and macronutrients' },
    { id: 'General Wellness', label: 'General Wellness', description: 'Clean, wholesome everyday meals' },
    { id: 'Custom', label: 'Custom Goal', description: 'Specify your own fitness target' },
  ];

  const foodOptions = [
    { id: 'Vegetarian', label: 'Vegetarian' },
    { id: 'Non-Vegetarian', label: 'Non-Vegetarian' },
    { id: 'Eggetarian', label: 'Eggetarian' },
    { id: 'Vegan', label: 'Vegan' },
    { id: 'High-Protein', label: 'High-Protein Focus' },
    { id: 'Keto / Low-Carb', label: 'Keto or Low-Carb' },
    { id: 'Custom', label: 'Custom Preferences' },
  ];

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Please provide your full name.';
    if (!formData.age || Number(String(formData.age).replace(/[^0-9]/g, '')) <= 0) {
      nextErrors.age = 'Please enter a valid age.';
    }
    if (!formData.height.trim()) nextErrors.height = 'Please enter your height (e.g. 175 cm or 5 ft 8 in).';
    if (!formData.weight || Number(String(formData.weight).replace(/[^0-9.]/g, '')) <= 0) {
      nextErrors.weight = 'Please enter your weight in kg (e.g. 70).';
    }
    if (formData.goal === 'Custom' && !formData.customGoal.trim()) {
      nextErrors.customGoal = 'Please specify your custom goal.';
    }
    if (formData.foodPreference === 'Custom' && !formData.customFoodPreference.trim()) {
      nextErrors.customFoodPreference = 'Please describe your food preference.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const formEl = document.getElementById('custom-plan-form');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    setErrors({});

    const finalGoal = formData.goal === 'Custom' ? formData.customGoal.trim() : formData.goal;
    const finalPreference =
      formData.foodPreference === 'Custom'
        ? formData.customFoodPreference.trim()
        : formData.foodPreference;

    const cleanHeight = formData.height.trim();
    const cleanWeight = formData.weight.trim().toLowerCase().includes('kg')
      ? formData.weight.trim()
      : `${formData.weight.trim()} kg`;

    const lines = [
      `*${(brand.name || 'FITFUEL NUTRITION').toUpperCase()}: CUSTOM PLAN REQUEST*`,
      '----------------------------------------',
      '*Customer Information:*',
      `• Name: ${formData.name.trim()}`,
      `• Age: ${formData.age} years`,
      `• Height: ${cleanHeight}`,
      `• Weight: ${cleanWeight}`,
      '',
      '*Health & Nutrition Goals:*',
      `• Primary Goal: ${finalGoal}`,
      `• Food Preference: ${finalPreference}`,
      '',
      '*Additional Information / Requirements:*',
      formData.message.trim() ? `• ${formData.message.trim()}` : '• None provided',
      '----------------------------------------',
      `_Submitted via ${brand.name || 'FitFuel Nutrition'} Custom Plan Builder_`,
    ];

    const messageText = lines.join('\n');
    const cleanNumber = (contactInfo.whatsapp || '919072743223').replace(/[^0-9]/g, '');
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(messageText)}`;

    // Save to Supabase database
    await addInquiry({
      type: 'custom_plan',
      name: formData.name.trim(),
      phone: contactInfo.phone || '',
      age: formData.age,
      height: cleanHeight,
      weight: cleanWeight,
      goal: finalGoal,
      foodPreference: finalPreference,
      message: formData.message.trim(),
    });

    setRedirectUrl(waUrl);
    setIsSubmitted(true);
    window.location.href = waUrl;
  };

  return (
    <div data-font-section="customPlan" className="bg-paper min-h-screen py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <nav className="flex items-center gap-2 text-sm text-muted mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink font-medium">
            <EditableText
              label="Custom Plan Breadcrumb"
              value={page.breadcrumb}
              onSave={(val) => updateContentField('customPlanPage', 'breadcrumb', val)}
            />
          </span>
        </nav>

        <div className="mb-10 text-center sm:text-left">
          <span className="inline-block text-xs font-semibold text-accent border border-rule-2 rounded-pill px-3 py-1 mb-3">
            <EditableText
              label="Custom Plan Badge"
              value={page.badge}
              onSave={(val) => updateContentField('customPlanPage', 'badge', val)}
            />
          </span>
          <h1 className="text-display-s sm:text-display font-display text-ink font-semibold leading-tight">
            <EditableText
              label="Custom Plan Title"
              value={page.heroTitle}
              onSave={(val) => updateContentField('customPlanPage', 'heroTitle', val)}
            />
          </h1>
          <p className="lead text-muted mt-3">
            <EditableText
              label="Custom Plan Subtitle"
              value={page.heroSubtitle}
              multiline
              onSave={(val) => updateContentField('customPlanPage', 'heroSubtitle', val)}
            />
          </p>
        </div>

        <div className="bg-card rounded-card border border-rule p-6 sm:p-10 shadow-card">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-pill bg-paper-2 border border-rule-2 flex items-center justify-center mx-auto text-accent">
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-display font-semibold text-ink">
                Your Custom Plan Details Are Ready
              </h2>
              <p className="text-sm text-muted max-w-md mx-auto">
                WhatsApp should open automatically with your prefilled details. If it did not open, click the button below to connect with our kitchen directly.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
                <a
                  href={redirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-dark text-white font-medium text-sm px-6 py-3 rounded-pill transition-colors shadow-sm"
                >
                  <span>Open WhatsApp Message</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="border border-rule-2 text-ink hover:bg-paper-2 font-medium text-sm px-6 py-3 rounded-pill transition-colors cursor-pointer"
                >
                  Edit Information
                </button>
              </div>
            </div>
          ) : (
            <form id="custom-plan-form" onSubmit={handleSubmit} className="space-y-8" noValidate>
              {Object.keys(errors).length > 0 && (
                <div className="p-4 rounded-control bg-error/10 border border-error/30 text-error text-xs flex items-center gap-2.5">
                  <span>Please fill in the required fields marked in red to continue.</span>
                </div>
              )}

              <div>
                <h2 className="text-xl font-display font-semibold text-ink mb-1">
                  <EditableText
                    label="Section 1 Title"
                    value={page.section1Title}
                    onSave={(val) => updateContentField('customPlanPage', 'section1Title', val)}
                  />
                </h2>
                <p className="text-xs text-muted mb-5">
                  <EditableText
                    label="Section 1 Subtitle"
                    value={page.section1Subtitle}
                    onSave={(val) => updateContentField('customPlanPage', 'section1Subtitle', val)}
                  />
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="custom-name" className="block text-xs font-semibold text-ink mb-1.5">
                      Full Name <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Arun George"
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.name ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.name && <p className="text-xs text-error mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="custom-age" className="block text-xs font-semibold text-ink mb-1.5">
                      Age (Years) <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-age"
                      type="number"
                      min="12"
                      max="100"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="e.g. 29"
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.age ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.age && <p className="text-xs text-error mt-1">{errors.age}</p>}
                  </div>

                  <div>
                    <label htmlFor="custom-height" className="block text-xs font-semibold text-ink mb-1.5">
                      Height <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-height"
                      type="text"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      placeholder="e.g. 172 cm or 5 ft 8 in"
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.height ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.height && <p className="text-xs text-error mt-1">{errors.height}</p>}
                  </div>

                  <div>
                    <label htmlFor="custom-weight" className="block text-xs font-semibold text-ink mb-1.5">
                      Current Weight (kg) <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-weight"
                      type="number"
                      step="0.5"
                      min="30"
                      max="200"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      placeholder="e.g. 74"
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.weight ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.weight && <p className="text-xs text-error mt-1">{errors.weight}</p>}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-rule">
                <h2 className="text-xl font-display font-semibold text-ink mb-1">
                  <EditableText
                    label="Section 2 Title"
                    value={page.section2Title}
                    onSave={(val) => updateContentField('customPlanPage', 'section2Title', val)}
                  />
                </h2>
                <p className="text-xs text-muted mb-4">
                  <EditableText
                    label="Section 2 Subtitle"
                    value={page.section2Subtitle}
                    onSave={(val) => updateContentField('customPlanPage', 'section2Subtitle', val)}
                  />
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {goalOptions.map((opt) => (
                    <label
                      key={opt.id}
                      className={`relative flex flex-col p-4 rounded-control border transition-colors cursor-pointer ${
                        formData.goal === opt.id
                          ? 'border-accent bg-paper-2'
                          : 'border-rule bg-paper hover:border-rule-2'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm text-ink">{opt.label}</span>
                        <input
                          type="radio"
                          name="goal"
                          value={opt.id}
                          checked={formData.goal === opt.id}
                          onChange={() => setFormData({ ...formData, goal: opt.id })}
                          className="accent-primary"
                        />
                      </div>
                      <span className="text-xs text-muted">{opt.description}</span>
                    </label>
                  ))}
                </div>

                {formData.goal === 'Custom' && (
                  <div className="mt-4">
                    <label htmlFor="custom-goal-text" className="block text-xs font-semibold text-ink mb-1.5">
                      Specify Your Custom Goal <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-goal-text"
                      type="text"
                      value={formData.customGoal}
                      onChange={(e) => setFormData({ ...formData, customGoal: e.target.value })}
                      placeholder="e.g. Marathon training endurance diet, PCOS insulin balance..."
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.customGoal ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.customGoal && (
                      <p className="text-xs text-error mt-1">{errors.customGoal}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-rule">
                <h2 className="text-xl font-display font-semibold text-ink mb-1">
                  <EditableText
                    label="Section 3 Title"
                    value={page.section3Title}
                    onSave={(val) => updateContentField('customPlanPage', 'section3Title', val)}
                  />
                </h2>
                <p className="text-xs text-muted mb-4">
                  <EditableText
                    label="Section 3 Subtitle"
                    value={page.section3Subtitle}
                    onSave={(val) => updateContentField('customPlanPage', 'section3Subtitle', val)}
                  />
                </p>

                <div className="flex flex-wrap gap-2.5">
                  {foodOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setFormData({ ...formData, foodPreference: opt.id })}
                      className={`px-4 py-2 rounded-pill text-xs font-medium border transition-colors cursor-pointer ${
                        formData.foodPreference === opt.id
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-paper text-ink border-rule hover:border-rule-2'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {formData.foodPreference === 'Custom' && (
                  <div className="mt-4">
                    <label htmlFor="custom-pref-text" className="block text-xs font-semibold text-ink mb-1.5">
                      Specify Your Custom Dietary Preferences <span className="text-error">*</span>
                    </label>
                    <input
                      id="custom-pref-text"
                      type="text"
                      value={formData.customFoodPreference}
                      onChange={(e) =>
                        setFormData({ ...formData, customFoodPreference: e.target.value })
                      }
                      placeholder="e.g. Dairy-free, low-sodium, no shellfish, gluten-sensitive..."
                      className={`w-full px-4 py-2.5 rounded-control border bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors ${
                        errors.customFoodPreference ? 'border-error' : 'border-rule'
                      }`}
                    />
                    {errors.customFoodPreference && (
                      <p className="text-xs text-error mt-1">{errors.customFoodPreference}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-rule">
                <h2 className="text-xl font-display font-semibold text-ink mb-1">
                  <EditableText
                    label="Section 4 Title"
                    value={page.section4Title}
                    onSave={(val) => updateContentField('customPlanPage', 'section4Title', val)}
                  />
                </h2>
                <p className="text-xs text-muted mb-3">
                  <EditableText
                    label="Section 4 Subtitle"
                    value={page.section4Subtitle}
                    onSave={(val) => updateContentField('customPlanPage', 'section4Subtitle', val)}
                  />
                </p>

                <textarea
                  id="custom-message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g. I work near Pala town and prefer lunch delivered between 12:30 PM and 1:00 PM."
                  className="w-full px-4 py-2.5 rounded-control border border-rule bg-paper text-base sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors resize-none"
                />
              </div>

              <div className="pt-6 border-t border-rule flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-muted text-center sm:text-left">
                  <EditableText
                    label="Form Footer Note"
                    value={page.footerNote}
                    onSave={(val) => updateContentField('customPlanPage', 'footerNote', val)}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-primary-dark text-accent-ink font-medium text-sm px-8 py-3.5 rounded-pill transition-colors shadow-sm cursor-pointer"
                >
                  <span>{page.submitLabel || 'Submit & Open WhatsApp'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
