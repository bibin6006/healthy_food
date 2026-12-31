import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import Modal, { EnquiryForm } from '../components/Modal';
import EditableText from '../components/EditableText';
import ImageUploadField from '../components/ImageUploadField';

const MacroIcon = ({ type }) => {
  if (type === 'fire') {
    return (
      <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
      </svg>
    );
  }
  if (type === 'protein') {
    return (
      <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
        <line x1="6" x2="6" y1="1" y2="4" />
        <line x1="10" x2="10" y1="1" y2="4" />
        <line x1="14" x2="14" y1="1" y2="4" />
      </svg>
    );
  }
  if (type === 'fiber') {
    return (
      <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
};

export default function PlanDetail({ planId }) {
  const {
    plans,
    menuItems,
    contactInfo,
    editMode,
    updatePlan,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
  } = useData();
  const params = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBilling, setSelectedBilling] = useState('monthly');
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    dietType: 'Veg',
    price: '220',
    calories: '400',
    protein: '24g',
    carbs: '42g',
    fat: '10g',
    description: '',
    image: '',
  });

  const currentPlanId = planId || params.id || params.slug;
  const plan = plans.find(
    (p) =>
      p.id === currentPlanId ||
      p.slug === currentPlanId ||
      p.slug === `/${currentPlanId}`
  );

  if (!plan) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 text-center bg-paper py-20">
        <h1 className="text-display-s font-display font-semibold text-ink mb-3">Plan not found</h1>
        <p className="lead text-muted mb-6">Sorry, we could not find the meal plan you are looking for.</p>
        <Link
          to="/plans"
          className="bg-accent hover:bg-primary-dark text-accent-ink font-medium text-xs px-6 py-3 rounded-pill transition-colors shadow-sm"
        >
          View all plans
        </Link>
      </div>
    );
  }

  const cleanPhone = (contactInfo.phone || '+917559903413').replace(/\s+/g, '');

  const planCategory =
    plan.id === 'breakfast' || plan.id === 'lunch' || plan.id === 'dinner'
      ? plan.id
      : 'combo';
  const planFoods = menuItems.filter((item) =>
    planCategory === 'combo'
      ? ['breakfast', 'lunch', 'dinner'].includes(item.category)
      : item.category === planCategory
  );

  const openAddFood = () => {
    setEditingFood(null);
    setFoodForm({
      name: '',
      category: planCategory === 'combo' ? 'lunch' : planCategory,
      dietType: 'Veg',
      price: '220',
      calories: '400',
      protein: '24g',
      carbs: '42g',
      fat: '10g',
      deliveryTime: plan.deliveryTime || '',
      description: '',
      image: plan.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
    });
    setFoodModalOpen(true);
  };

  const openEditFood = (item) => {
    setEditingFood(item);
    setFoodForm({
      ...item,
      price: String(item.price ?? 0),
      calories: String(item.calories ?? 0),
    });
    setFoodModalOpen(true);
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    if (!foodForm.name?.trim()) return;
    const payload = {
      ...foodForm,
      category: foodForm.category || (planCategory === 'combo' ? 'lunch' : planCategory),
      price: Number(foodForm.price) || 0,
      calories: Number(foodForm.calories) || 0,
    };
    if (editingFood) {
      await updateMenuItem(editingFood.id, payload);
    } else {
      await addMenuItem(payload);
    }
    setFoodModalOpen(false);
  };

  const updateSampleRow = (idx, field, value) => {
    const next = [...(plan.sampleMenu || [])];
    next[idx] = { ...next[idx], [field]: value };
    updatePlan(plan.id, { sampleMenu: next });
  };

  return (
    <div data-font-section="plans" className="bg-paper text-ink">
      {/* Hero Section */}
      <section className="relative min-h-[380px] md:min-h-[440px] flex items-center justify-center text-paper overflow-hidden bg-primary-dark">
        <div className="absolute inset-0 z-0">
          <img
            src={plan.heroImage || plan.image}
            alt={plan.title}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-primary-dark/80" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 py-16 text-center">
          <nav className="flex justify-center items-center gap-2 text-xs text-paper-2 mb-4">
            <Link to="/" className="hover:text-paper transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/plans" className="hover:text-paper transition-colors">Plans</Link>
            <span aria-hidden="true">/</span>
            <span className="text-paper font-medium">{plan.title}</span>
          </nav>

          <span className="inline-block text-xs font-semibold text-accent-2 border border-paper/20 rounded-pill px-3 py-1 mb-3 bg-paper/10">
            <EditableText
              label="Delivery Time"
              value={plan.deliveryTime || 'Fresh daily meal plan'}
              onSave={(val) => updatePlan(plan.id, { deliveryTime: val })}
            />
          </span>
          <h1 className="text-display-s sm:text-display font-display font-semibold text-paper tracking-tight mb-3 mx-auto">
            <EditableText
              label="Plan Title"
              value={plan.title}
              onSave={(val) => updatePlan(plan.id, { title: val })}
            />
          </h1>
          <p className="lead text-paper-2 max-w-2xl mx-auto mb-8">
            <EditableText
              label="Plan Full Description"
              value={plan.description}
              multiline
              onSave={(val) => updatePlan(plan.id, { description: val })}
            />
          </p>

          <div className="flex flex-wrap justify-center gap-3.5">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-accent hover:bg-primary-dark text-accent-ink font-medium text-xs px-8 py-3.5 rounded-pill transition-colors cursor-pointer shadow-sm"
            >
              Subscribe now: ₹{plan.pricing[selectedBilling]}
            </button>
            <a
              href={`tel:${cleanPhone}`}
              onClick={(e) => {
                if (editMode) e.preventDefault();
              }}
              className="border border-paper/40 hover:border-paper text-paper font-medium text-xs px-8 py-3.5 rounded-pill transition-colors bg-paper/10"
            >
              Call kitchen: {contactInfo.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Nutrition at a Glance */}
      {plan.nutrition && (
        <section className="py-16 bg-paper-2 border-b border-rule">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="mb-10 sm:mb-12 text-center">
              <h2 className="font-display text-section font-semibold mb-3 text-ink mx-auto">
                Nutrition at a Glance
              </h2>
              <div className="h-0.5 w-10 bg-accent rounded-pill mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm text-muted max-w-xl mx-auto">
                Carefully balanced macronutrients designed by certified clinical nutritionists.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
              {[
                { key: 'avgCalories', label: 'Avg calories', note: 'Per meal serving', icon: 'fire', accent: false },
                { key: 'protein', label: 'Lean protein', note: 'Satiety and repair', icon: 'protein', accent: true },
                { key: 'fiber', label: 'Dietary fiber', note: 'Gut microbiome support', icon: 'fiber', accent: false },
                { key: 'carbs', label: 'Complex carbs', note: 'Clean sustained energy', icon: 'carbs', accent: false },
              ].map((stat) => (
                <div key={stat.key} className="bg-card rounded-card p-5 text-center border border-rule">
                  <div className="w-10 h-10 rounded-pill bg-paper border border-rule flex items-center justify-center mx-auto mb-3">
                    <MacroIcon type={stat.icon} />
                  </div>
                  <p className="text-2xs text-muted font-medium">{stat.label}</p>
                  <p className={`text-xl font-display font-semibold num mt-0.5 ${stat.accent ? 'text-accent' : 'text-ink'}`}>
                    <EditableText
                      label={`${plan.title} — ${stat.label}`}
                      value={plan.nutrition[stat.key] || ''}
                      onSave={(val) =>
                        updatePlan(plan.id, {
                          nutrition: { ...plan.nutrition, [stat.key]: val },
                        })
                      }
                    />
                  </p>
                  <p className="text-2xs text-muted mt-0.5">{stat.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Foods Included in this Plan (live from Supabase menu_items) */}
      <section className="py-16 md:py-20 border-b border-rule">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-section font-semibold text-ink">
                Foods in {plan.title}
              </h2>
              <p className="text-sm text-muted mt-1.5">
                {planFoods.length} chef-crafted meal{planFoods.length === 1 ? '' : 's'} available for this plan.
              </p>
            </div>
            {editMode && (
              <button
                type="button"
                onClick={openAddFood}
                className="px-5 py-2.5 rounded-pill bg-primary hover:bg-primary-dark text-accent-ink text-xs font-semibold cursor-pointer shadow-sm shrink-0"
              >
                + Add Food to {plan.title}
              </button>
            )}
          </div>

          {planFoods.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {planFoods.map((item) => (
                <div
                  key={item.id}
                  className="bg-card rounded-card border border-rule overflow-hidden shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-paper-2 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 bg-paper text-ink text-2xs font-semibold px-2.5 py-0.5 rounded-pill border border-rule">
                        {item.dietType}
                      </span>
                      {item.showPrice !== false && (
                        <span className="absolute top-3 right-3 bg-ink/80 text-paper text-2xs font-semibold px-2.5 py-0.5 rounded-pill">
                          ₹{item.price}
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="text-base font-display font-semibold text-ink">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="grid grid-cols-4 gap-1.5 bg-paper rounded-control p-2.5 mt-3 text-center border border-rule text-[11px]">
                        <div>
                          <p className="text-muted">Cal</p>
                          <p className="font-semibold text-ink">{item.calories}</p>
                        </div>
                        <div>
                          <p className="text-muted">Prot</p>
                          <p className="font-semibold text-accent">{item.protein}</p>
                        </div>
                        <div>
                          <p className="text-muted">Carb</p>
                          <p className="font-semibold text-ink">{item.carbs}</p>
                        </div>
                        <div>
                          <p className="text-muted">Fat</p>
                          <p className="font-semibold text-ink">{item.fat}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {editMode && (
                    <div className="px-5 py-3 border-t border-rule bg-paper/60 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => openEditFood(item)}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Edit food
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Remove "${item.name}" from ${plan.title}?`)) {
                            deleteMenuItem(item.id);
                          }
                        }}
                        className="font-semibold text-error hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-card rounded-card border border-rule">
              <p className="text-sm text-muted">No foods added to this plan yet.</p>
              {editMode && (
                <button
                  type="button"
                  onClick={openAddFood}
                  className="mt-3 px-4 py-2 rounded-pill bg-primary text-accent-ink text-xs font-semibold cursor-pointer"
                >
                  + Add first food item
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Sample Weekly Menu */}
      {((plan.sampleMenu && plan.sampleMenu.length > 0) || editMode) && (
        <section className="py-16 md:py-20 border-b border-rule">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="mb-10 sm:mb-12 text-center">
              <h2 className="font-display text-section font-semibold mb-3 text-ink mx-auto">
                Sample Weekly Menu
              </h2>
              <div className="h-0.5 w-10 bg-accent rounded-pill mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm text-muted max-w-xl mx-auto">
                Rotated every week to ensure dietary diversity and fresh local ingredients.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-card border border-rule bg-card">
              <div className="hidden sm:block">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-paper border-b border-rule text-ink font-semibold">
                      <th className="py-3.5 px-6">Day</th>
                      <th className="py-3.5 px-6">Chef fresh meal</th>
                      <th className="py-3.5 px-6 text-center">Calories</th>
                      <th className="py-3.5 px-6 text-center">Protein</th>
                      {editMode && <th className="py-3.5 px-4 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {(plan.sampleMenu || []).map((item, idx) => (
                      <tr key={`${item.day}-${idx}`} className="hover:bg-paper-2 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-ink whitespace-nowrap">
                          <EditableText
                            label="Day"
                            value={item.day}
                            onSave={(val) => updateSampleRow(idx, 'day', val)}
                          />
                        </td>
                        <td className="py-3.5 px-6 text-muted">
                          <EditableText
                            label={`${item.day} Meal`}
                            value={item.meal}
                            onSave={(val) => updateSampleRow(idx, 'meal', val)}
                          />
                        </td>
                        <td className="py-3.5 px-6 text-center font-medium text-ink num">
                          <EditableText
                            label={`${item.day} Calories`}
                            value={String(item.calories)}
                            onSave={(val) =>
                              updateSampleRow(
                                idx,
                                'calories',
                                Number(String(val).replace(/[^0-9]/g, '')) || 0
                              )
                            }
                          />{' '}
                          kcal
                        </td>
                        <td className="py-3.5 px-6 text-center font-medium text-accent num">
                          <EditableText
                            label={`${item.day} Protein`}
                            value={item.protein}
                            onSave={(val) => updateSampleRow(idx, 'protein', val)}
                          />
                        </td>
                        {editMode && (
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const next = (plan.sampleMenu || []).filter((_, i) => i !== idx);
                                updatePlan(plan.id, { sampleMenu: next });
                              }}
                              className="text-error text-[11px] hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile */}
              <div className="sm:hidden divide-y divide-rule text-xs">
                {(plan.sampleMenu || []).map((item, idx) => (
                  <div key={`mob-${item.day}-${idx}`} className="p-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-ink">{item.day}</span>
                      <div className="flex gap-2 text-2xs">
                        <span className="bg-paper text-ink px-2 py-0.5 rounded-pill border border-rule num">
                          {item.calories} kcal
                        </span>
                        <span className="bg-paper text-accent px-2 py-0.5 rounded-pill border border-rule num">
                          {item.protein}
                        </span>
                      </div>
                    </div>
                    <p className="text-muted mt-1">{item.meal}</p>
                  </div>
                ))}
              </div>
            </div>

            {editMode && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() =>
                    updatePlan(plan.id, {
                      sampleMenu: [
                        ...(plan.sampleMenu || []),
                        { day: 'Sunday', meal: 'Special Healthy Meal Box', calories: 400, protein: '25g' },
                      ],
                    })
                  }
                  className="px-4 py-1.5 rounded-pill border border-dashed border-primary text-primary text-xs font-semibold hover:bg-primary/10 cursor-pointer"
                >
                  + Add menu day
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* What is Included & Benefits */}
      <section className="py-16 bg-paper-2 border-b border-rule">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-card rounded-card p-6 sm:p-8 border border-rule flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-display font-semibold text-ink mb-4">
                  What is included in this plan
                </h3>
                <ul className="space-y-3">
                  {(plan.includes || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-muted">
                      <svg className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span className="flex-1">
                        <EditableText
                          label={`Included item ${idx + 1}`}
                          value={item}
                          onSave={(val) => {
                            const next = [...(plan.includes || [])];
                            next[idx] = val;
                            updatePlan(plan.id, { includes: next });
                          }}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-card rounded-card p-6 sm:p-8 border border-rule flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-display font-semibold text-ink mb-4">
                  Key wellness benefits
                </h3>
                <ul className="space-y-3">
                  {(plan.benefits || []).map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-muted">
                      <svg className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span className="flex-1">
                        <EditableText
                          label={`Benefit ${idx + 1}`}
                          value={benefit}
                          onSave={(val) => {
                            const next = [...(plan.benefits || [])];
                            next[idx] = val;
                            updatePlan(plan.id, { benefits: next });
                          }}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subscription Pricing Card */}
      <section className="py-16 md:py-20 text-center">
        <div className="container mx-auto px-4 max-w-xl">
          <div className="bg-card rounded-card p-8 border border-rule">
            <span className="text-xs font-semibold text-accent mb-2 block">
              {plan.title} Subscription
            </span>
            <h2 className="text-2xl font-display font-semibold text-ink mb-4 mx-auto">
              Simple, transparent pricing
            </h2>

            <div className="inline-flex items-center bg-paper p-1 rounded-pill border border-rule mb-6 text-xs">
              <button
                type="button"
                onClick={() => setSelectedBilling('weekly')}
                className={`min-h-[40px] px-5 py-2 rounded-pill font-semibold transition-colors cursor-pointer ${
                  selectedBilling === 'weekly'
                    ? 'bg-accent text-accent-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setSelectedBilling('monthly')}
                className={`min-h-[40px] px-5 py-2 rounded-pill font-semibold transition-colors cursor-pointer ${
                  selectedBilling === 'monthly'
                    ? 'bg-accent text-accent-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Monthly
              </button>
            </div>

            <div className="mb-4">
              <span className="text-4xl font-display font-semibold text-ink num">
                ₹
                <EditableText
                  label={`${plan.title} ${selectedBilling} Price`}
                  value={String(plan.pricing[selectedBilling])}
                  onSave={(val) =>
                    updatePlan(plan.id, {
                      pricing: {
                        ...plan.pricing,
                        [selectedBilling]: Number(String(val).replace(/[^0-9.]/g, '')) || 0,
                      },
                    })
                  }
                />
              </span>
              <span className="text-xs text-muted"> / {selectedBilling}</span>
            </div>

            <p className="text-xs text-muted mb-6">
              Free doorstep delivery. Pause or adjust delivery dates anytime via WhatsApp.
            </p>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full bg-accent hover:bg-primary-dark text-accent-ink font-medium text-xs py-3.5 rounded-pill transition-colors cursor-pointer shadow-sm"
            >
              Subscribe to {plan.title}
            </button>
          </div>
        </div>
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Subscribe to ${plan.title}`}
      >
        <p className="text-xs text-muted mb-6">
          Fill in your details below and our team will connect with you to confirm your delivery address, dietary preferences, and start date.
        </p>
        <EnquiryForm
          planName={plan.title}
          onSuccess={() => setIsModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={foodModalOpen}
        onClose={() => setFoodModalOpen(false)}
        title={editingFood ? `Edit ${editingFood.name}` : `Add Food to ${plan.title}`}
      >
        <form onSubmit={handleSaveFood} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-ink mb-1">Food Name *</label>
            <input
              required
              value={foodForm.name}
              onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-ink mb-1">Diet Type</label>
              <select
                value={foodForm.dietType}
                onChange={(e) => setFoodForm({ ...foodForm, dietType: e.target.value })}
                className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Vegan">Vegan</option>
                <option value="Eggetarian">Eggetarian</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-ink mb-1">Price (₹)</label>
              <input
                type="number"
                value={foodForm.price}
                onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
                className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-muted mb-1">Cal</label>
              <input
                type="number"
                value={foodForm.calories}
                onChange={(e) => setFoodForm({ ...foodForm, calories: e.target.value })}
                className="w-full px-2 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">Protein</label>
              <input
                value={foodForm.protein}
                onChange={(e) => setFoodForm({ ...foodForm, protein: e.target.value })}
                className="w-full px-2 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">Carbs</label>
              <input
                value={foodForm.carbs}
                onChange={(e) => setFoodForm({ ...foodForm, carbs: e.target.value })}
                className="w-full px-2 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">Fat</label>
              <input
                value={foodForm.fat}
                onChange={(e) => setFoodForm({ ...foodForm, fat: e.target.value })}
                className="w-full px-2 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Description</label>
            <textarea
              rows={2}
              value={foodForm.description || ''}
              onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
            />
          </div>
          <ImageUploadField
            label="Food Image"
            value={foodForm.image || ''}
            onChange={(url) => setFoodForm({ ...foodForm, image: url })}
            folder="menu"
          />
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFoodModalOpen(false)}
              className="px-4 py-2 rounded-pill border border-rule text-muted cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
            >
              {editingFood ? 'Update Food' : 'Add Food'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
