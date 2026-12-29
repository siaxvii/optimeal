const milk = [
  'milk', 'butter', 'buttermilk', 'cheese', 'cream', 'yogurt', 'yoghurt', 'whey', 'casein', 'ghee',
  'feta', 'parmesan', 'mozzarella', 'ricotta', 'cheddar', 'paneer', 'custard', 'halloumi',
  'mascarpone', 'creme fraiche', 'crème fraîche', 'gouda', 'brie', 'gruyere', 'pecorino', 'kefir',
  'half and half', 'half-and-half', 'pesto', 'dairy',
];
const wheat = [
  'wheat', 'flour', 'bread', 'toast', 'pasta', 'noodle', 'couscous', 'breadcrumb', 'panko',
  'tortilla', 'soy sauce', 'seitan', 'bulgur', 'semolina', 'farro', 'spelt', 'spaghetti',
  'macaroni', 'penne', 'linguine', 'fettuccine', 'lasagna', 'lasagne', 'rigatoni', 'cracker',
  'baguette', 'bun', 'roll', 'pita', 'naan', 'udon', 'ramen', 'orzo', 'gnocchi', 'pastry', 'filo',
  'phyllo', 'crouton', 'sourdough', 'ciabatta', 'focaccia', 'wrap',
];

const words: Record<string, string[]> = {
  Milk: milk,
  Lactose: milk,
  Eggs: ['egg', 'mayonnaise', 'mayo', 'meringue', 'aioli'],
  Fish: [
    'fish', 'salmon', 'tuna', 'cod', 'anchovy', 'sardine', 'trout', 'halibut', 'tilapia', 'haddock',
    'mackerel', 'bass', 'snapper', 'pollock', 'catfish', 'swordfish', 'herring', 'mahi', 'sole',
    'monkfish', 'worcestershire', 'caviar', 'roe', 'surimi', 'dashi', 'bonito', 'seafood',
  ],
  Shellfish: [
    'shellfish', 'shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'clam', 'mussel', 'oyster',
    'squid', 'calamari', 'octopus', 'crawfish', 'crayfish', 'langoustine', 'seafood',
  ],
  'Tree nuts': [
    'nut', 'almond', 'cashew', 'walnut', 'pecan', 'pistachio', 'hazelnut', 'macadamia', 'praline',
    'marzipan', 'nutella', 'pesto', 'frangipane',
  ],
  Peanuts: ['peanut', 'groundnut', 'satay', 'mixed nut'],
  Wheat: wheat,
  Gluten: [...wheat, 'barley', 'rye', 'malt', 'beer', 'oat'],
  Soy: ['soy', 'soya', 'tofu', 'tempeh', 'edamame', 'miso', 'tamari', 'teriyaki', 'hoisin'],
  Sesame: ['sesame', 'tahini', 'hummus', "za'atar", 'zaatar', 'halva'],
  FODMAPs: [
    ...wheat, 'rye', 'garlic', 'onion', 'shallot', 'leek', 'bean', 'lentil', 'chickpea', 'hummus',
    'cauliflower', 'mushroom', 'apple', 'pear', 'mango', 'honey', 'milk', 'yogurt', 'cashew',
    'pistachio', 'avocado', 'asparagus',
  ],
};

/** Names that hold one of the words above, but not the allergen. */
const milkFree = [
  'coconut milk', 'almond milk', 'oat milk', 'soy milk', 'rice milk', 'cashew milk', 'coconut cream',
  'coconut yogurt', 'peanut butter', 'almond butter', 'cashew butter', 'nut butter', 'cocoa butter',
  'butter bean', 'butter lettuce', 'cream of tartar',
];
const wheatFree = [
  'rice noodle', 'glass noodle', 'rice flour', 'almond flour', 'coconut flour', 'corn flour',
  'chickpea flour', 'oat flour', 'corn tortilla', 'rice wrap', 'lettuce wrap',
];
const exceptions: Record<string, string[]> = {
  Milk: milkFree,
  Lactose: milkFree,
  Wheat: wheatFree,
  Gluten: wheatFree.filter((name) => name !== 'oat flour'),
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a word as one or as many: egg and eggs, anchovy and anchovies. */
function toPattern(word: string) {
  const base = escape(word.toLowerCase().trim());
  const plural = base.endsWith('y') ? `(?:${base}|${base.slice(0, -1)}ies)` : `${base}(?:e?s)?`;
  return new RegExp(`(?<![a-zà-ÿ])${plural}(?![a-zà-ÿ])`, 'i');
}

function toSingular(word: string) {
  if (/ies$/i.test(word)) return word.replace(/ies$/i, 'y');
  if (/(tomato|potato|mango)es$/i.test(word)) return word.slice(0, -2);
  return word.replace(/([^s])s$/i, '$1');
}

/** True when the name of an ingredient points to something the person avoids. */
export function matchesAllergen(ingredient: string, allergen: string) {
  let text = ingredient;
  for (const name of exceptions[allergen] ?? []) {
    text = text.replace(new RegExp(`${escape(name)}s?`, 'gi'), ' ');
  }
  // Something the person typed in themselves is not in the list.
  const list = words[allergen] ?? [allergen, toSingular(allergen)];
  return list.some((word) => word.trim() !== '' && toPattern(word).test(text));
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
