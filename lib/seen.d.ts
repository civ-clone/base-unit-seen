import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether anything can go unseen at all under `rules`: cheap, to ask before looking at any unit. */
export declare const hidesUnits: (rules: Pick<RuleRegistry, 'get'>) => boolean;
/**
 * Whether `unit` is one `player` might not see, as it is now (a submarine at sea, but not one in port), whether or not they
 *  do. Never their own. Not to be kept, as it changes with where the unit is.
 */
export declare const mayGoUnseen: (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'get'>
) => boolean;
/**
 * Whether `player` sees `unit` now, were it on a tile they know: always, for one of their own. Or on `tile`, for whether they
 *  saw it where it was before it moved, by what they have in sight now.
 */
export declare const isSeenBy: (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'process'>,
  tile?: Tile
) => boolean;
export default isSeenBy;
