import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Seen from '../Rules/Seen';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import {
  FURTHEST_SIGHT,
  HiddenGame,
  carrierOf,
  findsOn,
  hiddenRules,
} from './hidden';

/** What the rules here read. */
export type SubmergedGame = HiddenGame;

export { FURTHEST_SIGHT };

/**
 * What hides `unit`: itself, or the vessel it's aboard, where that is `Submerged` and at sea. In a city it's in port, for
 *  anybody to see. On `tile`, where the unit is unless given.
 */
export const submergedVessel = (
  unit: Unit,
  { cities, transports }: Pick<SubmergedGame, 'cities' | 'transports'>,
  tile: Tile = unit.tile()
): Unit | null => {
  const vessel = carrierOf(unit, transports) ?? unit;

  // Where the unit is, as its vessel goes into port, or puts to sea, just before it does.
  return vessel.hasTrait(Submerged) && cities.getByTile(tile) === null
    ? vessel
    : null;
};

/** Whether a unit of `player`'s that detects what is submerged has `tile` in sight. */
export const detects = (
  player: Player,
  tile: Tile,
  units: Pick<Game['units'], 'getByTile'>,
  furthest: number = FURTHEST_SIGHT
): boolean =>
  findsOn(
    player,
    tile,
    units,
    (unit) => unit.hasTrait(DetectsSubmerged),
    furthest
  );

/**
 * What is `Submerged`, and whatever it carries, is seen at sea only by whoever has a unit that `DetectsSubmerged` with it in
 *  sight, or has `found` it where it is some other way: by running into it, say. The rule's id is
 *  `<prefix>:unit/seen/submerged`.
 */
export const submergedRules = (
  prefix: string,
  game: SubmergedGame,
  furthest: number = FURTHEST_SIGHT,
  found: (vessel: Unit, player: Player, tile: Tile) => boolean = () => false
): Seen[] =>
  hiddenRules(`${prefix}:unit/seen/submerged`, game, {
    hiddenBy: (unit, tile) => submergedVessel(unit, game, tile),
    finds: (by) => by.hasTrait(DetectsSubmerged),
    furthest,
    found,
  });

export default submergedRules;
