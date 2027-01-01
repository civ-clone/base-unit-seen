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
import Tile from '@civ-clone/core-world/Tile';
import TransportManifest from '@civ-clone/core-unit-transport/TransportManifest';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import { Visibility } from '@civ-clone/core-unit/Yields';
import { Water } from '@civ-clone/core-terrain/Types';
import World from '@civ-clone/core-world/World';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';
import { hidesUnits, isSeenBy, mayGoUnseen } from '../lib/seen';
import { carrierOf, hiddenRules } from '../lib/hidden';
import { submergedRules } from '../lib/submerged';
import { unitsSeenBy } from '../lib/view';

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
class Plane extends Unit {}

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
      ...unitTraits('test', Plane, DetectsSubmerged),
    ] as UnitTraits[]),
    new UnitYield(
      'test:visibility',
      new Criterion(
        (_unit: Unit, unitYield: Yield) => unitYield instanceof Visibility
      ),
      new Effect((made: Unit, unitYield: Yield) =>
        unitYield.set(
          made instanceof Plane ? 4 : made instanceof Hunter ? 2 : 1
        )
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
      load = (): void =>
        game.transports.register(
          new TransportManifest(diver as any, missile, diver.tile())
        ),
      seen = (): boolean[] =>
        [diver, missile].map((what) => isSeenBy(what, player, game.rules));

    expect(seen()).to.deep.equal([false, true]);
    load();
    expect(seen()).to.deep.equal([false, false]);
    // Listed twice, it's still hidden, and nothing fails.
    load();
    expect(seen()).to.deep.equal([false, false]);

    const hunter = unit(Hunter, player, 5, 7);

    expect(seen()).to.deep.equal([true, true]);
    hunter.setDestroyed();

    const city = new City(rival, world.get(5, 5), 'Port', game.rules);

    if (!game.cities.entries().includes(city)) {
      game.cities.register(city);
    }

    expect(seen()).to.deep.equal([true, true]);

    // Its cargo, still outside as it comes in.
    missile.setTile(world.get(5, 6));
    expect(seen()).to.deep.equal([true, false]);
  });

  it('should be found across the edge of the world, and as far off as the rules look', async (): Promise<void> => {
    const { game, player, rival, third, unit } = await setUp(),
      diver = unit(Diver, rival, 0, 5),
      seen = (who: Player): boolean => isSeenBy(diver, who, game.rules);

    unit(Hunter, player, 14, 4);
    expect(seen(player)).to.equal(true);
    // Four tiles is further than is looked, but three isn't.
    unit(Plane, third, 4, 5);
    expect(seen(third)).to.equal(false);

    // Unless the rules say to look further.
    const [further] = submergedRules('further', game, 4);

    expect(further.process(diver, third)).to.equal(true);

    unit(Plane, third, 3, 5);
    expect(seen(third)).to.equal(true);
  });

  it('should never hide a unit from its own player', async (): Promise<void> => {
    const { game, player, unit } = await setUp();

    game.rules.register(
      new Seen('test:never', new Effect((): boolean => false))
    );
    expect(isSeenBy(unit(Boat, player, 5, 5), player, game.rules)).to.equal(
      true
    );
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

  it('should be by whoever has found it some other way', async (): Promise<void> => {
    const { game, player, rival, third, unit } = await setUp(false),
      diver = unit(Diver, rival, 5, 5);

    game.rules.register(
      ...submergedRules(
        'test',
        game,
        undefined,
        (vessel, by) => vessel === diver && by === player
      )
    );

    expect(
      [player, third].map((by) => isSeenBy(diver, by, game.rules))
    ).to.deep.equal([true, false]);
  });

  it('should be told of where it was before it moved', async (): Promise<void> => {
    const { game, player, rival, unit, world } = await setUp(),
      diver = unit(Diver, rival, 5, 5),
      from = diver.tile(),
      to = world.get(5, 6),
      seen = (tile?: Tile): boolean =>
        isSeenBy(diver, player, game.rules, tile);

    game.cities.register(new City(rival, to, 'Port', game.rules));
    diver.setTile(to);
    expect([seen(), seen(from)]).to.deep.equal([true, false]);

    // By what they have in sight now.
    unit(Hunter, player, 6, 5);
    expect([seen(), seen(from)]).to.deep.equal([true, true]);
  });

  it('should leave what a player does not see out of the units as they know them', async (): Promise<void> => {
    const { game, player, rival, unit, world } = await setUp(),
      diver = unit(Diver, rival, 5, 5),
      boat = unit(Boat, rival, 5, 5);

    let viewer: Player | null = player;

    const known = unitsSeenBy(game.units, game.rules, () => viewer),
      there = () => known.getByTile(world.get(5, 5)),
      all = (units: Unit[]) => units.map((one) => one.id());

    expect(all(there())).to.deep.equal(all([boat]));
    expect(all(known.entries())).to.deep.equal(all([boat]));
    expect(all(known.filter(() => true))).to.deep.equal(all([boat]));
    expect(known.some((one) => one === diver)).to.equal(false);
    expect(known.getBy('tile', world.get(5, 5)).length).to.equal(1);
    // How many they have isn't a secret.
    expect(known.getByPlayer(rival).length).to.equal(2);
    expect(game.units.entries().length).to.equal(2);

    viewer = null;
    expect(all(there())).to.deep.equal(all([diver, boat]));

    viewer = rival;
    expect(all(there())).to.deep.equal(all([diver, boat]));

    // Always as it is now.
    viewer = player;
    unit(Hunter, player, 6, 5);
    expect(all(there())).to.deep.equal(all([diver, boat]));
    expect(known.entries().length).to.equal(3);
  });

  it('should be as the rules have it, for any other way of hiding', async (): Promise<void> => {
    const { game, player, rival, third, unit } = await setUp(false),
      boat = unit(Boat, rival, 5, 5),
      seen = (who: Player): boolean => isSeenBy(boat, who, game.rules);

    game.rules.register(
      ...hiddenRules('test:unit/seen/kind', game, {
        // Each kind finds only its own.
        hiddenBy: (unit) => (unit instanceof Hunter ? null : unit),
        finds: (by, hider) => by.sourceClass() === hider.sourceClass(),
        found: (hider, who) => hider === boat && who === third,
      })
    );

    expect(mayGoUnseen(boat, player, game.rules)).to.equal(true);
    unit(Diver, player, 5, 6);
    expect([seen(player), seen(rival), seen(third)]).to.deep.equal([
      false,
      true,
      true,
    ]);

    const other = unit(Boat, player, 5, 8);

    // It sees no further than the next tile.
    expect(seen(player)).to.equal(false);
    other.setTile(boat.tile().getNeighbour('s'));
    expect(seen(player)).to.equal(true);
    expect(mayGoUnseen(unit(Hunter, rival, 9, 9), player, game.rules)).to.equal(
      false
    );
  });

  it('should hide what’s aboard only where the rules ask what carries it', async (): Promise<void> => {
    const { game, player, rival, unit } = await setUp(false),
      boat = unit(Boat, rival, 5, 5),
      diver = unit(Diver, rival, 5, 5);

    game.transports.register(
      new TransportManifest(boat as never, diver, diver.tile())
    );
    game.rules.register(
      ...hiddenRules('test:unit/seen/kind', game, {
        hiddenBy: (unit) => {
          const hider = carrierOf(unit, game.transports) ?? unit;

          return hider instanceof Boat ? hider : null;
        },
        finds: (by) => by instanceof Plane,
        furthest: 1,
      })
    );

    const seen = (): boolean[] =>
      [boat, diver].map((each) => isSeenBy(each, player, game.rules));

    expect(seen()).to.deep.equal([false, false]);
    // Looked for no further off than the next tile, however far it sees.
    unit(Plane, player, 5, 7);
    expect(seen()).to.deep.equal([false, false]);
    unit(Plane, player, 5, 6);
    expect(seen()).to.deep.equal([true, true]);
  });
});
