import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Seen from '../Rules/Seen';
import Unit from '@civ-clone/core-unit/Unit';

/** Whether anything can go unseen at all under `rules`: cheap, to ask before looking at any unit. */
export const hidesUnits = (rules: Pick<RuleRegistry, 'get'>): boolean =>
  rules.get(Seen).length > 0;

/**
 * Whether `unit` is one `player` might not see, as it is now (a submarine at sea, but not one in port), whether or not they
 *  do. Never their own. Not to be kept, as it changes with where the unit is.
 */
export const mayGoUnseen = (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'get'>
): boolean =>
  unit.player() !== player &&
  rules.get(Seen).some((rule) => rule.validate(unit, player));

/** Whether `player` sees `unit` now, were it on a tile they know: always, for one of their own. */
export const isSeenBy = (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'process'>
): boolean =>
  unit.player() === player ||
  rules.process(Seen, unit, player).every((seen) => seen);

export default isSeenBy;
