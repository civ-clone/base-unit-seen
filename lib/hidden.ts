import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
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
export const FURTHEST_SIGHT = 3;

// What `unit` is aboard. `getByUnit` is quick, but throws for a unit listed twice, where a page would get no tile at all for
//  it; `getBy` goes through every one.
export const carrierOf = (
  unit: Unit,
  transports: HiddenGame['transports']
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

/** Whether a unit of `player`'s that `finds` what is hidden has `tile` in sight. */
export const findsOn = (
  player: Player,
  tile: Tile,
  units: Pick<Game['units'], 'getByTile'>,
  finds: (unit: Unit) => boolean,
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
            finds(unit) &&
            other.getSurroundingArea(unit.visibility().value()).includes(tile)
        )
    );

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
export const hiddenRules = (
  id: string,
  game: Pick<HiddenGame, 'units'>,
  { hiddenBy, finds, furthest, found = () => false }: Hiding
): Seen[] => [
  new Seen(
    id,
    new Criterion(
      (unit: Unit, _player: Player, tile: Tile = unit.tile()): boolean =>
        hiddenBy(unit, tile) !== null
    ),
    new Effect(
      (unit: Unit, player: Player, tile: Tile = unit.tile()): boolean => {
        const hider = hiddenBy(unit, tile)!;

        return (
          findsOn(
            player,
            tile,
            game.units,
            (by) => finds(by, hider),
            furthest
          ) || found(hider, player, tile)
        );
      }
    )
  ),
];

export default hiddenRules;
