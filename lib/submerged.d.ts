import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Seen from '../Rules/Seen';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** What the rules here read. */
export type SubmergedGame = Pick<Game, 'cities' | 'transports' | 'units'>;
/**
 * How far off a detector is looked for, unless the rules say: one that sees further finds nothing past it. The rules I know
 *  have units see two tiles, and an add-on one more.
 */
export declare const FURTHEST_SIGHT = 3;
/**
 * What hides `unit`: itself, or the vessel it's aboard, where that is `Submerged` and at sea. In a city it's in port, for
 *  anybody to see. On `tile`, where the unit is unless given.
 */
export declare const submergedVessel: (
  unit: Unit,
  { cities, transports }: Pick<SubmergedGame, 'cities' | 'transports'>,
  tile?: Tile
) => Unit | null;
/** Whether a unit of `player`'s that detects what is submerged has `tile` in sight. */
export declare const detects: (
  player: Player,
  tile: Tile,
  units: Pick<Game['units'], 'getByTile'>,
  furthest?: number
) => boolean;
/**
 * What is `Submerged`, and whatever it carries, is seen at sea only by whoever has a unit that `DetectsSubmerged` with it in
 *  sight, or has `found` it where it is some other way: by running into it, say. The rule's id is
 *  `<prefix>:unit/seen/submerged`.
 */
export declare const submergedRules: (
  prefix: string,
  game: SubmergedGame,
  furthest?: number,
  found?: (vessel: Unit, player: Player, tile: Tile) => boolean
) => Seen[];
export default submergedRules;
