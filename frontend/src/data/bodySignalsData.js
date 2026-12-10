export const DIETARY_FILTERS = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'budget', label: 'Budget-friendly' },
  { id: 'indian', label: 'Common Indian foods' },
  { id: 'easy', label: 'Easily available foods' },
]

export const NUTRIENTS = {
  iron: {
    id: 'iron',
    name: 'Iron',
    shortRole: 'Oxygen transport & cellular energy',
    mainFunction:
      'Helps form haemoglobin in red blood cells so oxygen travels from your lungs to tissues, muscles, and the brain.',
    bodySystems: [
      { id: 'blood-circulation', label: 'Blood and circulation' },
      { id: 'energy-wellbeing', label: 'Energy and general wellbeing' },
      { id: 'hair-scalp', label: 'Hair and scalp' },
      { id: 'nails', label: 'Nails' },
    ],
    foodSources: [
      {
        name: 'Spinach & amaranth leaves (palak, chaulai)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Everyday leafy greens providing plant-based (non-haem) iron.',
      },
      {
        name: 'Lentils & chickpeas (masoor, moong, kala chana)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Affordable pantry staples combining iron with plant protein and fibre.',
      },
      {
        name: 'Ragi (finger millet)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Traditional millet used in rotis, porridge, and dosa batter.',
      },
      {
        name: 'Sesame seeds (til) & garden cress (halim)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Concentrated traditional seeds sprinkled over rotis or chutneys.',
      },
      {
        name: 'Eggs & small fish (sardines, rohu)',
        tags: ['indian', 'easy'],
        note: 'Animal-source iron, including more readily absorbed haem iron in fish.',
      },
    ],
    foodCombinations: [
      'Dal or chickpea curry squeezed with fresh lemon juice (Vitamin C helps absorb plant iron).',
      'Spinach stir-fry paired with amla chutney or tomatoes rather than tea right after meals.',
      'Ragi roti served alongside sprouted moong salad.',
    ],
    inadequateIntakeInfo:
      'When iron stores run low over time, oxygen delivery can become less efficient, which is commonly discussed alongside tiredness, pale inner eyelids, shortness of breath on exertion, or brittle nails.',
    safetyNotes:
      'Fatigue and hair changes have many causes unrelated to iron (including sleep, thyroid function, or stress). Never take high-dose iron supplements without blood tests and medical supervision, as excess iron can be harmful.',
  },
  vitamin_b12: {
    id: 'vitamin_b12',
    name: 'Vitamin B12',
    shortRole: 'Nerve signalling & red blood cell formation',
    mainFunction:
      'Supports nerve insulation, DNA synthesis, and healthy red blood cell maturation alongside folate.',
    bodySystems: [
      { id: 'blood-circulation', label: 'Blood and circulation' },
      { id: 'energy-wellbeing', label: 'Energy and general wellbeing' },
      { id: 'mouth-gums', label: 'Mouth and gums' },
    ],
    foodSources: [
      {
        name: 'Milk & homemade curd (dahi)',
        tags: ['vegetarian', 'budget', 'indian', 'easy'],
        note: 'Key everyday lacto-vegetarian sources of naturally occurring Vitamin B12.',
      },
      {
        name: 'Eggs',
        tags: ['indian', 'easy', 'budget'],
        note: 'Whole eggs contain bioavailable B12, concentrated in the yolk.',
      },
      {
        name: 'Fish (mackerel, sardines, rohu)',
        tags: ['indian', 'easy'],
        note: 'Naturally rich animal-based sources of Vitamin B12.',
      },
      {
        name: 'Fortified plant milks or fortified nutritional yeast',
        tags: ['vegetarian', 'vegan'],
        note: 'Unfortified plant foods do not naturally provide active B12; look for clearly fortified labels.',
      },
    ],
    foodCombinations: [
      'Lunch thali with fresh curd (dahi) or buttermilk (chaas) alongside dal and roti.',
      'Boiled or scrambled eggs with whole-grain toast and vegetables.',
      'For strictly plant-based diets, check fortified foods or ask a clinician about reliable testing and support.',
    ],
    inadequateIntakeInfo:
      'Low B12 intake or reduced absorption is commonly discussed in relation to persistent fatigue, tingling in hands or feet, mouth soreness, and memory fog.',
    safetyNotes:
      'People following strict vegan diets or adults with digestive absorption differences should discuss B12 status with a healthcare provider. Do not self-prescribe doses based on symptoms alone.',
  },
  vitamin_d: {
    id: 'vitamin_d',
    name: 'Vitamin D',
    shortRole: 'Calcium absorption & muscle-bone support',
    mainFunction:
      'Helps your gut absorb calcium and phosphorus to maintain bone mineral density, muscle function, and immune balance.',
    bodySystems: [
      { id: 'bones-joints', label: 'Bones and joints' },
      { id: 'muscles', label: 'Muscles' },
      { id: 'energy-wellbeing', label: 'Energy and general wellbeing' },
    ],
    foodSources: [
      {
        name: 'Oily fish (mackerel / bangda, sardines / tarli)',
        tags: ['indian', 'easy'],
        note: 'Among the few foods that naturally provide meaningful Vitamin D.',
      },
      {
        name: 'Egg yolks',
        tags: ['budget', 'indian', 'easy'],
        note: 'Provides modest natural amounts when eaten regularly.',
      },
      {
        name: 'Fortified milk or fortified plant beverages',
        tags: ['vegetarian', 'vegan', 'easy'],
        note: 'Check nutrition labels for declared Vitamin D fortification.',
      },
      {
        name: 'UV-exposed mushrooms',
        tags: ['vegetarian', 'vegan', 'easy'],
        note: 'Mushrooms exposed to sunlight or UV light contain plant-derived Vitamin D2.',
      },
    ],
    foodCombinations: [
      'Pair Vitamin D foods with calcium-rich curd, ragi, or sesame seeds so calcium is absorbed effectively.',
      'Sensible midday outdoor daylight also supports skin Vitamin D synthesis alongside food.',
    ],
    inadequateIntakeInfo:
      'Low Vitamin D status is frequently discussed alongside bone aches, muscle weakness, or general sluggishness, especially in indoor lifestyles.',
    safetyNotes:
      'Because few foods contain large amounts of Vitamin D, blood testing with a clinician is the proper way to evaluate levels. Avoid taking megadose supplements without medical advice.',
  },
  calcium: {
    id: 'calcium',
    name: 'Calcium',
    shortRole: 'Bone structure & muscle contraction',
    mainFunction:
      'Forms the structural mineral framework of bones and teeth while helping muscles contract and nerves transmit signals.',
    bodySystems: [
      { id: 'bones-joints', label: 'Bones and joints' },
      { id: 'muscles', label: 'Muscles' },
      { id: 'mouth-gums', label: 'Mouth and gums' },
    ],
    foodSources: [
      {
        name: 'Ragi (finger millet)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'One of the richest non-dairy cereal sources of calcium in Indian cooking.',
      },
      {
        name: 'Milk, curd (dahi) & paneer',
        tags: ['vegetarian', 'indian', 'easy'],
        note: 'Highly bioavailable dairy sources across everyday Indian meals.',
      },
      {
        name: 'White & black sesame seeds (til)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Dense traditional source used in laddoos, podi, and chutneys.',
      },
      {
        name: 'Calcium-set tofu & amaranth greens',
        tags: ['vegetarian', 'vegan', 'indian'],
        note: 'Reliable plant-based calcium options when paired with Vitamin D.',
      },
    ],
    foodCombinations: [
      'Ragi dosa or ragi mudde served with curd or sesame chutney.',
      'Toasted sesame seeds sprinkled over stir-fried greens or dal.',
    ],
    inadequateIntakeInfo:
      'Long-term low calcium intake can cause the body to draw mineral reserves from bone, which is discussed in relation to reduced bone strength over time.',
    safetyNotes:
      'Bone and joint discomfort can stem from mechanical strain, injury, arthritis, or inactivity—not just calcium. Discuss persistent pain or fracture risk with a doctor.',
  },
  vitamin_c: {
    id: 'vitamin_c',
    name: 'Vitamin C',
    shortRole: 'Collagen synthesis & iron absorption',
    mainFunction:
      'Supports collagen formation for gums, skin, and blood vessels, acts as an antioxidant, and enhances plant-iron absorption.',
    bodySystems: [
      { id: 'mouth-gums', label: 'Mouth and gums' },
      { id: 'skin', label: 'Skin' },
      { id: 'blood-circulation', label: 'Blood and circulation' },
    ],
    foodSources: [
      {
        name: 'Amla (Indian gooseberry) & guava (amrood)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Exceptionally rich, affordable everyday Indian fruits.',
      },
      {
        name: 'Fresh lemon, oranges & sweet lime (mosambi)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Easy citrus additions squeezed over dal, salads, or sprouts.',
      },
      {
        name: 'Bell peppers (shimla mirch) & tomatoes',
        tags: ['vegetarian', 'vegan', 'indian', 'easy'],
        note: 'Fresh raw or lightly cooked vegetables preserve more Vitamin C.',
      },
    ],
    foodCombinations: [
      'Squeeze lemon over sprouted chana or palak dal right before eating.',
      'Eat fresh guava slices or amla with roasted groundnuts as a mid-morning snack.',
    ],
    inadequateIntakeInfo:
      'Very low Vitamin C intake over weeks can affect collagen maintenance, sometimes discussed alongside tender or easily bleeding gums and slow minor skin healing.',
    safetyNotes:
      'Bleeding gums are frequently caused by plaque buildup, brushing technique, or dental inflammation—always have gum bleeding checked by a dentist or doctor.',
  },
  vitamin_a: {
    id: 'vitamin_a',
    name: 'Vitamin A',
    shortRole: 'Low-light vision & epithelial barrier support',
    mainFunction:
      'Helps form retinal pigments for dim-light vision and maintains healthy skin, eye surfaces, and mucosal linings.',
    bodySystems: [
      { id: 'eyes', label: 'Eyes' },
      { id: 'skin', label: 'Skin' },
      { id: 'digestive-system', label: 'Digestive system' },
    ],
    foodSources: [
      {
        name: 'Carrots, pumpkin & sweet potato',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Rich in beta-carotene, which the body converts into Vitamin A.',
      },
      {
        name: 'Ripe papaya & mango',
        tags: ['vegetarian', 'vegan', 'indian', 'easy'],
        note: 'Accessible seasonal fruits supplying carotenoids.',
      },
      {
        name: 'Spinach, methi & drumstick leaves (moringa)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Dark leafy greens contain abundant provitamin A carotenoids.',
      },
      {
        name: 'Eggs & milk fat',
        tags: ['vegetarian', 'indian', 'easy'],
        note: 'Provide preformed Vitamin A alongside fat for absorption.',
      },
    ],
    foodCombinations: [
      'Cook carrots or spinach with a teaspoon of oil, ghee, or groundnuts—dietary fat helps absorb Vitamin A.',
      'Ripe papaya bowl topped with toasted pumpkin or sesame seeds.',
    ],
    inadequateIntakeInfo:
      'Inadequate Vitamin A intake is commonly discussed in relation to difficulty adjusting to dim light, dry eye surfaces, or rough dry skin.',
    safetyNotes:
      'Blurred vision, eye pain, or dry eyes often come from refractive errors, screen strain, or allergies. Consult an optometrist or ophthalmologist for vision changes, and avoid high-dose preformed Vitamin A supplements.',
  },
  zinc: {
    id: 'zinc',
    name: 'Zinc',
    shortRole: 'Tissue repair, skin renewal & immune enzymes',
    mainFunction:
      'Supports hundreds of enzymes involved in skin turnover, protein building, taste perception, and digestive lining renewal.',
    bodySystems: [
      { id: 'skin', label: 'Skin' },
      { id: 'nails', label: 'Nails' },
      { id: 'hair-scalp', label: 'Hair and scalp' },
      { id: 'digestive-system', label: 'Digestive system' },
    ],
    foodSources: [
      {
        name: 'Pumpkin seeds, sesame seeds & groundnuts',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Accessible plant seeds and legumes rich in minerals.',
      },
      {
        name: 'Chickpeas, lentils & sprouted moong',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Soaking and sprouting grains/pulses improves zinc availability.',
      },
      {
        name: 'Curd, milk & paneer',
        tags: ['vegetarian', 'indian', 'easy'],
        note: 'Dairy foods offer well-absorbed zinc alongside protein.',
      },
      {
        name: 'Eggs & fish',
        tags: ['indian', 'easy'],
        note: 'Bioavailable animal-source zinc options.',
      },
    ],
    foodCombinations: [
      'Soak and sprout whole moong or chana before cooking to reduce phytates and help zinc absorption.',
      'Pair curd with toasted pumpkin and sesame seeds.',
    ],
    inadequateIntakeInfo:
      'Low zinc availability is discussed in relation to slower skin healing, hair shedding, nail fragility, or reduced taste appetite.',
    safetyNotes:
      'Many skin, hair, and nail patterns reflect genetics, weather, or skincare habits. Avoid prolonged high-dose zinc supplements, which can interfere with copper absorption.',
  },
  protein: {
    id: 'protein',
    name: 'Protein',
    shortRole: 'Structural tissue, muscle & keratin building',
    mainFunction:
      'Supplies amino acids needed to build and repair muscle fibres, skin collagen, hair/nail keratin, enzymes, and immune proteins.',
    bodySystems: [
      { id: 'muscles', label: 'Muscles' },
      { id: 'hair-scalp', label: 'Hair and scalp' },
      { id: 'nails', label: 'Nails' },
      { id: 'bones-joints', label: 'Bones and joints' },
    ],
    foodSources: [
      {
        name: 'Lentils, chickpeas & rajma (dal-chana)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Core Indian plant protein staples.',
      },
      {
        name: 'Groundnuts (peanuts) & roasted chana',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Pocket-friendly, shelf-stable protein snacks.',
      },
      {
        name: 'Curd, paneer & milk',
        tags: ['vegetarian', 'indian', 'easy'],
        note: 'Complete dairy proteins containing all essential amino acids.',
      },
      {
        name: 'Eggs & fish',
        tags: ['indian', 'easy'],
        note: 'Highly bioavailable complete proteins.',
      },
    ],
    foodCombinations: [
      'Combine grains and pulses—such as dal with rice or roti, or khichdi with curd—for complementary amino acids.',
      'Roasted chana paired with a handful of groundnuts or buttermilk.',
    ],
    inadequateIntakeInfo:
      'Consistently low protein intake over time is commonly discussed alongside reduced muscle recovery, general tiredness, or brittle hair and nails.',
    safetyNotes:
      'Muscle soreness or weakness can also result from overtraining, dehydration, or underlying medical conditions. Spread protein across everyday meals rather than relying on extreme shakes.',
  },
  folate: {
    id: 'folate',
    name: 'Folate (Vitamin B9)',
    shortRole: 'Cell renewal & red blood cell maturation',
    mainFunction:
      'Essential for rapid cell division, DNA repair, oral tissue turnover, and red blood cell production alongside Vitamin B12.',
    bodySystems: [
      { id: 'blood-circulation', label: 'Blood and circulation' },
      { id: 'mouth-gums', label: 'Mouth and gums' },
      { id: 'digestive-system', label: 'Digestive system' },
    ],
    foodSources: [
      {
        name: 'Spinach, methi & mustard greens (saag)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Folate gets its name from foliage—leafy greens are top natural sources.',
      },
      {
        name: 'Lentils, chickpeas & black-eyed peas (lobia)',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Pulses retain substantial folate when gently simmered.',
      },
      {
        name: 'Oranges, papaya & banana',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Fresh fruits add uncooked folate.',
      },
      {
        name: 'Groundnuts & sesame seeds',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Convenient everyday folate-containing snacks.',
      },
    ],
    foodCombinations: [
      'Dal tadka stirred with fresh spinach leaves and served with lemon.',
      'Chana chaat with fresh coriander, tomatoes, and citrus.',
    ],
    inadequateIntakeInfo:
      'Low folate intake is discussed in relation to tiredness, mouth ulcers or tongue tenderness, and reduced red blood cell renewal.',
    safetyNotes:
      'Mouth sores can stem from viral triggers, spicy irritation, or stress. People who are pregnant or planning pregnancy have specific clinical folate needs and should consult a doctor.',
  },
  omega_3: {
    id: 'omega_3',
    name: 'Omega-3 fatty acids',
    shortRole: 'Cell membranes, eyes & joint comfort',
    mainFunction:
      'Builds flexible cell membranes in the brain, retina, skin barrier, and blood vessels while supporting balanced inflammatory responses.',
    bodySystems: [
      { id: 'eyes', label: 'Eyes' },
      { id: 'skin', label: 'Skin' },
      { id: 'bones-joints', label: 'Bones and joints' },
      { id: 'blood-circulation', label: 'Blood and circulation' },
    ],
    foodSources: [
      {
        name: 'Fatty fish (mackerel / bangda, sardines, hilsa)',
        tags: ['indian', 'easy'],
        note: 'Direct marine sources of EPA and DHA omega-3 fatty acids.',
      },
      {
        name: 'Walnuts (akhrot) & flaxseeds (alsi)',
        tags: ['vegetarian', 'vegan', 'indian', 'easy'],
        note: 'Plant sources of ALA omega-3; grind flaxseeds freshly for better absorption.',
      },
      {
        name: 'Mustard oil (used in moderation) & chia seeds',
        tags: ['vegetarian', 'vegan', 'budget', 'indian', 'easy'],
        note: 'Everyday Indian pantry fat/seed contributors to ALA intake.',
      },
    ],
    foodCombinations: [
      'Stir 1 spoon of freshly ground roasted flaxseed (alsi) into curd or ragi porridge.',
      'Pair walnuts with morning fruit or soaked almonds.',
    ],
    inadequateIntakeInfo:
      'Low omega-3 intake is sometimes discussed alongside dry skin, dry eyes, or joint stiffness, though many environmental factors also play major roles.',
    safetyNotes:
      'Joint pain or eye dryness should be evaluated by a clinician if persistent. People taking blood-thinning medication should speak with their doctor before considering concentrated fish-oil products.',
  },
}

export const BODY_AREAS = [
  {
    id: 'hair-scalp',
    name: 'Hair and scalp',
    regionLabel: 'Crown & Follicles',
    hotspot: { x: 200, y: 42, elbowX: 305, elbowY: 36 },
    bodyFunction:
      'Hair follicles are among the most metabolically active tissues in the body, continuously producing keratin strands nourished by scalp blood flow and protein-mineral reserves.',
    nutrientIds: ['protein', 'iron', 'zinc'],
    possibleSigns: [
      'Increased hair shedding during brushing or washing, dry brittle strands, or a flaky scalp are sometimes discussed when overall protein, iron, or zinc intake has been low for months.',
      'Because hair cycles respond slowly and are strongly influenced by genetics, stress, illness, thyroid health, and hair care habits, hair changes never confirm a single nutrient deficiency on their own.',
    ],
    whenToSeekHelp:
      'Consult a dermatologist or doctor if you notice sudden patchy hair loss, scalp inflammation, sores, or rapid shedding following illness or weight changes.',
  },
  {
    id: 'eyes',
    name: 'Eyes',
    regionLabel: 'Vision & Surface',
    hotspot: { x: 185, y: 74, elbowX: 84, elbowY: 66 },
    bodyFunction:
      'The retina relies on light-sensitive pigments to adapt from bright daylight to dim rooms, while the tear film keeps the eye surface hydrated and protected.',
    nutrientIds: ['vitamin_a', 'omega_3', 'vitamin_c'],
    possibleSigns: [
      'Difficulty adjusting to dim lighting or mild surface dryness are commonly discussed in educational nutrition guides.',
      'In daily life, eye strain from screens, dry air, allergies, and prescription changes are far more common causes of visual discomfort.',
    ],
    whenToSeekHelp:
      'Seek prompt care from an eye specialist for sudden vision changes, eye pain, persistent redness, flashes of light, or progressive night-vision difficulty.',
  },
  {
    id: 'mouth-gums',
    name: 'Mouth and gums',
    regionLabel: 'Oral Mucosa',
    hotspot: { x: 200, y: 100, elbowX: 312, elbowY: 100 },
    bodyFunction:
      'Oral tissues and gums renew rapidly every few days, relying on collagen fibres and fast-dividing mucosal cells supported by B vitamins and Vitamin C.',
    nutrientIds: ['vitamin_c', 'folate', 'vitamin_b12', 'calcium'],
    possibleSigns: [
      'Cracks at the corners of the mouth, a smooth or tender tongue, or gums that bleed easily are sometimes mentioned alongside low Vitamin C, folate, or B12 intake.',
      'Dental plaque, toothbrush stiffness, spicy irritation, dehydration, and viral sores are very common non-nutritional causes.',
    ],
    whenToSeekHelp:
      'See a dentist or physician for gums that bleed regularly, mouth ulcers lasting longer than two weeks, or persistent tongue pain.',
  },
  {
    id: 'skin',
    name: 'Skin',
    regionLabel: 'Protective Barrier',
    hotspot: { x: 132, y: 168, elbowX: 62, elbowY: 162 },
    bodyFunction:
      'Your skin acts as a living protective barrier—constantly rebuilding collagen, lipids, and new surface cells to retain moisture and heal minor scrapes.',
    nutrientIds: ['vitamin_c', 'vitamin_a', 'zinc', 'omega_3'],
    possibleSigns: [
      'Dryness, rough patches, or slightly slower healing of minor scratches are sometimes discussed in connection with hydration and overall dietary fat, zinc, Vitamin A, and Vitamin C intake.',
      'Climate, soap harshness, allergies, sun exposure, and eczema are much more frequent drivers of skin symptoms.',
    ],
    whenToSeekHelp:
      'Consult a healthcare professional for unexplained rashes, non-healing wounds, spreading skin infections, or sudden changes in skin colour.',
  },
  {
    id: 'nails',
    name: 'Nails',
    regionLabel: 'Keratin Plates',
    hotspot: { x: 96, y: 318, elbowX: 44, elbowY: 318 },
    bodyFunction:
      'Fingernails grow gradually from the nail matrix using tightly layered keratin protein, trace minerals, and steady blood circulation to the fingertips.',
    nutrientIds: ['protein', 'iron', 'zinc'],
    possibleSigns: [
      'Peeling layers, brittle edges, or changes in nail shape are occasionally discussed alongside protein or iron status.',
      'Frequent handwashing, detergents, nail polish removers, and minor physical knocks are the most everyday causes of brittle nails.',
    ],
    whenToSeekHelp:
      'Speak with a doctor if nails turn noticeably pale, spoon-shaped, darkly streaked, or separate from the nail bed.',
  },
  {
    id: 'bones-joints',
    name: 'Bones and joints',
    regionLabel: 'Skeletal Frame',
    hotspot: { x: 174, y: 432, elbowX: 74, elbowY: 432 },
    bodyFunction:
      'Bones are living tissue that continually remodel mineral reserves (calcium and phosphorus), while cartilage and joint fluid rely on hydration, collagen, and balanced movement.',
    nutrientIds: ['calcium', 'vitamin_d', 'protein', 'omega_3'],
    possibleSigns: [
      'General bone tenderness, stiffness, or reduced skeletal resilience are discussed in relation to long-term calcium, Vitamin D, and protein habits alongside weight-bearing movement.',
      'Joint aches frequently arise from posture, sports strain, overuse, or inflammatory conditions unrelated to diet.',
    ],
    whenToSeekHelp:
      'Seek medical evaluation for persistent joint swelling, hot or red joints, morning stiffness lasting over 30 minutes, or unexplained bone pain.',
  },
  {
    id: 'muscles',
    name: 'Muscles',
    regionLabel: 'Strength & Movement',
    hotspot: { x: 266, y: 214, elbowX: 334, elbowY: 214 },
    bodyFunction:
      'Muscle fibres contract thousands of times daily to support posture and exercise, rebuilding after activity using amino acids, electrolytes, and Vitamin D.',
    nutrientIds: ['protein', 'vitamin_d', 'calcium'],
    possibleSigns: [
      'Sluggish post-exercise recovery, occasional cramps, or gradual loss of strength are sometimes discussed when protein, fluids, or Vitamin D are low.',
      'Dehydration, sudden increases in workout intensity, and poor sleep are equally common explanations.',
    ],
    whenToSeekHelp:
      'Consult a doctor for progressive muscle weakness, severe unexplained cramps, dark-coloured urine after exertion, or muscle pain with fever.',
  },
  {
    id: 'energy-wellbeing',
    name: 'Energy and general wellbeing',
    regionLabel: 'Daily Vitality',
    hotspot: { x: 200, y: 192, elbowX: 320, elbowY: 158 },
    bodyFunction:
      'Everyday alertness depends on steady food energy, oxygen delivery, nerve signalling, and restorative sleep working together across all organ systems.',
    nutrientIds: ['iron', 'vitamin_b12', 'vitamin_d'],
    possibleSigns: [
      'Ongoing daytime tiredness, low stamina, or difficulty concentrating are widely discussed nonspecific signs that can overlap with low iron, B12, or Vitamin D.',
      'Because sleep quality, mental stress, hydration, and skipped meals strongly influence energy, fatigue alone never identifies a deficiency.',
    ],
    whenToSeekHelp:
      'Book a medical check-up if persistent fatigue lasts more than two to three weeks, interferes with daily activities, or accompanies unexplained weight change.',
  },
  {
    id: 'blood-circulation',
    name: 'Blood and circulation',
    regionLabel: 'Oxygen & Transport',
    hotspot: { x: 218, y: 156, elbowX: 328, elbowY: 132 },
    bodyFunction:
      'Red blood cells carry oxygen from the lungs to every organ, requiring iron for haemoglobin, B12 and folate for cell formation, and Vitamin C for vessel integrity.',
    nutrientIds: ['iron', 'folate', 'vitamin_b12', 'vitamin_c', 'omega_3'],
    possibleSigns: [
      'Feeling unusually winded on stairs, cold hands and feet, or pale inner lower eyelids are sometimes discussed in blood-health education.',
      'Cardiovascular fitness, ambient temperature, stress, and respiratory health also affect circulation and stamina.',
    ],
    whenToSeekHelp:
      'Seek timely medical care—and simple lab blood work if advised—for dizziness, chest discomfort, fainting, or shortness of breath at rest.',
  },
  {
    id: 'digestive-system',
    name: 'Digestive system',
    regionLabel: 'Absorption & Gut',
    hotspot: { x: 200, y: 248, elbowX: 326, elbowY: 266 },
    bodyFunction:
      'Your digestive tract breaks down meals, absorbs vitamins and minerals through a rapidly renewing gut lining, and houses helpful microbes fed by dietary fibre.',
    nutrientIds: ['zinc', 'folate', 'vitamin_a'],
    possibleSigns: [
      'Sluggish digestion, bloating, or inconsistent appetite are often linked in daily wellness to low dietary fibre, irregular hydration, stress, or food sensitivities.',
      'Persistent digestive shifts can themselves affect how well nutrients are absorbed.',
    ],
    whenToSeekHelp:
      'Consult a physician promptly for ongoing abdominal pain, unexplained weight loss, blood in stool, persistent nausea, or diarrhoea lasting more than a few days.',
  },
]

export const EDUCATIONAL_REFERENCES = [
  {
    title: 'ICMR-NIN Dietary Guidelines for Indians (2024)',
    note: 'Reference context for balanced Indian food groups including millets (ragi), pulses, leafy greens, dairy, seeds, and iron-Vitamin C pairing.',
  },
  {
    title: 'World Health Organization (WHO) — Micronutrients & Healthy Diet',
    note: 'Global public health overview of iron, folate, Vitamin A, Vitamin D, and balanced dietary diversity.',
  },
  {
    title: 'NIH Office of Dietary Supplements — Fact Sheets for Consumers',
    note: 'Evidence-based consumer summaries of nutrient functions and food sources (used here for general education only).',
  },
]
