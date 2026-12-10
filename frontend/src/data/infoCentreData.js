export const KNOWLEDGE_CATEGORIES = [
  'Nutrition and Diet',
  'Physical Fitness',
  'Sleep and Recovery',
  'Hydration',
  'Mental Wellbeing',
  'Healthy Lifestyle',
  'Vitamins and Minerals',
  'Preventive Healthcare',
]

export const READING_TIME_FILTERS = [
  { id: 'all', label: 'Any length' },
  { id: 'quick', label: 'Quick (≤ 3 min)' },
  { id: 'standard', label: 'Standard (4–5 min)' },
  { id: 'deep', label: 'In-depth (6+ min)' },
]

export const KNOWLEDGE_ARTICLES = [
  {
    id: 'balanced-indian-thali',
    category: 'Nutrition and Diet',
    title: 'Building a Balanced Everyday Thali Without Complicated Rules',
    intro:
      'How traditional Indian meal proportions naturally combine complex grains, pulses, seasonal vegetables, and fermented dairy.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'A balanced meal does not require imported superfoods or weighing every spoonful. Looking across an everyday Indian plate—whether roti, rice, millets, dal, sabzi, and curd—naturally shows how macronutrients and micronutrients fit together.',
      'Filling roughly half the plate with colourful vegetables and leafy greens, a quarter with protein-rich dals, legumes, curd, paneer, eggs, or fish, and a quarter with whole grains such as whole wheat, ragi, jowar, or brown/parboiled rice supports steady energy across the afternoon.',
    ],
    importantPoints: [
      'Pairing grains with pulses (such as dal-chawal or khichdi) provides complementary amino acids.',
      'Adding a small portion of fermented food like homemade curd (dahi) contributes beneficial bacteria and B vitamins.',
      'Including raw salad vegetables with lemon juice adds Vitamin C and dietary fibre.',
    ],
    practicalRecommendations: [
      'Rotate grains during the week—try ragi, bajra, or jowar rotis alongside wheat.',
      'Keep a bowl of roasted chana or groundnuts handy for mid-evening hunger instead of ultra-processed snacks.',
      'Include at least two differently coloured vegetables across lunch and dinner.',
    ],
    references: [
      'ICMR-NIN — Dietary Guidelines for Indians (2024): My Plate for the Day',
      'WHO — Healthy Diet Fact Sheet',
    ],
  },
  {
    id: 'reading-food-labels-calmly',
    category: 'Nutrition and Diet',
    title: 'How to Read Serving Sizes and Added Sugars on Packaged Foods',
    intro:
      'Understanding why per-serving and per-100g numbers often tell two very different stories on snack packets.',
    readingTimeMinutes: 3,
    lastReviewed: 'December 2026',
    explanation: [
      'Packaged foods frequently list attractive low calorie figures based on a surprisingly small serving size, such as two biscuits or 15 grams of namkeen. If you eat the entire small pouch, you may consume two to three times that amount.',
      'Checking the per-100 g column makes comparing two brands fair, while checking the ingredient list from first to last shows what makes up most of the product by weight.',
    ],
    importantPoints: [
      'Ingredients are ordered from highest weight to lowest weight.',
      'Added sugars can appear under several names, including sucrose, dextrose, liquid glucose, maltose, or syrups.',
      'Dietary fibre and protein per serving help distinguish filling snacks from quick sugar spikes.',
    ],
    practicalRecommendations: [
      'Check how many servings are inside a packet before assuming the headline calorie number covers the whole pack.',
      'Compare sodium per 100 g when choosing soups, sauces, and savoury snacks.',
    ],
    references: [
      'FSSAI — Food Safety and Standards (Labelling and Display) Regulations',
      'WHO — Guideline: Sugars Intake for Adults and Children',
    ],
  },
  {
    id: 'consistency-over-intensity',
    category: 'Physical Fitness',
    title: 'Why Everyday Movement Beats Occasional Intense Workouts',
    intro:
      'Brisk walking, taking stairs, and short mobility breaks add up to meaningful metabolic and heart support.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'Many people delay starting exercise because they assume only hour-long gym sessions count. Research consistently shows that breaking up long sitting periods and accumulating moderate movement throughout the week improves insulin sensitivity, mood, and cardiovascular fitness.',
      'Combining moderate aerobic movement—such as brisk walking or cycling—with two short weekly strength-building sessions helps preserve muscle and bone density as you age.',
    ],
    importantPoints: [
      'WHO recommends 150–300 minutes of moderate-intensity aerobic activity weekly for adults, or a gradual build toward it.',
      'Muscle-strengthening exercises twice a week support joint stability and everyday posture.',
      'Any increase from zero movement brings measurable health benefits.',
    ],
    practicalRecommendations: [
      'Start with a 15-minute brisk walk after dinner or during phone calls.',
      'Stand up and stretch for 2–3 minutes every hour of desk work.',
      'Use bodyweight exercises like wall push-ups, squats to a chair, or stair climbing at home.',
    ],
    references: [
      'WHO — Guidelines on Physical Activity and Sedentary Behaviour',
      'NIH — National Institute on Aging: Exercise and Physical Activity',
    ],
  },
  {
    id: 'strength-and-recovery',
    category: 'Physical Fitness',
    title: 'How Muscles Rebuild: Balancing Training Effort With Rest Days',
    intro:
      'Strength develops during rest and nourishment after exercise, not only during the workout itself.',
    readingTimeMinutes: 5,
    lastReviewed: 'December 2026',
    explanation: [
      'Exercise creates tiny mechanical stresses in muscle fibres. Between sessions, your body repairs and reinforces those fibres using amino acids from dietary protein and energy from carbohydrates and fats.',
      'Skipping rest days or pushing through sharp joint pain can stall progress and raise injury risk, whereas alternating harder days with light walking or stretching keeps habits sustainable.',
    ],
    importantPoints: [
      'Mild muscle soreness 24–48 hours after new activity is common; sharp joint pain is a signal to pause.',
      'Distributing protein evenly across meals supports muscle repair better than eating most protein at one meal.',
    ],
    practicalRecommendations: [
      'Leave at least 48 hours before training the same muscle group intensely again.',
      'Pair post-workout meals with both carbohydrates and protein—such as paneer roti, curd rice with dal, or eggs and toast.',
    ],
    references: [
      'NIH — MedlinePlus: Exercise and Muscle Recovery Basics',
      'WHO — Physical Activity Fact Sheet',
    ],
  },
  {
    id: 'circadian-sleep-rhythm',
    category: 'Sleep and Recovery',
    title: 'Your Body Clock: Why Consistent Wake Times Matter So Much',
    intro:
      'Aligning morning light, meal timing, and evening wind-down helps regulate sleep pressure and daytime alertness.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'Human sleep is guided by two cooperating systems: a 24-hour circadian clock tuned by daylight, and sleep pressure that builds while you are awake. Irregular bedtimes and late-night bright screens confuse the circadian signal.',
      'Most adults function best with roughly 7 to 9 hours of sleep, though individual needs vary slightly across life stages.',
    ],
    importantPoints: [
      'Morning outdoor daylight helps anchor melatonin release for the following night.',
      'Caffeine consumed in the late afternoon can still linger in the body at bedtime.',
      'Keeping wake-up times steady—even on weekends—reduces Monday morning grogginess.',
    ],
    practicalRecommendations: [
      'Step onto a balcony or outdoors for 10 minutes of natural morning light soon after waking.',
      'Dim overhead lights and avoid heavy work messages 45 minutes before bed.',
    ],
    references: [
      'NIH — National Heart, Lung, and Blood Institute: Why Is Sleep Important?',
      'WHO — Sleep and Health Technical Guidance',
    ],
  },
  {
    id: 'afternoon-slump-and-sleep',
    category: 'Sleep and Recovery',
    title: 'Understanding Afternoon Energy Dips and Smart Rest Habits',
    intro:
      'Why feeling sleepy after lunch is partly biological—and how to recover without sabotaging nighttime sleep.',
    readingTimeMinutes: 3,
    lastReviewed: 'December 2026',
    explanation: [
      'A mild dip in alertness during early afternoon is a natural part of the human circadian rhythm, often amplified by large refined-carbohydrate lunches or short sleep the night before.',
      'Long late-afternoon naps can reduce nighttime sleep drive, whereas brief rest or a short walk refreshes focus safely.',
    ],
    importantPoints: [
      'Large meals high in simple starches can worsen post-lunch sluggishness.',
      'If napping, keeping naps short (15–25 minutes) before mid-afternoon avoids sleep inertia.',
    ],
    practicalRecommendations: [
      'Include fibre and protein at lunch—such as dal, sabzi, and salad alongside smaller portions of rice or roti.',
      'Take a 10-minute walk or drink water when afternoon focus fades.',
    ],
    references: [
      'NIH — NHLBI: Your Guide to Healthy Sleep',
    ],
  },
  {
    id: 'everyday-hydration-science',
    category: 'Hydration',
    title: 'Hydration Beyond Just Counting Eight Glasses',
    intro:
      'How climate, activity, and water-rich Indian foods shape your real daily fluid needs.',
    readingTimeMinutes: 3,
    lastReviewed: 'December 2026',
    explanation: [
      'The popular "eight glasses a day" rule is only a rough reminder, not a rigid biological requirement. Fluid needs shift substantially in warm Indian summers, humid weather, or during exercise.',
      'Around 20% of everyday water intake often comes from foods such as curd, buttermilk (chaas), dal, soups, cucumbers, watermelon, and oranges.',
    ],
    importantPoints: [
      'Pale straw-coloured urine is generally a practical everyday sign of adequate hydration.',
      'Thirst signals can lag slightly during busy workdays or outdoor heat.',
      'Plain water, unsweetened chaas, and nimbu pani hydrate without adding excess sugar.',
    ],
    practicalRecommendations: [
      'Keep a reusable water bottle within arm’s reach while working or studying.',
      'Drink fluids steadily across the day rather than chugging large volumes late at night.',
    ],
    references: [
      'ICMR-NIN — Dietary Guidelines for Indians: Water & Beverages',
      'WHO — Water, Sanitation and Hygiene / Hydration Context',
    ],
  },
  {
    id: 'electrolytes-and-heat',
    category: 'Hydration',
    title: 'Fluids and Electrolytes During Hot Weather and Exercise',
    intro:
      'When plain water is enough and when light salts and natural fluids help replenish sweat losses.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'Sweating cools the body by evaporating water from the skin, carrying away small amounts of sodium and potassium. During routine indoor days, normal meals easily replace those minerals.',
      'During prolonged outdoor exertion in high heat or heavy sweating, traditional fluids like salted buttermilk (chaas), coconut water, or lemon water with a pinch of salt and minimal sugar help support fluid balance.',
    ],
    importantPoints: [
      'Sugary commercial sports drinks are rarely necessary for light 30-minute workouts.',
      'People with high blood pressure or kidney conditions should follow medical guidance on salt intake.',
    ],
    practicalRecommendations: [
      'Hydrate before stepping out into midday heat rather than waiting for dizziness.',
      'Choose coconut water or unsweetened chaas over carbonated sweetened sodas.',
    ],
    references: [
      'ICMR-NIN — Dietary Guidelines for Indians',
      'WHO — Heat and Health Guidance',
    ],
  },
  {
    id: 'stress-digestion-sleep-link',
    category: 'Mental Wellbeing',
    title: 'The Quiet Link Between Everyday Stress, Digestion, and Eating Habits',
    intro:
      'How chronic rushing shifts appetite, gut comfort, and sleep—and calm micro-habits that help.',
    readingTimeMinutes: 5,
    lastReviewed: 'December 2026',
    explanation: [
      'Your brain and digestive tract communicate continuously through nerves and hormones. When you eat hurriedly under stress, blood flow shifts away from digestion, often leading to bloating or unsatisfying meals.',
      'Slowing down for even the first few bites and creating gentle pauses between work blocks supports both mental calm and digestion.',
    ],
    importantPoints: [
      'Eating slowly gives fullness signals (~15–20 minutes) time to register.',
      'Chronic stress often disrupts sleep depth and drives cravings for quick sugary comfort foods.',
    ],
    practicalRecommendations: [
      'Try putting phones aside during at least one meal a day to notice taste and fullness.',
      'Practice 4 slow deep breaths before starting meals or transitioning from work to evening.',
    ],
    references: [
      'WHO — Mental Health and Wellbeing Fact Sheets',
      'NIH — National Center for Complementary and Integrative Health: Stress & Health',
    ],
  },
  {
    id: 'mindful-routines-for-focus',
    category: 'Mental Wellbeing',
    title: 'Small Daily Anchors That Protect Mental Clarity',
    intro:
      'Why predictable meal times, outdoor breaks, and social connection stabilize daily mood more than drastic overhauls.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'Mental wellbeing is shaped by everyday rhythm: stable blood sugar from regular meals, brief sunlight exposure, physical movement, and meaningful conversation.',
      'Tiny realistic routines—like a morning stretch or an evening walk without headphones—are far easier to sustain during busy weeks than rigid productivity schedules.',
    ],
    importantPoints: [
      'Skipping meals can amplify irritability and fatigue.',
      'Persistent low mood, anxiety, or burnout deserves supportive conversation with a qualified mental health professional.',
    ],
    practicalRecommendations: [
      'Build one non-screen 15-minute break into your afternoon.',
      'Share at least a few meals a week with family or friends when possible.',
    ],
    references: [
      'WHO — Doing What Matters in Times of Stress',
    ],
  },
  {
    id: 'sustainable-habit-building',
    category: 'Healthy Lifestyle',
    title: 'Why Small Realistic Habits Outlast Strict 30-Day Challenges',
    intro:
      'Designing routines around your real schedule instead of chasing short-term perfection.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'All-or-nothing health plans often collapse the moment exams, travel, or family events arrive. Sustainable wellbeing relies on repeatable small defaults—things you can still manage on an ordinary Tuesday.',
      'Attaching a new habit to an existing daily cue (like drinking water right after brushing teeth or adding one fruit to lunch) removes decision fatigue.',
    ],
    importantPoints: [
      'Missing one day does not erase weeks of steady habits.',
      'Environment design—keeping fruits visible and deep-fried snacks out of reach—helps more than willpower alone.',
    ],
    practicalRecommendations: [
      'Pick one tiny habit for the next two weeks before adding another.',
      'Focus on adding nourishing foods rather than only listing forbidden foods.',
    ],
    references: [
      'NIH — Behaviour Change & Healthy Habit Maintenance Resources',
    ],
  },
  {
    id: 'cooking-oils-and-home-kitchens',
    category: 'Healthy Lifestyle',
    title: 'Everyday Cooking Methods That Preserve Nutrients at Home',
    intro:
      'Simple kitchen adjustments—from soaking dals to avoiding reheating frying oil—make home meals healthier.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'How food is prepared affects both nutrient retention and fat quality. Soaking and sprouting whole pulses reduces anti-nutrients like phytates, helping your body absorb iron and zinc more easily.',
      'Similarly, using moderate amounts of cold-pressed or minimally refined oils—and avoiding repeated high-heat reuse of frying oil—protects oil quality.',
    ],
    importantPoints: [
      'Water-soluble vitamins (Vitamin C and folate) drop when vegetables are overboiled in excess water and drained.',
      'Rotating oils (such as mustard, groundnut, and sesame oils) balances fatty acid profiles.',
    ],
    practicalRecommendations: [
      'Cover pans while lightly steaming or sautéing greens to preserve nutrients.',
      'Soak chana or moong overnight before pressure cooking or sprouting.',
    ],
    references: [
      'ICMR-NIN — Dietary Guidelines for Indians (Cooking Practices)',
      'FSSAI — Eat Right India: Safe & Nutritious Kitchen Practices',
    ],
  },
  {
    id: 'micronutrients-and-bioavailability',
    category: 'Vitamins and Minerals',
    title: 'Food Synergy: Why Nutrient Combinations Matter More Than Isolated Pills',
    intro:
      'How everyday pairings—like dal with lemon or carrots with oil—unlock vitamins and minerals already on your plate.',
    readingTimeMinutes: 5,
    lastReviewed: 'December 2026',
    explanation: [
      'Vitamins and minerals interact inside your digestive tract. Fat-soluble vitamins (A, D, E, K) need a small amount of dietary fat to be absorbed efficiently, while Vitamin C dramatically improves plant-based iron uptake.',
      'Conversely, drinking strong tea or coffee right alongside an iron-rich meal can bind plant iron via tannins and reduce absorption.',
    ],
    importantPoints: [
      'Eating whole foods provides fibre, phytonutrients, and balanced nutrient forms together.',
      'Leave roughly 45–60 minutes between iron-rich meals and tea or coffee when focusing on iron intake.',
    ],
    practicalRecommendations: [
      'Add a squeeze of fresh lime or a side of raw onion/tomato/amla to dal and greens.',
      'Cook beta-carotene vegetables (carrots, pumpkin, spinach) with a teaspoon of oil or seeds.',
    ],
    references: [
      'ICMR-NIN — Nutrient Requirements & Bioavailability Guidance',
      'NIH Office of Dietary Supplements — Iron & Vitamin Fact Sheets',
    ],
  },
  {
    id: 'indian-vegetarian-vitamin-watch',
    category: 'Vitamins and Minerals',
    title: 'Key Nutrients to Pay Attention to in Vegetarian Indian Diets',
    intro:
      'A practical guide to Iron, Vitamin B12, Vitamin D, Calcium, and Omega-3 in plant-forward households.',
    readingTimeMinutes: 6,
    lastReviewed: 'December 2026',
    explanation: [
      'Traditional Indian vegetarian cuisine is naturally rich in fibre, legumes, spices, and antioxidants. Still, modern indoor lifestyles and limited animal-food intake make a few nutrients worth intentional attention.',
      'Regular inclusion of curd/milk (for B12 and calcium), ragi and sesame (for calcium), soaked pulses + citrus (for iron/zinc), walnuts/flaxseed (for ALA omega-3), and safe outdoor daylight (for Vitamin D) covers major bases.',
    ],
    importantPoints: [
      'Unfortified plant foods do not naturally supply active Vitamin B12.',
      'Vegan households should pay special attention to fortified B12 foods and seek medical advice on testing.',
    ],
    practicalRecommendations: [
      'Include a spoon of ground flaxseed or a few walnuts daily.',
      'Use ragi or sesame weekly alongside regular dal and dark greens.',
    ],
    references: [
      'ICMR-NIN — Dietary Guidelines for Indians',
      'NIH Office of Dietary Supplements — Vitamin B12 Fact Sheet',
    ],
  },
  {
    id: 'routine-preventive-checkups',
    category: 'Preventive Healthcare',
    title: 'Why Routine Preventive Screenings Matter Even When You Feel Fine',
    intro:
      'Blood pressure, blood sugar, and basic blood counts often shift quietly years before noticeable symptoms appear.',
    readingTimeMinutes: 4,
    lastReviewed: 'December 2026',
    explanation: [
      'Preventive healthcare focuses on spotting gradual changes early—when straightforward adjustments and timely clinical guidance make the biggest difference.',
      'Conditions such as elevated blood pressure or early blood sugar changes frequently have no obvious warning signs at first, which is why periodic check-ups with a physician are valuable for adults.',
    ],
    importantPoints: [
      'Blood pressure checks are quick, painless, and recommended periodically for all adults.',
      'Screening tests help doctors tailor advice rather than guessing from nonspecific tiredness.',
    ],
    practicalRecommendations: [
      'Ask your family doctor which baseline screenings (blood pressure, HbA1c/glucose, lipids, or CBC) fit your age and family history.',
      'Keep a simple record of past test dates rather than waiting for urgent symptoms.',
    ],
    references: [
      'WHO — Noncommunicable Diseases & Preventive Screening',
      'ICMR — Standard Treatment & Screening Context',
    ],
  },
  {
    id: 'oral-and-lifestyle-prevention',
    category: 'Preventive Healthcare',
    title: 'Small Preventive Habits: Oral Health, Salt Awareness, and Sleep Hygiene',
    intro:
      'Everyday low-effort protective routines that reduce long-term health strain across decades.',
    readingTimeMinutes: 3,
    lastReviewed: 'December 2026',
    explanation: [
      'Preventive care happens mostly outside clinics: moderating excess salt and deep-fried foods, avoiding tobacco, brushing twice daily, staying vaccinated per public health schedules, and getting steady sleep.',
      'These habits quietly lower cumulative wear on blood vessels, gums, kidneys, and metabolism over decades.',
    ],
    importantPoints: [
      'WHO recommends keeping daily salt intake under ~5 g (about 1 teaspoon, or ~2,000 mg sodium) for most adults.',
      'Oral gum health is closely linked with overall vascular and metabolic wellbeing.',
    ],
    practicalRecommendations: [
      'Flavour home dishes with herbs, roasted cumin, ginger, and lemon rather than extra table salt.',
      'Schedule routine dental cleanings and eye checks periodically.',
    ],
    references: [
      'WHO — Sodium Reduction Fact Sheet',
      'FSSAI — Eat Right India: Less Salt, Less Sugar, Less Oil',
    ],
  },
]

export const MYTH_VS_FACT_ITEMS = [
  {
    id: 'skipping-meals-weight-loss',
    statement: 'Skipping meals always helps with weight loss.',
    answer: 'myth',
    explanation:
      'Sustainable weight changes depend on overall energy balance and nourishment over time, not skipping meals. For many people, skipping meals leads to intense late-day hunger, overeating at night, fatigue, and lower nutrient intake.',
    whyMisconceptionExists:
      'Cutting out an entire meal temporarily lowers calories on paper, making it look like a fast shortcut even though rebound snacking often offsets it.',
    reference: 'ICMR-NIN Dietary Guidelines for Indians; WHO Healthy Diet Guidance',
  },
  {
    id: 'water-fixes-everything',
    statement: 'Drinking more water automatically improves every health problem.',
    answer: 'myth',
    explanation:
      'Staying adequately hydrated supports digestion, circulation, and focus, especially in hot weather. However, water alone cannot cure infections, nutritional deficiencies, or medical conditions, and forcing excessive water intake brings no extra benefit.',
    whyMisconceptionExists:
      'Mild dehydration causes headaches and fatigue, so feeling better after drinking water gets generalized into a cure-all myth.',
    reference: 'ICMR-NIN Water & Hydration Guidelines',
  },
  {
    id: 'carbs-always-unhealthy',
    statement: 'Carbohydrates are always unhealthy.',
    answer: 'myth',
    explanation:
      'Carbohydrates are the body’s primary fuel for the brain and muscles. Whole-food carbohydrates—such as whole wheat, ragi, oats, fruits, lentils, and vegetables—supply essential dietary fibre and vitamins, unlike excess refined sugars and deep-fried snacks.',
    whyMisconceptionExists:
      'Low-carb diet trends often lump fibre-rich millets, pulses, and vegetables together with sugary drinks and refined pastries.',
    reference: 'WHO Carbohydrate Guidelines; ICMR-NIN Dietary Guidelines',
  },
  {
    id: 'same-sleep-for-everyone',
    statement: 'Everyone needs the exact same amount of sleep.',
    answer: 'myth',
    explanation:
      'While most adults thrive on roughly 7 to 9 hours per night, sleep needs vary across age groups (teens need more) and slightly between individuals based on genetics, recovery demands, and health status.',
    whyMisconceptionExists:
      'Public guidelines quote a helpful average (often 8 hours), which gets mistaken for an identical rigid rule for every person.',
    reference: 'NIH National Heart, Lung, and Blood Institute (NHLBI) Sleep Guide',
  },
  {
    id: 'sweat-equals-fat-burn',
    statement: 'Sweating more during a workout means burning more fat.',
    answer: 'myth',
    explanation:
      'Sweating is your body’s cooling response to heat and humidity, not a measure of fat loss. Any immediate drop on the weighing scale after heavy sweating is temporary water loss that returns once you rehydrate.',
    whyMisconceptionExists:
      'Hard workouts in warm rooms produce heavy sweat and temporary water-weight drops, creating a misleading visual cue.',
    reference: 'WHO Physical Activity & Heat Physiology Guidance',
  },
  {
    id: 'supplements-better-than-food',
    statement: 'Supplements are always better than food sources.',
    answer: 'myth',
    explanation:
      'Whole foods deliver vitamins and minerals alongside fibre, protein, and protective plant compounds that work together. Supplements are helpful when medically indicated for specific gaps, but they do not replace balanced everyday meals.',
    whyMisconceptionExists:
      'Concentrated milligram numbers on supplement labels can make pills seem stronger than real meals.',
    reference: 'NIH Office of Dietary Supplements; ICMR-NIN Guidelines',
  },
  {
    id: 'vitamin-c-helps-plant-iron',
    statement:
      'Squeezing lemon or eating vitamin C–rich foods alongside dal helps your body absorb plant iron.',
    answer: 'fact',
    explanation:
      'Plant-based (non-haem) iron from dals, spinach, and millets is absorbed much better when eaten together with Vitamin C from lemon, amla, tomatoes, or guava.',
    whyMisconceptionExists:
      'People often view nutrients individually rather than realizing how simple traditional meal pairings unlock absorption.',
    reference: 'ICMR-NIN Dietary Guidelines for Indians; NIH ODS Iron Fact Sheet',
  },
  {
    id: 'brisk-walking-counts',
    statement:
      'Regular brisk walking supports heart and metabolic health even without a gym membership.',
    answer: 'fact',
    explanation:
      'Consistent moderate aerobic movement like brisk walking improves circulation, blood sugar regulation, and stamina—and counts directly toward weekly WHO activity goals.',
    whyMisconceptionExists:
      'Fitness advertising often emphasizes intense gym routines, making accessible daily walking feel insufficient.',
    reference: 'WHO Guidelines on Physical Activity and Sedentary Behaviour',
  },
]

export const HABIT_COMPARISONS = [
  {
    id: 'eating',
    title: 'Eating habits',
    lessHelpful: {
      label: 'Rushing through meals while scrolling or skipping lunch',
      effect:
        'Can dull fullness signals, trigger digestive discomfort, and leave energy swinging sharply between afternoon slumps and heavy late dinners.',
    },
    supportive: {
      label: 'Unhurried balanced meals at fairly regular hours',
      effect:
        'Supports steadier blood sugar, calmer digestion, and natural portion awareness without strict dieting.',
    },
    alternative:
      'Pair at least one protein (dal, curd, chana, eggs) and one vegetable with your usual grain, and pause screens for the first 10 minutes of eating.',
    challenge:
      'Today’s small challenge: Eat one meal seated without checking a screen, noticing when you feel comfortably satisfied.',
  },
  {
    id: 'sleep',
    title: 'Sleep habits',
    lessHelpful: {
      label: 'Late-night bright screens and shifting wake times by 3+ hours',
      effect:
        'Delays natural melatonin release and creates "social jetlag", leaving daytime alertness and appetite hormones out of sync.',
    },
    supportive: {
      label: 'Consistent wake time and a 30-minute dim wind-down',
      effect:
        'Steadies your circadian clock so falling asleep feels smoother and mornings feel clearer.',
    },
    alternative:
      'Keep your wake-up time within a 1-hour window daily and switch screens to night-warm mode at least 30 minutes before bed.',
    challenge:
      'Today’s small challenge: Step outside into natural morning light for 5–10 minutes after waking.',
  },
  {
    id: 'exercise',
    title: 'Exercise habits',
    lessHelpful: {
      label: 'Sitting continuously for 6–8 hours, then overdoing weekend workouts',
      effect:
        'Prolonged sitting stiffens joints and slows circulation, while sudden weekend intensity raises muscle strain risk.',
    },
    supportive: {
      label: 'Short daily movement breaks plus 2–3 moderate sessions a week',
      effect:
        'Builds stamina, protects joint mobility, and turns exercise into a calm routine rather than an ordeal.',
    },
    alternative:
      'Take a 10–15 minute brisk walk after meals or climb two flights of stairs between work blocks.',
    challenge:
      'Today’s small challenge: Stand up for a 3-minute shoulder, back, and calf stretch twice today.',
  },
  {
    id: 'hydration',
    title: 'Hydration habits',
    lessHelpful: {
      label: 'Forgetting water all afternoon and relying on sugary sodas or extra tea',
      effect:
        'Can leave you mildly dehydrated, add excess free sugars, and disrupt evening sleep if caffeinated.',
    },
    supportive: {
      label: 'Steady sips of plain water, buttermilk (chaas), or nimbu pani',
      effect:
        'Maintains fluid balance smoothly without blood-sugar spikes or unnecessary caffeine.',
    },
    alternative:
      'Drink one glass of water when you start work and another before lunch rather than trying to catch up at bedtime.',
    challenge:
      'Today’s small challenge: Swap one sweetened beverage today for plain water or unsweetened chaas.',
  },
  {
    id: 'screen-time',
    title: 'Screen-time habits',
    lessHelpful: {
      label: 'Continuous close-range phone and laptop scrolling without eye breaks',
      effect:
        'Contributes to dry eyes, neck stiffness, mental fatigue, and delayed sleep when carried into bed.',
    },
    supportive: {
      label: 'Regular visual pauses and a phone-free wind-down spot',
      effect:
        'Reduces digital eye strain, eases neck tension, and protects evening mental calm.',
    },
    alternative:
      'Follow the 20-20-20 rhythm: every 20 minutes, look ~20 feet away (out a window) for 20 seconds.',
    challenge:
      'Today’s small challenge: Charge your phone outside arm’s reach from your pillow tonight.',
  },
  {
    id: 'daily-routines',
    title: 'Daily routines',
    lessHelpful: {
      label: 'Starting the morning immediately with stressful notifications and skipped breakfast',
      effect:
        'Elevates early stress reactivity and leaves mid-morning focus running on empty.',
    },
    supportive: {
      label: 'A calm 10-minute morning anchor (water, stretch, simple nourishment)',
      effect:
        'Sets a steady pace for energy, mood, and practical food choices all day.',
    },
    alternative:
      'Even on rushed mornings, grab a quick protein-fibre bite like roasted chana, fruit with groundnuts, or curd before heading out.',
    challenge:
      'Today’s small challenge: Drink a glass of water and stretch for 2 minutes before opening social feeds tomorrow morning.',
  },
]

export const EXTRA_MACRO_NUTRIENTS = {
  carbohydrates: {
    id: 'carbohydrates',
    name: 'Carbohydrates',
    shortRole: 'Primary daily energy fuel for brain & movement',
    whatItIs:
      'Starches, natural sugars, and dietary fibre found primarily in grains, pulses, fruits, and vegetables.',
    mainFunction:
      'Breaks down into glucose to power brain activity, red blood cells, and everyday muscular movement.',
    foodSources: [
      {
        name: 'Whole wheat roti, brown/parboiled rice, ragi, jowar & oats',
        note: 'Slow-releasing complex carbohydrates with fibre and B vitamins.',
      },
      {
        name: 'Lentils, chickpeas & kidney beans (rajma)',
        note: 'Combine slow-digesting carbs with plant protein.',
      },
      {
        name: 'Fresh seasonal fruits, potatoes & sweet potatoes',
        note: 'Provide energy alongside potassium and antioxidants.',
      },
    ],
    inadequateIntakeInfo:
      'Very low carbohydrate intake can leave people feeling sluggish, light-headed during exercise, or low on dietary fibre if whole grains and pulses are cut out.',
    safetyNotes:
      'Focus on minimally processed whole-food carbohydrates rather than sugary drinks or refined pastries. People managing diabetes should follow individualized guidance from their doctor or dietitian.',
    bodySignalsLinked: false,
  },
  fats: {
    id: 'fats',
    name: 'Fats',
    shortRole: 'Vitamin absorption, cell membranes & hormone support',
    whatItIs:
      'Concentrated energy nutrients (9 kcal/g) spanning unsaturated oils/nuts/seeds and saturated fats.',
    mainFunction:
      'Builds cell membranes, supports hormone production, insulates nerves, and enables absorption of Vitamins A, D, E, and K.',
    foodSources: [
      {
        name: 'Groundnuts, almonds, walnuts, sesame & flaxseeds',
        note: 'Rich in heart-friendly unsaturated fats and trace minerals.',
      },
      {
        name: 'Mustard oil, groundnut oil & cold-pressed sunflower oil',
        note: 'Everyday Indian cooking oils best used in moderate amounts.',
      },
      {
        name: 'Fish (mackerel, sardines), eggs & moderate curd/ghee',
        note: 'Provide essential fatty acids and culinary satisfaction.',
      },
    ],
    inadequateIntakeInfo:
      'Cutting dietary fat too low can impair absorption of fat-soluble vitamins and leave meals unsatisfying, while excess saturated or industrial trans fats raises cardiovascular strain.',
    safetyNotes:
      'Quality and moderation matter: favour nuts, seeds, fish, and modest liquid plant oils while limiting deep-fried or hydrogenated snacks.',
    bodySignalsLinked: true,
    bodySignalsId: 'omega_3',
  },
  fibre: {
    id: 'fibre',
    name: 'Fibre',
    shortRole: 'Digestive regularity, gut microbes & steady fullness',
    whatItIs:
      'Indigestible plant carbohydrates (soluble and insoluble fibre) found only in whole plant foods.',
    mainFunction:
      'Slows sugar absorption after meals, supports regular bowel movements, feeds beneficial gut bacteria, and helps manage cholesterol levels.',
    foodSources: [
      {
        name: 'Whole pulses, sprouts, chickpeas & rajma',
        note: 'Among the richest affordable sources of both soluble and insoluble fibre.',
      },
      {
        name: 'Millets (ragi, jowar, bajra), oats & whole wheat',
        note: 'Retain outer bran layers removed from refined maida.',
      },
      {
        name: 'Guava, apples with peel, papaya, carrots & leafy greens',
        note: 'Provide natural fruit and vegetable roughage.',
      },
    ],
    inadequateIntakeInfo:
      'Low fibre intake is commonly linked with sluggish bowel habits, shorter fullness after meals, and sharper post-meal blood sugar swings.',
    safetyNotes:
      'Increase dietary fibre gradually alongside adequate drinking water so your digestive tract adjusts comfortably.',
    bodySignalsLinked: false,
  },
}

export const COMMON_HEALTH_CONDITIONS = [
  {
    id: 'anaemia',
    name: 'Anaemia',
    tagline: 'Reduced red blood cells or haemoglobin',
    basicExplanation:
      'Anaemia occurs when the body does not have enough healthy red blood cells or haemoglobin to carry adequate oxygen to tissues. It has several forms, with iron-deficiency anaemia and B12/folate-related anaemias being commonly discussed.',
    reportedSigns: [
      'Ongoing tiredness, weakness, or low exercise stamina',
      'Pale skin or pale inner lower eyelids',
      'Shortness of breath during everyday stairs or brisk walking',
      'Dizziness, cold hands/feet, or headaches',
    ],
    riskFactors: [
      'Low dietary intake of iron, Vitamin B12, or folate over time',
      'Heavy menstrual blood loss or pregnancy',
      'Digestive absorption conditions or chronic blood loss',
    ],
    preventionLifestyle:
      'Eating varied meals with pulses, dark leafy greens, millets paired with Vitamin C (like lemon or amla), and reliable B12 sources (curd, milk, eggs, fish, or fortified foods) supports healthy blood production as part of overall care.',
    whenToSeekAdvice:
      'Only a simple blood test (complete blood count / ferritin / B12) ordered by a doctor can confirm anaemia and identify its exact cause. Seek medical advice for persistent fatigue, fainting, chest discomfort, or shortness of breath—do not self-treat with high-dose iron.',
  },
  {
    id: 'type-2-diabetes',
    name: 'Type 2 diabetes',
    tagline: 'Chronic elevation of blood glucose regulation',
    basicExplanation:
      'Type 2 diabetes develops when the body becomes less responsive to insulin (insulin resistance) or does not produce enough insulin to keep blood sugar in a healthy range.',
    reportedSigns: [
      'Increased thirst and frequent urination',
      'Unexplained tiredness or blurred vision',
      'Slow-healing minor cuts or frequent infections',
      'Often no noticeable symptoms in early stages',
    ],
    riskFactors: [
      'Family history of diabetes and genetic predisposition',
      'Sedentary routines and long hours of sitting',
      'Excess visceral abdominal fat and diets high in refined sugars/refined grains',
    ],
    preventionLifestyle:
      'Regular physical movement (brisk walking and strength exercises), high-fibre meals built around pulses, vegetables, and whole grains/millets, balanced portions, and steady sleep support metabolic health. Lifestyle habits work alongside—not instead of—prescribed medical care.',
    whenToSeekAdvice:
      'Consult a physician for periodic blood sugar screening (fasting glucose / HbA1c), especially if you have a family history or notice increased thirst or fatigue. Never stop or alter prescribed diabetes medication without medical supervision.',
  },
  {
    id: 'high-blood-pressure',
    name: 'High blood pressure',
    tagline: 'Elevated force of blood against artery walls (hypertension)',
    basicExplanation:
      'Blood pressure measures how hard blood pushes against blood vessel walls. When it stays consistently high over time, the heart and arteries work under extra strain.',
    reportedSigns: [
      'Usually causes NO obvious symptoms ("silent" condition)',
      'Occasionally headaches, dizziness, or shortness of breath if severely elevated',
    ],
    riskFactors: [
      'High sodium / salt intake and low potassium intake from fruits and vegetables',
      'Family history, advancing age, smoking, and high chronic stress',
      'Low physical activity and excess body weight',
    ],
    preventionLifestyle:
      'Moderating salt in home cooking and packaged snacks, eating potassium-rich vegetables, dals, and fruits, walking regularly, managing stress, and avoiding tobacco support healthier blood pressure alongside clinical monitoring.',
    whenToSeekAdvice:
      'Have your blood pressure checked periodically by a clinician even if you feel completely well. Seek urgent care for severe headache, chest pain, vision changes, or sudden weakness.',
  },
  {
    id: 'obesity',
    name: 'Obesity',
    tagline: 'Excess adipose tissue that can affect metabolic health',
    basicExplanation:
      'Obesity is a complex, multifactorial medical condition involving excess body fat accumulation shaped by genetics, sleep, stress, medications, food environment, and movement—not simply willpower.',
    reportedSigns: [
      'Increased body weight and waist circumference',
      'Joint strain, reduced stamina, or snoring / daytime sleepiness',
    ],
    riskFactors: [
      'Readily available ultra-processed calorie-dense foods and sugary drinks',
      'Desk-bound routines, short sleep, and chronic stress',
      'Genetic, hormonal, and certain medication factors',
    ],
    preventionLifestyle:
      'Sustainable routines emphasizing high-fibre whole foods, adequate protein, regular daily movement, consistent sleep, and non-judgmental support help improve health markers over time without crash dieting.',
    whenToSeekAdvice:
      'Work with a doctor or registered dietitian for individualized evaluation (including blood pressure, glucose, and lipid screening) rather than extreme calorie restriction or unverified weight-loss products.',
  },
  {
    id: 'dehydration',
    name: 'Dehydration',
    tagline: 'Fluid loss exceeding daily water intake',
    basicExplanation:
      'Dehydration happens when the body loses more water and electrolytes (through heat, sweat, fever, vomiting, or diarrhoea) than it takes in.',
    reportedSigns: [
      'Dry mouth, thirst, and dark-yellow infrequent urine',
      'Headache, fatigue, or light-headedness on standing',
      'Muscle cramps in hot weather',
    ],
    riskFactors: [
      'Outdoor work or exercise in high heat and humidity',
      'Stomach illness (diarrhoea or vomiting) or fever',
      'Older adults and young children whose thirst cues may be subtle',
    ],
    preventionLifestyle:
      'Sip water steadily through the day, eat water-rich foods like curd, fruits, and soups, and use oral rehydration solution (ORS) during stomach illness.',
    whenToSeekAdvice:
      'Seek prompt medical attention for persistent vomiting/diarrhoea, inability to keep fluids down, confusion, fainting, or very little urine over 8+ hours.',
  },
  {
    id: 'vitamin-d-deficiency',
    name: 'Vitamin D deficiency',
    tagline: 'Low Vitamin D levels affecting calcium uptake',
    basicExplanation:
      'Vitamin D deficiency occurs when skin synthesis from sunlight and dietary intake are too low to maintain optimal blood levels needed for calcium absorption and bone-muscle health.',
    reportedSigns: [
      'Often subtle or absent early on',
      'General muscle fatigue, dull bone aches, or lower mood sometimes reported',
    ],
    riskFactors: [
      'Predominantly indoor work or school schedules',
      'Higher skin melanin (requires slightly longer gentle daylight) and air pollution',
      'Limited intake of oily fish, eggs, or Vitamin D–fortified foods',
    ],
    preventionLifestyle:
      'Balanced meals with fortified dairy/foods, eggs or oily fish (if eaten), calcium-rich staples (curd, ragi, sesame), and sensible brief outdoor daylight support bone health.',
    whenToSeekAdvice:
      'Vitamin D status can only be confirmed by a blood test (25-hydroxyvitamin D). Ask your doctor before taking Vitamin D supplements, as excessive doses can cause calcium buildup.',
  },
]

export const DAILY_HEALTH_INSIGHTS = [
  {
    id: 'fibre-meals',
    category: 'Nutrition',
    title: 'Include fibre-rich foods in your meals',
    summary:
      'Adding a katori of dal, whole sprouts, vegetables, or whole-grain millet to lunch slows energy release and supports digestive comfort.',
    source: 'ICMR-NIN Dietary Guidelines for Indians',
  },
  {
    id: 'movement-breaks',
    category: 'Movement',
    title: 'Take regular movement breaks',
    summary:
      'Standing up to stretch or walk for 3 minutes every hour reduces prolonged sitting strain and keeps afternoon circulation active.',
    source: 'WHO Physical Activity Guidelines',
  },
  {
    id: 'sleep-schedule',
    category: 'Sleep',
    title: 'Maintain a consistent sleep schedule',
    summary:
      'Waking up around the same hour each morning helps anchor your internal body clock so falling asleep feels easier at night.',
    source: 'NIH NHLBI Healthy Sleep Guide',
  },
  {
    id: 'stay-hydrated',
    category: 'Hydration',
    title: 'Stay hydrated throughout the day',
    summary:
      'Steady sips of plain water or unsweetened buttermilk (chaas) support focus and fluid balance better than chugging water only at night.',
    source: 'ICMR-NIN Hydration Guidance',
  },
  {
    id: 'iron-citrus-pair',
    category: 'Food Synergy',
    title: 'Pair plant iron with fresh citrus',
    summary:
      'Squeezing fresh lemon over palak, chana, or dal helps your digestive tract absorb more plant-based iron from the same meal.',
    source: 'ICMR-NIN Bioavailability Guidance',
  },
  {
    id: 'morning-daylight',
    category: 'Daily Rhythm',
    title: 'Step outside for brief morning light',
    summary:
      'Ten minutes of natural outdoor light early in the day helps regulate alertness in the morning and melatonin release at night.',
    source: 'NIH Circadian Biology Resources',
  },
]
