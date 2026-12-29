// Downloads the recipes of TheMealDB and turns each one into a Recipe object for the app.
//
//   node scripts/import-recipes.mjs
//
// It writes src/constants/library.json. TheMealDB allows copying and changing what its API returns.
// The free key is for development. Releasing the app in a store needs their paid key:
// https://www.themealdb.com/terms_of_use.php
//
// Needs Node 22.18 or later, because it runs the TypeScript of the app.
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = `${root}src/constants/library.json`;
const key = process.env.MEALDB_KEY ?? '1';
const api = `https://www.themealdb.com/api/json/v1/${key}`;

// Lets Node follow the imports of the app. Images and recipes are not needed here.
globalThis.require = (path) => (path.endsWith('.json') ? [] : path);
registerHooks({
  resolve(name, context, next) {
    let path;
    if (name.startsWith('@/') && !name.startsWith('@/assets')) path = `${root}src/${name.slice(2)}`;
    else if (name.startsWith('.') && context.parentURL?.includes('/src/')) {
      path = fileURLToPath(new URL(name, context.parentURL));
    }
    const file = path && ['.web.ts', '.ts'].map((end) => path + end).find((it) => fs.existsSync(it));
    return file
      ? { url: pathToFileURL(file).href, shortCircuit: true, format: 'module-typescript' }
      : next(name, context);
  },
});
const load = (path) => import(pathToFileURL(`${root}src/${path}.ts`).href);
const { listedAllergens } = await load('constants/allergens');
const { matchesAllergen, mentionsAllergen } = await load('lib/allergens');
const { findUses } = await load('lib/cookbook');
const { estimateNutrition, unknownFoods } = await import('./nutrition.mjs');
const { findMinutes, toStepTitle } = await load('lib/recipe-text');

const word = (list) => new RegExp(`(?<![a-zà-ÿ])(?:${list})(?:e?s)?(?![a-zà-ÿ])`, 'i');

const meat = word(
  'beef|steak|veal|lamb|mutton|goat meat|oxtail|brisket|sirloin|shank|chuck roast|chicken|duck|' +
    'turkey|goose|rabbit|venison|frogs? leg|pork|ham|bacon|lardon|prosciutto|pancetta|jam[oó]n|' +
    'chorizo|salami|sausage|kielbasa|kabano|morcilla|black pudding|corned beef|doner meat|trotter|' +
    'minced?|mincemeat|meat|meatball|liver|kidney|lard|suet|gelatine?|marshmallow|gravy|' +
    '(?:beef|chicken|lamb) (?:stock|broth|bouillon)|bouillon|stock cube|christmas pudding'
);
const meatFree = /beef tomato|kidney bean|minced garlic|vegetable (stock|bouillon)( cube)?|turkish/gi;
// These are made with rennet from animals.
const rennet = word('parmesan|parmigiano(?:-reggiano)?|pecorino|gruy[eè]re|manchego|gorgonzola|grana');
const alcohol = word(
  'wine|beer|stout|ale|rum|brandy|sherry|vodka|whisky|whiskey|bourbon|cider|sake|mirin|liqueur|' +
    'grand marnier|amaretto|port|tequila|gin|cognac|vanilla extract|almond extract'
);
const alcoholFree = /(wine|cider|sherry) vinegar|ginger/gi;
/** Verbs and dishes make these unclear in a sentence. */
const meatInText = word(
  'beef|steak|veal|lamb|mutton|chicken|turkey|pork|bacon|prosciutto|pancetta|chorizo|sausage|gelatine?'
);

const pantry =
  /^(?!.*\b(fresh|leaves|bell|green|yellow|sweet red|romano|banana|padron|scotch)\b)(.*\b(salt|black pepper|peppercorns?|white pepper|cayenne|paprika|cumin|turmeric|cinnamon|nutmeg|allspice|cloves?|cardamom|cardomom|oregano|thyme|rosemary|marjoram|sage|bay leaf|saffron|sumac|masala|garam|curry powder|chill?i (powder|flakes)|pepper flakes|five spice|spice|seasoning|cajun|jerk|sazon|star anise|fenugreek|annatto|achiote|(coriander|caraway|fennel|mustard|poppy|sesame) seeds?|ground (coriander|ginger|mustard|onion|clove)|(garlic|onion|mustard|ginger) (powder|granules)|oil|vinegar|soy sauce|fish sauce|oyster sauce|hoisin|worcestershire|tabasco|hotsauce|sriracha|mustard|ketchup|honey|sugar|syrup|molasses|treacle|vanilla|baking powder|bicarbonate|baking soda|yeast|cream of tartar|corn ?starch|cornflour|starch|food colouring|essence|extract|ras el hanout|pul biber|bouquet garni|mirin)|pepper|dried (dill|mint|oregano)|juniper berries)\b/i;
const isGarlicClove = /garlic/i;
const protein =
  /\b(beef|steak|veal|lamb|goat|oxtail|brisket|shank|chicken|duck|turkey|frogs?|pork|ham|bacon|lardon|prosciutto|jam[oó]n|chorizo|sausages?|kielbasa|kabanos|morcilla|pudding|trotters?|mince|meat|liver|kidney(?! beans?)|roast|fish|salmon|tuna|cod|codfish|hake|haddock|herring|mackerel|trout|bass|snapper|barramundi|monkfish|sardines|pilchards|anchov\w+|prawns?|shrimp|squid|crab|lobster|clams?|mussels|oysters?|conchs|seafood|tofu|tempeh|ribs)\b/i;
const dairy =
  /\b(milk|butter|buttermilk|cream|creme|yogh?urt|cheeses?|feta|parmesan|parmigiano|mozzarella|ricotta|cheddar|paneer|mascarpone|gouda|brie|gruy[eè]re|manchego|pecorino|queso|fromage|quark|ghee|malai|eggs?|custard)\b(?! beans?)/i;
const shelf =
  /\b(coconut|tinned|canned|can of|condensed|evaporated|peanut|stock|broth|bouillon|noodles?|flour|bread|pasta|rice|beans?|lentils?|chickpeas|lard|suet|goose fat|ice|cream crackers|passata|puree|purée|paste|jam|mincemeat|marshmallows|chocolate|rolls|crumbs|powder|naan|pastry|wine|beer)\b/i;
const freshBeans = /green beans|runner beans|broad beans|long beans|bean sprouts|breadfruit/i;
const produce =
  /\b(onions?|shallots?|challots|scallions?|leeks?|garlic|ginger|galangal|tomato(es|s)?|potato(es)?|carrots?|celery|celeriac|peppers?|chill?i(es)?|jalapeno|habanero|scotch bonnet|cucumber|lettuce|spinach|kale|cabbage|broccoli|cauliflower|courgettes|zucchini|aubergine|egg plants|squash|pumpkin|mushrooms?|asparagus|avocado|peas?|sweetcorn|corn on the cob|beetroot|beets|radish|turnips|swede|parsnips|fennel|artichokes|okra|callaloo|rocket|pak choi|pak koi|bok choi|chinese leaf|sprouts|bamboo|water chestnut|lemons?|limes?|oranges?|grapefruit|apples?|pears|bananas?|plantain|mango|papaya|pineapple|peaches|apricots?|cherry|cherries|berries|strawberries|raspberries|blueberries|blackberries|redcurrants|rhubarb|figs|pomegranate|cassava|cassaba|yuca|yucca|yautia|yam|taro|parsley|coriander|cilantro|basil|mint|dill|chives?|tarragon|lemongrass|leaves|thyme|vegetables|morning glory|mulukhiyah|sorrel|ackee|zapallo|plum tomatoes)\b/i;

function getAisle(name) {
  if (freshBeans.test(name) || /beef tomato|mushroom|snap peas/i.test(name)) return 'Produce';
  if (/buns|gravy|christmas pudding|biscuits|eyed peas|split peas|pickles|(duck|chilli|tomato|garlic|pepper) sauce/i.test(name)) return 'Grains and cans';
  if (/salt cod/i.test(name)) return 'Protein';
  if (/^bay lea(f|ves)$/i.test(name)) return 'Pantry';
  if (pantry.test(name) && !/garlic (clove|bulb)|clove.*garlic/i.test(name)) return 'Pantry';
  if (/^egg plants$/i.test(name)) return 'Produce';
  if (/\b(eggs?|egg (white|yolks?|wash))\b/i.test(name) && !/noodle|roll/i.test(name)) return 'Dairy and eggs';
  if (/dried|desiccated|pickled|pitted/i.test(name) && !/shrimp/i.test(name)) return 'Grains and cans';
  if (shelf.test(name) && !isGarlicClove.test(name)) return 'Grains and cans';
  if (dairy.test(name)) return 'Dairy and eggs';
  if (protein.test(name)) return 'Protein';
  if (produce.test(name)) return 'Produce';
  return 'Grains and cans';
}

/** Foods that the app knows already, so "what's in my kitchen" and the cupboard work. */
const foodIds = {
  oliveOil: /^(extra virgin )?olive oil$/i,
  salt: /^((sea|kosher|coarse) )?salt$/i,
  blackPepper: /^((ground )?black )?pepper$/i,
  smokedPaprika: /^smok(ed|y) paprika$/i,
  garlicPowder: /^garlic powder$/i,
  cumin: /^(ground )?cumin$/i,
  chiliPowder: /^(red )?chill?i powder$/i,
  chiliFlakes: /^(red )?(chill?i|pepper) flakes$/i,
  soySauce: /^soy sauce$/i,
  sesameOil: /^sesame seed oil$/i,
  sesameSeeds: /^sesame seeds?$/i,
  honey: /^(clear )?honey$/i,
  salmon: /^salmon$/i,
  eggs: /^(free-range )?eggs?(, beaten)?$/i,
  yogurt: /^(greek yogurt|yogurt|natural yoghurt|full fat yogurt)$/i,
  avocado: /^avocado$/i,
  chicken: /^chicken( breasts?| thighs)?$/i,
  spinach: /^spinach$/i,
  broccoli: /^broccoli$/i,
  lemon: /^(unwaxed )?lemons?$/i,
  bellPepper: /^(red|green|yellow) pepper$/i,
  tofu: /tofu$/i,
  cucumber: /^cucumber$/i,
  carrots: /^carrots?$/i,
  shrimp: /^((raw )?(king|tiger) )?(prawns|shrimp)$/i,
  lime: /^(unwaxed )?limes?$/i,
  bread: /^(crusty |white |wholegrain )?bread$/i,
  quinoa: /^quinoa$/i,
  rice: /^((basmati|brown|jasmine) )?rice$/i,
  oats: /^(porridge|rolled) oats$|^oats$/i,
  spaghetti: /^spaghetti$/i,
  blackBeans: /^black beans$/i,
  parmesan: /^(parmesan( cheese)?|parmigiano-reggiano)$/i,
};
const findFood = (name) => Object.keys(foodIds).find((id) => foodIds[id].test(name));

/** Names that say too little to check for allergens. */
const vague = /^(seeds|vegetable millk|alinos sauce|shredded meat|mixed grain|fruit mix)$/i;

const cuisines = {
  'United States': 'American', France: 'French', Norway: 'Norwegian', India: 'Indian',
  Netherlands: 'Dutch', 'Saudi Arabian': 'Saudi', Argentina: 'Argentinian',
  Venezuela: 'Venezuelan', Slovakia: 'Slovak',
};

const clean = (text) => (text ?? '').replace(/\s+/g, ' ').trim();
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function toAmount(measure) {
  const text = clean(measure)
    .replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').replace(/⅓/g, ' 1/3')
    .replace(/⅔/g, ' 2/3').replace(/⅛/g, ' 1/8')
    .replace(/\b(tblsp|tbsps|tbls|tbs|tablespoons?)\b\.?/gi, 'tbsp')
    .replace(/\b(tsps|teaspoons?)\b\.?/gi, 'tsp')
    .replace(/(\d)\s*(tblsp|tbsps?|tbls|tbs|tablespoons?)\b\.?/gi, '$1 tbsp')
    .replace(/(\d)\s*(tsps?|teaspoons?)\b\.?/gi, '$1 tsp')
    .replace(/(\d)\s*(kg|g|ml|l|lbs?|oz|cups?|cm)\b\.?/gi, (_, digit, unit) => `${digit} ${unit.toLowerCase()}`)
    .replace(/\bsprinking\b/i, 'sprinkle')
    .replace(/\s+/g, ' ')
    .trim();
  const nice = text
    .replace(/^0?\.5\b/, '1/2').replace(/^0?\.25\b/, '1/4').replace(/^0?\.75\b/, '3/4')
    .replace(/^(\d+)\.5\b/, '$1 1/2');
  if (/^\d+([./]\d+)?( \d+\/\d+)?$/.test(nice)) return `${nice} whole`;
  return nice.toLowerCase();
}

function toSteps(instructions) {
  const all = instructions
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/\t/g, ' ')
    .split(/[\r\n]+/)
    .map((line) =>
      clean(line).replace(/^[•▢*–.-]\s*/, '').replace(/^(step\s*)?\d+\s*[.):-]\s*(?=\D)/i, '')
    )
    .filter((line) => !/^(step\s*)?\d*[.:]?$/i.test(line) && !/^(method|instructions|directions)\W*$/i.test(line));

  // Notes and tips come after the last step.
  const end = all.findIndex((line, index) => index > 0 && /^(recipe )?(notes?|(pro )?tips?|nutrition)\W*$/i.test(line));
  const lines = (end < 0 ? all : all.slice(0, end)).filter((line) => /[a-z]/i.test(line));

  // Short headings, such as "For the sauce", belong to the step after them.
  const joined = [];
  for (const line of lines) {
    const last = joined.at(-1);
    if (last && last.length < 45 && !/[.!?)]$/.test(last)) {
      joined[joined.length - 1] = `${last.replace(/:$/, '')}: ${line}`;
    } else joined.push(line);
  }

  // Long paragraphs are cut into steps of a few sentences.
  return joined.flatMap((line) => {
    if (line.length <= 420) return [line];
    const parts = [''];
    for (const sentence of line.split(/(?<=[.!?])\s+(?=[A-Z])/)) {
      if (parts.at(-1) && parts.at(-1).length + sentence.length > 260) parts.push('');
      parts[parts.length - 1] = `${parts.at(-1)} ${sentence}`.trim();
    }
    return parts;
  });
}

const prepMinutes = 10;
/** Adds up the times in the steps. Undefined when there are too few to say anything. */
function estimateMinutes(steps) {
  const text = steps.join(' ');
  let total = 0;
  for (const part of text.split(/(?<=[.;!?])\s+|, then |\band then\b/)) total += findMinutes(part) ?? 0;
  if (/overnight/i.test(text)) total += 8 * 60;
  return total >= 5 ? Math.ceil((total + prepMinutes) / 5) * 5 : 0;
}

const reheats = /stew|curry|soup|chil[il]|casserole|tagine|ragu|bolognese|goulash|dal\b|lasagn|pie\b|meatball|braise|rendang|biryani|stroganoff|hotpot|pilaf/i;

function getCourse({ strCategory: category, strMeal: name }) {
  if (category === 'Breakfast' || category === 'Dessert') return category;
  if (category === 'Side' || category === 'Starter') return 'Side';
  if (/\b(sauce|dip|bread|rolls|chutney|salsa|relish|dressing|pickle|drink|juice|smoothie|jam|buns?|cookies?|cake|pudding|fudge|sauerkraut|slaw)\b/i.test(name)) return 'Side';
  return category === 'Miscellaneous' ? 'Side' : 'Main';
}

function getDiets(names, title, text, contains) {
  const all = [...names, title];
  const has = (pattern, ignored) => all.some((name) => pattern.test(name.replace(ignored ?? /$^/, ' ')));
  const hasMeat = has(meat, meatFree) || meatInText.test(text.replace(meatFree, ' '));
  const hasFish = contains.includes('Fish') || contains.includes('Shellfish');
  const hasAlcohol = has(alcohol, alcoholFree) || word('wine|beer|rum|brandy').test(text.replace(alcoholFree, ' '));
  const isVegetarian = !hasMeat && !hasFish && !has(rennet);
  const isVegan =
    isVegetarian && !contains.includes('Milk') && !contains.includes('Eggs') && !has(word('honey|gelatine?'));
  return [
    !hasMeat && 'Pescatarian',
    isVegetarian && 'Vegetarian',
    isVegan && 'Vegan',
    // Meat has to be certified, and a recipe can't say that.
    !hasMeat && !hasAlcohol && 'Halal',
    isVegan && !hasAlcohol && 'Kosher',
    !contains.includes('Gluten') && 'Gluten free',
    !contains.includes('Milk') && 'Dairy free',
  ].filter(Boolean);
}

const skipped = {};
const skip = (reason) => void (skipped[reason] = (skipped[reason] ?? 0) + 1);

function toRecipe(meal) {
  const rows = Array.from({ length: 20 }, (_, index) => ({
    name: clean(meal[`strIngredient${index + 1}`]),
    amount: toAmount(meal[`strMeasure${index + 1}`]),
  })).filter((row) => row.name);
  const instructions = meal.strInstructions ?? '';
  const steps = toSteps(instructions);

  if (!meal.strMealThumb) return skip('no photo');
  if (instructions.length < 150 || steps.length < 2) return skip('too few steps');
  if (rows.length < 3) return skip('too few ingredients');
  // There is room for 20 ingredients, so the last ones may be missing.
  if (rows.length === 20) return skip('ingredients may be cut off');
  if (rows.some((row) => vague.test(row.name))) return skip('unclear ingredient');

  const names = rows.map((row) => row.name);
  const written = clean(meal.strMeal).replace(/\s*\(.*\)$/, '').replace(/ recipe$/i, '');
  const title = /[a-z]/.test(written) ? written : capitalize(written.toLowerCase());
  const text = steps.join(' ');
  // Includes the notes that are left out of the steps, since those can name allergens too.
  const allText = meal.strInstructions;
  const contains = listedAllergens.filter(
    (allergen) =>
      names.some((name) => matchesAllergen(name, allergen)) ||
      matchesAllergen(meal.strMeal, allergen) ||
      mentionsAllergen(allText, allergen)
  );

  const items = [];
  for (const row of rows) {
    const same = items.find((item) => item.name.toLowerCase() === row.name.toLowerCase());
    if (same) {
      same.amount = [...new Set([same.amount, row.amount])].filter(Boolean).join(' + ');
      continue;
    }
    items.push({
      id: `i${items.length + 1}`,
      food: findFood(row.name),
      name: capitalize(row.name),
      amount: row.amount,
      aisle: getAisle(row.name),
      photo: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(row.name)}-Small.png`,
    });
  }
  const isSeasoning = (item) =>
    item.aisle === 'Pantry' && !/oil|vinegar|sauce|sugar|syrup|honey|yeast|starch|ketchup/i.test(item.name);

  const site = meal.strSource && URL.canParse(meal.strSource) ? new URL(meal.strSource) : undefined;
  const course = getCourse(meal);
  const serves = getServes(text, items, course);
  return {
    id: `mealdb-${meal.idMeal}`,
    name: title,
    photo: `${meal.strMealThumb}/large`,
    cuisine: meal.strArea ? (cuisines[meal.strArea] ?? meal.strArea) : undefined,
    course,
    diets: getDiets(names, meal.strMeal, allText, contains),
    contains,
    reheats: (course === 'Main' && reheats.test(title)) || undefined,
    minutes: estimateMinutes(steps),
    serves,
    nutrition: getNutrition(items, serves),
    isEstimated: true,
    ingredients: items.filter((item) => !isSeasoning(item)),
    seasonings: items.filter(isSeasoning),
    tools: [],
    steps: steps.map((detail) => {
      const minutes = findMinutes(detail);
      const stepTitle = toStepTitle(detail);
      return {
        title: stepTitle,
        detail,
        duration: minutes && `${minutes} min`,
        timer: minutes && { minutes, name: stepTitle },
        ingredients: findUses(detail, items).map((id) => {
          const { name, amount } = items.find((item) => item.id === id);
          return { name, amount };
        }),
      };
    }),
    source: {
      url: site?.protocol.startsWith('http') ? site.href : `https://www.themealdb.com/meal/${meal.idMeal}`,
      site: site ? site.hostname.replace(/^www\./, '') : 'themealdb.com',
      library: 'TheMealDB',
    },
  };
}

async function download() {
  const meals = new Map();
  for (const letter of 'abcdefghijklmnopqrstuvwxyz0123456789') {
    const response = await fetch(`${api}/search.php?f=${letter}`);
    if (!response.ok) throw new Error(`TheMealDB answered with ${response.status}`);
    for (const meal of (await response.json()).meals ?? []) meals.set(meal.idMeal, meal);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return [...meals.values()];
}

/** A fixed order that mixes the cuisines, instead of everything with an A first. */
const mix = (id) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);

/** What one serving mostly has at most and at least, and how much a usual one has. */
const portions = {
  Breakfast: { min: 250, usual: 500, max: 900 },
  Main: { min: 300, usual: 650, max: 950 },
  Side: { min: 80, usual: 250, max: 500 },
  Dessert: { min: 150, usual: 380, max: 600 },
};
const maxServes = 16;

/** Most recipes don't say how many people they feed. Four is changed when that can't be right. */
function getServes(text, items, course) {
  const stated = Number(/\bserves? (\d+)\b/i.exec(text)?.[1]);
  if (stated > 0) return stated;
  const { min, usual, max } = portions[course];
  const { kcal } = estimateNutrition(items, 4);
  if (kcal / 4 >= min && kcal / 4 <= max) return 4;
  // Nearly every recipe feeds two or more, so one is only for something really small.
  const fewest = kcal >= min ? 2 : 1;
  return Math.min(Math.max(Math.round(kcal / usual), fewest), maxServes);
}

function getNutrition(items, serves) {
  const { kcal, protein, carbs, fat } = estimateNutrition(items, serves);
  const each = (value) => Math.round(value / serves);
  // Tens, because the last digit would look more exact than it is.
  return { kcal: Math.round(kcal / serves / 10) * 10, protein: each(protein), carbs: each(carbs), fat: each(fat) };
}

const file = process.argv[2];
const meals = file ? JSON.parse(fs.readFileSync(file, 'utf8')) : await download();
const recipes = meals
  .flatMap((meal) => toRecipe(meal) ?? [])
  .sort((a, b) => mix(a.id) - mix(b.id) || a.id.localeCompare(b.id));
fs.writeFileSync(output, `[\n${recipes.map((recipe) => JSON.stringify(recipe)).join(',\n')}\n]\n`);
console.log(`${recipes.length} of ${meals.length} recipes saved. Left out:`, skipped);
if (unknownFoods.size > 0) console.log('No nutrition for:', [...unknownFoods.keys()].join(', '));
