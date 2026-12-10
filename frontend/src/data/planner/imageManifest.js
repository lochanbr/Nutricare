/**
 * Audited Meal Image Manifest & Accuracy Overrides (pure JS metadata, zero asset imports).
 * Records licence, source attribution, retrieval/audit date, and explicit overrides
 * where Phase 0 asset inspection detected mismatched photography.
 *
 * Key Audit Findings:
 * - `fish-curry.jpg`, `omelette.jpg`, and `pesarattu.jpg` shared identical MD5 bytes
 *   (`A68795EC4720CAEC704685887D94EE40`) depicting Pesarattu. Therefore `fish_curry`
 *   and `omelette` are excluded here and always resolve to safe category/slot fallbacks.
 */

export const AUDIT_DATE = '2026-12-10'

export const ACCURATE_IMAGE_AUDIT = Object.freeze({
  idli_sambar: { primaryRecipeId: 'idli-sambar', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  pesarattu: { primaryRecipeId: 'pesarattu-green-gram', licence: 'CC BY-SA 3.0', source: 'Wikimedia Commons' },
  poha: { primaryRecipeId: 'kanda-poha-peanuts', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  upma: { primaryRecipeId: 'rava-vegetable-upma', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  masala_dosa: { primaryRecipeId: 'masala-dosa-chutney', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  dal_rice: { primaryRecipeId: 'dal-tadka-brown-rice', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  rajma_chawal: { primaryRecipeId: 'rajma-chawal-bowl', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  ragi_mudde: { primaryRecipeId: 'ragi-mudde-sambar', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  palak_paneer_roti: { primaryRecipeId: 'palak-paneer-roti', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  chole: { primaryRecipeId: 'chole-jeera-rice', licence: 'CC BY 2.0', source: 'Wikimedia Commons' },
  curd_rice: { primaryRecipeId: 'curd-rice-pomegranate', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  sprouts_salad: { primaryRecipeId: 'moong-sprouts-sundal', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  khichdi: { primaryRecipeId: 'moong-dal-khichdi', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  roti_dal_sabzi: { primaryRecipeId: 'roti-dal-bhindi-sabzi', licence: 'CC BY-SA 2.0', source: 'Wikimedia Commons' },
  balanced_thali: { primaryRecipeId: 'besan-chilla-curd', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons / Wind Hashira' },
  oatmeal_berries: { primaryRecipeId: 'oatmeal-berries-bowl', licence: 'CC BY 4.0', source: 'Wikimedia Commons' },
  avocado_toast: { primaryRecipeId: 'avocado-egg-wholegrain-toast', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  lentil_bowl: { primaryRecipeId: 'turkish-red-lentil-soup', licence: 'CC0', source: 'Wikimedia Commons' },
  hummus_pita: { primaryRecipeId: 'hummus-veggie-sticks', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  grilled_chicken_salad: { primaryRecipeId: 'grilled-chicken-quinoa-salad', licence: 'CC BY 2.0', source: 'Wikimedia Commons' },
  japanese_miso_tofu: { primaryRecipeId: 'japanese-miso-tofu-rice', licence: 'CC BY 4.0', source: 'Wikimedia Commons' },
  jollof_bowl: { primaryRecipeId: 'west-african-jollof-beans', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  tofu_stirfry: { primaryRecipeId: 'teriyaki-tofu-edamame-stirfry', licence: 'CC BY 2.0', source: 'Wikimedia Commons' },
  mediterranean_pasta: { primaryRecipeId: 'mediterranean-pasta-primavera', licence: 'CC BY 2.0', source: 'Wikimedia Commons' },
  bean_avocado_bowl: { primaryRecipeId: 'mexican-black-bean-rice-bowl', licence: 'CC0', source: 'Wikimedia Commons' },
  grilled_salmon: { primaryRecipeId: 'baked-herb-salmon-potatoes', licence: 'CC BY-SA 4.0', source: 'Wikimedia Commons' },
  yogurt_fruit: { primaryRecipeId: 'greek-yogurt-walnut-parfait', licence: 'CC0', source: 'Wikimedia Commons' },
})

export function getImageAuditRecord(recipe) {
  if (!recipe || !recipe.imageKey) return null
  const auditEntry = ACCURATE_IMAGE_AUDIT[recipe.imageKey]
  if (!auditEntry) return null
  const isAccurate =
    recipe.imageVerified === true || auditEntry.primaryRecipeId === recipe.id
  return isAccurate ? { ...auditEntry, auditDate: AUDIT_DATE } : null
}
