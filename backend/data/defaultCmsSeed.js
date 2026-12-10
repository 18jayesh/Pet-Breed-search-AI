export const DEFAULT_ROBOTS_TXT = `User-agent: *
Allow: /

Disallow: /admin
Disallow: /admin/
Disallow: /api/

Sitemap: https://whatismypetbreed.com/sitemap.xml`;

export const DEFAULT_GLOBAL_SCHEMA = JSON.stringify(
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'What Is My Pet Breed',
    url: 'https://whatismypetbreed.com',
    logo: 'https://whatismypetbreed.com/logo.png',
    sameAs: ['https://buymeacoffee.com/whatismypetbreed'],
  },
  null,
  2
);

export const DEFAULT_PAGE_CONFIGS = [
  {
    page_key: 'home',
    page_name: 'Home Page',
    route_path: '/',
    slug: '',
    seo_title: 'What Is My Pet Breed — AI Dog & Cat Breed Identifier & Care Tools',
    meta_description:
      'Identify your dog or cat breed instantly from a photo with AI, and explore 15 free pet care calculators for age, calories, growth, coat genetics, and vet costs.',
  },
  {
    page_key: 'ai-dog-breed-identifier',
    page_name: 'Dog Scanner & Dog Calculators Hub',
    route_path: '/ai-dog-breed-identifier',
    slug: 'ai-dog-breed-identifier',
    seo_title: 'Free Dog Calculators & AI Dog Breed Scanner: Age, Weight, Food & Puppy Tools',
    meta_description:
      "Free AI dog breed scanner and online dog calculators for pet owners. Work out your dog's age, puppy growth, daily food, healthy weight and vet costs in seconds.",
  },
  {
    page_key: 'ai-cat-breed-identifier',
    page_name: 'Cat Breed Identifier',
    route_path: '/ai-cat-breed-identifier',
    slug: 'ai-cat-breed-identifier',
    seo_title: 'Cat Breed Identifier by Picture | AI Cat Identifier — What Is My Pet Breed',
    meta_description:
      'What breed is my cat? Upload a photo to our AI cat breed identifier to compare 70+ breeds and get a confidence score, breed profile and care tips. No sign-up.',
  },
  {
    page_key: 'tools-hub',
    page_name: 'All Calculators & Tools Hub',
    route_path: '/tools',
    slug: 'tools',
    seo_title: 'All Free Dog & Cat Calculators | What Is My Pet Breed',
    meta_description:
      'Browse 15 free science-backed dog and cat calculators covering age, daily calories, coat color genetics, adult size, growth tracking, Benadryl dosage, and surgery costs.',
  },
  {
    page_key: 'about',
    page_name: 'About Us',
    route_path: '/about',
    slug: 'about',
    seo_title: 'About Us | What Is My Pet Breed',
    meta_description:
      'Learn about What Is My Pet Breed — our privacy-first AI pet breed recognition tools and veterinary-referenced dog and cat calculators.',
  },
  {
    page_key: 'contact',
    page_name: 'Contact Us',
    route_path: '/contact',
    slug: 'contact',
    seo_title: 'Contact Us | What Is My Pet Breed',
    meta_description:
      'Get in touch with the What Is My Pet Breed team for questions, feedback, breed requests, or partnership inquiries.',
  },
  {
    page_key: 'blogs',
    page_name: 'Blogs',
    route_path: '/blogs',
    slug: 'blogs',
    seo_title: 'Pet Care & Breed Guides Blog | What Is My Pet Breed',
    meta_description:
      'Read practical guides on dog and cat breed traits, nutrition, puppy and kitten growth, coat genetics, and everyday pet care.',
  },
  {
    page_key: 'cat-age-calculator',
    page_name: 'Cat Age Calculator',
    route_path: '/tools/cat-age-calculator',
    slug: 'cat-age-calculator',
    seo_title: 'Cat Age Calculator: Cat Years to Human Years Chart',
    meta_description:
      "Use this cat age calculator to convert cat years to human years. Find out how old an 8-year-old cat is, see a full age chart and learn your cat's life stage.",
  },
  {
    page_key: 'cat-calorie-calculator',
    page_name: 'Cat Calorie Calculator',
    route_path: '/tools/cat-calorie-calculator',
    slug: 'cat-calorie-calculator',
    seo_title: 'Cat Calorie Calculator: How Much to Feed Your Cat Daily',
    meta_description:
      'Use our free cat calorie counter to find how many calories your cat needs each day. See how much to feed a 10lb cat in cups, cans and grams. Works in lb or kg.',
  },
  {
    page_key: 'cat-coat-color-calculator',
    page_name: 'Cat Coat Color Calculator',
    route_path: '/tools/cat-coat-color-calculator',
    slug: 'cat-coat-color-calculator',
    seo_title: 'Cat Genetics Calculator: Predict Kitten Coat Colors',
    meta_description:
      'Use this cat genetics calculator to predict kitten coat colors from both parents. See possible colors, patterns and calico odds for your whole litter.',
  },
  {
    page_key: 'cat-size-by-breed-calculator',
    page_name: 'Cat Size by Breed Calculator',
    route_path: '/tools/cat-size-by-breed-calculator',
    slug: 'cat-size-by-breed-calculator',
    seo_title: 'Cat Size Calculator: How Big Will My Cat Get by Breed?',
    meta_description:
      'Use our cat size calculator to see how big your kitten will get. Compare adult cat sizes by breed in lbs and kg, with a breed size chart and growth tips.',
  },
  {
    page_key: 'kitten-growth-calculator',
    page_name: 'Kitten Growth Calculator',
    route_path: '/tools/kitten-growth-calculator',
    slug: 'kitten-growth-calculator',
    seo_title: 'Kitten Growth Calculator: Kitten Weight by Age & Week',
    meta_description:
      "Use our kitten growth calculator to check your kitten's weight by age. See how much a 3, 5 or 7 week old kitten should weigh, plus healthy daily gain.",
  },
  {
    page_key: 'cat-benadryl-dosage-calculator',
    page_name: 'Cat Benadryl Dosage Calculator',
    route_path: '/tools/cat-benadryl-dosage-calculator',
    slug: 'cat-benadryl-dosage-calculator',
    seo_title: 'Cat Benadryl Dosage Calculator & Dosage Chart (mg + mL)',
    meta_description:
      'Use our cat Benadryl dosage calculator to estimate a weight-based diphenhydramine dose in mg and mL, plus a dosage chart and safety checks for your vet.',
  },
  {
    page_key: 'cat-surgery-cost-calculator',
    page_name: 'Cat Surgery Cost Calculator',
    route_path: '/tools/cat-surgery-cost-calculator',
    slug: 'cat-surgery-cost-calculator',
    seo_title: 'Cat Surgery Cost Calculator: Estimate Vet Surgery Prices',
    meta_description:
      'Use our cat surgery cost calculator to estimate veterinary prices for spay, neuter, dental, emergency, and orthopedic procedures.',
  },
  {
    page_key: 'dog-age-calculator',
    page_name: 'Dog Age Calculator',
    route_path: '/tools/dog-age-calculator',
    slug: 'dog-age-calculator',
    seo_title: 'Dog Age Calculator: Dog Years to Human Years by Size',
    meta_description:
      "Use this free dog age calculator to turn dog years into human years. It adjusts for size, works in lb or kg, and shows your dog's life stage and senior age.",
  },
  {
    page_key: 'dog-calorie-calculator',
    page_name: 'Dog Calorie Calculator',
    route_path: '/tools/dog-calorie-calculator',
    slug: 'dog-calorie-calculator',
    seo_title: 'Dog Calorie Calculator: Daily Calories & Food Portions',
    meta_description:
      'Use this free dog calorie calculator to see how many calories your dog needs per day. Get a daily target, a treat budget and portions in cups or grams.',
  },
  {
    page_key: 'dog-coat-color-calculator',
    page_name: 'Dog Coat Color Genetics Calculator',
    route_path: '/tools/dog-coat-color-calculator',
    slug: 'dog-coat-color-calculator',
    seo_title: 'Dog Color Genetics Calculator: Predict Puppy Coat Colors',
    meta_description:
      'Use this dog color genetics calculator to predict puppy coat colors from sire and dam. See odds of black, chocolate, blue, merle and more, with health alerts.',
  },
  {
    page_key: 'dog-size-calculator',
    page_name: 'Dog Size by Breed Calculator',
    route_path: '/tools/dog-size-calculator',
    slug: 'dog-size-calculator',
    seo_title: 'Dog Size Calculator: How Big Will My Puppy Get by Breed',
    meta_description:
      'Use our dog size calculator to estimate how big your puppy will get. Enter breed, age and weight in lb or kg to see an adult weight range and size chart.',
  },
  {
    page_key: 'puppy-growth-predictor',
    page_name: 'Puppy Growth Predictor',
    route_path: '/tools/puppy-growth-predictor',
    slug: 'puppy-growth-predictor',
    seo_title: 'Puppy Growth Predictor: Puppy Weight & Adult Size Chart',
    meta_description:
      'Track puppy growth week by week and predict adult weight using breed size curves. Check daily weight gain and feeding milestones.',
  },
  {
    page_key: 'dog-benadryl-dosage-calculator',
    page_name: 'Dog Benadryl Dosage Calculator',
    route_path: '/tools/dog-benadryl-dosage-calculator',
    slug: 'dog-benadryl-dosage-calculator',
    seo_title: 'Dog Benadryl Dosage Calculator & Weight Chart (mg)',
    meta_description:
      'Estimate a weight-based diphenhydramine (Benadryl) dose in mg and liquid mL for your dog, plus plain-product safety guidelines to check with your vet.',
  },
  {
    page_key: 'dog-surgery-cost-calculator',
    page_name: 'Dog Surgery Cost Calculator',
    route_path: '/tools/dog-surgery-cost-calculator',
    slug: 'dog-surgery-cost-calculator',
    seo_title: 'Dog Surgery Cost Calculator: Estimate Vet Bills & Operations',
    meta_description:
      'Estimate veterinary surgery costs for your dog including ACL/TPLO repair, spay/neuter, mass removal, dental extraction, and emergency care.',
  },
  {
    page_key: 'dog-cost-calculator',
    page_name: 'Dog Ownership Cost Calculator',
    route_path: '/tools/dog-cost-calculator',
    slug: 'dog-cost-calculator',
    seo_title: 'Dog Ownership Cost Calculator: Monthly & Yearly Dog Budget',
    meta_description:
      'Estimate annual and monthly dog ownership expenses including food, routine vet care, grooming, insurance, and supplies.',
  },
  {
    page_key: 'sitemap',
    page_name: 'HTML Sitemap',
    route_path: '/sitemap',
    slug: 'sitemap',
    seo_title: 'Sitemap | What Is My Pet Breed',
    meta_description:
      'Browse every page, AI pet breed scanner, dog and cat care calculator, and pet care blog article on What Is My Pet Breed.',
  },
];

export const DEFAULT_BLOGS = [
  {
    title: 'How AI Identifies Mixed-Breed Dogs & Cats From a Single Photo',
    slug: 'how-ai-identifies-mixed-breed-pets',
    category: 'Breed Science',
    excerpt:
      'Discover which facial landmarks, ear shapes, coat patterns, and body proportions modern vision AI checks when estimating your pet’s closest breed matches.',
    content: `## Why Visual Breed Identification Works Best With Clear Landmarks

When you upload a photo to **What Is My Pet Breed**, our vision analysis doesn't guess from fur color alone. Color and coat patterns like tuxedo, tabby, or brindle appear across dozens of unrelated breeds. Instead, modern computer vision looks at the combination of anatomical and coat clues:

- **Skull & muzzle proportions:** Brachycephalic (flat-faced) skulls, wedge-shaped heads, and stop angles narrow down breed groups rapidly.
- **Ear set & carriage:** Prick ears, lynx-tipped tufts, rose ears, or folded ears strongly separate lookalike breeds.
- **Eye shape & placement:** Almond-shaped sapphire eyes vs. large rounded copper eyes offer reliable breed hints.
- **Coat texture & length:** Double coats, wiry furnishings, silky feathering, and dense plush undercoats provide structural clues.

### Getting the Most Accurate Scan

For the sharpest confidence score, photograph your dog or cat in soft natural daylight at eye level, with both ears and the face clearly visible. Avoid heavy social-media filters or harsh shadows.`,
    author_name: 'What Is My Pet Breed Editorial',
    seo_title: 'How AI Identifies Mixed-Breed Dogs & Cats From a Single Photo',
    meta_description:
      'Learn how vision AI evaluates skull shape, ears, coat texture, and eye spacing to estimate mixed-breed dogs and cats accurately.',
    published: true,
  },
  {
    title: 'Dog Years vs. Cat Years: Why Size Changes How Fast Dogs Age',
    slug: 'dog-years-vs-cat-years-size-aging',
    category: 'Pet Care',
    excerpt:
      'Forget the outdated multiply-by-7 myth. Here is how veterinary guidelines convert dog and cat ages into human years accurately.',
    content: `## Why the "Times 7" Rule Fails Both Dogs and Cats

Both puppies and kittens mature dramatically during their first 24 months of life. A 1-year-old dog or cat has already reached adolescence (~15 human years), and by age 2 they are roughly equivalent to a 24-year-old young adult.

### The Crucial Difference After Year Two

- **Cats age steadily:** Almost all domestic cat breeds age at roughly **4 human years per cat year** after age 2. An 8-year-old cat is about 48 in human years.
- **Dogs age by body size:** A 10-year-old Chihuahua is roughly 56 in human years, whereas a 10-year-old Great Dane is closer to 80. Larger breeds experience accelerated cellular aging and reach senior life stages earlier.

Use our free [Dog Age Calculator](/tools/dog-age-calculator) and [Cat Age Calculator](/tools/cat-age-calculator) to check your companion's exact life stage.`,
    author_name: 'What Is My Pet Breed Editorial',
    seo_title: 'Dog Years vs. Cat Years: Why Size Changes How Fast Dogs Age',
    meta_description:
      'Understand why veterinary guidelines replaced the 7x rule with the 15/9/4 cat formula and size-adjusted aging rates for dogs.',
    published: true,
  },
  {
    title: 'How Many Calories Does Your Dog or Cat Really Need Each Day?',
    slug: 'daily-calorie-guide-dogs-and-cats',
    category: 'Nutrition',
    excerpt:
      'Learn how veterinarians compute Resting Energy Requirement (RER) and turn daily kcal targets into exact cups, cans, or grams.',
    content: `## Start With Resting Energy Requirement (RER)

Veterinary nutritionists calculate baseline energy needs using a universal metabolic formula:

**RER = 70 × (Body Weight in kg)^0.75**

From there, your pet's daily target (Maintenance Energy Requirement) multiplies RER by a factor based on neutering status, growth stage, and activity level.

### Practical Feeding Habits That Prevent Weight Creep

1. **Weigh dry kibble on a kitchen scale:** Measuring cups can vary by 15–25% depending on how tightly kibble is packed.
2. **Respect the 10% treat rule:** Keep training treats, dental chews, and table extras under 10% of daily calories.
3. **Check body condition every 3–4 weeks:** You should be able to feel ribs easily under a thin fat layer with a visible waist from above.

Try our [Dog Calorie Calculator](/tools/dog-calorie-calculator) or [Cat Calorie Calculator](/tools/cat-calorie-calculator) for an instant portion breakdown.`,
    author_name: 'What Is My Pet Breed Editorial',
    seo_title: 'How Many Calories Does Your Dog or Cat Really Need Each Day?',
    meta_description:
      'See how vets calculate Resting Energy Requirement (RER) for dogs and cats and convert daily calories into accurate cups, cans, and grams.',
    published: true,
  },
];
