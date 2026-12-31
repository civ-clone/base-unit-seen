import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether anything can go unseen at all under `rules`: cheap, to ask before looking at any unit. */
export declare const hidesUnits: (rules: Pick<RuleRegistry, 'get'>) => boolean;
/** Whether `unit` is of a kind that `player` might not see, whether or not they see it now. Never their own. */
export declare const mayGoUnseen: (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'get'>
) => boolean;
/** Whether `player` sees `unit` now, were it on a tile they know: always, for one of their own. */
export declare const isSeenBy: (
  unit: Unit,
  player: Player,
  rules: Pick<RuleRegistry, 'process'>
) => boolean;
export default isSeenBy;
