import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import Modal, { EnquiryForm } from '../components/Modal';
import EditableText from '../components/EditableText';

function parseGrams(val) {
  const num = parseFloat(String(val || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export default function Menu() {
  const {
    menuItems,
    siteContent,
    brand,
    editMode,
    setActiveDrawer,
    updateContentField,
    updateMenuItem,
  } = useData();
  const menuPage = siteContent.menuPage || {};

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeDiet, setActiveDiet] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { all: menuItems.length, breakfast: 0, lunch: 0, dinner: 0, snack: 0 };
    for (const item of menuItems) {
      if (counts[item.category] !== undefined) counts[item.category] += 1;
    }
    return counts;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesDiet = activeDiet === 'all' || item.dietType === activeDiet;
      const matchesSearch =
        !q ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.keyIngredients || '').toLowerCase().includes(q) ||
        (item.dietType || '').toLowerCase().includes(q);
      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [menuItems, activeCategory, activeDiet, searchQuery]);

  const hasActiveFilters =
    activeCategory !== 'all' || activeDiet !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setActiveCategory('all');
    setActiveDiet('all');
    setSearchQuery('');
  };

  return (
    <div data-font-section="menu" className="bg-paper min-h-screen overflow-x-clip">
      {/* Hero */}
      <section className="bg-paper-2 border-b border-rule py-10 sm:py-14 md:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <nav className="flex justify-center items-center gap-2 text-xs text-muted mb-3 sm:mb-4" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-medium">
              <EditableText
                label="Menu Breadcrumb"
                value={menuPage.breadcrumb}
                onSave={(val) => updateContentField('menuPage', 'breadcrumb', val)}
              />
            </span>
          </nav>
          <span className="inline-block text-xs font-semibold text-accent border border-rule-2 rounded-pill px-3 py-1 mb-3 bg-card/60">
            <EditableText
              label="Menu Badge"
              value={menuPage.badge}
              onSave={(val) => updateContentField('menuPage', 'badge', val)}
            />
          </span>
          <h1 className="text-display-s sm:text-display font-display font-semibold text-ink tracking-tight mb-2.5 mx-auto">
            <EditableText
              label="Menu Hero Title"
              value={menuPage.heroTitle}
              onSave={(val) => updateContentField('menuPage', 'heroTitle', val)}
            />
          </h1>
          <p className="lead text-muted max-w-2xl mx-auto">
            <EditableText
              label="Menu Hero Subtitle"
              value={menuPage.heroSubtitle}
              multiline
              onSave={(val) => updateContentField('menuPage', 'heroSubtitle', val)}
            />
          </p>
          {editMode && (
            <button
              type="button"
              onClick={() => setActiveDrawer('menu')}
              className="mt-5 px-5 py-2.5 rounded-pill bg-primary text-accent-ink text-xs font-semibold shadow-sm cursor-pointer hover:bg-primary-dark"
            >
              + Add / Manage All Menu Dishes
            </button>
          )}
        </div>
      </section>

      {/* Sticky Interactive Search & Filter Bar (Mobile-optimized horizontal scroll) */}
      <section className="sticky top-16 z-30 py-3.5 bg-card/95 backdrop-blur-md border-b border-rule shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {/* Search + Count row */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <svg
                className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, ingredients, or diet..."
                aria-label="Search menu items"
                className="w-full pl-10 pr-9 py-2 rounded-pill border border-rule bg-paper text-sm sm:text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-pill bg-paper-2 text-muted hover:text-ink flex items-center justify-center text-xs cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-muted shrink-0">
              <span>
                Showing <strong className="text-ink">{filteredItems.length}</strong> of {menuItems.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-primary font-semibold hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Filter pills row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
            {/* Categories */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 md:mx-0 md:px-0">
              {[
                { id: 'all', label: 'All meals' },
                { id: 'breakfast', label: 'Breakfast' },
                { id: 'lunch', label: 'Lunch' },
                { id: 'dinner', label: 'Dinner' },
                { id: 'snack', label: 'Snacks' },
              ].map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`interactive-pill shrink-0 whitespace-nowrap px-3.5 py-2 rounded-pill text-xs font-medium border flex items-center gap-1.5 ${
                    activeCategory === cat.id
                      ? 'bg-accent text-accent-ink border-accent font-semibold shadow-xs'
                      : 'bg-paper text-ink hover:bg-paper-2 border-rule'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-pill ${
                      activeCategory === cat.id
                        ? 'bg-white/20 text-accent-ink'
                        : 'bg-paper-2 text-muted'
                    }`}
                  >
                    {categoryCounts[cat.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>

            {/* Dietary Filters */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
              {[
                { id: 'all', label: 'All diets' },
                { id: 'Veg', label: 'Veg' },
                { id: 'Non-Veg', label: 'Non-Veg' },
                { id: 'Vegan', label: 'Vegan' },
                { id: 'Eggetarian', label: 'Egg' },
              ].map((diet) => (
                <button
                  type="button"
                  key={diet.id}
                  onClick={() => setActiveDiet(diet.id)}
                  className={`interactive-pill shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-2 rounded-pill text-xs font-medium border ${
                    activeDiet === diet.id
                      ? 'bg-paper-3 text-ink border-rule-2 font-semibold'
                      : 'bg-paper text-muted hover:text-ink border-rule'
                  }`}
                >
                  {diet.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Meals Grid */}
      <section className="py-8 sm:py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredItems.map((item) => {
              const pG = parseGrams(item.protein);
              const cG = parseGrams(item.carbs);
              const fG = parseGrams(item.fat);
              const totalG = Math.max(1, pG + cG + fG);
              const isExpanded = editMode || expandedCardId === item.id;

              return (
                <article
                  key={item.id}
                  className={`group bg-card rounded-card border transition-all duration-200 hover:-translate-y-1 hover:shadow-elevated shadow-card overflow-hidden flex flex-col justify-between ${
                    item.isAvailable === false ? 'opacity-80 border-rule-2' : 'border-rule'
                  }`}
                >
                  <div>
                    {/* Image */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-paper-2">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="bg-ink/85 backdrop-blur-sm text-paper text-[11px] font-medium px-2.5 py-0.5 rounded-pill capitalize">
                          {item.category}
                        </span>
                        <span className="bg-paper/95 text-ink text-[11px] font-semibold px-2.5 py-0.5 rounded-pill border border-rule">
                          {item.dietType}
                        </span>
                      </div>

                      <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                        {item.isAvailable === false && (
                          <span className="bg-error text-white font-medium text-[11px] px-2.5 py-0.5 rounded-pill shadow-sm">
                            Unavailable
                          </span>
                        )}

                        {item.showPrice !== false && (
                          <span className="bg-paper/95 text-ink font-bold px-2.5 py-0.5 rounded-pill text-xs shadow-xs fig-mono">
                            ₹
                            <EditableText
                              label={`${item.name} Price`}
                              value={String(item.price)}
                              onSave={(val) =>
                                updateMenuItem(item.id, {
                                  price: Number(String(val).replace(/[^0-9.]/g, '')) || 0,
                                })
                              }
                            />
                          </span>
                        )}
                      </div>

                      {item.deliveryTime && (
                        <div className="absolute bottom-2.5 left-3 bg-paper/92 backdrop-blur-sm text-ink text-[11px] font-medium px-2.5 py-0.5 rounded-pill">
                          <EditableText
                            label={`${item.name} Delivery Time`}
                            value={item.deliveryTime}
                            onSave={(val) => updateMenuItem(item.id, { deliveryTime: val })}
                          />
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-5 sm:p-6">
                      <h3 className="text-lg font-display font-semibold text-ink leading-snug">
                        <EditableText
                          label="Dish Name"
                          value={item.name}
                          onSave={(val) => updateMenuItem(item.id, { name: val })}
                        />
                      </h3>
                      {(item.description || editMode) && (
                        <p className="text-xs text-muted mt-1.5 leading-relaxed">
                          <EditableText
                            label={`${item.name} Description`}
                            value={item.description}
                            multiline
                            onSave={(val) => updateMenuItem(item.id, { description: val })}
                          />
                        </p>
                      )}

                      {/* Macros Strip + Interactive Visual Ratio Bar */}
                      <div className="mt-4 bg-paper rounded-control p-3 border border-rule">
                        <div className="grid grid-cols-4 gap-1.5 text-center">
                          <div>
                            <p className="text-[11px] text-muted font-medium">Cal</p>
                            <p className="text-xs font-bold text-ink mt-0.5 fig-mono">
                              <EditableText
                                label={`${item.name} Calories`}
                                value={String(item.calories)}
                                onSave={(val) =>
                                  updateMenuItem(item.id, {
                                    calories: Number(String(val).replace(/[^0-9]/g, '')) || 0,
                                  })
                                }
                              />
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-muted font-medium">Protein</p>
                            <p className="text-xs font-bold text-primary mt-0.5 fig-mono">
                              <EditableText
                                label={`${item.name} Protein`}
                                value={item.protein}
                                onSave={(val) => updateMenuItem(item.id, { protein: val })}
                              />
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-muted font-medium">Carbs</p>
                            <p className="text-xs font-bold text-ink mt-0.5 fig-mono">
                              <EditableText
                                label={`${item.name} Carbs`}
                                value={item.carbs}
                                onSave={(val) => updateMenuItem(item.id, { carbs: val })}
                              />
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-muted font-medium">Fat</p>
                            <p className="text-xs font-bold text-ink mt-0.5 fig-mono">
                              <EditableText
                                label={`${item.name} Fat`}
                                value={item.fat}
                                onSave={(val) => updateMenuItem(item.id, { fat: val })}
                              />
                            </p>
                          </div>
                        </div>

                        {/* Macro ratio bar */}
                        <div className="mt-2.5 h-1.5 w-full rounded-pill overflow-hidden flex bg-paper-2" title="Protein / Carbs / Fat balance">
                          <div className="bg-primary h-full transition-all" style={{ width: `${(pG / totalG) * 100}%` }} />
                          <div className="bg-warm h-full transition-all" style={{ width: `${(cG / totalG) * 100}%` }} />
                          <div className="bg-ink/40 h-full transition-all" style={{ width: `${(fG / totalG) * 100}%` }} />
                        </div>
                      </div>

                      {/* Expandable Ingredients & Health Benefits */}
                      {(item.keyIngredients || item.healthBenefits || editMode) && (
                        <div className="mt-3.5">
                          {!editMode && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCardId(isExpanded ? null : item.id)
                              }
                              className="text-xs font-semibold text-primary hover:text-primary-dark flex items-center gap-1 cursor-pointer py-1"
                              aria-expanded={isExpanded}
                            >
                              <span>{isExpanded ? 'Hide ingredients & benefits' : 'View ingredients & benefits'}</span>
                              <span aria-hidden="true">{isExpanded ? '↑' : '↓'}</span>
                            </button>
                          )}

                          {isExpanded && (
                            <div className="mt-2 space-y-2.5">
                              {(item.keyIngredients || editMode) && (
                                <div>
                                  <p className="text-[11px] font-semibold text-ink">Key ingredients:</p>
                                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                                    <EditableText
                                      label={`${item.name} Ingredients`}
                                      value={item.keyIngredients}
                                      multiline
                                      onSave={(val) => updateMenuItem(item.id, { keyIngredients: val })}
                                    />
                                  </p>
                                </div>
                              )}
                              {(item.healthBenefits || editMode) && (
                                <div className="bg-paper-2/70 p-3 rounded-control border border-rule">
                                  <p className="text-[11px] font-semibold text-primary">Health benefits:</p>
                                  <p className="text-xs text-ink mt-0.5 leading-relaxed">
                                    <EditableText
                                      label={`${item.name} Health Benefits`}
                                      value={item.healthBenefits}
                                      multiline
                                      onSave={(val) => updateMenuItem(item.id, { healthBenefits: val })}
                                    />
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CTA Footer */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1">
                    {item.isAvailable !== false ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (editMode) return;
                          setSelectedItem(item);
                          setIsOrderModalOpen(true);
                        }}
                        className="w-full min-h-[44px] bg-accent hover:bg-primary-dark active:scale-[0.98] text-accent-ink font-semibold text-xs py-3 rounded-pill transition-all cursor-pointer shadow-sm whitespace-nowrap"
                      >
                        <EditableText
                          label="Order Button Label"
                          value={menuPage.orderCta || 'Subscribe or order'}
                          onSave={(val) => updateContentField('menuPage', 'orderCta', val)}
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full min-h-[44px] bg-paper-2 text-muted border border-rule text-xs py-3 rounded-pill cursor-not-allowed font-medium"
                      >
                        {menuPage.unavailableCta || 'Currently unavailable'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-14 px-5 bg-card rounded-card border border-rule">
              <h3 className="text-base font-display font-semibold text-ink">
                <EditableText
                  label="Empty Menu Heading"
                  value={menuPage.emptyHeading}
                  onSave={(val) => updateContentField('menuPage', 'emptyHeading', val)}
                />
              </h3>
              <p className="text-xs text-muted mt-1.5 max-w-sm mx-auto">
                <EditableText
                  label="Empty Menu Subtitle"
                  value={menuPage.emptySubtitle}
                  onSave={(val) => updateContentField('menuPage', 'emptySubtitle', val)}
                />
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="border border-rule-2 text-ink hover:border-primary text-xs font-semibold px-5 py-2.5 rounded-pill cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
                <Link
                  to="/plans"
                  className="inline-block bg-accent text-accent-ink text-xs font-semibold px-5 py-2.5 rounded-pill"
                >
                  View subscription plans
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        title={selectedItem ? `Order ${selectedItem.name}` : 'Order Meal'}
      >
        <p className="text-xs text-muted mb-4">
          Provide your delivery details and our {brand.location || 'kitchen'} team will confirm order timing and WhatsApp message.
        </p>
        <EnquiryForm
          itemName={selectedItem?.name || ''}
          onSuccess={() => setIsOrderModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
