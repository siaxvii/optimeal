import { getFood } from '@/constants/foods';

import { getShoppable, type Recipe } from './recipe';

/** In the order they are offered. */
export const diets = [
  { title: 'Vegetarian', detail: 'No meat or fish' },
  { title: 'Vegan', detail: 'No animal products' },
  { title: 'Pescatarian', detail: 'Fish, but no meat' },
  { title: 'High protein', detail: '20 g or more in every meal' },
  { title: 'Low carb', detail: '30 g of carbs or less in a meal' },
  { title: 'Keto', detail: '15 g of carbs or less, no grains or sugar' },
  { title: 'Carnivore', detail: 'Meat, fish, eggs and dairy, lightly seasoned' },
  { title: 'Paleo', detail: 'No grains, dairy, beans or refined sugar' },
  { title: 'Mediterranean', detail: 'Fish, vegetables, beans and olive oil' },
  { title: 'Gluten free', detail: 'No wheat, barley or rye' },
  { title: 'Dairy free', detail: 'No milk, butter or cheese' },
  { title: 'Halal', detail: 'Halal ingredients only' },
  { title: 'Kosher', detail: 'Kosher ingredients and pairings' },
];
export const dietNames = diets.map(({ title }) => title);

const word = (list: string) => new RegExp(`\\b(${list})\\b`, 'i');
const grains = word(
  'flour|bread|breadcrumbs|baguette|ciabatta|buns?|rolls|toast|naan|pita|tortillas?|taco shells|pasta|spaghetti|macaroni|penne|rigatoni|farfalle|linguine|fettuccine|vermicelli|lasagne|noodles?|rice|couscous|bulgur|quinoa|oats|oatmeal|cornmeal|semolina|barley|rye|pastry|wrappers|corn|cornstarch|starch|polenta|freekeh|buckwheat|muffins|biscuits|cookies|fries'
);
const sugars = word('sugar|honey|syrup|treacle|molasses|jam|caramel|dulce de leche|condensed milk|chocolate|ketchup');
const starchy = word('potato(es)?|yams?|cassava|yuca|plantain|taro|pumpkin|banana|raisins|dates|sultanas');
const beans = word(
  'beans?|lentils?|chickpeas|peas|dal|tofu|tempeh|soy sauce|soya|peanuts?|peanut butter|hummus|falafel'
);
const redMeat = word(
  'beef|steak|lamb|pork|bacon|ham|sausages?|chorizo|veal|oxtail|goat meat|doner|prosciutto|salami|lard|suet'
);
const richDairy = word('butter|cream|ghee|shortening');
const plantDairy = /peanut butter|cream of tartar|coconut (cream|milk)/gi;
const animal =
  /beef|steak|lamb|pork|bacon|ham\b|sausage|chorizo|veal|oxtail|goat|chicken|turkey|duck|fish|salmon|tuna|cod\b|haddock|hake|trout|herring|mackerel|sardine|pilchard|anchov|snapper|barramundi|bass|shrimp|prawn|squid|mussel|clam|lobster|crab|egg|cheese|butter|cream|milk|yogh?urt|parmesan|mozzarella|feta|cheddar|lard|suet|\bfat\b|stock|liver|kidney|trotter|shank|ribs/i;
/** A bit of flavor that most people on a carnivore diet still use. */
const flavor =
  /garlic|onion|shallot|ginger|lemon|lime|chil[il]i|herb|parsley|cilantro|thyme|rosemary|basil|mint|dill|sage|bay |chives|oregano|mustard|capers|wine|brandy|sherry|sake|mirin/i;

const getNames = (recipe: Recipe) => getShoppable(recipe).map(({ name }) => name);
const has = (recipe: Recipe, pattern: RegExp) => getNames(recipe).some((name) => pattern.test(name));
const isMeal = ({ course }: Recipe) => course !== 'Dessert';

/** Enough in a serving, and not mostly from carbs and fat. */
export const isHighProtein = (recipe: Recipe) => {
  const { protein = 0, kcal = 0 } = recipe.nutrition ?? {};
  return isMeal(recipe) && (protein >= 30 || (protein >= 20 && (protein * 4) / kcal >= 0.18));
};

const hasFewCarbs = (recipe: Recipe, max: number) =>
  recipe.nutrition !== undefined && recipe.nutrition.carbs <= max;

function isCarnivore(recipe: Recipe) {
  const main = getShoppable(recipe).filter(({ food, aisle }) =>
    (food ? getFood(food).section : aisle) !== 'Pantry'
  );
  return (
    !recipe.diets.includes('Vegetarian') &&
    hasFewCarbs(recipe, 12) &&
    !has(recipe, grains) &&
    !has(recipe, sugars) &&
    main.some(({ name }) => animal.test(name)) &&
    main.every(({ name }) => animal.test(name) || flavor.test(name))
  );
}

/** Diets that follow from the ingredients and the nutrition. The others are written in the recipe. */
const rules: Record<string, (recipe: Recipe) => boolean> = {
  'High protein': isHighProtein,
  'Low carb': (recipe) => isMeal(recipe) && hasFewCarbs(recipe, 30),
  Keto: (recipe) =>
    isMeal(recipe) &&
    hasFewCarbs(recipe, 15) &&
    ![grains, sugars, starchy].some((pattern) => has(recipe, pattern)),
  Carnivore: isCarnivore,
  Paleo: (recipe) =>
    isMeal(recipe) &&
    recipe.diets.includes('Dairy free') &&
    ![grains, beans, word('sugar|jam|ketchup')].some((pattern) => has(recipe, pattern)),
  Mediterranean: (recipe) =>
    isMeal(recipe) &&
    has(recipe, /olive oil/i) &&
    !has(recipe, redMeat) &&
    !has(recipe, word('sugar|lard')) &&
    !getNames(recipe).some((name) => richDairy.test(name.replace(plantDairy, ''))),
};

export const fitsDiet = (recipe: Recipe, diet: string) =>
  rules[diet]?.(recipe) ?? recipe.diets.includes(diet);

const plantBased = ['Vegetarian', 'Vegan', 'Pescatarian', 'Mediterranean'];

/** Picks or drops a diet. Two that can't go together, such as vegan and carnivore, swap places. */
export function toggleDiet(picked: string[], diet: string) {
  if (picked.includes(diet)) return picked.filter((other) => other !== diet);
  const clashes = diet === 'Carnivore' ? plantBased : plantBased.includes(diet) ? ['Carnivore'] : [];
  return [...picked.filter((other) => !clashes.includes(other)), diet];
}
