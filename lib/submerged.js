"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submergedRules = exports.detects = exports.submergedVessel = exports.FURTHEST_SIGHT = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DetectsSubmerged_1 = require("@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Seen_1 = require("../Rules/Seen");
const Submerged_1 = require("@civ-clone/base-unit-trait-submerged/Submerged");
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
/**
 * What hides `unit`: itself, or the vessel it's aboard, where that is `Submerged` and at sea. In a city it's in port, for
 *  anybody to see. On `tile`, where the unit is unless given.
 */
const submergedVessel = (unit, { cities, transports }, tile = unit.tile()) => {
    var _a;
    const vessel = (_a = carrierOf(unit, transports)) !== null && _a !== void 0 ? _a : unit;
    // Where the unit is, as its vessel goes into port, or puts to sea, just before it does.
    return vessel.hasTrait(Submerged_1.default) && cities.getByTile(tile) === null
        ? vessel
        : null;
};
exports.submergedVessel = submergedVessel;
/** Whether a unit of `player`'s that detects what is submerged has `tile` in sight. */
const detects = (player, tile, units, furthest = exports.FURTHEST_SIGHT) => tile
    .getSurroundingArea(furthest)
    .entries()
    .some((other) => units
    .getByTile(other)
    .some((unit) => unit.player() === player &&
    unit.hasTrait(DetectsSubmerged_1.default) &&
    other.getSurroundingArea(unit.visibility().value()).includes(tile)));
exports.detects = detects;
/**
 * What is `Submerged`, and whatever it carries, is seen at sea only by whoever has a unit that `DetectsSubmerged` with it in
 *  sight, or has `found` it where it is some other way: by running into it, say. The rule's id is
 *  `<prefix>:unit/seen/submerged`.
 */
const submergedRules = (prefix, game, furthest = exports.FURTHEST_SIGHT, found = () => false) => [
    new Seen_1.default(`${prefix}:unit/seen/submerged`, new Criterion_1.default((unit, _player, tile = unit.tile()) => (0, exports.submergedVessel)(unit, game, tile) !== null), new Effect_1.default((unit, player, tile = unit.tile()) => (0, exports.detects)(player, tile, game.units, furthest) ||
        found((0, exports.submergedVessel)(unit, game, tile), player, tile))),
];
exports.submergedRules = submergedRules;
exports.default = exports.submergedRules;
//# sourceMappingURL=submerged.js.map