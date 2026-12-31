import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether `player` sees `unit`, another player's, on a tile they know. A rule applies only to units that can go unseen,
 *  so its `Criterion`s say which those are (`mayGoUnseen`), and every one that applies must answer `true` for the unit to be
 *  seen. A unit that no rule applies to is seen by everybody, and one
 *  that a rule with no `Effect` applies to is seen by nobody else.
 */
export declare class Seen extends Rule<[unit: Unit, player: Player], boolean> {}
export default Seen;
