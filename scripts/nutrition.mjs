/**
 * Rough nutrition for the imported recipes, worked out from the ingredient amounts.
 * The numbers are typical values for 100 g of each food. They are estimates, not label data.
 */

/** Per 100 g: kcal, protein, carbs, fat. Then the grams in one piece, and in 100 ml. */
const foods = [
  // Things with next to nothing in them, or that are taken out before eating.
  [/^((hot|cold|warm|boiling|soda) )?water$|ice cubes|bay lea|lime leaves|banana leaves|pandan|vanilla pod|cinnamon stick|star anise|bouquet garni|food colou?ring|cream of tartar|bicarbonate|baking (powder|soda)|gelatin/, 0, 0, 0, 0, 1, 100],
  [/(\bsalt\b(?! cod)|seasoning|sazon)/, 0, 0, 0, 0, 1, 100],
  [/stock cube|bouillon|stock concentrate/, 200, 10, 20, 8, 10, 100],
  [/stock|broth/, 6, 0.6, 0.5, 0.2, 250, 100],

  // Names that hold the name of something else.
  [/floury potato/, 77, 2, 17, 0.1, 170, 65],
  [/bacon/, 330, 15, 1, 30, 25, 60],
  [/jam[oó]n/, 300, 30, 0, 20, 20, 55],
  [/juniper|allspice|(ginger|gingerbread) spice/, 250, 6, 60, 6, 1, 45],
  [/breadfruit/, 103, 1.1, 27, 0.2, 400, 62],
  [/flour tortilla/, 300, 8, 50, 7.5, 45, 50],
  [/egg roll wrap/, 290, 9, 58, 1.5, 25, 50],

  // Compound names first, so "peanut butter" is not butter and "coconut milk" is not milk.
  [/peanut butter|tahini|almond paste|pistachio paste|sesame sauce/, 600, 22, 20, 50, 15, 105],
  [/marzipan/, 450, 9, 55, 22, 50, 110],
  [/peanut (cookies|brittle)/, 490, 9, 60, 24, 15, 60],
  [/coconut milk/, 190, 2, 4, 19, 400, 100],
  [/coconut cream/, 230, 2.5, 6, 23, 250, 100],
  [/desiccated coconut|coconut flakes|shredded coconut/, 650, 7, 24, 62, 20, 35],
  [/coco sugar/, 380, 1, 92, 0, 5, 85],
  [/condensed milk/, 325, 8, 55, 9, 397, 130],
  [/evaporated milk/, 135, 7, 10, 8, 370, 105],
  [/soya milk/, 45, 3.3, 3, 2, 250, 103],
  [/almond flour|ground (almonds|walnuts|pistachios)/, 590, 21, 20, 51, 10, 42],
  [/(almond|vanilla) (extract|essence|powder|bean)|^vanilla$|rose water|orange blossom/, 50, 0, 5, 0, 1, 100],
  [/vanilla sugar/, 390, 0, 98, 0, 8, 85],
  [/butter ?beans|cannellini|kidney beans|black beans|white beans|navy beans|haricot|borlotti|pinto|lima|northern beans|black eyed|canned beans|chickpeas(?! flour)/, 115, 7.5, 19, 0.8, 240, 75],
  [/baked beans|refried beans/, 95, 5, 15, 1, 400, 105],
  [/broad beans|soya bean/, 90, 8, 10, 1.5, 100, 65],
  [/green beans|runner beans|long beans/, 31, 1.8, 7, 0.2, 6, 45],
  [/bean sprouts|bamboo|water chestnut/, 35, 2.5, 6, 0.2, 100, 40],
  [/bean paste|doubanjiang|black beans, ferm|fermented|chilli bean/, 180, 9, 20, 6, 15, 110],
  [/lentils|split peas|dal\b/, 350, 24, 60, 1.2, 100, 80],
  [/(chickpea) flour/, 385, 22, 58, 7, 30, 40],
  [/buttermilk|sour milk/, 45, 3.5, 5, 1, 250, 103],
  [/butternut|squash|pumpkin|zapallo/, 40, 1, 10, 0.1, 900, 50],
  [/butter|ghee|lard|shortening|suet|goose fat|lamb fat|margarine/, 740, 0.7, 0.5, 82, 15, 95],
  [/oil\b/, 884, 0, 0, 100, 14, 92],

  // Sauces and pastes.
  [/soy sauce|fish sauce|worcestershire|sriracha|hot ?sauce|tobasco|tabasco|oyster sauce|salsa lizano|red pepper sauce/, 65, 6, 9, 0.2, 15, 115],
  [/hoisin|sweet chill?i|plum sauce|duck sauce|barbe?que|chill?i (sauce|jam)|caramelized sugar sauce/, 190, 1, 45, 0.8, 15, 120],
  [/vinegar|pickle juice|brine/, 20, 0, 1, 0, 15, 100],
  [/curry paste|madras paste|massaman|harissa|galangal paste|ginger (garlic )?paste|pepper paste|achiote paste|jerk/, 130, 3, 14, 7, 15, 105],
  [/tamarind/, 240, 2.8, 62, 0.6, 15, 110],
  [/mayonnaise|a[iï]oli|garlic sauce/, 680, 1, 1.5, 75, 15, 92],
  [/vinaigrette|chimichurri/, 400, 0.5, 6, 42, 15, 95],
  [/soured cream and chive|liquid cheese/, 250, 6, 6, 23, 30, 100],
  [/hummus/, 240, 7, 14, 17, 30, 100],
  [/ketchup/, 110, 1, 26, 0.2, 15, 115],
  [/tomato pur|passata|tomato sauce|enchilada sauce|salsa/, 45, 2, 8, 0.8, 15, 105],
  [/mustard seeds?|poppy seeds|seeds? powder|(coriander|caraway|fennel|cumin) seeds?/, 400, 18, 40, 25, 2, 50],
  [/mustard|horseradish/, 90, 5, 6, 5, 15, 105],
  [/gravy/, 50, 1.5, 6, 2, 50, 100],
  [/jam\b|jelly|marmalade/, 260, 0.4, 65, 0.1, 20, 130],
  [/custard powder/, 370, 0.5, 92, 0.5, 10, 60],
  [/custard/, 110, 3, 15, 4, 100, 105],

  // Drinks.
  [/brandy|\brum\b|grand marnier|whisk/, 230, 0, 5, 0, 25, 95],
  [/wine|sherry|sake|mirin|cider(?! vin)/, 85, 0.1, 4, 0, 125, 100],
  [/beer|stout/, 43, 0.4, 3.5, 0, 330, 100],
  [/cordial/, 250, 0, 62, 0, 25, 120],
  [/(orange|pineapple|peach|lemon|lime) juice/, 40, 0.5, 9, 0.1, 40, 103],

  // Sweet.
  [/honey|syrup|molasses|treacle|dulce de leche|caramel|stroop/, 315, 0.8, 78, 0.8, 20, 140],
  [/sugar snap/, 42, 2.8, 7.5, 0.2, 4, 40],
  [/sugar/, 390, 0, 99, 0, 5, 85],
  [/chocolate|mars bar/, 540, 6, 57, 32, 50, 70],
  [/cocoa|cacao/, 230, 20, 58, 14, 5, 42],
  [/digestive|cookies|cream biscuits|graham|speculaas/, 480, 6, 66, 21, 13, 45],
  [/marshmallow|meringue/, 330, 2.5, 81, 0.2, 7, 25],
  [/ice cream/, 207, 3.5, 24, 11, 60, 55],
  [/christmas pudding|mincemeat|candied|mixed peel|glace cherry/, 310, 1.5, 68, 4, 20, 75],
  [/toffee popcorn|pretzels|rice krispies|grape nut/, 390, 7, 82, 4, 10, 25],
  [/raisins|sultanas|currants(?<!redcurrants)|dried (fruit|apricots|cran|cherries)|prunes|dates|figs/, 290, 2.5, 72, 0.5, 8, 65],

  // Nuts.
  [/chestnut mush/, 22, 3, 3, 0.3, 18, 35],
  [/chestnut/, 210, 2.5, 45, 2, 10, 60],
  [/almond|walnut|pecan|cashew|pistachio|ha[zs]e?lnuts?|hazlenuts|peanut|pine nuts|sesame seeds?$/, 610, 19, 20, 53, 2, 55],

  // Eggs and dairy.
  [/egg plant|aubergine/, 25, 1, 6, 0.2, 300, 35],
  [/egg yolk/, 320, 16, 3.6, 27, 18, 100],
  [/egg white/, 52, 11, 0.7, 0.2, 33, 100],
  [/egg noodles/, 370, 13, 70, 4, 60, 40],
  [/egg rolls?/, 250, 8, 28, 12, 60, 50],
  [/egg wash|\beggs?\b/, 143, 12.6, 0.7, 9.5, 50, 100],
  [/cream cheese|mascarpone/, 340, 6, 4, 34, 30, 97],
  [/cottage cheese|ricotta|quark|farmers cheese|fromage frais/, 120, 11, 4, 7, 30, 100],
  [/feta|goats? cheese|bryndza|queso fresco|panquehue/, 280, 16, 3, 23, 30, 60],
  [/mozzarella/, 280, 22, 2.5, 20, 125, 47],
  [/paneer/, 300, 19, 4, 23, 30, 60],
  [/parmesan|parmig|pecorino/, 410, 36, 4, 28, 15, 42],
  [/cheese|cheddar|gruy|manchego|brie\b|knafeh/, 390, 25, 1.5, 32, 25, 47],
  [/clotted cream/, 580, 1.6, 2, 63, 30, 100],
  [/(double|heavy|whipping) cream/, 400, 2, 3, 42, 15, 100],
  [/cr[eè]me fra[iî]che|sour cream|\bmalai/, 240, 2.5, 4, 24, 15, 100],
  [/cream(?!ed)/, 200, 3, 4, 19, 15, 100],
  [/yog/, 80, 6, 5, 4, 125, 103],
  [/\bmilk\b/, 60, 3.3, 4.8, 3.2, 250, 103],

  // Fish. Shells and bones are not counted.
  [/mussels|clams|oysters|conch/, 80, 13, 4, 2, 5, 60, 0.35],
  [/prawns?|shrimps?|lobster|crab|seafood mix|squid|frogs legs/, 85, 18, 1, 0.8, 12, 60],
  [/dried shrimp/, 250, 55, 3, 3, 1, 30],
  [/salmon|mackerel|herring|sardines|pilchards|trout/, 200, 20, 0, 13, 130, 60],
  [/anchovy|prahok/, 190, 27, 0, 9, 4, 100],
  [/salt cod|codfish/, 200, 45, 0, 1.5, 150, 60],
  [/tuna/, 120, 26, 0, 1, 145, 65],
  [/\bcod\b|haddock|hake|white fish|fish fillet|monkfish|snapper|barramundi|sea bass/, 90, 19, 0, 1.2, 150, 60],

  // Meat.
  [/chorizo|kabanos|serrano/, 400, 24, 2, 33, 50, 55],
  [/black pudding|morcilla/, 300, 14, 16, 20, 50, 60],
  [/sausage/, 280, 14, 5, 23, 65, 60],
  [/prosciutto|parma ham|\bham\b/, 160, 22, 1.5, 7, 25, 60],
  [/chicken liver|kidney/, 120, 18, 1, 4.5, 40, 100],
  [/chicken (thigh|leg|wing|drumstick)|duck leg/, 200, 18, 0, 14, 130, 60, 0.75],
  [/chicken breast/, 115, 23, 0, 2.2, 170, 60],
  [/^chicken$/, 190, 19, 0, 12, 1400, 60, 0.7],
  [/turkey/, 140, 22, 0, 5.5, 150, 95],
  [/oxtail|shank|shin|knuckle|trotters|goat meat|back ribs/, 210, 20, 0, 14, 350, 60, 0.6],
  [/pork belly/, 480, 10, 0, 49, 120, 60],
  [/pork tenderloin/, 125, 21, 0, 3.8, 450, 60],
  [/pork/, 220, 18, 0, 16, 150, 95],
  [/lamb (leg|shoulder)/, 215, 18, 0, 16, 1600, 60, 0.8],
  [/lamb/, 235, 17, 0, 18, 150, 95],
  [/doner/, 240, 17, 5, 17, 100, 60],
  [/corned beef/, 220, 25, 0.5, 13, 340, 60],
  [/(beef fillet|sirloin|flank|tenderloin|steak|veal)/, 170, 22, 0, 9, 220, 60],
  [/(ground|minced|lean) beef|mince\b/, 230, 18.5, 0, 17, 450, 95],
  [/beef tomato/, 18, 0.9, 3.9, 0.2, 200, 75],
  [/beef|chuck roast/, 200, 20, 0, 13, 250, 60],
  [/tofu/, 110, 12, 2.5, 6.5, 300, 100],
  [/tempeh/, 190, 19, 9, 11, 200, 70],
  [/falafel/, 320, 11, 32, 17, 20, 60],

  // Grains, pasta and bread. Dry, unless they are sold cooked.
  [/rice paper|wonton|egg roll wrap/, 310, 7, 70, 1, 9, 50],
  [/rice flour pancakes/, 230, 5, 50, 1, 20, 50],
  [/rice (stick |noodle)|rice noodle|vermicelli rice|rice vermicelli|brown rice noodle|flat rice/, 360, 6, 83, 0.6, 60, 40],
  [/(corn|potato|tapioca|rice|cassava|sticky)\b.*(flour|starch)|corn ?(starch|flour)|cornflour|^starch$|tapioca|farine/, 360, 1.5, 87, 0.3, 8, 55],
  [/udon|^noodles$/, 280, 8, 56, 1.5, 100, 50],
  [/bread ?crumbs/, 390, 13, 72, 5, 10, 45],
  [/flour|semolina|cornmeal|masarepa|bread mix|^rye$|whole wheat/, 355, 10.5, 74, 1.5, 8, 53],
  [/spaghetti|macaroni|pasta|penne|rigatoni|farfalle|linguine|fettuccine|lasagne|sevaiiya/, 365, 12.5, 74, 1.6, 20, 42],
  [/couscous|bulgur|freekeh|quinoa|buckwheat/, 355, 13, 71, 2.5, 60, 75],
  [/oats|oatmeal/, 380, 13, 66, 7, 30, 38],
  [/dried white corn/, 360, 9, 74, 4.5, 60, 75],
  [/\brice\b/, 355, 7, 79, 0.8, 75, 80],
  [/puff pastry|shortcrust|filo|phyllo/, 430, 6, 43, 26, 320, 60],
  [/flour tortilla|^tortillas$|corn tortilla|taco shell/, 300, 8, 50, 7.5, 45, 50],
  [/baguette|ciabatta/, 265, 9, 53, 2, 250, 30],
  [/naan|pita/, 280, 9, 55, 3, 80, 40],
  [/bread|toast|muffin|\bbuns?\b|rolls|crusty/, 260, 9, 49, 3.2, 45, 25],
  [/fries/, 280, 3.5, 38, 13, 120, 50],

  // Fruit.
  [/zest|unwaxed/, 30, 0.8, 8, 0.2, 40, 40],
  [/lemon ?grass/, 60, 1, 14, 0.4, 10, 40],
  [/\b(lemon|lime)s?\b/, 28, 0.6, 7, 0.2, 60, 100],
  [/orange|grapefruit/, 47, 0.9, 12, 0.1, 150, 75],
  [/avocado/, 160, 2, 9, 15, 150, 62],
  [/plantain/, 115, 1.2, 30, 0.3, 200, 62],
  [/banana pepper/, 27, 1.7, 5, 0.4, 35, 50],
  [/banana/, 89, 1.1, 23, 0.3, 118, 62],
  [/apple|pear|mango|pineapple|papaya|peach|apricot|cherry(?! tom)|berries|cranberry|currants|rhubarb|pomegranate(?! mol)|passion fruit|longan/, 55, 0.7, 13, 0.3, 120, 62],
  [/coconut/, 350, 3.3, 15, 33, 400, 35],
  [/olives|capers/, 130, 0.9, 5, 12, 4, 60],

  // Vegetables.
  [/sweet potato|\byam\b|cassava|cassaba|casabe|yuca|yucca|yautia|taro|cocoy/, 120, 1.4, 28, 0.2, 200, 60],
  [/potato/, 77, 2, 17, 0.1, 170, 65],
  [/creamed corn|sweetcorn|corn on the cob/, 88, 3, 18, 1.2, 150, 68],
  [/\bpeas\b|petit pois/, 80, 5.4, 14, 0.4, 100, 62],
  [/dried chill|ancho/, 300, 11, 60, 7, 5, 30],
  [/garlic (powder|granules)|ground (onion|garlic)/, 335, 15, 74, 0.8, 3, 55],
  [/garlic/, 149, 6.4, 33, 0.5, 4, 60],
  [/cherry tomato|grape tomato|baby plum/, 18, 0.9, 3.9, 0.2, 15, 62],
  [/sun-?dried/, 210, 5, 23, 12, 5, 45],
  [/(chopped|tinned|canned|diced|plum) tomato/, 22, 1.1, 4, 0.2, 100, 100],
  [/tomato/, 18, 0.9, 3.9, 0.2, 110, 75],
  [/spring onion|scallion|chive/, 32, 1.8, 7.3, 0.2, 15, 40],
  [/shallot|challot/, 72, 2.5, 17, 0.1, 30, 65],
  [/onion/, 40, 1.1, 9.3, 0.1, 140, 65],
  [/leek/, 61, 1.5, 14, 0.3, 200, 40],
  [/carrot|parsnip|beetroot|swede|turnip|celeriac/, 45, 1.2, 10, 0.2, 80, 52],
  [/jalape|chill?i(?! (powder|flakes))|scotch bonnet|habanero|chillies|peppadew/, 40, 1.9, 9, 0.4, 15, 50],
  [/(red|green|yellow|mixed|romano|roasted|sweet red|bell) pepper(?! (flakes|paste))s?/, 29, 1, 6, 0.3, 150, 55],
  [/mushroom/, 22, 3, 3.3, 0.3, 18, 30],
  [/ackee/, 150, 3, 1, 15, 100, 70],
  [/celery/, 16, 0.7, 3, 0.2, 40, 42],
  [/courgette|zucchini|cucumber|dill pickles|radish|daikon|scallion heads/, 17, 1, 3.3, 0.2, 200, 50],
  [/sauerkraut|cabbage|lettuce|spinach|kale|rocket|pak |pak$|bok |leaf|broccoli|asparagus|artichoke|callaloo|mulukhiyah|morning glory|fennel|sorrel|vine leaves|grape leaves|vegetables|hearts/, 27, 2, 5, 0.3, 300, 25],
  [/parsley|coriander|cilantro|basil|mint|dill|tarragon|thyme|rosemary|sage|oregano|marjoram|savour?y|herb/, 40, 3, 7, 0.7, 1, 20],
  [/yeast/, 325, 40, 41, 7.6, 7, 70],
  [/ginger|galangal/, 80, 1.8, 18, 0.8, 15, 60],
  // Spices are used by the spoon.
  [/pepper|paprika|cumin|turmeric|cinnamon|nutmeg|allspice|clove|card[ao]mo[mn]|saffron|sumac|masala|curry powder|chill?i|spice|cajun|annatto|mahleb|juniper|ras el|pul biber|fenugreek|azafran|cafe/, 300, 11, 55, 9, 1, 45],
];

const units = [
  [/^kg|^kilo/, 1000], [/^(g|grams?)\b/, 1], [/^(lbs?|pounds?|ib)\b/, 454], [/^(oz|ounces?|ounce)\b/, 28.35],
];
const volumes = [
  [/^ml/, 1], [/^(l|lit(re|er)s?)\b/, 1000], [/^tbsp/, 15], [/^tsp/, 5], [/^cups?\b/, 240], [/^(quart)/, 946], [/^fl/, 30],
];
/** Grams for amounts such as "2 slices" and "a handful". 0 uses the weight of one piece. */
const pieces = [
  [/^(cloves?|chopped cloves)/, 4], [/^slices?|^(thin|thick) slices?/, 28], [/^sprigs?/, 1], [/^lea(f|ves)/, 1],
  [/^(bunch|small bunch)/, 40], [/^(handful|handfull|large handful)/, 25], [/^(cans?|tins?)/, 400], [/^(jars?|pots?|tubs?|packets?|bags?|packs?)/, 200],
  [/^(pinch|dash|drops?|splash|drizzle|sprinkl|spinkl)/, 1], [/^(sticks?|stalks?)/, 40], [/^knob/, 15], [/^bulbs?/, 0], [/^cm/, 5],
];
const wholeSpices = /^(garlic|garlic cloves?)$/;

const number = /^(\d+(?:[.,]\d+)?(?:\s+\d+\/\d+)?(?:\/\d+)?)/;
function toNumber(text) {
  return text.split(/\s+/).reduce((sum, part) => {
    const [top, bottom] = part.replace(',', '.').split('/').map(Number);
    return sum + (bottom ? top / bottom : top);
  }, 0);
}

function toGrams(amount, piece, density, name) {
  return amount.split(' + ').reduce((sum, part) => {
    const text = part.trim().toLowerCase();
    if (/zest|garnish|to taste|to serve|dusting|brushing|glaze|required/.test(text) && !/juice/.test(text)) return sum;
    const juice = /(?:juice).*?of (\d+(?:\/\d+)?|half|one)/.exec(text);
    if (juice) return sum + (juice[1] === 'half' ? 0.5 : juice[1] === 'one' ? 1 : toNumber(juice[1])) * 40;
    const match = number.exec(text);
    let rest = (match ? text.slice(match[0].length) : text).trim();
    let count = match ? toNumber(match[1]) : 1;
    const packs = /^x\s*(\d+)\s*(.*)$/.exec(rest);
    if (packs) [count, rest] = [count * Number(packs[1]), packs[2]];
    // "2-3 cloves", and "100 g/4 oz" that says the same twice.
    rest = rest.replace(/^(?:-|–|to)\s*[\d./]+\s*/, '');
    const unit = units.find(([pattern]) => pattern.test(rest));
    if (unit) return sum + count * unit[1];
    const volume = volumes.find(([pattern]) => pattern.test(rest));
    if (volume) return sum + (count * volume[1] * density) / 100;
    const kind = pieces.find(([pattern]) => pattern.test(rest));
    if (kind) return sum + count * (kind[1] || (wholeSpices.test(name) ? 40 : piece));
    if (!match) return sum + (rest ? Math.min(piece, 15) : 0);
    const size = /^(large|big)/.test(rest) ? 1.25 : /^small/.test(rest) ? 0.7 : 1;
    return sum + count * piece * size;
  }, 0);
}

/** Oil in the pan. Nobody eats a liter of frying oil, so what soaks in is counted. */
const maxOilPerServing = 14;

export const findFood = (name) => foods.find(([pattern]) => pattern.test(name.toLowerCase()));

export const unknownFoods = new Map();

/** The whole recipe, before it is divided by the servings. */
export function estimateNutrition(items, serves) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const item of items) {
    const name = item.name.toLowerCase();
    const food = foods.find(([pattern]) => pattern.test(name));
    if (!food) {
      unknownFoods.set(name, (unknownFoods.get(name) ?? 0) + 1);
      continue;
    }
    const [, kcal, protein, carbs, fat, piece, density, eaten = 1] = food;
    let grams = toGrams(item.amount, piece, density, name) * eaten;
    if (/oil\b|lard|shortening/.test(name)) grams = Math.min(grams, maxOilPerServing * serves);
    total.kcal += (kcal * grams) / 100;
    total.protein += (protein * grams) / 100;
    total.carbs += (carbs * grams) / 100;
    total.fat += (fat * grams) / 100;
  }
  return total;
}
