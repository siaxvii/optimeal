const milk = [
  'milk', 'butter', 'buttermilk', 'cheese', 'cream', 'yogurt', 'yoghurt', 'whey', 'casein', 'ghee',
  'feta', 'parmesan', 'parmigiano', 'mozzarella', 'ricotta', 'cheddar', 'paneer', 'custard',
  'halloumi', 'mascarpone', 'gouda', 'brie', 'gruyere', 'gruyère', 'emmental', 'emmentaler',
  'manchego', 'stilton', 'gorgonzola', 'roquefort', 'camembert', 'provolone', 'burrata', 'pecorino',
  'kefir', 'quark', 'skyr', 'labneh', 'queso', 'crema', 'malai', 'kulfi', 'curd', 'chocolate',
  'caramel', 'toffee', 'nougat', 'nougatine', 'bechamel', 'béchamel', 'knafeh', 'pesto', 'dairy',
  'creme fraiche', 'crème fraîche', 'half and half', 'half-and-half', 'monterey jack',
  'fromage frais', 'dulce de leche', 'mars bar',
    'naan', 'pastry', 'biscuit', 'cookie', 'cake', 'muffin', 'pudding', 'brioche', 'croissant',
  ];
const wheat = [
  'wheat', 'flour', 'bread', 'toast', 'pasta', 'noodle', 'couscous', 'breadcrumb', 'panko',
  'tortilla', 'seitan', 'bulgur', 'semolina', 'farro', 'spelt', 'freekeh', 'farine', 'spaghetti',
  'macaroni', 'penne', 'linguine', 'fettuccine', 'lasagna', 'lasagne', 'rigatoni', 'farfalle',
  'paccheri', 'tagliatelle', 'pappardelle', 'cannelloni', 'ravioli', 'tortellini', 'vermicelli',
  'sevaiiya', 'cracker', 'biscuit', 'cookie', 'pretzel', 'muffin', 'cake', 'pudding', 'gingerbread',
  'speculaas', 'stroop', 'baguette', 'bun', 'roll', 'pita', 'naan', 'bagel', 'brioche', 'croissant',
  'udon', 'ramen', 'orzo', 'gnocchi', 'pastry', 'pie', 'filo', 'phyllo', 'dough', 'batter',
  'tempura', 'dumpling', 'gyoza', 'wonton', 'crouton', 'sourdough', 'ciabatta', 'focaccia', 'wrap',
  'falafel', 'knafeh', 'sausage', 'kielbasa', 'suet', 'gravy', 'bouillon', 'cereal', 'hoisin',
  'teriyaki', 'gochujang', 'doubanjiang', 'shaoxing', 'soy sauce', 'oyster sauce', 'bean paste',
  'enchilada sauce', 'cooking wine', 'stock cube', 'black pudding', 'mixed grain', 'mars bar',
    'mincemeat', 'morcilla', 'kabano', 'doner meat', 'plum sauce', 'jerk',
  ];

const words: Record<string, string[]> = {
  Milk: milk,
  Lactose: milk,
  Eggs: [
    'egg', 'mayonnaise', 'mayo', 'meringue', 'aioli', 'aïoli', 'custard', 'hollandaise',
    'béarnaise', 'tempura', 'wonton', 'nougat', 'marzipan', 'brioche', 'challah', 'cake', 'cookie',
    'muffin', 'fettuccine', 'tagliatelle', 'pappardelle', 'ice cream', 'tartar sauce',
    'tartare sauce',
    'pudding', 'garlic sauce', 'christmas pudding',
  ],
  Fish: [
    'fish', 'codfish', 'salmon', 'tuna', 'cod', 'anchovy', 'sardine', 'pilchard', 'trout',
    'halibut', 'tilapia', 'haddock', 'hake', 'mackerel', 'bass', 'barramundi', 'snapper', 'pollock',
    'catfish', 'swordfish', 'herring', 'mahi', 'sole', 'plaice', 'turbot', 'bream', 'perch', 'carp',
    'basa', 'grouper', 'eel', 'sprat', 'kipper', 'whitebait', 'monkfish', 'worcestershire',
    'caviar', 'roe', 'surimi', 'dashi', 'bonito', 'prahok', 'kimchi', 'seafood', 'massaman',
    'panang', 'curry paste', 'chilli jam', 'chili jam',
  ],
  Shellfish: [
    'shellfish', 'shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'clam', 'mussel', 'oyster',
    'cockle', 'conch', 'whelk', 'abalone', 'snail', 'squid', 'calamari', 'cuttlefish', 'octopus',
    'crawfish', 'crayfish', 'langoustine', 'krill', 'kimchi', 'sambal', 'seafood', 'massaman',
    'panang', 'curry paste', 'chilli jam', 'chili jam',
  ],
  'Tree nuts': [
    'nut', 'almond', 'cashew', 'walnut', 'pecan', 'pistachio', 'hazelnut', 'hazlenut', 'chestnut',
    'macadamia', 'praline', 'marzipan', 'nougat', 'nougatine', 'nutella', 'pesto', 'romesco',
    'dukkah', 'frangipane', 'amaretto', 'baklava', 'knafeh', 'turkish delight',
    'christmas pudding',
  ],
  Peanuts: [
    'peanut', 'groundnut', 'ground nut', 'satay', 'mixed nut', 'massaman', 'panang',
  ],
  Wheat: wheat,
  Gluten: [
    ...wheat, 'barley', 'rye', 'malt', 'beer', 'stout', 'oat', 'worcestershire',
    'oatmeal', 'rice krispies', 'lizano',
  ],
  Soy: [
    'soy', 'soya', 'soybean', 'tofu', 'tempeh', 'edamame', 'miso', 'tamari', 'natto', 'ponzu',
    'teriyaki', 'hoisin', 'gochujang', 'doubanjiang', 'worcestershire', 'chocolate', 'bouillon',
    'oyster sauce', 'bean paste', 'bean curd', 'fermented black bean', 'black bean sauce',
    'stock cube', 'mars bar',
    'plum sauce', 'jerk',
  ],
  Sesame: [
    'sesame', 'tahini', 'hummus', 'halva', 'falafel', 'hoisin', 'gochujang', 'dukkah', 'bagel',
    'zaatar', "za'atar", 'burger bun',
  ],
  FODMAPs: [
    ...wheat,
    'rye', 'barley', 'garlic', 'onion', 'shallot', 'challot', 'scallion', 'leek', 'chive',
    'artichoke', 'asparagus', 'bean', 'lentil', 'dal', 'chickpea', 'falafel', 'hummus', 'pea',
    'cauliflower', 'mushroom', 'cabbage', 'fennel', 'celery', 'beet', 'beetroot', 'sweetcorn',
    'butternut', 'pumpkin', 'okra', 'apple', 'pear', 'mango', 'peach', 'plum', 'apricot', 'cherry',
    'blackberry', 'watermelon', 'nectarine', 'fig', 'date', 'prune', 'raisin', 'sultana', 'currant',
    'banana', 'grape', 'pomegranate', 'longan', 'avocado', 'honey', 'agave', 'molasses', 'treacle',
    'jam', 'chutney', 'milk', 'buttermilk', 'cream', 'custard', 'yogurt', 'yoghurt', 'ricotta',
    'mascarpone', 'quark', 'cashew', 'pistachio', 'stock', 'broth', 'bouillon', 'gravy',
    'seasoning', 'ketchup', 'salsa', 'harissa', 'sausage', 'chorizo', 'rum', 'sherry', 'inulin',
    'chicory', 'soya', 'dried fruit', 'cottage cheese', 'curry powder', 'curry paste', 'snow pea',
    'barbecue sauce', 'barbeque sauce', 'golden syrup',
    'chocolate', 'caramel', 'dulce de leche', 'fromage frais', 'queso', 'jerk', 'madras', 'cajun', 'sazon', 'biryani', 'chimichurri', 'pico de gallo', 'cider', 'orange juice', 'cassava', 'yuca', 'taro', 'yam', 'candied peel', 'mixed peel', 'stir-fry vegetable', 'raw vegetable', 'roasted vegetable',
  ],
};

/** Other names for ingredients that people block by name. */
const otherNames: string[][] = [
  ['scallion', 'green onion', 'spring onion'],
  ['cilantro', 'coriander'],
  ['eggplant', 'aubergine'],
  ['zucchini', 'courgette'],
  ['chickpea', 'garbanzo'],
  ['arugula', 'rocket'],
  ['shrimp', 'prawn'],
  ['bell pepper', 'capsicum'],
  ['beet', 'beetroot'],
  ['gelatin', 'gelatine'],
  ['yogurt', 'yoghurt'],
  ['mushroom', 'portobello', 'shiitake', 'cremini', 'porcini', 'chanterelle'],
  ['blue cheese', 'gorgonzola', 'roquefort', 'stilton'],
  ['pork', 'bacon', 'ham', 'prosciutto', 'pancetta', 'chorizo', 'salami', 'lard'],
];

/** Names that hold one of the words above, but not the allergen. */
const milkFree = [
  'coconut milk', 'almond milk', 'oat milk', 'soy milk', 'rice milk', 'cashew milk', 'coconut cream',
  'coconut yogurt', 'soya milk', 'vegan butter', 'peanut butter', 'almond butter', 'cashew butter', 'nut butter', 'cocoa butter',
  'butter bean', 'butter lettuce', 'cream of tartar',
];
const wheatFree = [
  'rice noodle', 'glass noodle', 'rice flour', 'almond flour', 'coconut flour', 'corn flour',
  'chickpea flour', 'cassava flour', 'oat flour', 'rice vermicelli', 'vermicelli rice noodle',
  'rice stick noodle', 'rice paper', 'corn tortilla', 'rice wrap', 'lettuce wrap',
];
const exceptions: Record<string, string[]> = {
  Eggs: ['egg plant', 'flax egg'],
  'Tree nuts': ['water chestnut', 'chestnut mushroom', 'ground nut'],
  Milk: milkFree,
  Lactose: milkFree,
  Wheat: wheatFree,
  Gluten: wheatFree.filter((name) => name !== 'oat flour'),
  // The part of garlic and onion that hurts does not get into oil, or into the green tops.
  FODMAPs: ['chive oil', 'scallion greens'],
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a word as one or as many: egg and eggs, anchovy and anchovies. */
function toPattern(word: string) {
  const base = escape(word.toLowerCase().trim());
  return base.endsWith('y') ? `(?:${base}|${base.slice(0, -1)}ies)` : `${base}(?:e?s)?`;
}

const toWordPattern = (list: string[]) =>
  new RegExp(`(?<![a-zà-ÿ])(?:${list.map(toPattern).join('|')})(?![a-zà-ÿ])`, 'i');

function toSingular(word: string) {
  if (/ies$/i.test(word)) return word.replace(/ies$/i, 'y');
  if (/(tomato|potato|mango)es$/i.test(word)) return word.slice(0, -2);
  return word.replace(/([^s])s$/i, '$1');
}

function buildMatcher(allergen: string) {
  // Something the person typed in themselves is not in the list.
  const name = toSingular(allergen.trim()).toLowerCase();
  const same = otherNames.find((group) => group.includes(name)) ?? [];
  const list = (words[allergen] ?? [allergen, name, ...same]).filter((word) => word.trim() !== '');
  const ignored = exceptions[allergen]?.map((other) => `${escape(other)}s?`).join('|');
  return {
    pattern: list.length > 0 ? toWordPattern(list) : undefined,
    ignored: ignored ? new RegExp(ignored, 'gi') : undefined,
  };
}
// Kept, because building the patterns again for hundreds of recipes is slow.
const matchers = new Map<string, ReturnType<typeof buildMatcher>>();

/** True when the name of an ingredient points to something the person avoids. */
export function matchesAllergen(ingredient: string, allergen: string) {
  const { pattern, ignored } = matchers.get(allergen) ?? buildMatcher(allergen);
  if (!matchers.has(allergen)) matchers.set(allergen, { pattern, ignored });
  if (!pattern) return false;
  return pattern.test(ignored ? ingredient.replace(ignored, ' ') : ingredient);
}

/** Words that are often something else in a sentence, such as "roll the dough". */
const unclearInText = new Set([
  'roll', 'wrap', 'toast', 'fish', 'sole', 'bass', 'cream', 'curd', 'date', 'nut', 'stock', 'jam',
  'cake', 'pie', 'pea', 'batter', 'seasoning',
]);

/** The same for a whole sentence, such as "Serve with bread". */
export function mentionsAllergen(text: string, allergen: string) {
  const list = (words[allergen] ?? [allergen]).filter((word) => !unclearInText.has(word));
  const ignored = exceptions[allergen]?.map((other) => `${escape(other)}s?`).join('|');
  const rest = ignored ? text.replace(new RegExp(ignored, 'gi'), ' ') : text;
  return toWordPattern(list).test(rest);
}

export type AllergenMatch = { allergen: string; ingredient: string };

/** This can only read names. It never proves that something is safe to eat. */
export function findAllergens(ingredients: string[], neverInclude: string[]): AllergenMatch[] {
  return neverInclude.flatMap((allergen) =>
    ingredients
      .filter((ingredient) => matchesAllergen(ingredient, allergen))
      .map((ingredient) => ({ allergen, ingredient }))
  );
}

/** Such as "peanuts, milk or soy". FODMAPs keeps its capitals. */
export function joinNames(names: string[], word: 'and' | 'or' = 'and') {
  const lower = names.map((name) => (/[A-Z]{2}/.test(name) ? name : name.toLowerCase()));
  if (lower.length < 2) return lower.join('');
  return `${lower.slice(0, -1).join(', ')} ${word} ${lower.at(-1)}`;
}
