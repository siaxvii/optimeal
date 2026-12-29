export type Store = {
  id: string;
  name: string;
  url: string;
  detail: string;
  /** Missing for stores that are nearly everywhere in the US. */
  states?: string[];
};

const pickup = 'Order online for pickup or delivery';

/** Stores with their own website for ordering. The states are where most of their shops are. */
export const stores: Store[] = [
  { id: 'heb', name: 'H-E-B', url: 'https://www.heb.com/', detail: pickup, states: ['TX'] },
  { id: 'kroger', name: 'Kroger', url: 'https://www.kroger.com/', detail: pickup, states: ['AL', 'AR', 'GA', 'IL', 'IN', 'KY', 'LA', 'MI', 'MS', 'MO', 'OH', 'SC', 'TN', 'TX', 'VA', 'WV'] },
  { id: 'tom-thumb', name: 'Tom Thumb', url: 'https://www.tomthumb.com/', detail: pickup, states: ['TX'] },
  { id: 'randalls', name: 'Randalls', url: 'https://www.randalls.com/', detail: pickup, states: ['TX'] },
  { id: 'safeway', name: 'Safeway', url: 'https://www.safeway.com/', detail: pickup, states: ['AK', 'AZ', 'CA', 'CO', 'DC', 'HI', 'ID', 'MD', 'MT', 'NV', 'OR', 'VA', 'WA'] },
  { id: 'albertsons', name: 'Albertsons', url: 'https://www.albertsons.com/', detail: pickup, states: ['AZ', 'CA', 'CO', 'ID', 'LA', 'MT', 'ND', 'NM', 'NV', 'OR', 'TX', 'WA', 'WY'] },
  { id: 'ralphs', name: 'Ralphs', url: 'https://www.ralphs.com/', detail: pickup, states: ['CA'] },
  { id: 'fred-meyer', name: 'Fred Meyer', url: 'https://www.fredmeyer.com/', detail: pickup, states: ['AK', 'ID', 'OR', 'WA'] },
  { id: 'frys', name: 'Fry’s Food', url: 'https://www.frysfood.com/', detail: pickup, states: ['AZ'] },
  { id: 'king-soopers', name: 'King Soopers', url: 'https://www.kingsoopers.com/', detail: pickup, states: ['CO', 'WY'] },
  { id: 'publix', name: 'Publix', url: 'https://www.publix.com/', detail: 'Pickup and delivery, run by Instacart', states: ['AL', 'FL', 'GA', 'KY', 'NC', 'SC', 'TN', 'VA'] },
  { id: 'meijer', name: 'Meijer', url: 'https://www.meijer.com/', detail: pickup, states: ['IL', 'IN', 'KY', 'MI', 'OH', 'WI'] },
  { id: 'hy-vee', name: 'Hy-Vee', url: 'https://www.hy-vee.com/', detail: pickup, states: ['IA', 'IL', 'KS', 'MN', 'MO', 'NE', 'SD', 'WI'] },
  { id: 'wegmans', name: 'Wegmans', url: 'https://www.wegmans.com/', detail: 'Pickup and delivery, run by Instacart', states: ['DC', 'DE', 'MA', 'MD', 'NC', 'NJ', 'NY', 'PA', 'VA'] },
  { id: 'shoprite', name: 'ShopRite', url: 'https://www.shoprite.com/', detail: pickup, states: ['CT', 'DE', 'MD', 'NJ', 'NY', 'PA'] },
  { id: 'stop-and-shop', name: 'Stop & Shop', url: 'https://stopandshop.com/', detail: pickup, states: ['CT', 'MA', 'NJ', 'NY', 'RI'] },
  { id: 'giant-eagle', name: 'Giant Eagle', url: 'https://www.gianteagle.com/', detail: pickup, states: ['MD', 'OH', 'PA', 'WV'] },
  { id: 'walmart', name: 'Walmart', url: 'https://www.walmart.com/', detail: pickup },
  { id: 'target', name: 'Target', url: 'https://www.target.com/', detail: pickup },
  { id: 'whole-foods', name: 'Whole Foods', url: 'https://www.wholefoodsmarket.com/', detail: 'Order online through Amazon' },
];

export const instacart: Store = {
  id: 'instacart',
  name: 'Instacart',
  url: 'https://www.instacart.com/',
  detail: 'If your store isn’t listed. Fees may apply.',
};

/** Shown before there is a ZIP code. */
const firstStores = ['heb', 'kroger', 'walmart', 'target', 'whole-foods'];

/** The first three digits of the ZIP codes in each state: first, last, state. */
const zipAreas: [number, number, string][] = [
  [10, 27, 'MA'], [28, 29, 'RI'], [30, 38, 'NH'], [39, 49, 'ME'], [50, 54, 'VT'], [55, 55, 'MA'], [56, 59, 'VT'],
  [60, 69, 'CT'], [70, 89, 'NJ'], [100, 149, 'NY'], [150, 196, 'PA'], [197, 199, 'DE'], [200, 200, 'DC'],
  [201, 201, 'VA'], [202, 205, 'DC'], [206, 219, 'MD'], [220, 246, 'VA'], [247, 268, 'WV'], [270, 289, 'NC'],
  [290, 299, 'SC'], [300, 319, 'GA'], [320, 349, 'FL'], [350, 369, 'AL'], [370, 385, 'TN'], [386, 397, 'MS'],
  [398, 399, 'GA'], [400, 427, 'KY'], [430, 459, 'OH'], [460, 479, 'IN'], [480, 499, 'MI'], [500, 528, 'IA'],
  [530, 549, 'WI'], [550, 567, 'MN'], [570, 577, 'SD'], [580, 588, 'ND'], [590, 599, 'MT'], [600, 629, 'IL'],
  [630, 658, 'MO'], [660, 679, 'KS'], [680, 693, 'NE'], [700, 714, 'LA'], [716, 729, 'AR'], [730, 732, 'OK'],
  [733, 733, 'TX'], [734, 749, 'OK'], [750, 799, 'TX'], [800, 816, 'CO'], [820, 831, 'WY'], [832, 838, 'ID'],
  [840, 847, 'UT'], [850, 865, 'AZ'], [870, 884, 'NM'], [885, 885, 'TX'], [889, 898, 'NV'], [900, 961, 'CA'],
  [967, 968, 'HI'], [970, 979, 'OR'], [980, 994, 'WA'], [995, 999, 'AK'],
];

/** The stores to pick from. Instacart is always the last one. */
export function getStores(zip: string): Store[] {
  const area = zip.length === 5 ? Number(zip.slice(0, 3)) : undefined;
  const state =
    area === undefined ? undefined : zipAreas.find(([first, last]) => area >= first && area <= last)?.[2];
  const nearby = stores.filter(({ id, states }) =>
    state ? !states || states.includes(state) : firstStores.includes(id)
  );
  return [...nearby, instacart];
}

export const findStore = (id: string | undefined) =>
  [...stores, instacart].find((store) => store.id === id);
