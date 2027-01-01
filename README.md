# base-unit-seen

Whether a player sees another player's unit, for [civ-clone](https://github.com/civ-clone).

By default everybody who knows a tile sees what's on it. A rule set hides a unit with a `Seen` rule, whose `Criterion`s say
which units can go unseen, and whose `Effect` says whether this player sees this one now. Whatever sends the game to a
player's page asks `isSeenBy` first.

```ts
import isSeenBy from '@civ-clone/base-unit-seen/lib/seen';
import submergedRules from '@civ-clone/base-unit-seen/lib/submerged';

// Submarines, seen at sea only by whoever has a unit that detects them with them in sight.
game.rules.register(...submergedRules('civ3-unit', game));

isSeenBy(unit, player, game.rules);

// Whether they saw it on the tile it has just left.
isSeenBy(unit, player, game.rules, from);
```

- `submergedRules(prefix, game, furthest = 3)` hides what has the `Submerged` trait, and whatever it carries, from anybody without a
  `DetectsSubmerged` unit that has its tile in sight. In a city it's in port, where anybody sees it. That last is my own
  choice. A detector finds nothing further off than `furthest` tiles, however far it sees.
  A fourth argument, `found(vessel, player, tile)`, says who knows of one some other way, by having run into it, say.
- `hiddenRules(id, game, { hiddenBy, finds })` is for any other way of hiding, where the rules say what hides a unit and who
  sees through it: a ship that only its own kind finds. `hiddenBy` has all the say, so what's aboard is hidden only if it
  asks what carries it (`carrierOf`), and so is a ship in port. `furthest` and `found` are as above. What nobody else ever sees needs only a `Seen` rule with no
  `Effect`.
- `unitsSeenBy(units, rules, viewer)` is a unit registry as `viewer()` knows it, for whatever decides something on a player's
  behalf: the orders a unit is offered, or a computer player.
- `hidesUnits(rules)` is a cheap question to ask first, where nothing is ever hidden. `mayGoUnseen(unit, player, rules)`
  is whether a unit can be hidden from a player as it is now, seen or not.

Importing the package registers nothing. What a unit may do on a tile with a hidden one on it is for the
rules.
