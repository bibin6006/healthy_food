import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { plans as defaultPlans } from '../data/plans';
import { initialMenuItems } from '../data/initialMenuItems';
import { defaultSiteContent } from '../data/defaultSiteContent';
import { FONT_OPTIONS, DEFAULT_FONTS, getFontCssFamily } from '../data/fontOptions';

const DataContext = createContext(null);

// DB <-> App mappers
function mapDbItemToApp(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    dietType: row.diet_type || 'Veg',
    price: Number(row.price ?? 0),
    showPrice: row.show_price !== false,
    isAvailable: row.is_available !== false,
    calories: Number(row.calories ?? 0),
    protein: row.protein || '',
    carbs: row.carbs || '',
    fat: row.fat || '',
    deliveryTime: row.delivery_time || '',
    keyIngredients: row.key_ingredients || '',
    healthBenefits: row.health_benefits || '',
    image: row.image || '',
    description: row.description || '',
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapAppItemToDb(item) {
  return {
    id: item.id,
    name: item.name,
    category: item.category || 'lunch',
    diet_type: item.dietType || 'Veg',
    price: Number(item.price) || 0,
    show_price: item.showPrice !== false,
    is_available: item.isAvailable !== false,
    calories: Number(item.calories) || 0,
    protein: item.protein || '',
    carbs: item.carbs || '',
    fat: item.fat || '',
    delivery_time: item.deliveryTime || '',
    key_ingredients: item.keyIngredients || '',
    health_benefits: item.healthBenefits || '',
    image: item.image || '',
    description: item.description || '',
    sort_order: Number(item.sortOrder ?? 0),
  };
}

function mapDbPlanToApp(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    deliveryTime: row.delivery_time || '',
    shortDescription: row.short_description || '',
    description: row.description || '',
    image: row.image || '',
    heroImage: row.hero_image || '',
    pricing: {
      weekly: Number(row.weekly_price ?? 0),
      monthly: Number(row.monthly_price ?? 0),
    },
    benefits: Array.isArray(row.benefits) ? row.benefits : [],
    includes: Array.isArray(row.includes) ? row.includes : [],
    sampleMenu: Array.isArray(row.sample_menu) ? row.sample_menu : [],
    nutrition: row.nutrition && typeof row.nutrition === 'object' ? row.nutrition : {},
    color: row.color || 'from-primary to-emerald-600',
    icon: row.icon || '🍽️',
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapAppPlanToDb(plan) {
  return {
    id: plan.id,
    slug: plan.slug,
    title: plan.title,
    delivery_time: plan.deliveryTime || '',
    short_description: plan.shortDescription || '',
    description: plan.description || '',
    image: plan.image || '',
    hero_image: plan.heroImage || '',
    weekly_price: Number(plan.pricing?.weekly ?? 0),
    monthly_price: Number(plan.pricing?.monthly ?? 0),
    benefits: Array.isArray(plan.benefits) ? plan.benefits : [],
    includes: Array.isArray(plan.includes) ? plan.includes : [],
    sample_menu: Array.isArray(plan.sampleMenu) ? plan.sampleMenu : [],
    nutrition: plan.nutrition && typeof plan.nutrition === 'object' ? plan.nutrition : {},
    color: plan.color || 'from-primary to-emerald-600',
    icon: plan.icon || '🍽️',
    sort_order: Number(plan.sortOrder ?? 0),
  };
}

function mapDbInquiryToApp(row) {
  return {
    id: row.id,
    date: row.created_at,
    type: row.type || 'general',
    name: row.name,
    phone: row.phone || '',
    email: row.email || '',
    age: row.age || '',
    height: row.height || '',
    weight: row.weight || '',
    targetWeight: row.target_weight || '',
    goal: row.goal || '',
    foodPreference: row.food_preference || '',
    planName: row.plan_name || '',
    itemName: row.item_name || '',
    message: row.message || '',
    status: row.status || 'New',
  };
}

function mapDbCustomerToApp(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    planName: row.plan_name || '',
    billingCycle: row.billing_cycle || 'Monthly',
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    deliverySlot: row.delivery_slot || '',
    dietPreference: row.diet_preference || 'Non-Veg',
    amountPaid: Number(row.amount_paid ?? 0),
    paymentStatus: row.payment_status || 'Pending',
    status: row.status || 'Active',
    notes: row.notes || '',
    createdAt: row.created_at,
  };
}

function mapAppCustomerToDb(c) {
  return {
    id: c.id,
    name: (c.name || '').trim(),
    phone: c.phone || '',
    email: c.email || '',
    address: c.address || '',
    plan_name: c.planName || '',
    billing_cycle: c.billingCycle || 'Monthly',
    start_date: c.startDate || null,
    end_date: c.endDate || null,
    delivery_slot: c.deliverySlot || '',
    diet_preference: c.dietPreference || 'Non-Veg',
    amount_paid: Number(c.amountPaid) || 0,
    payment_status: c.paymentStatus || 'Pending',
    status: c.status || 'Active',
    notes: c.notes || '',
  };
}

function mergeContent(defaults, dbRows) {
  const merged = { ...defaults };
  for (const row of dbRows || []) {
    if (Array.isArray(row.value)) {
      merged[row.key] = row.value;
    } else if (row.value && typeof row.value === 'object') {
      const base = defaults[row.key];
      if (base && typeof base === 'object' && !Array.isArray(base)) {
        merged[row.key] = { ...base, ...row.value };
        if (base.social && row.value.social) {
          merged[row.key].social = { ...base.social, ...row.value.social };
        }
      } else {
        merged[row.key] = row.value;
      }
    }
  }
  return merged;
}

function setNestedValue(obj, path, value) {
  const keys = Array.isArray(path) ? path : String(path).split('.');
  if (keys.length === 0) return value;
  const [head, ...rest] = keys;
  const clone = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  clone[head] = rest.length === 0 ? value : setNestedValue(clone[head], rest, value);
  return clone;
}

export function DataProvider({ children }) {
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [plans, setPlans] = useState(defaultPlans);
  const [siteContent, setSiteContent] = useState(defaultSiteContent);
  const [inquiries, setInquiries] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbError, setDbError] = useState('');

  // Auth & Admin state
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Visual Live CMS state
  const [editMode, setEditMode] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState(null); // null | 'menu' | 'plans' | 'settings' | 'inquiries'
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [toast, setToast] = useState(null); // { message, tone }
  const toastTimerRef = useRef(null);
  const saveTimerRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const flashSaveStatus = useCallback((status) => {
    setSaveStatus(status);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (status === 'saved' || status === 'error') {
      saveTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2600);
    }
  }, []);

  // Load public data from Supabase
  const refreshPublicData = useCallback(async () => {
    setIsLoading(true);
    setDbError('');
    try {
      const [itemsRes, plansRes, contentRes] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('plans')
          .select('*')
          .order('sort_order', { ascending: true }),
        supabase.from('site_content').select('key, value'),
      ]);

      if (itemsRes.error) throw itemsRes.error;
      if (plansRes.error) throw plansRes.error;
      if (contentRes.error) throw contentRes.error;

      if (itemsRes.data && itemsRes.data.length > 0) {
        setMenuItems(itemsRes.data.map(mapDbItemToApp));
      }
      if (plansRes.data && plansRes.data.length > 0) {
        setPlans(plansRes.data.map(mapDbPlanToApp));
      }
      if (contentRes.data && contentRes.data.length > 0) {
        setSiteContent(mergeContent(defaultSiteContent, contentRes.data));
      }
      setDbConnected(true);
    } catch (err) {
      console.error('Supabase fetch error:', err);
      setDbError(err.message || 'Unable to load data from Supabase.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshInquiries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setInquiries((data || []).map(mapDbInquiryToApp));
    } catch (err) {
      console.error('Failed loading inquiries:', err);
    }
  }, []);

  const refreshCustomers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCustomers((data || []).map(mapDbCustomerToApp));
    } catch (err) {
      console.error('Failed loading customers:', err);
    }
  }, []);

  const checkAdminRole = useCallback(async (sessionUser) => {
    if (!sessionUser) {
      setIsAdmin(false);
      setEditMode(false);
      setInquiries([]);
      setCustomers([]);
      return false;
    }
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', sessionUser.id)
        .maybeSingle();
      if (error) throw error;
      const adminOk = Boolean(data);
      setIsAdmin(adminOk);
      if (adminOk) {
        await Promise.all([refreshInquiries(), refreshCustomers()]);
      } else {
        setEditMode(false);
      }
      return adminOk;
    } catch (err) {
      console.error('Admin verification error:', err);
      setIsAdmin(false);
      return false;
    }
  }, [refreshInquiries, refreshCustomers]);

  // Initial load + Auth listener
  useEffect(() => {
    let mounted = true;
    refreshPublicData();

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        await checkAdminRole(currentUser);
      })
      .finally(() => {
        if (mounted) setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        await checkAdminRole(currentUser);
      }
    );

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [refreshPublicData, checkAdminRole]);

  // Auth actions
  const signIn = async (email, password) => {
    const cleanEmail = email.trim().replace(/[\u200B-\u200D\uFEFF|]/g, '');
    let { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    // Retry with trimmed password if user pasted accidental whitespace on mobile
    if (error && password !== password.trim()) {
      const retry = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password.trim(),
      });
      data = retry.data;
      error = retry.error;
    }
    if (error) return { ok: false, error: error.message };
    const adminOk = await checkAdminRole(data.user);
    if (!adminOk) {
      return {
        ok: false,
        error:
          'Signed in, but this account is not listed in public.admin_users yet. Add your user ID to admin_users in Supabase to unlock editing.',
      };
    }
    setEditMode(true);
    showToast('Welcome back! Live edit mode enabled.');
    return { ok: true };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setEditMode(false);
    setActiveDrawer(null);
    setInquiries([]);
    setCustomers([]);
    showToast('Signed out.');
  };

  // Site content mutations (Supabase public.site_content)
  const updateContentSection = async (key, nextValue) => {
    const previous = siteContent[key];
    setSiteContent((prev) => ({ ...prev, [key]: nextValue }));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('site_content')
        .upsert({ key, value: nextValue }, { onConflict: 'key' });
      if (error) throw error;
      flashSaveStatus('saved');
      showToast('Saved to database.');
      return { ok: true };
    } catch (err) {
      console.error(`Failed saving site_content[${key}]:`, err);
      setSiteContent((prev) => ({ ...prev, [key]: previous }));
      flashSaveStatus('error');
      showToast(err.message || 'Save failed. Check admin permissions.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateContentField = async (key, path, value) => {
    const currentSection = siteContent[key];
    const updatedSection = setNestedValue(currentSection, path, value);
    return updateContentSection(key, updatedSection);
  };

  // Menu item mutations (Supabase public.menu_items)
  const addMenuItem = async (item) => {
    const newItem = {
      ...item,
      id: item.id || `item-${Date.now()}`,
      isAvailable: item.isAvailable !== undefined ? item.isAvailable : true,
      showPrice: item.showPrice !== undefined ? item.showPrice : true,
      sortOrder: menuItems.length + 1,
    };
    setMenuItems((prev) => [newItem, ...prev]);
    flashSaveStatus('saving');
    try {
      const { error } = await supabase.from('menu_items').insert(mapAppItemToDb(newItem));
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Added "${newItem.name}" to database.`);
      return { ok: true, item: newItem };
    } catch (err) {
      console.error('Failed adding menu item:', err);
      setMenuItems((prev) => prev.filter((m) => m.id !== newItem.id));
      flashSaveStatus('error');
      showToast(err.message || 'Failed adding item.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateMenuItem = async (id, updatedFields) => {
    const existing = menuItems.find((item) => item.id === id);
    if (!existing) return { ok: false, error: 'Item not found' };
    const merged = { ...existing, ...updatedFields };
    setMenuItems((prev) => prev.map((item) => (item.id === id ? merged : item)));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('menu_items')
        .update(mapAppItemToDb(merged))
        .eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Updated "${merged.name}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed updating menu item:', err);
      setMenuItems((prev) => prev.map((item) => (item.id === id ? existing : item)));
      flashSaveStatus('error');
      showToast(err.message || 'Failed updating item.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteMenuItem = async (id) => {
    const existing = menuItems.find((item) => item.id === id);
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Removed "${existing?.name || 'item'}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed deleting menu item:', err);
      if (existing) setMenuItems((prev) => [existing, ...prev]);
      flashSaveStatus('error');
      showToast(err.message || 'Failed deleting item.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const toggleItemAvailability = (id) => {
    const item = menuItems.find((m) => m.id === id);
    if (!item) return;
    return updateMenuItem(id, { isAvailable: !item.isAvailable });
  };

  const toggleItemShowPrice = (id) => {
    const item = menuItems.find((m) => m.id === id);
    if (!item) return;
    return updateMenuItem(id, { showPrice: !item.showPrice });
  };

  // Plan mutations (Supabase public.plans)
  const updatePlan = async (id, updatedFields) => {
    const existing = plans.find((plan) => plan.id === id);
    if (!existing) return { ok: false, error: 'Plan not found' };
    const merged = {
      ...existing,
      ...updatedFields,
      pricing: updatedFields.pricing
        ? { ...existing.pricing, ...updatedFields.pricing }
        : existing.pricing,
      nutrition: updatedFields.nutrition
        ? { ...existing.nutrition, ...updatedFields.nutrition }
        : existing.nutrition,
    };
    setPlans((prev) => prev.map((plan) => (plan.id === id ? merged : plan)));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('plans')
        .update(mapAppPlanToDb(merged))
        .eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Saved "${merged.title}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed updating plan:', err);
      setPlans((prev) => prev.map((plan) => (plan.id === id ? existing : plan)));
      flashSaveStatus('error');
      showToast(err.message || 'Failed updating plan.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const addPlan = async (plan) => {
    const slugBase = (plan.slug || plan.title || `plan-${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const newPlan = {
      id: plan.id || `plan-${Date.now()}`,
      slug: slugBase,
      title: plan.title || 'New Meal Plan',
      deliveryTime: plan.deliveryTime || '7:00 AM – 9:00 AM',
      shortDescription: plan.shortDescription || '',
      description: plan.description || '',
      image:
        plan.image ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
      heroImage:
        plan.heroImage ||
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&h=600&fit=crop',
      pricing: {
        weekly: Number(plan.pricing?.weekly ?? 1299),
        monthly: Number(plan.pricing?.monthly ?? 4499),
      },
      benefits: Array.isArray(plan.benefits) ? plan.benefits : [],
      includes: Array.isArray(plan.includes) ? plan.includes : [],
      sampleMenu: Array.isArray(plan.sampleMenu) ? plan.sampleMenu : [],
      nutrition: plan.nutrition || {
        avgCalories: '400 kcal',
        protein: '25g',
        fiber: '10g',
        carbs: '40g',
      },
      color: 'from-primary to-emerald-600',
      icon: '🍽️',
      sortOrder: plans.length + 1,
    };
    setPlans((prev) => [...prev, newPlan]);
    flashSaveStatus('saving');
    try {
      const { error } = await supabase.from('plans').insert(mapAppPlanToDb(newPlan));
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Added "${newPlan.title}".`);
      return { ok: true, plan: newPlan };
    } catch (err) {
      console.error('Failed adding plan:', err);
      setPlans((prev) => prev.filter((p) => p.id !== newPlan.id));
      flashSaveStatus('error');
      showToast(err.message || 'Failed adding plan.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const deletePlan = async (id) => {
    const existing = plans.find((p) => p.id === id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase.from('plans').delete().eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Removed "${existing?.title || 'plan'}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed deleting plan:', err);
      if (existing) setPlans((prev) => [...prev, existing]);
      flashSaveStatus('error');
      showToast(err.message || 'Failed deleting plan.', 'error');
      return { ok: false, error: err.message };
    }
  };

  // Inquiry operations (Supabase public.inquiries)
  const addInquiry = async (inquiry) => {
    const newId = `inq-${Date.now()}`;
    const payload = {
      id: newId,
      type: inquiry.type || 'general',
      name: (inquiry.name || '').trim(),
      phone: inquiry.phone || '',
      email: inquiry.email || '',
      age: inquiry.age !== undefined ? String(inquiry.age) : null,
      height: inquiry.height !== undefined ? String(inquiry.height) : null,
      weight: inquiry.weight !== undefined ? String(inquiry.weight) : null,
      target_weight: inquiry.targetWeight !== undefined ? String(inquiry.targetWeight) : null,
      goal: inquiry.goal || null,
      food_preference: inquiry.foodPreference || null,
      plan_name: inquiry.planName || null,
      item_name: inquiry.itemName || null,
      message: inquiry.message || '',
      status: 'New',
    };

    try {
      const { error } = await supabase.from('inquiries').insert(payload);
      if (error) throw error;
      if (isAdmin) {
        setInquiries((prev) => [
          mapDbInquiryToApp({ ...payload, created_at: new Date().toISOString() }),
          ...prev,
        ]);
      }
      return { ok: true, id: newId };
    } catch (err) {
      console.error('Failed submitting inquiry:', err);
      return { ok: false, error: err.message };
    }
  };

  const deleteInquiry = async (id) => {
    const existing = inquiries.find((i) => i.id === id);
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    try {
      const { error } = await supabase.from('inquiries').delete().eq('id', id);
      if (error) throw error;
      showToast('Inquiry deleted.');
      return { ok: true };
    } catch (err) {
      console.error('Failed deleting inquiry:', err);
      if (existing) setInquiries((prev) => [existing, ...prev]);
      showToast(err.message || 'Failed deleting inquiry.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const markInquiryStatus = async (id, status) => {
    const existing = inquiries.find((i) => i.id === id);
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status } : inq))
    );
    try {
      const { error } = await supabase.from('inquiries').update({ status }).eq('id', id);
      if (error) throw error;
      showToast(`Status updated to ${status}.`);
      return { ok: true };
    } catch (err) {
      console.error('Failed updating inquiry status:', err);
      if (existing) {
        setInquiries((prev) =>
          prev.map((inq) => (inq.id === id ? existing : inq))
        );
      }
      showToast(err.message || 'Failed updating status.', 'error');
      return { ok: false, error: err.message };
    }
  };

  // Customer operations (Supabase public.customers)
  const addCustomer = async (customer) => {
    const newCustomer = {
      ...customer,
      id: customer.id || `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    flashSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('customers')
        .insert(mapAppCustomerToDb(newCustomer));
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Added customer "${newCustomer.name}".`);
      return { ok: true, customer: newCustomer };
    } catch (err) {
      console.error('Failed adding customer:', err);
      setCustomers((prev) => prev.filter((c) => c.id !== newCustomer.id));
      flashSaveStatus('error');
      showToast(err.message || 'Failed adding customer.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateCustomer = async (id, updatedFields) => {
    const existing = customers.find((c) => c.id === id);
    if (!existing) return { ok: false, error: 'Customer not found' };
    const merged = { ...existing, ...updatedFields };
    setCustomers((prev) => prev.map((c) => (c.id === id ? merged : c)));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('customers')
        .update(mapAppCustomerToDb(merged))
        .eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Updated customer "${merged.name}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed updating customer:', err);
      setCustomers((prev) => prev.map((c) => (c.id === id ? existing : c)));
      flashSaveStatus('error');
      showToast(err.message || 'Failed updating customer.', 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteCustomer = async (id) => {
    const existing = customers.find((c) => c.id === id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    flashSaveStatus('saving');
    try {
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) throw error;
      flashSaveStatus('saved');
      showToast(`Deleted customer "${existing?.name || 'customer'}".`);
      return { ok: true };
    } catch (err) {
      console.error('Failed deleting customer:', err);
      if (existing) setCustomers((prev) => [existing, ...prev]);
      flashSaveStatus('error');
      showToast(err.message || 'Failed deleting customer.', 'error');
      return { ok: false, error: err.message };
    }
  };

  // Reset DB content back to factory defaults (Admin only)
  const resetToDefaults = async () => {
    flashSaveStatus('saving');
    try {
      const contentRows = Object.entries(defaultSiteContent).map(([key, value]) => ({
        key,
        value,
      }));
      const [itemsRes, plansRes, contentRes] = await Promise.all([
        supabase
          .from('menu_items')
          .upsert(initialMenuItems.map((m, i) => mapAppItemToDb({ ...m, sortOrder: i + 1 })), {
            onConflict: 'id',
          }),
        supabase
          .from('plans')
          .upsert(defaultPlans.map((p, i) => mapAppPlanToDb({ ...p, sortOrder: i + 1 })), {
            onConflict: 'id',
          }),
        supabase.from('site_content').upsert(contentRows, { onConflict: 'key' }),
      ]);
      if (itemsRes.error) throw itemsRes.error;
      if (plansRes.error) throw plansRes.error;
      if (contentRes.error) throw contentRes.error;

      await refreshPublicData();
      flashSaveStatus('saved');
      showToast('Database reset to factory defaults.');
      return { ok: true };
    } catch (err) {
      console.error('Reset failed:', err);
      flashSaveStatus('error');
      showToast(err.message || 'Reset failed.', 'error');
      return { ok: false, error: err.message };
    }
  };

  // Derived convenience accessors
  const brand = siteContent.brand || defaultSiteContent.brand;
  const contactInfo = siteContent.contact || defaultSiteContent.contact;
  const navContent = siteContent.nav || defaultSiteContent.nav;
  const footerContent = siteContent.footer || defaultSiteContent.footer;
  const faqs = Array.isArray(siteContent.faqs) ? siteContent.faqs : defaultSiteContent.faqs;
  const fontsKey = JSON.stringify(siteContent.fonts || {});
  const fonts = React.useMemo(
    () => ({ ...DEFAULT_FONTS, ...(siteContent.fonts || {}) }),
    [fontsKey]
  );

  // Dynamically load any selected Google Fonts and apply per-section CSS rules
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const activeIds = new Set(Object.values(fonts));
    activeIds.forEach((fontId) => {
      const opt = FONT_OPTIONS.find((f) => f.id === fontId);
      if (!opt || !opt.googleHref) return;
      const linkId = `ff-font-${opt.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = opt.googleHref;
        document.head.appendChild(link);
      }
    });

    const styleId = 'ff-section-fonts-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    const cssRules = Object.entries(fonts)
      .map(([sectionKey, fontId]) => {
        const family = getFontCssFamily(fontId);
        return `[data-font-section="${sectionKey}"], [data-font-section="${sectionKey}"] h1, [data-font-section="${sectionKey}"] h2, [data-font-section="${sectionKey}"] h3, [data-font-section="${sectionKey}"] h4, [data-font-section="${sectionKey}"] p, [data-font-section="${sectionKey}"] a, [data-font-section="${sectionKey}"] button, [data-font-section="${sectionKey}"] li, [data-font-section="${sectionKey}"] dt, [data-font-section="${sectionKey}"] dd, [data-font-section="${sectionKey}"] label, [data-font-section="${sectionKey}"] input, [data-font-section="${sectionKey}"] select, [data-font-section="${sectionKey}"] textarea, [data-font-section="${sectionKey}"] span { font-family: ${family}; }`;
      })
      .join('\n');
    styleEl.textContent = cssRules;
  }, [fontsKey]);

  return (
    <DataContext.Provider
      value={{
        // Data
        menuItems,
        plans,
        siteContent,
        brand,
        contactInfo,
        navContent,
        footerContent,
        faqs,
        fonts,
        inquiries,
        customers,
        // Connection & loading
        isLoading,
        dbConnected,
        dbError,
        refreshPublicData,
        refreshInquiries,
        refreshCustomers,
        // Auth & admin
        user,
        isAdmin,
        authLoading,
        signIn,
        signOut,
        // Visual Live Editor state
        editMode: isAdmin && editMode,
        setEditMode,
        activeDrawer,
        setActiveDrawer,
        saveStatus,
        toast,
        showToast,
        // Mutations
        updateContentSection,
        updateContentField,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        toggleItemShowPrice,
        updatePlan,
        addPlan,
        deletePlan,
        addInquiry,
        deleteInquiry,
        markInquiryStatus,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        resetToDefaults,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
