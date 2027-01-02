# OptiMeal

A meal planning app that turns how you really eat into a week of meals, with the shopping list already written.

Tell OptiMeal about your household, diet, allergies and cooking time. It plans breakfast, lunch and dinner for the week, adds up the groceries, and walks you through each recipe step by step.

<p align="center">
  <img src="docs/screenshots/welcome.jpg" width="24%" alt="Welcome screen with scrolling meal photos" />
  <img src="docs/screenshots/week.jpg" width="24%" alt="Week plan with meals, calories and macros" />
  <img src="docs/screenshots/cook.jpg" width="24%" alt="Cooking step with a photo, timer and doneness tip" />
  <img src="docs/screenshots/shopping.jpg" width="24%" alt="Shopping list sorted by aisle" />
</p>

**Contents:** [Features](#features) · [Tech stack](#tech-stack) · [Quickstart](#quickstart) · [Project structure](#project-structure) · [Status](#status)

## Features

### Set up around you

<p>
  <img src="docs/screenshots/diet.jpg" width="24%" alt="Diet question" />
  <img src="docs/screenshots/allergies.jpg" width="24%" alt="Allergy and intolerance question" />
  <img src="docs/screenshots/preferences.jpg" width="24%" alt="Plan preferences with daily targets" />
</p>

- Eight short steps covering household, diet, allergies, dislikes, cooking, nutrition and comfort, ending in a review where any answer can be changed
- Allergy checks on both a recipe's labels and its ingredient names, so "soy sauce" counts as wheat but "coconut milk" doesn't count as dairy
- Dislikes left out when possible, separately from allergies, which are always left out
- Daily targets for calories, protein, carbs and fat, or a "Balanced, no numbers" option that hides them across the app
- Email sign-up and sign-in, or continue as a guest
- Answers saved on the device first, then synced to the signed-in account

### Plan the week

<p>
  <img src="docs/screenshots/lock.jpg" width="24%" alt="Locking meals to keep while the rest is planned again" />
  <img src="docs/screenshots/prep.jpg" width="24%" alt="Choosing meal prep days and how often meals repeat" />
  <img src="docs/screenshots/holiday.jpg" width="24%" alt="Holiday mode with hosting, away and easy weeks" />
</p>

- Breakfast, lunch and dinner for seven days, plus snacks and desserts if you want them, checked against your diet and allergies
- Daily calories and macros compared with your targets
- Swap, skip or save any meal, or lock the ones you love and plan the rest again
- **Meal prep:** pick your prep days and get one cooking plan, with labels to print for the containers
- **Holiday mode:** cook for guests and their allergies, pause while you're away, or have an easy week
- Cuisines, ingredients to never use, and a low FODMAP phase with a check-in date
- When few recipes fit, a choice of which filter to loosen. Allergies are never loosened.
- The planned week stays readable offline

### Share the plan

<p>
  <img src="docs/screenshots/household.jpg" width="24%" alt="Household members, their needs and the meals they share" />
  <img src="docs/screenshots/everyone.jpg" width="24%" alt="Ingredient swaps that make one dinner fit two people" />
  <img src="docs/screenshots/our-week.jpg" width="24%" alt="Recent changes made by someone else on the plan" />
</p>

- Diets, allergies and blocked ingredients for each person, all checked for every shared meal
- A choice of which meals to share and which everyone picks for themselves
- Invites by link or code, with permission to edit or only view. People without an account can be added too.
- One week, shopping list and basket that stay in sync between phones
- **Our week:** see what others swapped, locked or checked off, undo a change, or vote on dinner
- **One dinner for everyone:** ingredient swaps that make a recipe fit each person. If a swap can't be checked, OptiMeal suggests another meal.

### Find and cook recipes

<p>
  <img src="docs/screenshots/recipes.jpg" width="24%" alt="Recipe grid with search and tabs" />
  <img src="docs/screenshots/recipe.jpg" width="24%" alt="Recipe details with nutrition and ingredients" />
  <img src="docs/screenshots/kitchen.jpg" width="24%" alt="Picking ingredients you have at home" />
  <img src="docs/screenshots/matches.jpg" width="24%" alt="Recipes ranked by ingredients you have" />
</p>

- More than 700 recipes from [TheMealDB](https://www.themealdb.com), added with one command (see [Quickstart](#quickstart))
- Search by recipe or ingredient, with tabs such as High protein, Quick, Low carb, Seafood and Desserts, and filters for diet, cuisine, protein and time
- **Sources:** see only recipes from the websites, chefs or creators you pick, or only your own
- 13 diets, including keto, carnivore, paleo, Mediterranean, halal and kosher, worked out from the ingredients
- Calories and macros for each recipe. For recipes from TheMealDB, they are estimated from the ingredients.
- **Raid your fridge:** pick what you have from more than 600 ingredients and see the best matches, with what's still missing
- One step on screen at a time, with photos, timers and tips for telling when food is done
- Ingredient swaps that update the steps and timer, checked against your allergies
- A screen that stays awake while you cook
- Ratings and notes for next time

### Keep your own recipes

<p>
  <img src="docs/screenshots/cookbook.jpg" width="24%" alt="Saved recipes in the cookbook" />
  <img src="docs/screenshots/add.jpg" width="24%" alt="Ways to add a recipe" />
</p>

- **Cookbook:** save any recipe with one tap on its photo, and find it again here
- Add your own by pasting a link, pasting the text, or typing it in
- Pasted text is sorted into ingredients and steps for you to check
- Photos, step timers, drafts, editing and allergy warnings for your own recipes

### Shop once

<p>
  <img src="docs/screenshots/stores.jpg" width="24%" alt="Stores to order from, with H-E-B first in Texas" />
  <img src="docs/screenshots/aisle.jpg" width="24%" alt="Checklist for one aisle" />
  <img src="docs/screenshots/done.jpg" width="24%" alt="The screen after shopping, with the next meal" />
</p>

- Ingredients added up across the week, scaled to your household and rounded to amounts you can buy
- Items sorted by aisle, with progress as you fill the basket
- Extra ingredients added from any recipe, and items you type in
- A cupboard check, so you only buy the seasonings and oils that ran out
- Servings you can change for the week, with amounts that follow
- **Order from a store:** enter a ZIP code to see chains in your state, such as H-E-B in Texas. OptiMeal copies the list and opens the store's site, with Instacart as the last option.
- **Shop in person:** a checklist that goes aisle by aisle
- **Share the list** with whoever is going
- A finish screen that shows what's still left to get, or that you're done and what to cook next

### Know what's at home

- **At home**, next to your shopping list: what's in the fridge, freezer and cupboard, with the things to use soon at the top
- Mark what's full, low or out, and add what ran out to the shopping list
- When you bought it, when it expires and where it's from. Only the purchase date is filled in for you; the rest is optional.
- **Scan a receipt** to add the whole shop at once. You check the items first, name what couldn't be read, and anything on your shopping list gets ticked off. The photo is read on your phone and never uploaded. It needs [your own build of the app](#receipt-scanning).

### Accessibility

<p>
  <img src="docs/screenshots/settings.jpg" width="24%" alt="Settings with light, dark and match my phone" />
  <img src="docs/screenshots/week-dark.jpg" width="24%" alt="The week plan in dark mode" />
</p>

- Labels, roles and selected states for screen readers
- Animations that respect the reduced motion setting
- Light and dark mode, picked in Settings or matched to the phone

## Tech stack

| Area | Tools |
| --- | --- |
| App | [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 |
| Language | TypeScript in strict mode |
| Navigation | Expo Router with typed, file-based routes |
| Animation | React Native Reanimated 4 |
| Accounts and database | [Supabase](https://supabase.com) Auth and Postgres with row level security |
| On-device storage | `localStorage` from `expo-sqlite`, with small stores built on React's `useSyncExternalStore` |
| Receipt scanning | Apple Vision on iOS and Google ML Kit on Android, through a small Expo module in Swift and Kotlin |
| Performance | React Compiler |
| Design | Figma, with design tokens and Code Connect files in the repo |
| Platforms | iOS, Android and web from one codebase |

## Quickstart

You need [Node.js](https://nodejs.org) (LTS), a free [Supabase](https://supabase.com) project, and [Expo Go](https://expo.dev/go) if you want to run it on a phone.

1. Clone the project and install its packages:

   ```bash
   git clone https://github.com/siaxvii/optimeal.git
   cd optimeal
   npm install
   ```

2. Create a file called `.env.local` in the project folder, with the values from your Supabase project's API settings:

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=your-project-url
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   Use only the publishable key here, never a secret key. Git ignores this file.

3. In the Supabase dashboard, open the SQL Editor and run these files once each, in this order:

   1. [Saved answers](supabase/migrations/20261228000000_onboarding_answers.sql)
   2. [Shared households](supabase/migrations/20261230000000_households.sql)

   Without the first, answers stay on the device. Without the second, invites don't work.

4. Add the recipe library:

   ```bash
   npm run recipes
   ```

   This downloads the recipes from TheMealDB into `src/constants/library.json`, which Git ignores. Without it, the app runs with six sample recipes.

5. Start the app:

   ```bash
   npx expo start
   ```

   Scan the QR code with your phone to open Expo Go, or press `w` for the browser, `a` for an Android emulator or `i` for an iOS simulator (Mac only).

To see every UI component on one page, open `/components` in the browser version.

Before you commit a change, run:

```bash
npx tsc --noEmit
npm run lint
```

### Receipt scanning

Scanning is free and works without the internet, because the phone reads the photo itself. Expo Go doesn't include the text reader, so it shows a sample receipt instead. To scan your own, make a development build:

```bash
npx expo install expo-dev-client
npx eas-cli@latest build --profile development --platform android
```

This builds the app on Expo's servers and needs a free Expo account. Install it on your phone, then run `npx expo start` and scan the QR code. Use `--platform ios` for an iPhone, which needs a paid Apple Developer account.

## Project structure

```
src/
  app/           Screens. Each file is a route.
  components/    Shared layouts, sheets and cards
    ui/          Design system components
  constants/     Colors, text styles, foods, stores and sample recipes
  figma/         Code Connect files
  hooks/         Shared React hooks
  lib/           Planning, allergy, shopping, cookbook and sync logic
modules/
  receipt-text/  Reads text in photos on the phone (Swift and Kotlin)
scripts/         Recipe import and nutrition estimates
supabase/
  migrations/    Database setup
```

## Status

OptiMeal is in active development and isn't in the app stores yet.

- **Recipes:** nutrition, cooking times and most serving sizes are estimates for recipes from TheMealDB, and they have no photos for each step. Diets are worked out from the ingredients, so check the label if it matters for your health or faith. Some diets have few recipes: 18 for carnivore, and no breakfasts for carnivore or vegan yet.
- **TheMealDB:** its free key is for development and education. Publishing in an app store needs a [supporter key](https://www.themealdb.com/api.php).
- **Ordering:** the app isn't connected to any store. It copies the list and opens the store's site. Stores are matched by state, so check that yours delivers to you.
- **Pantry:** what's at home is saved on one device and isn't shared with the household yet.
- **Receipt scanning:** tested with made-up receipt photos on a computer. It hasn't been built for a phone or tried with real receipts yet. Short forms the app doesn't know are left for you to name.
- **Planning:** only the current week can be planned.
- **Sign-in:** email works. Apple and Google aren't connected yet.
- **Comfort settings:** larger text, higher contrast and reading steps aloud are remembered, but don't change the app yet.
- **Link import:** works best in the phone app. In a browser, most recipe sites block it, so paste the text instead.
- **Sync:** onboarding answers sync to your account. In a shared household, the week plan and shopping list sync too. The cookbook, notes and fridge stay on one device.
- **Invites:** the link opens the app only where OptiMeal is installed. The code works anywhere you can sign in.
- **Food safety:** allergy checks read recipe labels and ingredient names, so they can't guarantee a product is safe. Always check the package.
