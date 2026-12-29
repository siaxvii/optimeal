import type { ImageProps } from 'expo-image';

const photos = {
  avocado: require('@/assets/images/foods/avocado.png'),
  lemon: require('@/assets/images/foods/lemon.png'),
  broccoli: require('@/assets/images/foods/broccoli.png'),
  bellPepper: require('@/assets/images/foods/bell-pepper.png'),
  salmon: require('@/assets/images/foods/salmon.png'),
  chicken: require('@/assets/images/foods/chicken.png'),
  tofu: require('@/assets/images/foods/tofu.png'),
  yogurt: require('@/assets/images/foods/yogurt.png'),
  eggs: require('@/assets/images/foods/eggs.png'),
  cucumber: require('@/assets/images/foods/cucumber.png'),
  spinach: require('@/assets/images/foods/spinach.png'),
  lentils: require('@/assets/images/foods/lentils.png'),
  onion: require('@/assets/images/foods/onion.png'),
  garlic: require('@/assets/images/foods/garlic.png'),
  carrots: require('@/assets/images/foods/carrots.png'),
  oliveOil: require('@/assets/images/foods/olive-oil.png'),
  salt: require('@/assets/images/foods/salt.png'),
  blackPepper: require('@/assets/images/foods/black-pepper.png'),
  garlicPowder: require('@/assets/images/foods/garlic-powder.png'),
  smokedPaprika: require('@/assets/images/foods/smoked-paprika.png'),
  cumin: require('@/assets/images/foods/cumin.png'),
} satisfies Record<string, ImageProps['source']>;

export const shoppingSections = [
  'Produce',
  'Protein',
  'Dairy and eggs',
  'Grains and cans',
  'Pantry',
] as const;

export type Food = {
  /** Short name, for picking what you have. */
  name: string;
  /** Name on the shopping list. */
  shopName: string;
  section: (typeof shoppingSections)[number];
  /** How it is sold, as one and as many. */
  unit: [one: string, many: string];
  /** Amounts are rounded up to this, so nobody has to buy a third of a lemon. */
  step: number;
  photo?: ImageProps['source'];
};

/** Photos that are not in the app yet come from TheMealDB. */
const webPhoto = (name: string) => ({
  uri: `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}-Small.png`,
});

const whole: Food['unit'] = ['whole', 'whole'];
const lb: Food['unit'] = ['lb', 'lb'];
const oz: Food['unit'] = ['oz', 'oz'];
const cups: Food['unit'] = ['cup', 'cups'];

const pantry = (name: string, photo?: ImageProps['source']): Food => ({
  name,
  shopName: name,
  section: 'Pantry',
  unit: ['', ''],
  step: 1,
  photo,
});

/** In the order they are offered when someone picks what is in their kitchen. */
export const foods = {
  salmon: { name: 'Salmon', shopName: 'Salmon fillets', section: 'Protein', unit: lb, step: 0.25, photo: photos.salmon },
  eggs: { name: 'Eggs', shopName: 'Eggs', section: 'Dairy and eggs', unit: ['dozen', 'dozen'], step: 1, photo: photos.eggs },
  yogurt: { name: 'Yogurt', shopName: 'Greek yogurt', section: 'Dairy and eggs', unit: oz, step: 1, photo: photos.yogurt },
  avocado: { name: 'Avocado', shopName: 'Avocados', section: 'Produce', unit: whole, step: 1, photo: photos.avocado },
  chicken: { name: 'Chicken', shopName: 'Chicken breast', section: 'Protein', unit: lb, step: 0.25, photo: photos.chicken },
  spinach: { name: 'Spinach', shopName: 'Spinach', section: 'Produce', unit: oz, step: 1, photo: photos.spinach },
  broccoli: { name: 'Broccoli', shopName: 'Broccoli', section: 'Produce', unit: ['head', 'heads'], step: 1, photo: photos.broccoli },
  lemon: { name: 'Lemon', shopName: 'Lemons', section: 'Produce', unit: whole, step: 1, photo: photos.lemon },
  bellPepper: { name: 'Bell pepper', shopName: 'Bell peppers', section: 'Produce', unit: whole, step: 1, photo: photos.bellPepper },
  tofu: { name: 'Tofu', shopName: 'Firm tofu', section: 'Protein', unit: oz, step: 1, photo: photos.tofu },
  cucumber: { name: 'Cucumber', shopName: 'Cucumbers', section: 'Produce', unit: whole, step: 1, photo: photos.cucumber },
  carrots: { name: 'Carrots', shopName: 'Carrots', section: 'Produce', unit: whole, step: 1, photo: photos.carrots },
  shrimp: { name: 'Shrimp', shopName: 'Shrimp', section: 'Protein', unit: lb, step: 0.25, photo: webPhoto('Prawns') },
  berries: { name: 'Berries', shopName: 'Mixed berries', section: 'Produce', unit: oz, step: 1, photo: webPhoto('Strawberries') },
  lime: { name: 'Lime', shopName: 'Limes', section: 'Produce', unit: whole, step: 1, photo: webPhoto('Lime') },
  bread: { name: 'Bread', shopName: 'Whole grain bread', section: 'Grains and cans', unit: ['loaf', 'loaves'], step: 1, photo: webPhoto('Wholegrain Bread') },
  quinoa: { name: 'Quinoa', shopName: 'Quinoa', section: 'Grains and cans', unit: cups, step: 0.5, photo: webPhoto('Quinoa') },
  rice: { name: 'Rice', shopName: 'Brown rice', section: 'Grains and cans', unit: cups, step: 0.5, photo: webPhoto('Brown Rice') },
  oats: { name: 'Oats', shopName: 'Rolled oats', section: 'Grains and cans', unit: cups, step: 0.5, photo: webPhoto('Rolled Oats') },
  spaghetti: { name: 'Pasta', shopName: 'Spaghetti', section: 'Grains and cans', unit: oz, step: 1, photo: webPhoto('Spaghetti') },
  blackBeans: { name: 'Black beans', shopName: 'Black beans', section: 'Grains and cans', unit: ['can', 'cans'], step: 1, photo: webPhoto('Black Beans') },
  pesto: { name: 'Pesto', shopName: 'Basil pesto', section: 'Grains and cans', unit: ['jar', 'jars'], step: 1, photo: webPhoto('Basil') },
  parmesan: { name: 'Parmesan', shopName: 'Parmesan', section: 'Dairy and eggs', unit: oz, step: 1, photo: webPhoto('Parmesan') },
  oliveOil: pantry('Olive oil', photos.oliveOil),
  salt: pantry('Salt', photos.salt),
  blackPepper: pantry('Black pepper', photos.blackPepper),
  smokedPaprika: pantry('Smoked paprika', photos.smokedPaprika),
  garlicPowder: pantry('Garlic powder', photos.garlicPowder),
  cumin: pantry('Cumin', photos.cumin),
  chiliPowder: pantry('Chili powder', webPhoto('Chilli Powder')),
  chiliFlakes: pantry('Chili flakes', webPhoto('Red Pepper Flakes')),
  soySauce: pantry('Soy sauce', webPhoto('Soy Sauce')),
  sesameOil: pantry('Sesame oil', webPhoto('Sesame Seed Oil')),
  sesameSeeds: pantry('Sesame seeds', webPhoto('Sesame Seed')),
  honey: pantry('Honey', webPhoto('Honey')),
} satisfies Record<string, Food>;

export type FoodId = keyof typeof foods;

export const getFood = (id: FoodId): Food => foods[id];
export const foodIds = Object.keys(foods) as FoodId[];

const photoMatches: [RegExp, ImageProps['source']][] = [
  [/avocado/, photos.avocado],
  [/lemon/, photos.lemon],
  [/broccoli/, photos.broccoli],
  [/bell pepper/, photos.bellPepper],
  [/salmon/, photos.salmon],
  [/chicken(?! (stock|broth))/, photos.chicken],
  [/tofu/, photos.tofu],
  [/yogh?urt/, photos.yogurt],
  [/\beggs?\b/, photos.eggs],
  [/cucumber/, photos.cucumber],
  [/spinach/, photos.spinach],
  [/lentil/, photos.lentils],
  [/onion(?! powder)/, photos.onion],
  [/garlic(?! powder)/, photos.garlic],
  [/carrot/, photos.carrots],
  [/olive oil/, photos.oliveOil],
];

/** A photo for an ingredient that someone typed in, when there is one. */
export function findFoodPhoto(name: string) {
  const text = name.toLowerCase();
  return photoMatches.find(([pattern]) => pattern.test(text))?.[1];
}
