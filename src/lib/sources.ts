import type { Recipe } from './recipe';

export type SourceKind = 'Website' | 'Chef' | 'Creator' | 'Recipe library' | 'Added by you';
export type RecipeSource = { id: string; name: string; kind: SourceKind };

/** Recipes from the person's own cookbook. */
export const mine: RecipeSource = { id: 'mine', name: 'My recipes', kind: 'Added by you' };
const ours: RecipeSource = { id: 'optimeal', name: 'OptiMeal', kind: 'Website' };

/** Names for the sites behind the library. Any other site goes by its address. */
const websites: Record<string, string> = {
  '196flavors.com': '196 flavors',
  'afghanaid.org.uk': 'Afghanaid',
  'africanbites.com': 'African Bites',
  'allrecipes.com': 'Allrecipes',
  'allrecipes.co.uk': 'Allrecipes',
  'armenianmuseum.org': 'Armenian Museum',
  'bbc.co.uk': 'BBC Food',
  'bbcgoodfood.com': 'BBC Good Food',
  'bonappetit.com': 'Bon Appétit',
  'canadianfoodfocus.org': 'Canadian Food Focus',
  'cooking.nytimes.com': 'NYT Cooking',
  'cookpad.com': 'Cookpad',
  'dailymail.co.uk': 'Daily Mail',
  'deliciousmagazine.co.uk': 'Delicious Magazine',
  'delish.com': 'Delish',
  'denmark.dk': 'Denmark.dk',
  'dominicagourmet.com': 'Dominica Gourmet',
  'epicurious.com': 'Epicurious',
  'estoniancuisine.com': 'Estonian Cuisine',
  'food.com': 'Food.com',
  'geniuskitchen.com': 'Genius Kitchen',
  'goodtoknow.co.uk': 'GoodTo',
  'goya.es': 'Goya',
  'greatbritishchefs.com': 'Great British Chefs',
  'instagram.com': 'Instagram',
  'kosherworldkitchen.com': 'Kosher World Kitchen',
  'munchery.com': 'Munchery',
  'myalbanianfood.com': 'My Albanian Food',
  'mycolombianrecipes.com': 'My Colombian Recipes',
  'olivemagazine.com': 'Olive Magazine',
  'ourcayman.ky': 'Our Cayman',
  'realfood.tesco.com': 'Tesco Real Food',
  'recipes-for-life.com': 'Recipes for Life',
  'recipesfromcostarica.com': 'Recipes from Costa Rica',
  'rivercottage.net': 'River Cottage',
  'sainsburysmagazine.co.uk': 'Sainsbury’s Magazine',
  'saveur.com': 'Saveur',
  'scandinaviancookbook.com': 'Scandinavian Cookbook',
  'seriouseats.com': 'Serious Eats',
  'simplyrecipes.com': 'Simply Recipes',
  'slovakia-foods.co.uk': 'Slovakia Foods',
  'tasteatlas.com': 'TasteAtlas',
  'tasteofhome.com': 'Taste of Home',
  'tasty.co': 'Tasty',
  'telegraph.co.uk': 'The Telegraph',
  'theguardian.com': 'The Guardian',
  'thekitchn.com': 'The Kitchn',
  'thespruceeats.com': 'The Spruce Eats',
  'totallybarbados.com': 'Totally Barbados',
  'visitaruba.com': 'Visit Aruba',
  'youtube.com': 'YouTube',
};

/** Sites that are mostly the work of one cook. */
const people: Record<string, [name: string, kind: 'Chef' | 'Creator']> = {
  'amiraspantry.com': ['Amira’s Pantry', 'Creator'],
  'chef-raphael.com': ['Chef Raphael', 'Chef'],
  'chefindisguise.com': ['Chef in Disguise', 'Creator'],
  'chefnak.com': ['Chef Nak', 'Chef'],
  'cookinglsl.com': ['Cooking LSL', 'Creator'],
  'cookingwithlane.com': ['Cooking with Lane', 'Creator'],
  'donalskehan.com': ['Donal Skehan', 'Chef'],
  'hemsleyandhemsley.com': ['Hemsley + Hemsley', 'Creator'],
  'hilahcooking.com': ['Hilah Cooking', 'Creator'],
  'hungryhuy.com': ['Hungry Huy', 'Creator'],
  'inlaurasbakery.com': ['In Laura’s Bakery', 'Creator'],
  'insimoneskitchen.com': ['In Simone’s Kitchen', 'Creator'],
  'janespatisserie.com': ['Jane’s Patisserie', 'Creator'],
  'jennyisbaking.com': ['Jenny Is Baking', 'Creator'],
  'junedarville.com': ['June d’Arville', 'Creator'],
  'mitziemee.com': ['Mitzie Mee', 'Creator'],
  'myforkinglife.com': ['My Forking Life', 'Creator'],
  'natashaskitchen.com': ['Natasha’s Kitchen', 'Creator'],
  'nyonyacooking.com': ['Nyonya Cooking', 'Creator'],
  'ottolenghi.co.uk': ['Yotam Ottolenghi', 'Chef'],
  'panlasangpinoy.com': ['Panlasang Pinoy', 'Creator'],
  'rasamalaysia.com': ['Rasa Malaysia', 'Creator'],
  'recipetineats.com': ['RecipeTin Eats', 'Creator'],
  'ricardocuisine.com': ['Ricardo', 'Chef'],
  'sanjeevkapoor.com': ['Sanjeev Kapoor', 'Chef'],
  'sueandgambo.com': ['Sue and Gambo', 'Creator'],
  'themediterraneandish.com': ['The Mediterranean Dish', 'Creator'],
};

/** Two addresses of the same site are one source, because the id comes from the name. */
const toSource = (name: string, kind: SourceKind): RecipeSource => ({
  id: `${kind}/${name.toLowerCase()}`,
  name,
  kind,
});

/** Everywhere a recipe comes from, such as a website and the library it came through. */
export function getSources({ source, isOwn }: Recipe): RecipeSource[] {
  if (!source) return [isOwn ? mine : ours];
  const site = source.site.replace(/^www\./, '').toLowerCase();
  const found: RecipeSource[] = isOwn ? [mine] : [];
  if (source.library) found.push(toSource(source.library, 'Recipe library'));
  // The library's own site would be the same source twice.
  if (source.library && `${source.library.toLowerCase()}.com` === site) return found;
  const person = people[site];
  found.push(person ? toSource(...person) : toSource(websites[site] ?? site, 'Website'));
  if (source.author && source.author !== person?.[0]) {
    found.push(toSource(source.author, 'Creator'));
  }
  return found;
}

/** Your own recipes first, then the library, then whoever has the most recipes. */
export function countSources(recipes: Recipe[]) {
  const counts = new Map<string, RecipeSource & { count: number }>();
  for (const source of recipes.flatMap(getSources)) {
    const known = counts.get(source.id);
    if (known) known.count += 1;
    else counts.set(source.id, { ...source, count: 1 });
  }
  const rank = ({ kind }: RecipeSource) =>
    kind === 'Added by you' ? 0 : kind === 'Recipe library' ? 1 : 2;
  return [...counts.values()].sort(
    (a, b) => rank(a) - rank(b) || b.count - a.count || a.name.localeCompare(b.name)
  );
}

export const isFromSources = (recipe: Recipe, ids: string[]) =>
  ids.length === 0 || getSources(recipe).some(({ id }) => ids.includes(id));

/** The letters in the round spot, such as "BG" for BBC Good Food. */
export const getInitials = (name: string) =>
  name
    .replace(/^(the|in|my) /i, '')
    .split(/[\s.-]+/)
    .filter((word) => /^[\p{L}\d]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
