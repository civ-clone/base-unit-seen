"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submergedRules = exports.detects = exports.submergedVessel = exports.FURTHEST_SIGHT = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DetectsSubmerged_1 = require("@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Seen_1 = require("../Rules/Seen");
const Submerged_1 = require("@civ-clone/base-unit-trait-submerged/Submerged");
/** How far off a detector is looked for: no unit sees further than two tiles, and a modifier may add another. */
exports.FURTHEST_SIGHT = 3;
/**
 * What hides `unit`: itself, or the vessel it's aboard, where that is `Submerged` and at sea. In a city it's in port, for
 *  anybody to see.
 */
const submergedVessel = (unit, { cities, transports }) => {
    const vessel = transports.hasUnit(unit)
        ? transports.getByUnit(unit).transport()
        : unit;
    return vessel.hasTrait(Submerged_1.default) && cities.getByTile(vessel.tile()) === null
        ? vessel
        : null;
};
exports.submergedVessel = submergedVessel;
/** Whether a unit of `player`'s that detects what is submerged has `tile` in sight. */
const detects = (player, tile, units) => tile
    .getSurroundingArea(exports.FURTHEST_SIGHT)
    .entries()
    .some((other) => units
    .getByTile(other)
    .some((unit) => unit.player() === player &&
    unit.hasTrait(DetectsSubmerged_1.default) &&
    other.getSurroundingArea(unit.visibility().value()).includes(tile)));
exports.detects = detects;
/**
 * What is `Submerged`, and whatever it carries, is seen at sea only by whoever has a unit that `DetectsSubmerged` with it in
 *  sight. The rule's id is `<prefix>:unit/seen/submerged`.
 */
const submergedRules = (prefix, game) => [
    new Seen_1.default(`${prefix}:unit/seen/submerged`, new Criterion_1.default((unit) => (0, exports.submergedVessel)(unit, game) !== null), new Effect_1.default((unit, player) => (0, exports.detects)(player, unit.tile(), game.units))),
];
exports.submergedRules = submergedRules;
exports.default = exports.submergedRules;
//# sourceMappingURL=submerged.js.map