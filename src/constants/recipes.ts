import type { Recipe, RecipeIngredient } from '@/lib/recipe';

import { getFood, type FoodId } from './foods';

// The lemon salmon bowl comes from Figma. The other five are placeholders, and nobody has cooked them or checked their numbers.

const item = (
  food: FoodId,
  amount: string,
  buy = 1,
  rest: Partial<RecipeIngredient> = {}
): RecipeIngredient => ({ id: food, food, name: getFood(food).name, amount, buy, ...rest });

const water = (amount: string): RecipeIngredient => ({ id: 'water', name: 'Water', amount });

const samples: Recipe[] = [
  {
    id: 'lemon-salmon-bowl',
    name: 'Lemon salmon bowl',
    course: 'Main',
    photo: require('@/assets/images/welcome/salmon-bowl.png'),
    cuisine: 'Mediterranean',
    diets: ['Pescatarian', 'Halal', 'Kosher', 'Gluten free', 'Dairy free'],
    contains: ['Fish', 'FODMAPs'],
    minutes: 30,
    handsOnMinutes: 15,
    serves: 2,
    nutrition: { kcal: 610, protein: 42, carbs: 48, fat: 26 },
    ingredients: [
      item('salmon', '2 x 6 oz', 0.75, { name: 'Salmon fillets' }),
      item('quinoa', '1 cup', 1, {
        swaps: [
          {
            name: 'Brown rice',
            amount: '1 cup',
            detail: '40 min. Adds 25 min to the recipe',
            contains: [],
            step: {
              title: 'Cook the brown rice',
              detail: 'Rinse the rice. Boil it with the water, then cover and simmer on low.',
              duration: '40 min, mostly hands-off',
              timer: { minutes: 40, name: 'Brown rice' },
              ingredients: [
                { name: 'Brown rice', amount: '1 cup' },
                { name: 'Water', amount: '2 cups' },
                { name: 'Salt', amount: '1/4 tsp' },
              ],
            },
          },
          {
            name: 'Couscous',
            amount: '1 cup',
            detail: '10 min. Has wheat, so not gluten free',
            contains: ['Wheat', 'Gluten', 'FODMAPs'],
            step: {
              title: 'Cook the couscous',
              detail:
                'Boil the water, then take it off the heat. Stir in the couscous and salt, cover and leave it to steam.',
              duration: '10 min, mostly hands-off',
              timer: { minutes: 10, name: 'Couscous' },
              ingredients: [
                { name: 'Couscous', amount: '1 cup' },
                { name: 'Water', amount: '1 1/4 cups' },
                { name: 'Salt', amount: '1/4 tsp' },
              ],
            },
          },
          {
            name: 'Cauliflower rice',
            amount: '3 cups',
            detail: '6 min. Fewer carbs',
            contains: ['FODMAPs'],
            step: {
              title: 'Cook the cauliflower rice',
              detail:
                'Stir the cauliflower rice in a dry skillet on medium-high until it is hot and tender. Add the salt. You don’t need the water.',
              duration: '6 min',
              timer: { minutes: 6, name: 'Cauliflower rice' },
              ingredients: [
                { name: 'Cauliflower rice', amount: '3 cups' },
                { name: 'Salt', amount: '1/4 tsp' },
              ],
            },
          },
        ],
      }),
      water('2 cups'),
      item('oliveOil', '1 tbsp'),
      item('avocado', '1 whole'),
      item('cucumber', '1 whole'),
      item('lemon', '1 whole'),
    ],
    seasonings: [
      item('salt', '1/2 tsp'),
      item('blackPepper', '1/4 tsp'),
      item('smokedPaprika', '1/2 tsp'),
      item('garlicPowder', '1/2 tsp'),
    ],
    tools: ['Saucepan with lid', 'skillet', 'knife', 'zester'],
    steps: [
      {
        title: 'Cook the quinoa',
        detail:
          'Rinse the quinoa to wash off its bitter coating. Boil it with the water, then cover and simmer on low.',
        duration: '15 min, mostly hands-off',
        ingredients: [
          { name: 'Quinoa', amount: '1 cup' },
          { name: 'Water', amount: '2 cups' },
          { name: 'Salt', amount: '1/4 tsp' },
        ],
        timer: { minutes: 15, name: 'Quinoa' },
        photo: require('@/assets/images/recipes/step-cook-quinoa.png'),
        photoHeight: 140,
      },
      {
        title: 'Season the salmon',
        detail:
          'Pat the fillets dry so they brown well. Mix the seasonings and lemon zest, then rub them over the fish.',
        duration: '3 min',
        ingredients: [
          { name: 'Salmon fillets', amount: '2 fillets' },
          { name: 'Lemon zest', amount: '1 tsp' },
          { name: 'Salt', amount: '1/2 tsp' },
          { name: 'Black pepper', amount: '1/4 tsp' },
          { name: 'Smoked paprika', amount: '1/2 tsp' },
          { name: 'Garlic powder', amount: '1/2 tsp' },
        ],
        tip: { title: 'Food safety', body: 'Wash your hands and board after handling raw fish.' },
        photo: require('@/assets/images/recipes/step-season-salmon.png'),
        photoHeight: 96,
      },
      {
        title: 'Sear the salmon',
        detail:
          'Heat the oil on medium-high. Cook skin side down for 4 minutes without moving it, flip, then 3 to 4 more.',
        duration: '8 min',
        ingredients: [],
        timer: { minutes: 4, name: 'Salmon', note: 'First side' },
        tip: {
          title: 'How to tell it’s done',
          body: '145°F (63°C) in the thickest part, or opaque and flakes easily.',
        },
        photo: require('@/assets/images/recipes/step-sear-salmon.png'),
        photoHeight: 180,
      },
      {
        title: 'Prep the vegetables',
        detail:
          'Slice the cucumber into half moons. Halve the avocado, remove the pit and slice. Cut the lemon into wedges.',
        duration: '5 min, while the salmon cooks',
        ingredients: [
          { name: 'Cucumber', amount: '1 whole' },
          { name: 'Avocado', amount: '1 whole' },
          { name: 'Lemon', amount: '1 whole' },
        ],
        tip: {
          title: 'Shortcut',
          body: 'Pre-sliced cucumber and frozen avocado work just as well.',
        },
      },
      {
        title: 'Build the bowls',
        detail:
          'Fluff the quinoa and split it between two bowls. Add salmon, avocado and cucumber, then a squeeze of lemon.',
        duration: '3 min',
        ingredients: [],
        photo: require('@/assets/images/welcome/salmon-bowl.png'),
        photoHeight: 300,
      },
    ],
  },
  {
    id: 'chicken-burrito-bowl',
    name: 'Chicken burrito bowl',
    course: 'Main',
    photo: require('@/assets/images/welcome/chicken-burrito-bowl.png'),
    cuisine: 'Mexican',
    diets: ['Gluten free', 'Dairy free'],
    contains: ['FODMAPs'],
    reheats: true,
    minutes: 35,
    handsOnMinutes: 20,
    serves: 2,
    nutrition: { kcal: 680, protein: 45, carbs: 78, fat: 22 },
    ingredients: [
      item('chicken', '12 oz', 0.75, { name: 'Chicken breast' }),
      item('rice', '3/4 cup', 0.75, { name: 'Brown rice' }),
      water('1 1/2 cups'),
      item('blackBeans', '1 can', 1),
      item('bellPepper', '1 whole'),
      item('avocado', '1 whole'),
      item('lime', '1 whole'),
      item('oliveOil', '1 tbsp'),
    ],
    seasonings: [
      item('salt', '1/2 tsp'),
      item('chiliPowder', '1 tsp'),
      item('cumin', '1/2 tsp'),
      item('garlicPowder', '1/2 tsp'),
    ],
    tools: ['Saucepan with lid', 'skillet', 'knife'],
    steps: [
      {
        title: 'Cook the rice',
        detail: 'Rinse the rice. Boil it with the water, then cover and simmer on low.',
        duration: '30 min, mostly hands-off',
        ingredients: [
          { name: 'Brown rice', amount: '3/4 cup' },
          { name: 'Water', amount: '1 1/2 cups' },
        ],
        timer: { minutes: 30, name: 'Rice' },
      },
      {
        title: 'Cook the chicken',
        detail:
          'Rub the seasonings over the chicken. Cook it in the oil on medium-high, 6 minutes on each side, then rest and slice.',
        duration: '15 min',
        ingredients: [
          { name: 'Chicken breast', amount: '12 oz' },
          { name: 'Salt', amount: '1/2 tsp' },
          { name: 'Chili powder', amount: '1 tsp' },
          { name: 'Cumin', amount: '1/2 tsp' },
          { name: 'Garlic powder', amount: '1/2 tsp' },
        ],
        timer: { minutes: 6, name: 'Chicken', note: 'First side' },
        tip: { title: 'How to tell it’s done', body: '165°F (74°C) in the thickest part.' },
      },
      {
        title: 'Warm the beans and pepper',
        detail:
          'Slice the pepper and soften it in the same skillet. Drain the beans and warm them through.',
        duration: '5 min',
        ingredients: [
          { name: 'Bell pepper', amount: '1 whole' },
          { name: 'Black beans', amount: '1 can' },
        ],
        timer: { minutes: 5, name: 'Beans and pepper' },
      },
      {
        title: 'Build the bowls',
        detail:
          'Split the rice between two bowls. Add the chicken, beans, pepper and sliced avocado, then a squeeze of lime.',
        duration: '3 min',
        ingredients: [
          { name: 'Avocado', amount: '1 whole' },
          { name: 'Lime', amount: '1 whole' },
        ],
      },
    ],
  },
  {
    id: 'shrimp-pesto-pasta',
    name: 'Shrimp pesto pasta',
    course: 'Main',
    photo: require('@/assets/images/welcome/shrimp-pesto-pasta.png'),
    cuisine: 'Mediterranean',
    diets: ['Pescatarian'],
    contains: ['Shellfish', 'Wheat', 'Gluten', 'Milk', 'Lactose', 'Tree nuts', 'FODMAPs'],
    minutes: 25,
    handsOnMinutes: 15,
    serves: 2,
    nutrition: { kcal: 640, protein: 36, carbs: 62, fat: 28 },
    ingredients: [
      item('spaghetti', '6 oz', 6, { name: 'Spaghetti' }),
      item('shrimp', '12 oz', 0.75),
      item('pesto', '1/3 cup', 0.5, { name: 'Basil pesto' }),
      item('spinach', '3 oz', 3),
      item('lemon', '1 whole'),
      item('parmesan', '1 oz', 1),
      item('oliveOil', '1 tbsp'),
    ],
    seasonings: [item('salt', '1/2 tsp'), item('chiliFlakes', '1/4 tsp')],
    tools: ['Large pot', 'skillet', 'colander'],
    steps: [
      {
        title: 'Boil the pasta',
        detail: 'Cook the spaghetti in salted water until just tender. Save half a cup of the water.',
        duration: '10 min',
        ingredients: [
          { name: 'Spaghetti', amount: '6 oz' },
          { name: 'Salt', amount: '1/4 tsp' },
        ],
        timer: { minutes: 10, name: 'Pasta' },
      },
      {
        title: 'Cook the shrimp',
        detail:
          'Pat the shrimp dry. Cook them in the oil on medium-high with the salt and chili flakes, 2 minutes on each side.',
        duration: '5 min',
        ingredients: [
          { name: 'Shrimp', amount: '12 oz' },
          { name: 'Salt', amount: '1/4 tsp' },
          { name: 'Chili flakes', amount: '1/4 tsp' },
        ],
        timer: { minutes: 2, name: 'Shrimp', note: 'First side' },
        tip: { title: 'How to tell it’s done', body: 'Pink, opaque and curled into a C.' },
      },
      {
        title: 'Toss it together',
        detail:
          'Take the pan off the heat. Stir in the spinach, pasta and pesto, with a splash of the pasta water to loosen it.',
        duration: '3 min',
        ingredients: [
          { name: 'Spinach', amount: '3 oz' },
          { name: 'Basil pesto', amount: '1/3 cup' },
        ],
      },
      {
        title: 'Finish and serve',
        detail: 'Top with parmesan and a squeeze of lemon.',
        duration: '2 min',
        ingredients: [
          { name: 'Parmesan', amount: '1 oz' },
          { name: 'Lemon', amount: '1 whole' },
        ],
      },
    ],
  },
  {
    id: 'sesame-tofu-stir-fry',
    name: 'Sesame tofu stir-fry',
    course: 'Main',
    photo: require('@/assets/images/welcome/tofu-stir-fry.png'),
    cuisine: 'Japanese',
    diets: ['Vegetarian', 'Vegan', 'Pescatarian', 'Halal', 'Kosher', 'Dairy free'],
    contains: ['Soy', 'Wheat', 'Gluten', 'Sesame', 'FODMAPs'],
    reheats: true,
    minutes: 25,
    handsOnMinutes: 20,
    serves: 2,
    nutrition: { kcal: 520, protein: 28, carbs: 54, fat: 21 },
    ingredients: [
      item('tofu', '14 oz', 14, { name: 'Firm tofu' }),
      item('broccoli', '1 head'),
      item('bellPepper', '1 whole'),
      item('carrots', '2 whole', 2),
      item('rice', '3/4 cup', 0.75, { name: 'Brown rice' }),
      water('1 1/2 cups'),
      item('soySauce', '3 tbsp'),
      item('sesameOil', '1 tbsp'),
    ],
    seasonings: [item('garlicPowder', '1/2 tsp'), item('sesameSeeds', '1 tbsp')],
    tools: ['Saucepan with lid', 'skillet or wok', 'knife'],
    steps: [
      {
        title: 'Cook the rice',
        detail: 'Rinse the rice. Boil it with the water, then cover and simmer on low.',
        duration: '25 min, mostly hands-off',
        ingredients: [
          { name: 'Brown rice', amount: '3/4 cup' },
          { name: 'Water', amount: '1 1/2 cups' },
        ],
        timer: { minutes: 25, name: 'Rice' },
      },
      {
        title: 'Brown the tofu',
        detail:
          'Press the tofu dry and cube it. Cook it in the sesame oil on medium-high, turning, until golden.',
        duration: '8 min',
        ingredients: [
          { name: 'Firm tofu', amount: '14 oz' },
          { name: 'Sesame oil', amount: '1 tbsp' },
        ],
        timer: { minutes: 8, name: 'Tofu' },
      },
      {
        title: 'Stir-fry the vegetables',
        detail: 'Slice the vegetables. Cook them in the same pan until bright and still crisp.',
        duration: '6 min',
        ingredients: [
          { name: 'Broccoli', amount: '1 head' },
          { name: 'Bell pepper', amount: '1 whole' },
          { name: 'Carrots', amount: '2 whole' },
        ],
        timer: { minutes: 6, name: 'Vegetables' },
      },
      {
        title: 'Sauce and serve',
        detail:
          'Return the tofu to the pan with the soy sauce and garlic powder. Serve over the rice with sesame seeds.',
        duration: '2 min',
        ingredients: [
          { name: 'Soy sauce', amount: '3 tbsp' },
          { name: 'Garlic powder', amount: '1/2 tsp' },
          { name: 'Sesame seeds', amount: '1 tbsp' },
        ],
      },
    ],
  },
  {
    id: 'egg-avocado-toast',
    name: 'Egg and avocado toast',
    course: 'Breakfast',
    photo: require('@/assets/images/recipes/egg-avocado-toast.png'),
    diets: ['Vegetarian', 'Pescatarian', 'Halal', 'Kosher'],
    contains: ['Eggs', 'Wheat', 'Gluten', 'FODMAPs'],
    minutes: 10,
    handsOnMinutes: 5,
    serves: 2,
    nutrition: { kcal: 430, protein: 19, carbs: 36, fat: 23 },
    ingredients: [
      item('eggs', '4 whole', 4 / 12),
      item('avocado', '1 whole'),
      item('lemon', '1/2 whole', 0.5),
      item('bread', '4 slices', 0.25, { name: 'Whole grain bread' }),
    ],
    seasonings: [
      item('salt', '1/4 tsp'),
      item('blackPepper', '1/4 tsp'),
      item('chiliFlakes', '1/4 tsp'),
    ],
    tools: ['Small saucepan', 'toaster', 'knife'],
    steps: [
      {
        title: 'Boil the eggs',
        detail: 'Lower the eggs into boiling water. Cool them under the tap, then peel and halve.',
        duration: '7 min',
        ingredients: [{ name: 'Eggs', amount: '4 whole' }],
        timer: { minutes: 7, name: 'Eggs' },
        tip: {
          title: 'How to tell it’s done',
          body: '7 minutes gives a jammy yolk. Go for 10 if you want it firm.',
        },
      },
      {
        title: 'Mash the avocado',
        detail: 'Mash the avocado with the lemon juice and salt. Toast the bread.',
        duration: '3 min',
        ingredients: [
          { name: 'Avocado', amount: '1 whole' },
          { name: 'Lemon', amount: '1/2 whole' },
          { name: 'Salt', amount: '1/4 tsp' },
          { name: 'Whole grain bread', amount: '4 slices' },
        ],
      },
      {
        title: 'Build the toast',
        detail: 'Spread the avocado, top with the eggs, and finish with pepper and chili flakes.',
        duration: '1 min',
        ingredients: [
          { name: 'Black pepper', amount: '1/4 tsp' },
          { name: 'Chili flakes', amount: '1/4 tsp' },
        ],
      },
    ],
  },
  {
    id: 'berry-yogurt-bowl',
    name: 'Berry yogurt bowl',
    course: 'Breakfast',
    photo: require('@/assets/images/recipes/berry-yogurt-bowl.png'),
    diets: ['Vegetarian', 'Pescatarian', 'Halal', 'Kosher'],
    contains: ['Milk', 'Lactose', 'Gluten', 'FODMAPs'],
    extras: ['Snack', 'Dessert'],
    minutes: 5,
    handsOnMinutes: 5,
    serves: 2,
    nutrition: { kcal: 420, protein: 31, carbs: 50, fat: 10 },
    ingredients: [
      item('yogurt', '20 oz', 20, { name: 'Greek yogurt' }),
      item('berries', '8 oz', 8, { name: 'Mixed berries' }),
      item('oats', '1 cup', 1, { name: 'Rolled oats' }),
      item('honey', '1 tbsp'),
    ],
    seasonings: [],
    tools: ['Small skillet', 'two bowls'],
    steps: [
      {
        title: 'Toast the oats',
        detail: 'Stir the oats in a dry skillet on medium until they smell nutty.',
        duration: '3 min',
        ingredients: [{ name: 'Rolled oats', amount: '1 cup' }],
        timer: { minutes: 3, name: 'Oats' },
      },
      {
        title: 'Build the bowls',
        detail: 'Split the yogurt between two bowls. Top with the berries, oats and honey.',
        duration: '2 min',
        ingredients: [
          { name: 'Greek yogurt', amount: '20 oz' },
          { name: 'Mixed berries', amount: '8 oz' },
          { name: 'Honey', amount: '1 tbsp' },
        ],
      },
    ],
  },
];

// About 740 recipes from TheMealDB, written by scripts/import-recipes.mjs. Loaded with require,
// because TypeScript is slow at working out the type of such a large file.
// The file is not in the repository, so without it the app only has the recipes above.
let library: Recipe[] = [];
try {
  library = require('./library.json');
} catch {
  console.warn('Run "npm run recipes" to add the recipe library.');
}

export const recipes: Recipe[] = [...samples, ...library];
