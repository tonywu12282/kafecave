// Kafe Cave menu catalog + MCP tool definition.
// Data source: Shared/Transfers/d1f89141-54a3-4f27-a54c-b22566d825d2/gemini-code-1797476189165.md

export const MENU = [
  { id: 1, name: 'Espresso Double Shot', price: 22000, category: 'Drink', taste: 'Bitter', mood: 'Energizing', notes: ['Hot', 'Caffeinated', 'Vegan'] },
  { id: 2, name: 'Iced Americano', price: 24000, category: 'Drink', taste: 'Bitter', mood: 'Energizing', notes: ['Cold', 'Caffeinated', 'Vegan'] },
  { id: 3, name: 'Cafe Latte', price: 30000, category: 'Drink', taste: 'Sweet', mood: 'Calm', notes: ['Hot', 'Caffeinated'] },
  { id: 4, name: 'Iced Aren Latte', price: 32000, category: 'Drink', taste: 'Sweet', mood: 'Energizing', notes: ['Cold', 'Caffeinated'] },
  { id: 5, name: 'Matcha Latte', price: 34000, category: 'Drink', taste: 'Sweet', mood: 'Calm', notes: ['Hot', 'Caffeinated'] },
  { id: 6, name: 'Cold Brew Citrus Tonic', price: 35000, category: 'Drink', taste: 'Sour', mood: 'Refreshing', notes: ['Cold', 'Caffeinated', 'Vegan'] },
  { id: 7, name: 'Passionfruit Mint Cooler', price: 28000, category: 'Drink', taste: 'Sour', mood: 'Refreshing', notes: ['Cold', 'Vegan'] },
  { id: 8, name: 'Chamomile Honey Tea', price: 26000, category: 'Drink', taste: 'Sweet', mood: 'Calm', notes: ['Hot'] },
  { id: 9, name: 'Dark Cocoa Velvet', price: 33000, category: 'Drink', taste: 'Bitter', mood: 'Calm', notes: ['Hot'] },
  { id: 10, name: 'Strawberry Yogurt Fizz', price: 31000, category: 'Drink', taste: 'Sour', mood: 'Refreshing', notes: ['Cold'] },
  { id: 11, name: 'Butter Croissant', price: 25000, category: 'Food', taste: 'Savory', mood: 'Calm', notes: ['Hot'] },
  { id: 12, name: 'Pain au Chocolat', price: 28000, category: 'Food', taste: 'Sweet', mood: 'Calm', notes: ['Hot'] },
  { id: 13, name: 'Garlic Herb Bruschetta', price: 32000, category: 'Food', taste: 'Savory', mood: 'Energizing', notes: ['Hot', 'Vegan'] },
  { id: 14, name: 'Avocado Sourdough Toast', price: 42000, category: 'Food', taste: 'Savory', mood: 'Energizing', notes: ['Vegan'] },
  { id: 15, name: 'Berry Granola Bowl', price: 38000, category: 'Food', taste: 'Sour', mood: 'Refreshing', notes: ['Cold', 'Vegan'] },
  { id: 16, name: 'Lemon Cheesecake Slice', price: 36000, category: 'Food', taste: 'Sour', mood: 'Calm', notes: ['Cold'] },
  { id: 17, name: 'Tiramisu Classic', price: 38000, category: 'Food', taste: 'Sweet', mood: 'Calm', notes: ['Cold', 'Caffeinated'] },
  { id: 18, name: 'Truffle Mushroom Melt', price: 45000, category: 'Food', taste: 'Savory', mood: 'Energizing', notes: ['Hot'] },
  { id: 19, name: 'Spicy Tuna Ciabatta', price: 44000, category: 'Food', taste: 'Savory', mood: 'Energizing', notes: ['Hot'] },
  { id: 20, name: 'Mango Chia Pudding', price: 30000, category: 'Food', taste: 'Sweet', mood: 'Refreshing', notes: ['Cold', 'Vegan'] },
];

export const CATEGORIES = ['Drink', 'Food'];
export const TASTES = ['Sweet', 'Sour', 'Bitter', 'Savory'];
export const MOODS = ['Energizing', 'Calm', 'Refreshing'];

export const SEARCH_MENU = 'search_menu';

export const MENU_TOOLS = [
  {
    name: SEARCH_MENU,
    description:
      'Search the Kafe Cave menu. Always call this before recommending items. Filter by category, taste, mood, maximum price (Rp), caffeine preference, vegan, or a text query. Only set a filter when the visitor clearly asked for it; leave filters out to see the full menu.',
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: CATEGORIES, description: 'Drink or Food. Leave out for both.' },
        taste: { type: 'string', enum: TASTES, description: 'Dominant taste: Sweet, Sour, Bitter, or Savory. Only set when the visitor mentions it.' },
        mood: { type: 'string', enum: MOODS, description: 'Mood/occasion: Energizing, Calm, or Refreshing. Only set when the visitor mentions it.' },
        maxPrice: { type: 'number', description: 'Maximum budget in Rp (e.g. 35000). Only set when the visitor mentions a budget. Omit when there is no budget limit.' },
        caffeinated: { type: 'boolean', description: 'true = only caffeinated items, false = only non-caffeinated items. Omit when not specified.' },
        vegan: { type: 'boolean', description: 'true = only vegan items. Omit when not specified.' },
        query: { type: 'string', description: 'Free-text search over name, taste, mood, and notes (e.g. "coffee", "croissant", "cold"). Use for item keywords.' },
      },
    },
    annotations: { readOnlyHint: true },
  },
];

function asNumber(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : NaN;
}

function asBool(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true') return true;
    if (v === 'false') return false;
  }
  return null;
}

function normalize(value, allowed) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  return allowed.find((option) => option.toLowerCase() === v) ?? null;
}

function matches(item, { q, category, taste, mood, budget, caffeinated, vegan }) {
  if (category && item.category !== category) return false;
  if (taste && item.taste !== taste) return false;
  if (mood && item.mood !== mood) return false;
  if (budget !== undefined && item.price > budget) return false;
  if (caffeinated !== null) {
    const has = item.notes.includes('Caffeinated');
    if (has !== caffeinated) return false;
  }
  if (vegan !== null) {
    const has = item.notes.includes('Vegan');
    if (has !== vegan) return false;
  }
  if (q) {
    const hay = [item.name, item.category, item.taste, item.mood, ...item.notes].join(' ').toLowerCase();
    const direct = hay.includes(q);
    // Small keyword aliases so common requests like "coffee" still match menu items.
    const aliases =
      (/(coffee|kopi|espresso)/.test(q) && (item.category === 'Drink' && item.notes.includes('Caffeinated'))) ||
      (/(tea|teh)/.test(q) && /tea/.test(item.name.toLowerCase())) ||
      (/(chocolate|coklat|cocoa)/.test(q) && /choco|cocoa/.test(item.name.toLowerCase())) ||
      (/(cake|dessert|manis)/.test(q) && item.category === 'Food' && item.taste === 'Sweet') ||
      (/(snack|food|makanan)/.test(q) && item.category === 'Food') ||
      (/(drink|minum)/.test(q) && item.category === 'Drink');
    if (!direct && !aliases) return false;
  }
  return true;
}

function toResult(item) {
  return {
    name: item.name,
    price: `Rp${item.price.toLocaleString('id-ID')}`,
    priceValue: item.price,
    category: item.category,
    taste: item.taste,
    mood: item.mood,
    notes: item.notes,
  };
}

export function searchMenu(args = {}) {
  const maxPrice = asNumber(args.maxPrice);
  if (maxPrice !== undefined && Number.isNaN(maxPrice)) {
    return { error: `maxPrice must be a number like 35000. Got ${JSON.stringify(args.maxPrice)}.` };
  }
  // Treat 0/negative as "no budget limit" to tolerate model placeholders like 0 or "no limit".
  const budget = maxPrice !== undefined && maxPrice > 0 ? maxPrice : undefined;
  const q = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
  const category = normalize(args.category, CATEGORIES);
  const taste = normalize(args.taste, TASTES);
  const mood = normalize(args.mood, MOODS);
  const caffeinated = asBool(args.caffeinated);
  const vegan = asBool(args.vegan);

  const base = { q, category, taste, mood, budget, caffeinated, vegan };
  let items = MENU.filter((item) => matches(item, base));

  // If the model over-filtered and got nothing, relax non-essential filters so we still return
  // useful real menu options (prevents false "not on the menu" answers).
  let relaxed = [];
  if (items.length === 0) {
    const attempts = [
      ['mood', { ...base, mood: null }],
      ['taste', { ...base, taste: null }],
      ['mood,taste', { ...base, mood: null, taste: null }],
      ['mood,taste,caffeinated', { ...base, mood: null, taste: null, caffeinated: null }],
      ['mood,taste,caffeinated,vegan', { ...base, mood: null, taste: null, caffeinated: null, vegan: null }],
      ['mood,taste,caffeinated,vegan,category', { ...base, mood: null, taste: null, caffeinated: null, vegan: null, category: null }],
      ['all-filters', { q: '', category: null, taste: null, mood: null, budget: undefined, caffeinated: null, vegan: null }],
    ];
    for (const [label, f] of attempts) {
      const found = MENU.filter((item) => matches(item, f));
      if (found.length > 0) {
        items = found;
        relaxed = label.split(',');
        break;
      }
    }
  }

  const result = { count: items.length, items: items.map(toResult) };
  if (relaxed.length > 0) {
    result.note = `No exact match for all filters; relaxed: ${relaxed.join(', ')}. Suggest the closest items.`;
    result.relaxed = relaxed;
  }

  // When the model guessed many filters (common) and there was no keyword query,
  // also return broader alternatives so it can still answer correctly (e.g. "coffee", "something sweet").
  const activeFilters = [category, taste, mood, budget !== undefined ? budget : null, caffeinated, vegan].filter((v) => v !== null).length;
  if (!q && activeFilters >= 2 && relaxed.length === 0) {
    const altAttempts = [
      { ...base, mood: null },
      { ...base, mood: null, taste: null },
      { ...base, taste: null },
      { ...base, mood: null, taste: null, caffeinated: null, vegan: null },
      { ...base, mood: null, taste: null, caffeinated: null, vegan: null, category: null },
    ];
    const seen = new Set(items.map((i) => i.id));
    const alts = [];
    for (const f of altAttempts) {
      for (const item of MENU.filter((it) => matches(it, f))) {
        if (!seen.has(item.id)) { seen.add(item.id); alts.push(item); }
      }
      if (alts.length >= 8) break;
    }
    if (alts.length > 0) {
      result.closeAlternatives = alts.slice(0, 8).map(toResult);
      // Merge alternatives into items too, so the model sees real options even if it ignores the note.
      result.items = [...items, ...alts.slice(0, 8)].map(toResult);
      result.count = result.items.length;
      result.note = (result.note ? result.note + ' ' : '') + 'Some filters may be guessed. closeAlternatives/items include other real menu options; pick what best matches the visitor request.';
    }
  }

  return result;
}
