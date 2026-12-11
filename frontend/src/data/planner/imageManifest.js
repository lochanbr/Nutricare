/**
 * Audited Meal Image Manifest, Attribution Records & Acquisition Backlog.
 * Every entry in `ACCURATE_IMAGE_AUDIT` was visually inspected against its local JPG
 * and mapped strictly 1:1 to a verified existing recipe ID.
 *
 * Visual & MD5 Audit History:
 * - Removed `fish-curry.jpg` and `omelette.jpg` (duplicate MD5 `A68795EC4720CAEC704685887D94EE40` of `pesarattu.jpg`).
 * - Fixed 16 orphaned `primaryRecipeId` pointers to match actual catalogue recipe IDs.
 * - Re-mapped `jollof_bowl` from vegan `west-african-jollof-beans` to `nc-exp-af-jollof-chicken-peas`
 *   because `jollof-bowl.jpg` visibly shows jollof rice served with roasted chicken.
 * - Excluded 5 visually mismatched local assets (`avocado-toast.jpg` shows cold-cut meat/ham;
 *   `bean-avocado-bowl.jpg` shows braised meat on rice; `japanese-miso-tofu.jpg` shows beef gyudon;
 *   `hummus-pita.jpg` shows stuffed falafel/meat pita; `yogurt-fruit.jpg` shows dry cocoa powder in batter)
 *   plus `balanced_thali` (homepage hero asset) so mismatched dishes never display the wrong food.
 */

export const AUDIT_DATE = '2026-12-11'

export const ACCURATE_IMAGE_AUDIT = Object.freeze({
  idli_sambar: { primaryRecipeId: 'idli-sambar', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x640' },
  pesarattu: { primaryRecipeId: 'pesarattu-green-gram', licence: 'CC BY-SA 3.0', source: 'Wikimedia Commons', dimensions: '400x301' },
  poha: { primaryRecipeId: 'kanda-poha-peanuts', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x540' },
  upma: { primaryRecipeId: 'vegetable-upma', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x540' },
  masala_dosa: { primaryRecipeId: 'masala-dosa-chutney', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x591' },
  dal_rice: { primaryRecipeId: 'dal-tadka-rice-salad', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '330x442' },
  rajma_chawal: { primaryRecipeId: 'rajma-chawal-salad', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x1707' },
  ragi_mudde: { primaryRecipeId: 'ragi-mudde-sambar', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x640' },
  palak_paneer_roti: { primaryRecipeId: 'palak-paneer-roti-curd', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x1280' },
  chole: { primaryRecipeId: 'chole-phulka-salad', licence: 'CC BY 2.0', source: 'Wikimedia Commons', dimensions: '960x640' },
  curd_rice: { primaryRecipeId: 'curd-rice-pomegranate', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x727' },
  sprouts_salad: { primaryRecipeId: 'sprouted-moong-chaat', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x640' },
  khichdi: { primaryRecipeId: 'veg-moong-khichdi', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x881' },
  roti_dal_sabzi: { primaryRecipeId: 'roti-dal-bhindi-sabzi', licence: 'CC BY-SA 2.0', source: 'Wikimedia Commons', dimensions: '960x720' },
  oatmeal_berries: { primaryRecipeId: 'oatmeal-berries-bowl', licence: 'CC BY 4.0', source: 'Wikimedia Commons', dimensions: '960x720' },
  lentil_bowl: { primaryRecipeId: 'hearty-lentil-vegetable-soup', licence: 'CC0', source: 'Wikimedia Commons', dimensions: '960x720' },
  grilled_chicken_salad: { primaryRecipeId: 'grilled-chicken-greens-salad', licence: 'CC BY 2.0', source: 'Wikimedia Commons', dimensions: '960x768' },
  jollof_bowl: { primaryRecipeId: 'nc-exp-af-jollof-chicken-peas', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x1280' },
  tofu_stirfry: { primaryRecipeId: 'thai-tofu-cashew-rice', licence: 'CC BY 2.0', source: 'Wikimedia Commons', dimensions: '640x480' },
  mediterranean_pasta: { primaryRecipeId: 'mediterranean-pasta-pomodoro', licence: 'CC BY 2.0', source: 'Wikimedia Commons', dimensions: '958x902' },
  grilled_salmon: { primaryRecipeId: 'nordic-grilled-salmon-greens', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons', dimensions: '960x720' },
})

export const EXCLUDED_MISMATCHED_ASSETS = Object.freeze({
  avocado_toast: 'avocado-toast.jpg depicts ham/cold-cut slices alongside avocado, mismatching eggetarian avocado-egg-toast.',
  bean_avocado_bowl: 'bean-avocado-bowl.jpg depicts braised pork/meat & shallots on rice, mismatching vegan bean bowls.',
  japanese_miso_tofu: 'japanese-miso-tofu.jpg depicts beef gyudon rice bowl alongside miso soup, mismatching vegan tofu meals.',
  hummus_pita: 'hummus-pita.jpg depicts filled falafel/shawarma sandwich rather than hummus dip & raw vegetable sticks.',
  yogurt_fruit: 'yogurt-fruit.jpg depicts dry cocoa powder in mixing batter rather than yogurt & fresh fruit parfait.',
  balanced_thali: 'Aliases homepage hero-thali.jpg rather than a single catalogued recipe.',
})

export const IMAGE_ACQUISITION_BACKLOG = Object.freeze([
  { dish: 'South Indian Fish Curry & Rice (fish-curry-rice)', searchTerms: 'Kerala fish curry rice Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Masala Vegetable Omelette & Toast (egg-omelette-toast)', searchTerms: 'vegetable omelette wholemeal toast Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Japanese Miso Tofu & Rice Set (japanese-miso-tofu-set)', searchTerms: 'miso soup tofu rice teishoku Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Korean Bibimbap Vegetable Tofu Bowl (nc-exp-as-korean-bibimbap-tofu-bowl)', searchTerms: 'vegetarian bibimbap bowl Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Indonesian Gado-Gado (nc-exp-as-indo-gado-gado-bowl)', searchTerms: 'gado gado Indonesian salad Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Shakshuka Poached Eggs (nc-exp-me-shakshuka-eggs)', searchTerms: 'shakshuka skillet tomato eggs Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Hummus & Vegetable Sticks (middle-eastern-hummus-pita)', searchTerms: 'hummus pita carrot cucumber Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Greek Yogurt & Berry Fruit Bowl (greek-yogurt-fruit-bowl)', searchTerms: 'greek yogurt berries walnuts bowl Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
  { dish: 'Mexican Black Bean & Avocado Bowl (latin-black-bean-avocado-bowl)', searchTerms: 'black bean rice avocado burrito bowl Wikimedia Commons', licenceRequired: 'CC0 / CC BY / CC BY-SA 4.0' },
])

export function getImageAuditRecord(recipe) {
  if (!recipe || !recipe.imageKey) return null
  const auditEntry = ACCURATE_IMAGE_AUDIT[recipe.imageKey]
  if (!auditEntry) return null
  const isAccurate =
    recipe.imageVerified === true || auditEntry.primaryRecipeId === recipe.id
  return isAccurate ? { ...auditEntry, auditDate: AUDIT_DATE } : null
}
