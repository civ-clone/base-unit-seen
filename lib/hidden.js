"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hiddenRules = exports.findsOn = exports.carrierOf = exports.FURTHEST_SIGHT = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Seen_1 = require("../Rules/Seen");
/**
 * How far off a detector is looked for, unless the rules say: one that sees further finds nothing past it. The rules I know
 *  have units see two tiles, and an add-on one more.
 */
exports.FURTHEST_SIGHT = 3;
// What `unit` is aboard. `getByUnit` is quick, but throws for a unit listed twice, where a page would get no tile at all for
//  it; `getBy` goes through every one.
const carrierOf = (unit, transports) => {
    if (!transports.hasUnit(unit)) {
        return null;
    }
    try {
        return transports.getByUnit(unit).transport();
    }
    catch (error) {
        return transports.getBy('unit', unit)[0].transport();
    }
};
exports.carrierOf = carrierOf;
/** Whether a unit of `player`'s that `finds` what is hidden has `tile` in sight. */
const findsOn = (player, tile, units, finds, furthest = exports.FURTHEST_SIGHT) => tile
    .getSurroundingArea(furthest)
    .entries()
    .some((other) => units
    .getByTile(other)
    .some((unit) => unit.player() === player &&
    finds(unit) &&
    other.getSurroundingArea(unit.visibility().value()).includes(tile)));
exports.findsOn = findsOn;
/** What is hidden is seen only by whoever has a unit that finds it with it in sight, or has found it some other way. */
const hiddenRules = (id, game, { hiddenBy, finds, furthest, found = () => false }) => [
    new Seen_1.default(id, new Criterion_1.default((unit, _player, tile = unit.tile()) => hiddenBy(unit, tile) !== null), new Effect_1.default((unit, player, tile = unit.tile()) => {
        const hider = hiddenBy(unit, tile);
        return ((0, exports.findsOn)(player, tile, game.units, (by) => finds(by, hider), furthest) || found(hider, player, tile));
    })),
];
exports.hiddenRules = hiddenRules;
exports.default = exports.hiddenRules;
//# sourceMappingURL=hidden.js.map