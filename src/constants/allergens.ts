export const allergens = [
  'Milk',
  'Eggs',
  'Fish',
  'Shellfish',
  'Tree nuts',
  'Peanuts',
  'Wheat',
  'Soy',
  'Sesame',
];
export const intolerances = ['Lactose', 'Gluten', 'FODMAPs'];
/** Everything that is offered as a chip. People can add other ingredients themselves. */
export const listedAllergens = [...allergens, ...intolerances];
