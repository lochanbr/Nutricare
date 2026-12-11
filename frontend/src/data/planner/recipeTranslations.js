/**
 * High-confidence Multilingual Recipe Translations (Phase 9).
 * Covers core South Asian and international everyday dishes across:
 * Kannada (kn), Hindi (hi), Tamil (ta), Telugu (te), and Malayalam (ml).
 *
 * Rules:
 * - Numeric quantities and units stay exact.
 * - Recipes without an entry for the active locale fall back cleanly to English
 *   with an explicit fallback label rather than mixed or placeholder text.
 */

export const SUPPORTED_RECIPE_LOCALES = Object.freeze(['kn', 'hi', 'ta', 'te', 'ml'])

export const RECIPE_TRANSLATIONS = Object.freeze({
  'idli-sambar': {
    kn: {
      name: 'ಇಡ್ಲಿ ಮತ್ತು ತರಕಾರಿ ಸಾಂಬಾರ್',
      description: 'ಬೇಳೆ ಮತ್ತು ತರಕಾರಿ ಸಾಂಬಾರ್‌ನೊಂದಿಗೆ 3 ಆವಿಯಲ್ಲಿ ಬೇಯಿಸಿದ ಅಕ್ಕಿ-ಉದ್ದಿನ ಇಡ್ಲಿಗಳು.',
      steps: [
        'ಹುದುಗಿಸಿದ ಇಡ್ಲಿ ಹಿಟ್ಟನ್ನು ಎಣ್ಣೆ ಹಚ್ಚಿದ ತಟ್ಟೆಗಳಲ್ಲಿ 10–12 ನಿಮಿಷ ಆವಿಯಲ್ಲಿ ಬೇಯಿಸಿ.',
        'ಬೇಯಿಸಿದ ತೊಗರಿಬೇಳೆಯನ್ನು ಕ್ಯಾರೆಟ್, ಟೊಮೆಟೊ, ಅರಿಶಿನ ಮತ್ತು ಸಾಂಬಾರ್ ಪುಡಿಯೊಂದಿಗೆ ಕುದಿಸಿ.',
        'ಸಾಸಿವೆ ಮತ್ತು ಕರಿಬೇವಿನ ಒಗ್ಗರಣೆ ಸೇರಿಸಿ ಬಿಸಿಯಾಗಿ ಬಡಿಸಿ.',
      ],
    },
    hi: {
      name: 'इडली और सब्ज़ी सांबर',
      description: 'दाल और सब्ज़ियों के सांबर के साथ भाप में पकी 3 चावल-उड़द की इडलियां।',
      steps: [
        'ख़मीर उठे इडली के घोल को सांचों में 10–12 मिनट तक भाप में पकाएं।',
        'पकी तूर दाल को गाजर, टमाटर, हल्दी और सांबर मसाले के साथ उबालें।',
        'राई और करी पत्ते का हल्का तड़का लगाकर परोसें।',
      ],
    },
    ta: {
      name: 'இட்லி மற்றும் காய்கறி சாம்பார்',
      description: 'பருப்பு மற்றும் காய்கறி சாம்பாருடன் ஆவியில் வேகவைத்த 3 இட்லிகள்.',
      steps: [
        'புளித்த இட்லி மாவை தட்டுகளில் ஊற்றி 10–12 நிமிடங்கள் ஆவியில் வேகவைக்கவும்.',
        'வேகவைத்த துவரம் பருப்பை கேரட், தக்காளி, மஞ்சள் மற்றும் சாம்பார் பொடியுடன் கொதிக்கவைக்கவும்.',
        'கடுகு மற்றும் கறிவேப்பிலை தாளித்து சூடாகப் பரிமாறவும்.',
      ],
    },
    te: {
      name: 'ఇడ్లీ మరియు కూరగాయల సాంబార్',
      description: 'పప్పు కూరగాయల సాంబార్‌తో ఆవిరిపై ఉడికించిన 3 బియ్యం-మినప ఇడ్లీలు.',
      steps: [
        'పులియబెట్టిన ఇడ్లీ పిండిని ప్లేట్లలో వేసి 10–12 నిమిషాలు ఆవిరిపై ఉడికించండి.',
        'ఉడికిన కందిపప్పులో క్యారెట్, టమోటా, పసుపు మరియు సాంబార్ పొడి వేసి మరిగించండి.',
        'ఆవాలు మరియు కరివేపాకు తాలింపు వేసి వేడిగా వడ్డించండి.',
      ],
    },
    ml: {
      name: 'ഇഡ്ഡലിയും പച്ചക്കറി സാമ്പാറും',
      description: 'പരിപ്പും പച്ചക്കറികളും ചേർത്ത സാമ്പാറിനൊപ്പം ആവിയിൽ വേവിച്ച 3 ഇഡ്ഡലി.',
      steps: [
        'പുളിപ്പിച്ച ഇഡ്ഡലി മാവ് തട്ടുകളിൽ ഒഴിച്ച് 10–12 മിനിറ്റ് ആവിയിൽ വേവിക്കുക.',
        'വേവിച്ച തുവരപ്പരിപ്പ് കാരറ്റ്, തക്കാളി, മഞ്ഞൾ, സാമ്പാർ പൊടി എന്നിവ ചേർത്ത് തിളപ്പിക്കുക.',
        'കടുകും കറിവേപ്പിലയും താളിച്ചൊഴിച്ച് വിളമ്പുക.',
      ],
    },
  },
  'masala-dosa-chutney': {
    kn: {
      name: 'ಮಸಾಲ ದೋಸೆ ಮತ್ತು ತೆಂಗಿನಕಾಯಿ ಚಟ್ನಿ',
      description: 'ಆಲೂಗಡ್ಡೆ ಪಲ್ಯ ತುಂಬಿಸಿದ ಗರಿಗರಿಯಾದ ದೋಸೆ ಮತ್ತು ತಾಜಾ ತೆಂಗಿನಕಾಯಿ ಚಟ್ನಿ.',
    },
    hi: {
      name: 'मसाला डोसा और नारियल चटनी',
      description: 'मसालेदार आलू की स्टफिंग के साथ कुरकुरा डोसा और ताज़ा नारियल चटनी।',
    },
    ta: {
      name: 'மசாலா தோசை மற்றும் தேங்காய் சட்னி',
      description: 'உருளைக்கிழங்கு மசாலா வைத்த மொறுமொறுப்பான தோசை மற்றும் தேங்காய் சட்னி.',
    },
    te: {
      name: 'మసాలా దోస మరియు కొబ్బరి చట్నీ',
      description: 'బంగాళదుంప కూరతో కూడిన క్రిస్పీ దోస మరియు తాజా కొబ్బరి చట్నీ.',
    },
    ml: {
      name: 'മസാല ദോശയും തേങ്ങാ ചട്നിയും',
      description: 'ഉരുളക്കിഴങ്ങ് മസാല നിറച്ച ക്രിസ്പി ദോശയും തേങ്ങാ ചട്നിയും.',
    },
  },
  'kanda-poha-peanuts': {
    kn: {
      name: 'ಈರುಳ್ಳಿ ಮತ್ತು ಕಡಲೆಕಾಯಿ ಅವಲಕ್ಕಿ (ಪೋಹಾ)',
      description: 'ಈರುಳ್ಳಿ, ಬಟಾಣಿ, ಅರಿಶಿನ, ನಿಂಬೆರಸ ಮತ್ತು ಹುರಿದ ಕಡಲೆಕಾಯಿ ಸೇರಿಸಿದ ಅವಲಕ್ಕಿ.',
    },
    hi: {
      name: 'कांदा और मूंगफली पोहा',
      description: 'प्याज़, मटर, हल्दी, नींबू और भुनी मूंगफली के साथ बना पौष्टिक पोहा।',
    },
    ta: {
      name: 'வெங்காய வேர்க்கடலை அவல் (போஹா)',
      description: 'வெங்காயம், பட்டாணி, மஞ்சள், எலுமிச்சை மற்றும் வறுத்த வேர்க்கடலை சேர்த்த அவல்.',
    },
    te: {
      name: 'ఉల్లిపాయ మరియు వేరుశెనగ అటుకుల పోహా',
      description: 'ఉల్లిపాయ, బఠానీ, పసుపు, నిమ్మరసం మరియు వేయించిన పల్లీలతో చేసిన అటుకులు.',
    },
    ml: {
      name: 'ഉള്ളിയും നിലക്കടലയും ചേർത്ത അവൽ (പോഹ)',
      description: 'ഉള്ളി, പീസ്, മഞ്ഞൾ, നാരങ്ങാനീര്, വറുത്ത നിലക്കടല എന്നിവ ചേർത്ത അവൽ.',
    },
  },
  'vegetable-upma': {
    kn: {
      name: 'ತರಕಾರಿ ರವೆ ಉಪ್ಪಿಟ್ಟು',
      description: 'ಕ್ಯಾರೆಟ್, ಬಟಾಣಿ ಮತ್ತು ಸಾಸಿವೆ ಒಗ್ಗರಣೆಯೊಂದಿಗೆ ಹುರಿದ ರವೆ ಉಪ್ಪಿಟ್ಟು.',
    },
    hi: {
      name: 'सब्ज़ी रवा उपमा',
      description: 'गाजर, मटर और राई-करी पत्ते के तड़के के साथ भुनी सूजी का उपमा।',
    },
    ta: {
      name: 'காய்கறி ரவை உப்புமா',
      description: 'கேரட், பட்டாணி மற்றும் கடுகு தாளிப்புடன் செய்த சூடான ரவை உப்புமா.',
    },
    te: {
      name: 'కూరగాయల రవ్వ ఉప్మా',
      description: 'క్యారెట్, బఠానీలు మరియు ఆవాల తాలింపుతో చేసిన వేడి రవ్వ ఉప్మా.',
    },
    ml: {
      name: 'പച്ചക്കറി റവ ഉപ്പുമാവ്',
      description: 'കാരറ്റ്, പീസ്, കടുക് താളിച്ചത് എന്നിവ ചേർത്ത റവ ഉപ്പുമാവ്.',
    },
  },
  'curd-rice-pomegranate': {
    kn: {
      name: 'ದಾಳಿಂಬೆ ಮೊಸರನ್ನ',
      description: 'ಕರಿಬೇವು-ಸಾಸಿವೆ ಒಗ್ಗರಣೆ ಮತ್ತು ತಾಜಾ ದಾಳಿಂಬೆ ಬೀಜಗಳೊಂದಿಗೆ ತಂಪಾದ ಮೊಸರನ್ನ.',
    },
    hi: {
      name: 'अनार के दानों वाला दही-चावल',
      description: 'हल्के तड़के और ताज़े अनार के दानों के साथ सुपाच्य दही-चावल।',
    },
    ta: {
      name: 'மாதுளை தயிர் சாதம்',
      description: 'கடுகு கறிவேப்பிலை தாளிப்பு மற்றும் மாதுளை முத்துக்களுடன் கூடிய தயிர் சாதம்.',
    },
    te: {
      name: 'దానిమ్మ గింజల పెరుగు అన్నం',
      description: 'తాలింపు మరియు తాజా దానిమ్మ గింజలతో చల్లని పెరుగు అన్నం.',
    },
    ml: {
      name: 'മാതളനാരങ്ങ തൈര് സാദം',
      description: 'കടുക് കറിവേപ്പില താളിച്ചതും മാതളനാരങ്ങയും ചേർത്ത തണുത്ത തൈര് സാദം.',
    },
  },
  'dal-tadka-rice-salad': {
    kn: {
      name: 'ದಾಲ್ ತಡ್ಕಾ, ಅನ್ನ ಮತ್ತು ಸಲಾಡ್',
      description: 'ಹಳದಿ ಬೇಳೆ ತಡ್ಕಾ, ಬೇಯಿಸಿದ ಅನ್ನ ಮತ್ತು ತಾಜಾ ಸೌತೆಕಾಯಿ-ಟೊಮೆಟೊ ಸಲಾಡ್.',
    },
    hi: {
      name: 'दाल तड़का, चावल और सलाद',
      description: 'जीरा-लहसुन तड़का वाली पीली दाल, उबले चावल और ताज़ा सब्ज़ियों का सलाद।',
    },
    ta: {
      name: 'பருப்பு தாளிப்பு, சாதம் மற்றும் சாலட்',
      description: 'சீரகம்-பூண்டு தாளித்த பருப்பு, சாதம் மற்றும் வெள்ளரி-தக்காளி சாலட்.',
    },
    te: {
      name: 'పప్పు తాలింపు, అన్నం మరియు సలాడ్',
      description: 'జీలకర్ర తాలింపు పప్పు, అన్నం మరియు తాజా కీరా-టమోటా సలాడ్.',
    },
    ml: {
      name: 'പരിപ്പ് തഡ്കയും ചോറും സലാഡും',
      description: 'ജീരകവും വെളുത്തുള്ളിയും താളിച്ച പരിപ്പ്, ചോറ്, പച്ചക്കറി സലാഡ്.',
    },
  },
  'ragi-mudde-sambar': {
    kn: {
      name: 'ರಾಗಿ ಮುದ್ದೆ ಮತ್ತು ತರಕಾರಿ ಸಾಂಬಾರ್',
      description: 'ನಾರು ಮತ್ತು ಕ್ಯಾಲ್ಸಿಯಂ ಸಮೃದ್ಧ ರಾಗಿ ಮುದ್ದೆ ಹಾಗೂ ತರಕಾರಿ ಬೇಳೆ ಸಾಂಬಾರ್.',
    },
    hi: {
      name: 'रागी मुड्डे और सांबर',
      description: 'कैल्शियम और फाइबर से भरपूर रागी बॉल्स के साथ दाल-सब्ज़ी सांबर।',
    },
    ta: {
      name: 'ராகி களி மற்றும் சாம்பார்',
      description: 'நார்ச்சத்து மற்றும் கால்சியம் நிறைந்த ராகி உருண்டைகள் மற்றும் காய்கறி சாம்பார்.',
    },
    te: {
      name: 'రాగి సంగటి మరియు సాంబార్',
      description: 'కాల్షియం, ఫైబర్ సమృద్ధిగా ఉన్న రాగి ముద్ద మరియు కూరగాయల సాంబార్.',
    },
    ml: {
      name: 'റാഗി മുദ്ദയും സാമ്പാറും',
      description: 'കാൽസ്യവും നാരുകളും അടങ്ങിയ റാഗി ഉണ്ടകളും പച്ചക്കറി സാമ്പാറും.',
    },
  },
  'oatmeal-berries-bowl': {
    kn: {
      name: 'ಓಟ್ಸ್ ಮತ್ತು ಬೆರ್ರಿ ಹಣ್ಣುಗಳ ಬೌಲ್',
      description: 'ಬಾಳೆಹಣ್ಣು, ಬ್ಲೂಬೆರಿ ಮತ್ತು ಚಿಯಾ ಬೀಜಗಳೊಂದಿಗೆ ಬೇಯಿಸಿದ ರೋಲ್ಡ್ ಓಟ್ಸ್.',
    },
    hi: {
      name: 'ओट्स और बेरी बाउल',
      description: 'केले, ब्लूबेरी और चिया बीजों के साथ पका हुआ साबुत ओट्स का कटोरा।',
    },
    ta: {
      name: 'ஓட்ஸ் மற்றும் பெர்ரி பவுல்',
      description: 'வாழைப்பழம், ப்ளூபெர்ரி மற்றும் சியா விதைகளுடன் சமைத்த ஓட்ஸ்.',
    },
    te: {
      name: 'ఓట్స్ మరియు బెర్రీ బౌల్',
      description: 'అరటిపండు, బ్లూబెర్రీ మరియు చియా గింజలతో ఉడికించిన ఓట్స్.',
    },
    ml: {
      name: 'ഓട്സും ബെറി ബൗളും',
      description: 'പഴം, ബ്ലൂബെറി, ചിയ വിത്തുകൾ എന്നിവ ചേർത്ത ഓട്സ്.',
    },
  },
  'nc-bf-ragi-banana-porridge': {
    kn: {
      name: 'ಬಿಸಿ ರಾಗಿ, ಬಾಳೆಹಣ್ಣು ಮತ್ತು ಏಲಕ್ಕಿ ಗಂಜಿ',
      description: 'ಬಾಳೆಹಣ್ಣು ಮತ್ತು ಹುರಿದ ಕುಂಬಳಕಾಯಿ ಬೀಜಗಳೊಂದಿಗೆ ಬೇಯಿಸಿದ ರಾಗಿ ಹಿಟ್ಟಿನ ಗಂಜಿ.',
    },
    hi: {
      name: 'रागी, केला और दालचीनी दलिया',
      description: 'केले और भुने कद्दू के बीजों के साथ पका पौष्टिक रागी दलिया।',
    },
    ta: {
      name: 'ராகி வாழைப்பழ கஞ்சி',
      description: 'வாழைப்பழம் மற்றும் வறுத்த பூசணி விதைகளுடன் சமைத்த சூடான ராகி கஞ்சி.',
    },
    te: {
      name: 'రాగి అరటిపండు జావ',
      description: 'అరటిపండు మరియు గుమ్మడి గింజలతో ఉడికించిన వెచ్చని రాగి జావ.',
    },
    ml: {
      name: 'റാഗി പഴം കഞ്ഞി',
      description: 'പഴവും വറുത്ത മത്തങ്ങാ വിത്തുകളും ചേർത്ത ചൂടുള്ള റാഗി കഞ്ഞി.',
    },
  },
  'nc-bf-south-lentil-pongal': {
    kn: {
      name: 'ಸಿರಿಧಾನ್ಯ ಮತ್ತು ಹೆಸರುಬೇಳೆ ಪೊಂಗಲ್',
      description: 'ಶುಂಠಿ, ಜೀರಿಗೆ ಮತ್ತು ಕರಿಮೆಣಸಿನ ಒಗ್ಗರಣೆಯೊಂದಿಗೆ ಸಿರಿಧಾನ್ಯ ಹಾಗೂ ಹೆಸರುಬೇಳೆ ಪೊಂಗಲ್.',
    },
    hi: {
      name: 'मिलेट और मूंग दाल पोंगल',
      description: 'अदरक, जीरा और काली मिर्च के साथ पकी आरामदायक मिलेट और मूंग दाल खिचड़ी।',
    },
    ta: {
      name: 'தினை மற்றும் பாசிப்பருப்பு பொங்கல்',
      description: 'இஞ்சி, சீரகம் மற்றும் மிளகு தாளித்த சூடான தினை வெண் பொங்கல்.',
    },
    te: {
      name: 'కొర్రలు మరియు పెసరపప్పు పొంగలి',
      description: 'అల్లం, జీలకర్ర, మిరియాలతో తాలింపు వేసిన మిల్లెట్ పెసరపప్పు పొంగలి.',
    },
    ml: {
      name: 'തിനയും ചെറുപയർ പരിപ്പ് പൊങ്കലും',
      description: 'ഇഞ്ചിയും ജീരകവും കുരുമുളകും ചേർത്ത ചൂടുള്ള മില്ലറ്റ് പൊങ്കൽ.',
    },
  },
})

/**
 * Resolve localized recipe fields cleanly with graceful English fallback.
 * Never marks a recipe as fully localized unless both `name` and `description` exist for `lang`.
 */
export function getLocalizedRecipeContent(recipe, language = 'en') {
  if (!recipe) {
    return {
      name: '',
      description: '',
      steps: [],
      isFullyLocalized: false,
      isShowingEnglishFallback: false,
    }
  }
  const lang = String(language || 'en').split('-')[0].toLowerCase()
  if (lang === 'en') {
    return {
      name: recipe.name,
      description: recipe.description,
      steps: recipe.steps || [],
      isFullyLocalized: true,
      isShowingEnglishFallback: false,
    }
  }

  const entry = RECIPE_TRANSLATIONS[recipe.id]?.[lang] || recipe.translations?.[lang] || null
  const hasName = Boolean(entry?.name)
  const hasDesc = Boolean(entry?.description)
  const hasSteps = Array.isArray(entry?.steps) && entry.steps.length === (recipe.steps || []).length

  return {
    name: hasName ? entry.name : recipe.name,
    description: hasDesc ? entry.description : recipe.description,
    steps: hasSteps ? entry.steps : recipe.steps || [],
    isFullyLocalized: hasName && hasDesc,
    isShowingEnglishFallback: !(hasName && hasDesc),
  }
}

/**
 * Compute per-language and per-field translation coverage statistics across a recipe list.
 */
export function getRecipeTranslationCoverage(recipes = []) {
  const total = recipes.length || 1
  const report = {}
  for (const lang of SUPPORTED_RECIPE_LOCALES) {
    let names = 0
    let descriptions = 0
    let steps = 0
    let complete = 0
    for (const r of recipes) {
      const entry = RECIPE_TRANSLATIONS[r.id]?.[lang] || r.translations?.[lang]
      if (!entry) continue
      if (entry.name) names += 1
      if (entry.description) descriptions += 1
      if (Array.isArray(entry.steps) && entry.steps.length === (r.steps || []).length) steps += 1
      if (entry.name && entry.description) complete += 1
    }
    report[lang] = {
      totalRecipes: recipes.length,
      nameCount: names,
      descriptionCount: descriptions,
      stepsCount: steps,
      completeNameDescCount: complete,
      namePct: Math.round((names / total) * 1000) / 10,
      descriptionPct: Math.round((descriptions / total) * 1000) / 10,
      stepsPct: Math.round((steps / total) * 1000) / 10,
    }
  }
  return report
}
