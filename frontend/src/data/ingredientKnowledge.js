/**
 * Local educational ingredient dataset for Label Lens.
 * Neutral, non-diagnostic explanations of common packaged food ingredients.
 */
export const INGREDIENT_KNOWLEDGE = [
  {
    canonicalName: 'Rolled oats / Wholegrain oats',
    aliases: ['rolled oats', 'wholegrain oats', 'whole grain oats', 'oats'],
    category: 'Whole Grain',
    explanation:
      'Whole oat groats that have been steamed and flattened into flakes.',
    purpose: 'Provides hearty texture, complex carbohydrates, and natural bulk.',
    context:
      'Contains soluble beta-glucan fibre alongside modest plant protein and minerals.',
  },
  {
    canonicalName: 'Roasted almonds',
    aliases: ['roasted almonds', 'almonds', 'almond'],
    category: 'Tree Nut',
    explanation: 'Dry-roasted edible seeds of the almond tree.',
    purpose: 'Adds crunch, nutty flavour, and plant-based richness.',
    context:
      'Supplies mostly unsaturated fats, vitamin E, magnesium, and protein. Declared as a tree-nut allergen.',
  },
  {
    canonicalName: 'Date syrup',
    aliases: ['date syrup', 'dates', 'date paste'],
    category: 'Fruit-Derived Sweetener',
    explanation: 'A concentrated dark syrup pressed from whole dates.',
    purpose: 'Binds dry ingredients together while adding natural caramel-like sweetness.',
    context:
      'Even when fruit-derived, concentrated syrups contribute to total and added sugars on nutrition labels.',
  },
  {
    canonicalName: 'Millet puffs (ragi, jowar)',
    aliases: ['millet puffs', 'ragi', 'jowar', 'millet', 'finger millet', 'sorghum'],
    category: 'Traditional Millet Grain',
    explanation:
      'Popped or puffed traditional Indian millet grains such as finger millet (ragi) and sorghum (jowar).',
    purpose: 'Creates crispiness and light volume in bars and snacks.',
    context:
      'Millets naturally contribute complex carbohydrates, dietary fibre, and trace minerals such as iron and calcium (especially ragi).',
  },
  {
    canonicalName: 'Pea protein isolate',
    aliases: ['pea protein isolate', 'pea protein'],
    category: 'Plant Protein',
    explanation:
      'Concentrated protein extracted from yellow split peas.',
    purpose: 'Increases total protein content and helps bind bar textures without dairy.',
    context:
      'Offers a concentrated plant-based protein source with minimal fat or sugar.',
  },
  {
    canonicalName: 'Pumpkin seeds',
    aliases: ['pumpkin seeds', 'pepitas'],
    category: 'Seed',
    explanation: 'Edible shelled kernels from pumpkins.',
    purpose: 'Adds crunch and visual texture.',
    context:
      'Contributes plant protein, predominantly unsaturated fats, zinc, and magnesium.',
  },
  {
    canonicalName: 'Cold-pressed sunflower oil',
    aliases: ['cold-pressed sunflower oil', 'sunflower oil'],
    category: 'Plant Oil',
    explanation:
      'Oil pressed mechanically from sunflower seeds without high-heat refining.',
    purpose: 'Keeps bars moist and improves mouthfeel.',
    context:
      'Predominantly unsaturated fat with relatively low saturated fat compared with tropical oils.',
  },
  {
    canonicalName: 'Cocoa powder',
    aliases: ['cocoa powder', 'cocoa', 'cocoa solids'],
    category: 'Flavouring',
    explanation: 'Unsweetened powder made from roasted, ground cacao beans with most cocoa butter removed.',
    purpose: 'Provides rich chocolate flavour and colour.',
    context:
      'Naturally low in sugar on its own and contains plant polyphenols and dietary fibre.',
  },
  {
    canonicalName: 'Sea salt / Iodised salt',
    aliases: ['sea salt', 'iodised salt', 'iodized salt', 'salt', 'table salt'],
    category: 'Seasoning',
    explanation: 'Sodium chloride obtained from evaporated seawater or refined mineral salt.',
    purpose: 'Enhances flavour balance and acts as a mild preservative.',
    context:
      'Primary contributor to sodium content on nutrition labels; iodised salt also supplies dietary iodine.',
  },
  {
    canonicalName: 'Natural vanilla extract',
    aliases: ['natural vanilla extract', 'vanilla extract', 'vanilla'],
    category: 'Aroma & Flavour',
    explanation: 'Flavouring extracted from cured vanilla pods.',
    purpose: 'Rounds out sweetness and adds warm aroma in tiny amounts.',
    context: 'Used in trace quantities with negligible impact on macronutrients.',
  },
  {
    canonicalName: 'Sunflower lecithin / Soy lecithin',
    aliases: ['sunflower lecithin', 'soy lecithin', 'lecithin'],
    category: 'Emulsifier',
    explanation:
      'Plant-derived phospholipids from sunflower seeds or soybeans.',
    purpose: 'Helps oils and dry ingredients blend smoothly without separating.',
    context:
      'Used in very small amounts. Soy-derived lecithin may require allergen labelling depending on local regulations.',
  },
  {
    canonicalName: 'Refined cane sugar',
    aliases: ['refined cane sugar', 'cane sugar', 'sugar', 'sucrose'],
    category: 'Sweetener',
    explanation: 'Purified crystalline sucrose extracted from sugarcane.',
    purpose: 'Provides sweetness, crispness, browning, and shelf stability.',
    context:
      'Counts directly toward Added Sugars; supplies energy (4 kcal/g) without fibre or micronutrients.',
  },
  {
    canonicalName: 'Palmolein oil / Palm oil',
    aliases: ['palmolein oil', 'palm oil', 'refined palm oil', 'palmolein'],
    category: 'Plant Oil',
    explanation: 'Fractionated oil derived from the fruit of oil palms.',
    purpose: 'Provides semi-solid structure, crispness, and heat stability in packaged foods.',
    context:
      'Higher in saturated fat (~40–50%) than sunflower or mustard oil, which increases saturated fat per serving.',
  },
  {
    canonicalName: 'Honey',
    aliases: ['honey', 'natural honey'],
    category: 'Sweetener',
    explanation: 'Thick natural nectar produced by honeybees.',
    purpose: 'Acts as a sweetener and natural humectant (retains moisture).',
    context:
      'Classified as free/added sugar in nutrition guidance; composed mainly of fructose and glucose.',
  },
  {
    canonicalName: 'Rice crisps',
    aliases: ['rice crisps', 'puffed rice', 'rice flour'],
    category: 'Refined Grain',
    explanation: 'Expanded or extruded puffs made from milled rice.',
    purpose: 'Adds light crunch and volume.',
    context:
      'Provides easily digested carbohydrates with lower fibre than whole grains.',
  },
  {
    canonicalName: 'Wheat flour',
    aliases: ['wheat flour', 'refined wheat flour', 'maida', 'whole wheat flour'],
    category: 'Grain Flour',
    explanation: 'Finely milled flour obtained from wheat kernels.',
    purpose: 'Provides structure, binding, and crispness in baked or extruded snacks.',
    context:
      'Contains gluten (a key allergen for people with coeliac disease or wheat sensitivity).',
  },
  {
    canonicalName: 'Caramel colour',
    aliases: ['caramel colour', 'caramel color', 'e150'],
    category: 'Food Colour',
    explanation: 'A water-soluble brown colouring made by controlled heating of food-grade carbohydrates.',
    purpose: 'Creates uniform golden-brown visual appearance.',
    context:
      'Used in very small amounts strictly for appearance; does not meaningfully alter calorie values.',
  },
]

/**
 * Looks up an educational explanation for an ingredient string using exact or substring matching.
 */
export function lookupIngredientInfo(rawIngredient) {
  const cleaned = String(rawIngredient || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

  if (!cleaned) return null

  // Exact alias match first
  for (const entry of INGREDIENT_KNOWLEDGE) {
    if (entry.aliases.some((alias) => alias === cleaned)) {
      return entry
    }
  }

  // Partial match (e.g. "organic rolled oats (62%)" matches "rolled oats")
  for (const entry of INGREDIENT_KNOWLEDGE) {
    if (entry.aliases.some((alias) => cleaned.includes(alias))) {
      return entry
    }
  }

  return null
}
