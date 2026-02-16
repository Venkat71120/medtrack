export const FREQUENCIES = {
  once_daily: { label: 'Once daily', perDay: 1 },
  twice_daily: { label: 'Twice daily (Morning & Evening)', perDay: 2 },
  thrice_daily: { label: 'Thrice daily', perDay: 3 },
  once_weekly: { label: 'Once weekly', perDay: 1 / 7 },
  alternate_days: { label: 'Alternate days', perDay: 0.5 },
  custom: { label: 'Custom', perDay: null },
};

export const today = () => new Date().toISOString().split('T')[0];

export const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const daysBetween = (d1, d2) => {
  const a = new Date(d1); a.setHours(0,0,0,0);
  const b = new Date(d2); b.setHours(0,0,0,0);
  return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
};

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const calcDaysRemaining = (med) => {
  const perDay = med.frequency === 'custom' ? med.customPerDay : (FREQUENCIES[med.frequency]?.perDay || 1);
  if (perDay <= 0) return 9999;
  const daysTotal = Math.floor(med.units / perDay);
  const start = new Date(med.startDate);
  const end = new Date(start);
  end.setDate(end.getDate() + daysTotal);
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
};

export const calcExpiryDate = (med) => {
  const perDay = med.frequency === 'custom' ? med.customPerDay : (FREQUENCIES[med.frequency]?.perDay || 1);
  if (perDay <= 0) return 'N/A';
  const daysTotal = Math.floor(med.units / perDay);
  return addDays(med.startDate, daysTotal);
};

export const getPerDay = (med) =>
  med.frequency === 'custom' ? med.customPerDay : (FREQUENCIES[med.frequency]?.perDay || 1);
