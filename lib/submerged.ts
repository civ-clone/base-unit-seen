import Criterion from '@civ-clone/core-rule/Criterion';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Seen from '../Rules/Seen';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** What the rules here read. */
export type SubmergedGame = Pick<Game, 'cities' | 'transports' | 'units'>;

/**
 * How far off a detector is looked for, unless the rules say: one that sees further finds nothing past it. The rules I know
 *  have units see two tiles, and an add-on one more.
 */
export const FURTHEST_SIGHT = 3;

// What `unit` is aboard. `getByUnit` is quick, but throws for a unit listed twice, where a page would get no tile at all for
//  it; `getBy` goes through every one.
const carrierOf = (
  unit: Unit,
  transports: SubmergedGame['transports']
): Unit | null => {
  if (!transports.hasUnit(unit)) {
    return null;
  }

  try {
    return transports.getByUnit(unit).transport() as unknown as Unit;
  } catch (error) {
    return transports.getBy('unit', unit)[0].transport() as unknown as Unit;
  }
};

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
  tile
    .getSurroundingArea(furthest)
    .entries()
    .some((other: Tile) =>
      units
        .getByTile(other)
        .some(
          (unit: Unit) =>
            unit.player() === player &&
            unit.hasTrait(DetectsSubmerged) &&
            other.getSurroundingArea(unit.visibility().value()).includes(tile)
        )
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
): Seen[] => [
  new Seen(
    `${prefix}:unit/seen/submerged`,
    new Criterion(
      (unit: Unit, _player: Player, tile: Tile = unit.tile()): boolean =>
        submergedVessel(unit, game, tile) !== null
    ),
    new Effect(
      (unit: Unit, player: Player, tile: Tile = unit.tile()): boolean =>
        detects(player, tile, game.units, furthest) ||
        found(submergedVessel(unit, game, tile)!, player, tile)
    )
  ),
];

export default submergedRules;
