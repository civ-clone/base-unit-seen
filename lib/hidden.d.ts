import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Seen from '../Rules/Seen';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** What the rules here read. */
export type HiddenGame = Pick<Game, 'cities' | 'transports' | 'units'>;
/**
 * How far off a detector is looked for, unless the rules say: one that sees further finds nothing past it. The rules I know
 *  have units see two tiles, and an add-on one more.
 */
export declare const FURTHEST_SIGHT = 3;
export declare const carrierOf: (
  unit: Unit,
  transports: HiddenGame['transports']
) => Unit | null;
/** Whether a unit of `player`'s that `finds` what is hidden has `tile` in sight. */
export declare const findsOn: (
  player: Player,
  tile: Tile,
  units: Pick<Game['units'], 'getByTile'>,
  finds: (unit: Unit) => boolean,
  furthest?: number
) => boolean;
/** A way of going unseen, and what sees through it. */
export interface Hiding {
  /** What hides `unit` on `tile`: itself, say, or what it's aboard. `null` where nothing does. */
  hiddenBy: (unit: Unit, tile: Tile) => Unit | null;
  /** Whether `by`, with it in sight, sees what `hider` hides. */
  finds: (by: Unit, hider: Unit) => boolean;
  /** How far off those who find it are looked for (`FURTHEST_SIGHT`). */
  furthest?: number;
  /** Whether `player` knows of it some other way: by having run into it, say. */
  found?: (hider: Unit, player: Player, tile: Tile) => boolean;
}
/** What is hidden is seen only by whoever has a unit that finds it with it in sight, or has found it some other way. */
export declare const hiddenRules: (
  id: string,
  game: Pick<HiddenGame, 'units'>,
  { hiddenBy, finds, furthest, found }: Hiding
) => Seen[];
export default hiddenRules;
