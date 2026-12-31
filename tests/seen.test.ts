import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import Seen from '../Rules/Seen';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import { Visibility } from '@civ-clone/core-unit/Yields';
import { Water } from '@civ-clone/core-terrain/Types';
import World from '@civ-clone/core-world/World';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { hidesUnits, isSeenBy, mayGoUnseen } from '../lib/seen';
import { submergedRules } from '../lib/submerged';

class Sea extends Water {}

class SeaGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Sea());
  }
}

class Boat extends Unit {}
class Diver extends Unit {}
class Hunter extends Unit {}

const setUp = async (registered = true) => {
  const game = new Game(),
    world = await new World(
      new SeaGenerator(16, 16),
      game.rules,
      game.landMasses
    ).build(),
    [player, rival, third] = [0, 1, 2].map(() => new Player(game.rules)),
    unit = (Type: typeof Unit, owner: Player, x: number, y: number): Unit => {
      const made = new Type(null, owner, world.get(x, y), game.rules);

      game.units.register(made);

      return made;
    };

  game.rules.register(
    ...([
      ...unitTraits('test', Diver, Submerged, DetectsSubmerged),
      ...unitTraits('test', Hunter, DetectsSubmerged),
    ] as UnitTraits[]),
    new UnitYield(
      'test:visibility',
      new Criterion(
        (_unit: Unit, unitYield: Yield) => unitYield instanceof Visibility
      ),
      new Effect((made: Unit, unitYield: Yield) =>
        unitYield.set(made instanceof Hunter ? 2 : 1)
      )
    )
  );

  if (registered) {
    game.rules.register(...submergedRules('test', game));
  }

  return { game, player, rival, third, unit, world };
};

describe('seen', (): void => {
  it('should be everything where no rule hides it', async (): Promise<void> => {
    const { game, player, rival, unit } = await setUp(false),
      diver = unit(Diver, rival, 5, 5);

    expect(hidesUnits(game.rules)).to.equal(false);
    expect(mayGoUnseen(diver, player, game.rules)).to.equal(false);
    expect(isSeenBy(diver, player, game.rules)).to.equal(true);
  });

  it('should be only by whoever has a detector with it in sight, for what is submerged', async (): Promise<void> => {
    const { game, player, rival, third, unit } = await setUp(),
      diver = unit(Diver, rival, 5, 5),
      boat = unit(Boat, rival, 5, 6),
      seen = (who: Player, what = diver): boolean =>
        isSeenBy(what, who, game.rules);

    expect(hidesUnits(game.rules)).to.equal(true);
    expect(
      [diver, boat].map((what) => mayGoUnseen(what, player, game.rules))
    ).to.deep.equal([true, false]);
    expect(mayGoUnseen(diver, rival, game.rules)).to.equal(false);
    expect([seen(player), seen(rival), seen(player, boat)]).to.deep.equal([
      false,
      true,
      true,
    ]);

    // Beside it, but with nothing to find it by.
    unit(Boat, player, 5, 4);
    expect(seen(player)).to.equal(false);

    // Three tiles off, and then two, which is as far as it sees.
    unit(Hunter, player, 8, 5);
    expect(seen(player)).to.equal(false);

    const hunter = unit(Hunter, player, 7, 7);

    expect([seen(player), seen(third)]).to.deep.equal([true, false]);

    // Another of its kind sees one tile here, so not from two.
    unit(Diver, third, 3, 5);
    expect(seen(third)).to.equal(false);
    unit(Diver, third, 4, 5);
    expect(seen(third)).to.equal(true);

    hunter.setDestroyed();
    expect(seen(player)).to.equal(false);
  });

  it('should be told apart in port, and with what is carried', async (): Promise<void> => {
    const { game, player, rival, unit, world } = await setUp(),
      diver = unit(Diver, rival, 5, 5),
      missile = unit(Boat, rival, 5, 5),
      transports = {
        hasUnit: (what: Unit) => what === missile,
        getByUnit: () => ({ transport: () => diver }),
      };

    game.rules.register(
      ...submergedRules('carried', { ...game, transports } as any)
    );

    expect(isSeenBy(missile, player, game.rules)).to.equal(false);

    const city = new City(rival, world.get(5, 5), 'Port', game.rules);

    if (!game.cities.entries().includes(city)) {
      game.cities.register(city);
    }

    expect(isSeenBy(diver, player, game.rules)).to.equal(true);
  });

  it('should take every rule that applies', async (): Promise<void> => {
    const { game, player, rival, unit } = await setUp();

    game.rules.register(
      new Seen('test:never', new Effect((): boolean => false))
    );
    unit(Hunter, player, 5, 5);
    expect(isSeenBy(unit(Diver, rival, 5, 5), player, game.rules)).to.equal(
      false
    );
  });
});
