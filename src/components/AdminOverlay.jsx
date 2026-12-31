import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { FONT_OPTIONS, FONT_SECTIONS, DEFAULT_FONTS, getFontCssFamily } from '../data/fontOptions';
import ImageUploadField from './ImageUploadField';

const PAGE_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Daily menu', path: '/menu' },
  { label: 'Plans', path: '/plans' },
  { label: 'Custom plan', path: '/custom-plan' },
  { label: 'How it works', path: '/how-it-works' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

function ToastBanner({ toast }) {
  if (!toast) return null;
  const isErr = toast.tone === 'error';
  return (
    <div
      className={`fixed top-20 right-5 z-[950] px-4 py-2.5 rounded-control shadow-elevated border text-xs font-medium flex items-center gap-2 ${
        isErr
          ? 'bg-error text-white border-error/40'
          : 'bg-ink text-paper border-rule'
      }`}
    >
      <span>{isErr ? '!' : '✓'}</span>
      <span>{toast.message}</span>
    </div>
  );
}

/* ─────────────────────────── MENU DRAWER ─────────────────────────── */
function MenuManagerDrawer() {
  const {
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
    toggleItemShowPrice,
  } = useData();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | item object
  const [form, setForm] = useState({});

  const openNew = () => {
    setForm({
      name: '',
      category: 'lunch',
      dietType: 'Veg',
      price: '240',
      showPrice: true,
      isAvailable: true,
      calories: '420',
      protein: '24g',
      carbs: '42g',
      fat: '10g',
      deliveryTime: '11:30 AM to 2:30 PM',
      keyIngredients: '',
      healthBenefits: '',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
      description: '',
    });
    setEditing('new');
  };

  const openEdit = (item) => {
    setForm({
      ...item,
      price: String(item.price ?? 0),
      calories: String(item.calories ?? 0),
    });
    setEditing(item);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    const payload = {
      ...form,
      price: Number(form.price) || 0,
      calories: Number(form.calories) || 0,
    };
    if (editing === 'new') {
      await addMenuItem(payload);
    } else {
      await updateMenuItem(editing.id, payload);
    }
    setEditing(null);
  };

  const filtered = menuItems.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.keyIngredients || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-3.5 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-rule">
          <h4 className="font-display font-semibold text-sm text-ink">
            {editing === 'new' ? 'Add New Food Item' : `Edit: ${editing.name}`}
          </h4>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-muted hover:text-ink cursor-pointer"
          >
            ← Back to list
          </button>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Dish name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Diet</label>
            <select
              value={form.dietType}
              onChange={(e) => setForm({ ...form, dietType: e.target.value })}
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
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex items-center gap-2 p-2.5 rounded-control bg-paper border border-rule cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable !== false}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="accent-primary"
            />
            <span>Available today</span>
          </label>
          <label className="flex items-center gap-2 p-2.5 rounded-control bg-paper border border-rule cursor-pointer">
            <input
              type="checkbox"
              checked={form.showPrice !== false}
              onChange={(e) => setForm({ ...form, showPrice: e.target.checked })}
              className="accent-primary"
            />
            <span>Show price publicly</span>
          </label>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div>
            <label className="block text-muted mb-1">Calories</label>
            <input
              type="number"
              value={form.calories}
              onChange={(e) => setForm({ ...form, calories: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block text-muted mb-1">Protein</label>
            <input
              value={form.protein}
              onChange={(e) => setForm({ ...form, protein: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block text-muted mb-1">Carbs</label>
            <input
              value={form.carbs}
              onChange={(e) => setForm({ ...form, carbs: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block text-muted mb-1">Fat</label>
            <input
              value={form.fat}
              onChange={(e) => setForm({ ...form, fat: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Delivery time label</label>
          <input
            value={form.deliveryTime || ''}
            onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
            placeholder="e.g. 11:30 AM to 2:30 PM"
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Short description</label>
          <textarea
            rows={2}
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Key ingredients</label>
          <textarea
            rows={2}
            value={form.keyIngredients || ''}
            onChange={(e) => setForm({ ...form, keyIngredients: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Health benefits</label>
          <textarea
            rows={2}
            value={form.healthBenefits || ''}
            onChange={(e) => setForm({ ...form, healthBenefits: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <ImageUploadField
          label="Food Image"
          value={form.image || ''}
          onChange={(url) => setForm({ ...form, image: url })}
          folder="menu"
        />

        <div className="pt-3 flex justify-end gap-2 border-t border-rule">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-pill border border-rule text-muted hover:text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-pill bg-primary hover:bg-primary-dark text-accent-ink font-semibold cursor-pointer"
          >
            Save to Supabase
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <input
          placeholder="Search dishes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[140px] px-3 py-2 rounded-control border border-rule bg-paper text-ink"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
        >
          <option value="all">All</option>
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
          <option value="snack">Snack</option>
        </select>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer hover:bg-primary-dark"
        >
          + Add Food
        </button>
      </div>

      <div className="space-y-2.5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-3 rounded-control border border-rule bg-paper flex items-start gap-3"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-14 h-14 rounded-[10px] object-cover shrink-0 bg-paper-2"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-ink truncate">{item.name}</p>
                <span className="font-semibold text-primary shrink-0">₹{item.price}</span>
              </div>
              <p className="text-muted mt-0.5">
                {item.category} · {item.dietType} · {item.calories} kcal · {item.protein} protein
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <button
                  type="button"
                  onClick={() => toggleItemAvailability(item.id)}
                  className={`px-2 py-0.5 rounded-pill border text-[11px] font-medium cursor-pointer ${
                    item.isAvailable !== false
                      ? 'border-primary text-primary bg-card'
                      : 'border-error text-error bg-card'
                  }`}
                >
                  {item.isAvailable !== false ? 'Available' : 'Sold out'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleItemShowPrice(item.id)}
                  className="px-2 py-0.5 rounded-pill border border-rule text-[11px] text-ink bg-card cursor-pointer"
                >
                  {item.showPrice !== false ? 'Price shown' : 'Price hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="px-2 py-0.5 rounded-pill bg-paper-2 text-primary font-semibold text-[11px] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remove "${item.name}"?`)) deleteMenuItem(item.id);
                  }}
                  className="px-2 py-0.5 rounded-pill text-error hover:bg-error/10 text-[11px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── PLANS DRAWER ─────────────────────────── */
function PlansManagerDrawer() {
  const { plans, addPlan, updatePlan, deletePlan } = useData();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const openEdit = (plan) => {
    setForm({
      ...plan,
      weeklyPrice: String(plan.pricing?.weekly ?? 0),
      monthlyPrice: String(plan.pricing?.monthly ?? 0),
      benefitsText: (plan.benefits || []).join('\n'),
      includesText: (plan.includes || []).join('\n'),
      sampleMenu: Array.isArray(plan.sampleMenu) ? plan.sampleMenu : [],
      nutrition: plan.nutrition || { avgCalories: '', protein: '', fiber: '', carbs: '' },
    });
    setEditing(plan);
  };

  const openNew = () => {
    setForm({
      title: '',
      slug: '',
      deliveryTime: '7:00 AM – 9:00 AM',
      shortDescription: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
      heroImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&h=600&fit=crop',
      weeklyPrice: '1299',
      monthlyPrice: '4499',
      benefitsText: '',
      includesText: '',
      sampleMenu: [],
      nutrition: { avgCalories: '400 kcal', protein: '25g', fiber: '10g', carbs: '40g' },
    });
    setEditing('new');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title?.trim()) return;
    const payload = {
      title: form.title.trim(),
      slug:
        form.slug?.trim() ||
        form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      deliveryTime: form.deliveryTime || '',
      shortDescription: form.shortDescription || '',
      description: form.description || '',
      image: form.image || '',
      heroImage: form.heroImage || '',
      pricing: {
        weekly: Number(form.weeklyPrice) || 0,
        monthly: Number(form.monthlyPrice) || 0,
      },
      benefits: (form.benefitsText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      includes: (form.includesText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sampleMenu: form.sampleMenu || [],
      nutrition: form.nutrition || {},
    };
    if (editing === 'new') {
      await addPlan(payload);
    } else {
      await updatePlan(editing.id, payload);
    }
    setEditing(null);
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-3.5 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-rule">
          <h4 className="font-display font-semibold text-sm text-ink">
            {editing === 'new' ? 'Create New Plan' : `Edit: ${editing.title}`}
          </h4>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-muted hover:text-ink cursor-pointer"
          >
            ← Back
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Plan title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Delivery window</label>
            <input
              value={form.deliveryTime}
              onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Weekly price (₹)</label>
            <input
              type="number"
              value={form.weeklyPrice}
              onChange={(e) => setForm({ ...form, weeklyPrice: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Monthly price (₹)</label>
            <input
              type="number"
              value={form.monthlyPrice}
              onChange={(e) => setForm({ ...form, monthlyPrice: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Short description (Home card)</label>
          <textarea
            rows={2}
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Full description (Plan page)</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div className="space-y-3">
          <ImageUploadField
            label="Card Image"
            value={form.image || ''}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="plans"
          />
          <ImageUploadField
            label="Hero Banner Image"
            value={form.heroImage || ''}
            onChange={(url) => setForm({ ...form, heroImage: url })}
            folder="plans"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Benefits (one per line)</label>
          <textarea
            rows={3}
            value={form.benefitsText}
            onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
          />
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">What is included (one per line)</label>
          <textarea
            rows={3}
            value={form.includesText}
            onChange={(e) => setForm({ ...form, includesText: e.target.value })}
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
          />
        </div>

        <div className="p-3 rounded-control bg-paper border border-rule">
          <p className="font-semibold text-ink mb-2">Average macros</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Calories"
              value={form.nutrition?.avgCalories || ''}
              onChange={(e) =>
                setForm({ ...form, nutrition: { ...form.nutrition, avgCalories: e.target.value } })
              }
              className="px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink"
            />
            <input
              placeholder="Protein"
              value={form.nutrition?.protein || ''}
              onChange={(e) =>
                setForm({ ...form, nutrition: { ...form.nutrition, protein: e.target.value } })
              }
              className="px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink"
            />
            <input
              placeholder="Fiber"
              value={form.nutrition?.fiber || ''}
              onChange={(e) =>
                setForm({ ...form, nutrition: { ...form.nutrition, fiber: e.target.value } })
              }
              className="px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink"
            />
            <input
              placeholder="Carbs"
              value={form.nutrition?.carbs || ''}
              onChange={(e) =>
                setForm({ ...form, nutrition: { ...form.nutrition, carbs: e.target.value } })
              }
              className="px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink"
            />
          </div>
        </div>

        <div className="pt-3 flex justify-end gap-2 border-t border-rule">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-pill border border-rule text-muted cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save plan
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="flex justify-between items-center">
        <p className="text-muted">Manage pricing, copy, images, and included items.</p>
        <button
          type="button"
          onClick={openNew}
          className="px-3.5 py-1.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
        >
          + New Plan
        </button>
      </div>

      {plans.map((plan) => (
        <div key={plan.id} className="p-3.5 rounded-control border border-rule bg-paper space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display font-semibold text-sm text-ink">{plan.title}</p>
              <p className="text-muted">/{plan.slug} · {plan.deliveryTime}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-primary">₹{plan.pricing?.weekly}/wk</p>
              <p className="text-muted">₹{plan.pricing?.monthly}/mo</p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => openEdit(plan)}
              className="px-3 py-1 rounded-pill bg-paper-2 text-primary font-semibold cursor-pointer"
            >
              Edit plan
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Delete plan "${plan.title}"?`)) deletePlan(plan.id);
              }}
              className="px-3 py-1 rounded-pill text-error hover:bg-error/10 cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────── SETTINGS / CONTACT / NAV / FOOTER DRAWER ─────────────────────────── */
function SettingsDrawer() {
  const {
    brand,
    contactInfo,
    navContent,
    footerContent,
    fonts,
    updateContentSection,
    resetToDefaults,
  } = useData();

  const [tab, setTab] = useState('contact'); // 'contact' | 'brand' | 'nav' | 'footer' | 'fonts'
  const [contactDraft, setContactDraft] = useState(contactInfo);
  const [brandDraft, setBrandDraft] = useState(brand);
  const [navDraft, setNavDraft] = useState(navContent);
  const [footerDraft, setFooterDraft] = useState(footerContent);
  const [fontsDraft, setFontsDraft] = useState(fonts);

  useEffect(() => {
    setContactDraft(contactInfo);
  }, [contactInfo]);
  useEffect(() => {
    setBrandDraft(brand);
  }, [brand]);
  useEffect(() => {
    setNavDraft(navContent);
  }, [navContent]);
  useEffect(() => {
    setFooterDraft(footerContent);
  }, [footerContent]);
  useEffect(() => {
    setFontsDraft(fonts);
  }, [JSON.stringify(fonts)]);

  // Preload Google Fonts for instant live preview when Fonts tab is open
  useEffect(() => {
    if (tab !== 'fonts' || typeof document === 'undefined') return;
    FONT_OPTIONS.forEach((opt) => {
      if (!opt.googleHref) return;
      const linkId = `ff-font-${opt.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = opt.googleHref;
        document.head.appendChild(link);
      }
    });
  }, [tab]);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-1.5 border-b border-rule pb-3">
        {[
          { id: 'contact', label: 'Contact & WhatsApp' },
          { id: 'brand', label: 'Brand & Logo' },
          { id: 'nav', label: 'Header Nav' },
          { id: 'footer', label: 'Footer' },
          { id: 'fonts', label: 'Fonts' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-pill font-semibold cursor-pointer ${
              tab === t.id ? 'bg-primary text-accent-ink' : 'bg-paper text-muted hover:text-ink border border-rule'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'contact' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateContentSection('contact', contactDraft);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block font-semibold text-ink mb-1">Phone number</label>
            <input
              value={contactDraft.phone || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">WhatsApp number (with country code)</label>
            <input
              value={contactDraft.whatsapp || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, whatsapp: e.target.value })}
              placeholder="+919072743223"
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">WhatsApp helper note</label>
            <input
              value={contactDraft.whatsappNote || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, whatsappNote: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Email address</label>
            <input
              value={contactDraft.email || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">City / short location</label>
            <input
              value={contactDraft.city || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, city: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Full kitchen address</label>
            <textarea
              rows={2}
              value={contactDraft.address || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, address: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Operating hours</label>
            <input
              value={contactDraft.hours || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, hours: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Google Maps Embed URL</label>
            <textarea
              rows={2}
              value={contactDraft.mapEmbedUrl || ''}
              onChange={(e) => setContactDraft({ ...contactDraft, mapEmbedUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink text-[11px]"
            />
          </div>

          <div className="p-3 rounded-control bg-paper border border-rule space-y-2">
            <p className="font-semibold text-ink">Social Links</p>
            {['instagram', 'facebook', 'twitter', 'linkedin'].map((soc) => (
              <input
                key={soc}
                placeholder={`${soc} URL`}
                value={contactDraft.social?.[soc] || ''}
                onChange={(e) =>
                  setContactDraft({
                    ...contactDraft,
                    social: { ...(contactDraft.social || {}), [soc]: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink"
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save Contact & Location
          </button>
        </form>
      )}

      {tab === 'brand' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateContentSection('brand', brandDraft);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block font-semibold text-ink mb-1">Full brand name</label>
            <input
              value={brandDraft.name || ''}
              onChange={(e) => setBrandDraft({ ...brandDraft, name: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Short header name</label>
            <input
              value={brandDraft.shortName || ''}
              onChange={(e) => setBrandDraft({ ...brandDraft, shortName: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Header location subtitle</label>
            <input
              value={brandDraft.location || ''}
              onChange={(e) => setBrandDraft({ ...brandDraft, location: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Brand tagline</label>
            <input
              value={brandDraft.tagline || ''}
              onChange={(e) => setBrandDraft({ ...brandDraft, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <ImageUploadField
            label="Custom Logo Image (optional)"
            value={brandDraft.logoUrl || ''}
            onChange={(url) => setBrandDraft({ ...brandDraft, logoUrl: url })}
            folder="brand"
            placeholder="Leave empty to use default logo"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save Brand Settings
          </button>

          <div className="pt-4 mt-4 border-t border-rule">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset ALL website content, menu items, and plans back to factory defaults in Supabase?')) {
                  resetToDefaults();
                }
              }}
              className="w-full py-2 rounded-pill border border-error/40 text-error hover:bg-error/10 font-medium cursor-pointer"
            >
              Reset All Site Data to Defaults
            </button>
          </div>
        </form>
      )}

      {tab === 'nav' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateContentSection('nav', navDraft);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block font-semibold text-ink mb-1">Header button label</label>
            <input
              value={navDraft.ctaLabel || ''}
              onChange={(e) => setNavDraft({ ...navDraft, ctaLabel: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>

          <p className="font-semibold text-ink pt-2">Navigation Links</p>
          {(navDraft.links || []).map((link, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={link.label}
                placeholder="Label"
                onChange={(e) => {
                  const next = [...navDraft.links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setNavDraft({ ...navDraft, links: next });
                }}
                className="flex-1 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
              <input
                value={link.path}
                placeholder="/path"
                onChange={(e) => {
                  const next = [...navDraft.links];
                  next[idx] = { ...next[idx], path: e.target.value };
                  setNavDraft({ ...navDraft, links: next });
                }}
                className="w-28 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
              <button
                type="button"
                onClick={() =>
                  setNavDraft({
                    ...navDraft,
                    links: navDraft.links.filter((_, i) => i !== idx),
                  })
                }
                className="text-error px-1.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setNavDraft({
                ...navDraft,
                links: [...(navDraft.links || []), { label: 'New link', path: '/' }],
              })
            }
            className="w-full py-1.5 rounded-pill border border-dashed border-primary text-primary font-semibold cursor-pointer"
          >
            + Add Nav Link
          </button>

          <button
            type="submit"
            className="w-full py-2.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save Navigation
          </button>
        </form>
      )}

      {tab === 'footer' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateContentSection('footer', footerDraft);
          }}
          className="space-y-3"
        >
          <div>
            <label className="block font-semibold text-ink mb-1">Tagline</label>
            <textarea
              rows={2}
              value={footerDraft.tagline || ''}
              onChange={(e) => setFooterDraft({ ...footerDraft, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Copyright line</label>
            <input
              value={footerDraft.copyright || ''}
              onChange={(e) => setFooterDraft({ ...footerDraft, copyright: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Right bottom note</label>
            <input
              value={footerDraft.subtext || ''}
              onChange={(e) => setFooterDraft({ ...footerDraft, subtext: e.target.value })}
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>

          <p className="font-semibold text-ink pt-1">Delivery Windows</p>
          {(footerDraft.deliveryWindows || []).map((win, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={win.label}
                onChange={(e) => {
                  const next = [...footerDraft.deliveryWindows];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setFooterDraft({ ...footerDraft, deliveryWindows: next });
                }}
                className="w-28 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
              <input
                value={win.time}
                onChange={(e) => {
                  const next = [...footerDraft.deliveryWindows];
                  next[idx] = { ...next[idx], time: e.target.value };
                  setFooterDraft({ ...footerDraft, deliveryWindows: next });
                }}
                className="flex-1 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
            </div>
          ))}

          <p className="font-semibold text-ink pt-1">Footer Links</p>
          {(footerDraft.navLinks || []).map((link, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={link.label}
                onChange={(e) => {
                  const next = [...footerDraft.navLinks];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setFooterDraft({ ...footerDraft, navLinks: next });
                }}
                className="flex-1 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
              <input
                value={link.to}
                onChange={(e) => {
                  const next = [...footerDraft.navLinks];
                  next[idx] = { ...next[idx], to: e.target.value };
                  setFooterDraft({ ...footerDraft, navLinks: next });
                }}
                className="w-28 px-2.5 py-1.5 rounded-control border border-rule bg-paper text-ink"
              />
              <button
                type="button"
                onClick={() =>
                  setFooterDraft({
                    ...footerDraft,
                    navLinks: footerDraft.navLinks.filter((_, i) => i !== idx),
                  })
                }
                className="text-error px-1.5 cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setFooterDraft({
                ...footerDraft,
                navLinks: [...(footerDraft.navLinks || []), { label: 'New link', to: '/' }],
              })
            }
            className="w-full py-1.5 rounded-pill border border-dashed border-primary text-primary font-semibold cursor-pointer"
          >
            + Add Footer Link
          </button>

          <button
            type="submit"
            className="w-full py-2.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save Footer
          </button>
        </form>
      )}

      {tab === 'fonts' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateContentSection('fonts', fontsDraft);
          }}
          className="space-y-3"
        >
          <p className="text-muted leading-relaxed">
            Choose a font family for each section of your website. Changes update live and save to Supabase.
          </p>

          <div className="space-y-2.5">
            {FONT_SECTIONS.map((sec) => {
              const selectedId = fontsDraft[sec.key] || 'General Sans';
              return (
                <div
                  key={sec.key}
                  className="p-3 rounded-control border border-rule bg-paper space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`font-sec-${sec.key}`}
                      className="font-semibold text-ink"
                    >
                      {sec.label}
                    </label>
                    <select
                      id={`font-sec-${sec.key}`}
                      value={selectedId}
                      onChange={(e) =>
                        setFontsDraft({ ...fontsDraft, [sec.key]: e.target.value })
                      }
                      className="px-2.5 py-1.5 rounded-control border border-rule bg-card text-ink text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {FONT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p
                    className="text-[11px] text-muted truncate"
                    style={{ fontFamily: getFontCssFamily(selectedId) }}
                  >
                    Preview: Fresh healthy meals delivered daily — {selectedId}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFontsDraft({ ...DEFAULT_FONTS })}
              className="flex-1 py-2 rounded-pill border border-rule text-muted hover:text-ink font-medium cursor-pointer"
            >
              Reset All
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer hover:bg-primary-dark"
            >
              Save Section Fonts
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ─────────────────────────── CUSTOMERS DRAWER ─────────────────────────── */
function CustomersDrawer() {
  const {
    customers,
    plans,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    refreshCustomers,
  } = useData();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | customer
  const [form, setForm] = useState({});

  const openNew = () => {
    setForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      planName: plans[0]?.title || 'Breakfast Plan',
      billingCycle: 'Monthly',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
      deliverySlot: plans[0]?.deliveryTime || '7:00 AM – 9:00 AM',
      dietPreference: 'Non-Veg',
      amountPaid: '',
      paymentStatus: 'Pending',
      status: 'Active',
      notes: '',
    });
    setEditing('new');
  };

  const openEdit = (cust) => {
    setForm({
      ...cust,
      amountPaid: String(cust.amountPaid ?? 0),
    });
    setEditing(cust);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) return;
    const payload = {
      ...form,
      amountPaid: Number(form.amountPaid) || 0,
    };
    if (editing === 'new') {
      await addCustomer(payload);
    } else {
      await updateCustomer(editing.id, payload);
    }
    setEditing(null);
  };

  const filtered = customers.filter((c) => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.planName || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  if (editing) {
    return (
      <form onSubmit={handleSave} className="space-y-3 text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-rule">
          <h4 className="font-display font-semibold text-sm text-ink">
            {editing === 'new' ? 'Add New Customer' : `Edit: ${editing.name}`}
          </h4>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-muted hover:text-ink cursor-pointer"
          >
            ← Back to list
          </button>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Customer Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Phone</label>
            <input
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98..."
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Delivery Address</label>
          <textarea
            rows={2}
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House / Office address in Pala..."
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Plan</label>
            <select
              value={form.planName || ''}
              onChange={(e) => setForm({ ...form, planName: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.title}>{p.title}</option>
              ))}
              <option value="Custom Plan">Custom Plan</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Billing Cycle</label>
            <select
              value={form.billingCycle || 'Monthly'}
              onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Start Date</label>
            <input
              type="date"
              value={form.startDate || ''}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">End Date</label>
            <input
              type="date"
              value={form.endDate || ''}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block font-semibold text-ink mb-1">Delivery Slot</label>
            <input
              value={form.deliverySlot || ''}
              onChange={(e) => setForm({ ...form, deliverySlot: e.target.value })}
              placeholder="e.g. 7:00 AM – 9:00 AM"
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Diet Preference</label>
            <select
              value={form.dietPreference || 'Non-Veg'}
              onChange={(e) => setForm({ ...form, dietPreference: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              <option value="Veg">Veg</option>
              <option value="Non-Veg">Non-Veg</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Vegan">Vegan</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block font-semibold text-ink mb-1">Amount (₹)</label>
            <input
              type="number"
              value={form.amountPaid}
              onChange={(e) => setForm({ ...form, amountPaid: e.target.value })}
              className="w-full px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
            />
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Payment</label>
            <select
              value={form.paymentStatus || 'Pending'}
              onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
              className="w-full px-2 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-ink mb-1">Status</label>
            <select
              value={form.status || 'Active'}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-2 py-2 rounded-control border border-rule bg-paper text-ink"
            >
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-ink mb-1">Notes / Allergies</label>
          <textarea
            rows={2}
            value={form.notes || ''}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Allergies, special instructions..."
            className="w-full px-3 py-2 rounded-control border border-rule bg-paper text-ink resize-none"
          />
        </div>

        <div className="pt-3 flex justify-end gap-2 border-t border-rule">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-pill border border-rule text-muted cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer"
          >
            Save Customer
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <input
          placeholder="Search name, phone, plan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[140px] px-3 py-2 rounded-control border border-rule bg-paper text-ink"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-2.5 py-2 rounded-control border border-rule bg-paper text-ink"
        >
          <option value="all">All</option>
          <option value="Active">Active</option>
          <option value="Paused">Paused</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-pill bg-primary text-accent-ink font-semibold cursor-pointer hover:bg-primary-dark"
        >
          + Add Customer
        </button>
      </div>

      <div className="flex justify-between items-center text-[11px] text-muted">
        <span>{filtered.length} customer{filtered.length === 1 ? '' : 's'}</span>
        <button type="button" onClick={refreshCustomers} className="hover:text-ink cursor-pointer">
          Refresh
        </button>
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted py-10">No customers added yet.</p>
      )}

      <div className="space-y-2.5">
        {filtered.map((cust) => (
          <div key={cust.id} className="p-3.5 rounded-control border border-rule bg-paper space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-ink">{cust.name}</p>
                <p className="text-muted">
                  {cust.phone || 'No phone'}{cust.email ? ` · ${cust.email}` : ''}
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-pill text-[10px] font-bold ${
                  cust.status === 'Active'
                    ? 'bg-primary text-accent-ink'
                    : cust.status === 'Paused'
                      ? 'bg-warm text-obsidian'
                      : 'bg-paper-2 text-muted'
                }`}
              >
                {cust.status}
              </span>
            </div>

            <p className="text-ink-2">
              <strong>{cust.planName}</strong> · {cust.billingCycle} · {cust.dietPreference}
            </p>
            <p className="text-muted">
              ₹{cust.amountPaid} ({cust.paymentStatus})
              {cust.startDate ? ` · Start: ${cust.startDate}` : ''}
              {cust.endDate ? ` → ${cust.endDate}` : ''}
            </p>
            {cust.address && <p className="text-muted truncate">{cust.address}</p>}

            <div className="flex items-center gap-2 pt-1.5 border-t border-rule/60">
              <button
                type="button"
                onClick={() => openEdit(cust)}
                className="px-2.5 py-0.5 rounded-pill bg-paper-2 text-primary font-semibold text-[11px] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete customer "${cust.name}"?`)) deleteCustomer(cust.id);
                }}
                className="px-2.5 py-0.5 rounded-pill text-error hover:bg-error/10 text-[11px] cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── INQUIRIES DRAWER ─────────────────────────── */
function InquiriesDrawer() {
  const { inquiries, markInquiryStatus, deleteInquiry, refreshInquiries } = useData();

  return (
    <div className="space-y-3 text-xs">
      <div className="flex justify-between items-center">
        <p className="text-muted">{inquiries.length} stored in Supabase</p>
        <button
          type="button"
          onClick={refreshInquiries}
          className="px-3 py-1 rounded-pill border border-rule bg-paper text-ink hover:bg-paper-2 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      {inquiries.length === 0 && (
        <p className="text-center text-muted py-10">No customer inquiries yet.</p>
      )}

      {inquiries.map((inq) => (
        <div key={inq.id} className="p-3.5 rounded-control border border-rule bg-paper space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-pill bg-paper-2 text-primary mr-1.5">
                {inq.type.replace('_', ' ')}
              </span>
              <p className="font-semibold text-ink inline">{inq.name}</p>
              <p className="text-muted mt-0.5">
                {inq.phone} {inq.email ? `· ${inq.email}` : ''}
              </p>
            </div>
            <select
              value={inq.status}
              onChange={(e) => markInquiryStatus(inq.id, e.target.value)}
              className="px-2 py-1 rounded-control border border-rule bg-card text-[11px] font-semibold text-ink"
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          {(inq.planName || inq.itemName || inq.goal) && (
            <p className="text-ink-2">
              {inq.planName && <span>Plan: <strong>{inq.planName}</strong> · </span>}
              {inq.itemName && <span>Item: <strong>{inq.itemName}</strong> · </span>}
              {inq.goal && <span>Goal: <strong>{inq.goal}</strong></span>}
            </p>
          )}
          {(inq.age || inq.height || inq.weight || inq.foodPreference) && (
            <p className="text-muted">
              {inq.age ? `Age ${inq.age} · ` : ''}
              {inq.height ? `Ht ${inq.height} · ` : ''}
              {inq.weight ? `Wt ${inq.weight} · ` : ''}
              {inq.foodPreference || ''}
            </p>
          )}
          {inq.message && (
            <p className="p-2 rounded-[8px] bg-card border border-rule text-ink-2 leading-relaxed">
              {inq.message}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-muted">
              {inq.date ? new Date(inq.date).toLocaleString() : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Delete inquiry from ${inq.name}?`)) deleteInquiry(inq.id);
              }}
              className="text-[11px] text-error hover:underline cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────── MAIN OVERLAY DOCK ─────────────────────────── */
export default function AdminOverlay() {
  const {
    isAdmin,
    editMode,
    setEditMode,
    activeDrawer,
    setActiveDrawer,
    saveStatus,
    inquiries,
    toast,
    signOut,
  } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  const drawerMeta = {
    menu: { title: 'Food & Daily Menu Manager', subtitle: 'Add, edit, toggle stock & price visibility' },
    plans: { title: 'Subscription Plans Manager', subtitle: 'Edit pricing, descriptions, macros & benefits' },
    settings: { title: 'Site Settings, Contact & Navigation', subtitle: 'WhatsApp, phone, location, map, nav & footer' },
    inquiries: { title: 'Customer Inquiries & Orders', subtitle: 'Live submissions stored in Supabase' },
    customers: { title: 'Customers & Subscriptions', subtitle: 'Add, edit, and track active plan customers' },
  };

  return (
    <>
      <ToastBanner toast={toast} />

      {isAdmin && (
        <>
          {/* Slide-over drawer for Menu / Plans / Settings / Inquiries */}
          {activeDrawer && (
            <div
              className="fixed inset-0 z-[800] bg-ink/40 flex justify-end"
              onClick={() => setActiveDrawer(null)}
            >
              <div
                className="w-full max-w-full sm:max-w-lg bg-card h-full shadow-elevated border-l border-rule flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 border-b border-rule flex items-center justify-between bg-paper-2/50">
                  <div>
                    <h3 className="font-display font-semibold text-base text-ink">
                      {drawerMeta[activeDrawer]?.title}
                    </h3>
                    <p className="text-[11px] text-muted">
                      {drawerMeta[activeDrawer]?.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveDrawer(null)}
                    className="w-8 h-8 rounded-pill bg-card border border-rule text-muted hover:text-ink flex items-center justify-center cursor-pointer"
                    aria-label="Close drawer"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 pb-24">
                  {activeDrawer === 'menu' && <MenuManagerDrawer />}
                  {activeDrawer === 'plans' && <PlansManagerDrawer />}
                  {activeDrawer === 'settings' && <SettingsDrawer />}
                  {activeDrawer === 'inquiries' && <InquiriesDrawer />}
                  {activeDrawer === 'customers' && <CustomersDrawer />}
                </div>
              </div>
            </div>
          )}

          {/* Persistent Floating Bottom Admin Dock */}
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[750] w-fit max-w-[calc(100vw-16px)]">
            <div className="bg-board text-board-type border border-board-type/20 rounded-pill shadow-elevated px-2 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {/* Toggle Click-to-Edit */}
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className={`px-3.5 py-1.5 rounded-pill text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  editMode
                    ? 'bg-warm text-obsidian'
                    : 'bg-board-type/15 text-board-type hover:bg-board-type/25'
                }`}
              >
                {editMode ? '✎ Editing ON' : '👁 Preview Mode'}
              </button>

              {/* Page Jump Dropdown */}
              <select
                aria-label="Jump to page"
                value={PAGE_LINKS.some((p) => p.path === location.pathname) ? location.pathname : ''}
                onChange={(e) => {
                  if (e.target.value) navigate(e.target.value);
                }}
                className="px-2.5 py-1.5 rounded-pill bg-board-type/10 text-board-type text-xs font-medium border border-board-type/20 cursor-pointer focus:outline-none"
              >
                <option value="" className="text-ink bg-card">Pages...</option>
                {PAGE_LINKS.map((p) => (
                  <option key={p.path} value={p.path} className="text-ink bg-card">
                    {p.label}
                  </option>
                ))}
              </select>

              <div className="w-px h-5 bg-board-type/20 mx-0.5 shrink-0" />

              {/* Manager Drawers */}
              <button
                type="button"
                onClick={() => setActiveDrawer(activeDrawer === 'menu' ? null : 'menu')}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeDrawer === 'menu'
                    ? 'bg-primary text-accent-ink'
                    : 'hover:bg-board-type/15 text-board-type'
                }`}
              >
                Food
              </button>
              <button
                type="button"
                onClick={() => setActiveDrawer(activeDrawer === 'plans' ? null : 'plans')}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeDrawer === 'plans'
                    ? 'bg-primary text-accent-ink'
                    : 'hover:bg-board-type/15 text-board-type'
                }`}
              >
                Plans
              </button>
              <button
                type="button"
                onClick={() => setActiveDrawer(activeDrawer === 'settings' ? null : 'settings')}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeDrawer === 'settings'
                    ? 'bg-primary text-accent-ink'
                    : 'hover:bg-board-type/15 text-board-type'
                }`}
              >
                Settings
              </button>
              <button
                type="button"
                onClick={() => setActiveDrawer(activeDrawer === 'customers' ? null : 'customers')}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activeDrawer === 'customers'
                    ? 'bg-primary text-accent-ink'
                    : 'hover:bg-board-type/15 text-board-type'
                }`}
              >
                Customers
              </button>
              <button
                type="button"
                onClick={() => setActiveDrawer(activeDrawer === 'inquiries' ? null : 'inquiries')}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeDrawer === 'inquiries'
                    ? 'bg-primary text-accent-ink'
                    : 'hover:bg-board-type/15 text-board-type'
                }`}
              >
                <span>Inquiries</span>
                {newInquiriesCount > 0 && (
                  <span className="bg-warm text-obsidian text-[10px] font-bold px-1.5 py-0.2 rounded-pill">
                    {newInquiriesCount}
                  </span>
                )}
              </button>

              {saveStatus !== 'idle' && (
                <span
                  className={`px-2.5 py-1 rounded-pill text-[11px] font-medium whitespace-nowrap ${
                    saveStatus === 'error'
                      ? 'bg-error text-white'
                      : saveStatus === 'saving'
                        ? 'bg-board-type/15 text-board-type'
                        : 'bg-primary/90 text-white'
                  }`}
                >
                  {saveStatus === 'saving'
                    ? 'Saving...'
                    : saveStatus === 'error'
                      ? 'Save error'
                      : 'Saved'}
                </span>
              )}

              <button
                type="button"
                onClick={signOut}
                className="px-2.5 py-1.5 rounded-pill text-xs text-board-type/70 hover:text-white hover:bg-error/80 whitespace-nowrap cursor-pointer transition-colors"
                title="Sign out of admin"
              >
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
