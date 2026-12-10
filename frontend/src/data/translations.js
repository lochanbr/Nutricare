import i18n, { SUPPORTED_LANGUAGES } from '../i18n'

/**
 * Six initial Phase 8 NutriCare languages:
 * English (en), Kannada (kn), Hindi (hi), Tamil (ta), Telugu (te), Malayalam (ml)
 */
export const LANGUAGES = SUPPORTED_LANGUAGES

export const GOAL_OPTIONS = [
  { id: 'lose-weight', key: 'loseWeight' },
  { id: 'gain-weight', key: 'gainWeight' },
  { id: 'eat-healthier', key: 'eatHealthier' },
  { id: 'build-strength', key: 'buildStrength' },
]

/**
 * Builds legacy compatibility object backed directly by i18next translation bundles
 * so existing Phase 1/2 components automatically reflect all 6 languages cleanly.
 */
export function buildHomeBundleProxy(langCode) {
  const fixedT = i18n.getFixedT(langCode || i18n.language || 'en')
  return {
    nav: {
      tools: fixedT('common:nav.tools'),
      learn: fixedT('common:nav.learn'),
      yourSpace: fixedT('common:nav.yourSpace'),
      startJourney: fixedT('common:nav.startJourney'),
      bodySignals: fixedT('common:nav.bodySignals'),
      infoCentre: fixedT('common:nav.infoCentre'),
      dietPlanner: fixedT('common:nav.dietPlanner'),
      fitness: fixedT('common:nav.fitness'),
      fitnessShort: fixedT('common:nav.fitnessShort'),
      dashboard: fixedT('common:nav.dashboard'),
      liveBadge: fixedT('common:nav.liveBadge'),
      toolsHeading: fixedT('home:tools.heading'),
      toolsSubheading: fixedT('home:tools.subheading'),
      upcomingBadge: fixedT('common:nav.upcomingBadge'),
      menuOpen: fixedT('common:nav.menuOpen'),
      menuClose: fixedT('common:nav.menuClose'),
      languageLabel: fixedT('common:nav.languageLabel'),
    },
    hero: {
      eyebrow: fixedT('home:hero.eyebrow'),
      headlinePrefix: fixedT('home:hero.headlinePrefix'),
      headlineMade: fixedT('home:hero.headlineMade'),
      headlineHighlight: fixedT('home:hero.headlineHighlight'),
      body: fixedT('home:hero.body'),
      goalPrompt: fixedT('home:hero.goalPrompt'),
      goals: {
        loseWeight: fixedT('home:hero.goals.loseWeight'),
        gainWeight: fixedT('home:hero.goals.gainWeight'),
        eatHealthier: fixedT('home:hero.goals.eatHealthier'),
        buildStrength: fixedT('home:hero.goals.buildStrength'),
      },
      primaryCta: fixedT('home:hero.primaryCta'),
      secondaryCta: fixedT('home:hero.secondaryCta'),
      trustLine: fixedT('home:hero.trustLine'),
      plateAlt: fixedT('home:hero.plateAlt'),
      plateHint: fixedT('home:hero.plateHint'),
    },
    annotations: {
      protein: {
        label: fixedT('home:annotations.protein.label'),
        item: fixedT('home:annotations.protein.item'),
        note: fixedT('home:annotations.protein.note'),
      },
      iron: {
        label: fixedT('home:annotations.iron.label'),
        item: fixedT('home:annotations.iron.item'),
        note: fixedT('home:annotations.iron.note'),
      },
      fibre: {
        label: fixedT('home:annotations.fibre.label'),
        item: fixedT('home:annotations.fibre.item'),
        note: fixedT('home:annotations.fibre.note'),
      },
      explore: {
        label: fixedT('home:annotations.explore.label'),
        item: fixedT('home:annotations.explore.item'),
        note: fixedT('home:annotations.explore.note'),
      },
    },
    handoff: {
      energyEyebrow: fixedT('home:handoff.energyEyebrow'),
      energyTitle: fixedT('home:handoff.energyTitle'),
      energyBody: fixedT('home:handoff.energyBody'),
      selectedFocusLabel: fixedT('home:handoff.selectedFocusLabel'),
      noFocusLabel: fixedT('home:handoff.noFocusLabel'),
      clearFocus: fixedT('home:handoff.clearFocus'),
      journeyEyebrow: fixedT('home:handoff.journeyEyebrow'),
      journeyTitle: fixedT('home:handoff.journeyTitle'),
      journeyBody: fixedT('home:handoff.journeyBody'),
      phaseStatus: fixedT('home:handoff.phaseStatus'),
    },
  }
}
