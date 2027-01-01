import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
/**
 * `units` as `viewer` knows them: without the ones hidden from them, wherever they're looked for by tile or gone through.
 *  For what decides something on a player's behalf (a computer player, the orders a unit is offered), which would give a
 *  hidden unit away by reading it. It's the same registry underneath, always up to date, and not one to add units to.
 *
 * `viewer` is asked each time, and with `null`, or under rules that hide nothing, every unit is there. So are all of a
 *  player's in `getByPlayer`, which says how many they have, and a city's in `getByCity`.
 */
export declare const unitsSeenBy: (
  units: UnitRegistry,
  rules: Pick<RuleRegistry, 'get' | 'process'>,
  viewer: () => Player | null
) => UnitRegistry;
export default unitsSeenBy;
