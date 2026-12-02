import {FOREST_FOOD} from './seoul-forest-food.mjs';
import {FOREST_SIGHTS} from './seoul-forest-sights.mjs';

// One set of positions feeds the map, server-side spatial search and spoken picks.
export const SEOUL_FOREST_PLACES=[...FOREST_SIGHTS,...FOREST_FOOD];
