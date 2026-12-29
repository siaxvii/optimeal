import { createStore } from './store';

/** The ZIP code and the last store someone ordered from. Only kept on this device. */
export const storeChoice = createStore({ zip: '', storeId: '' }, 'store-choice');
