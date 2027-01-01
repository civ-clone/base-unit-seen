"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submergedRules = exports.detects = exports.submergedVessel = exports.FURTHEST_SIGHT = void 0;
const DetectsSubmerged_1 = require("@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged");
const Submerged_1 = require("@civ-clone/base-unit-trait-submerged/Submerged");
const hidden_1 = require("./hidden");
Object.defineProperty(exports, "FURTHEST_SIGHT", { enumerable: true, get: function () { return hidden_1.FURTHEST_SIGHT; } });
/**
 * What hides `unit`: itself, or the vessel it's aboard, where that is `Submerged` and at sea. In a city it's in port, for
 *  anybody to see. On `tile`, where the unit is unless given.
 */
const submergedVessel = (unit, { cities, transports }, tile = unit.tile()) => {
    var _a;
    const vessel = (_a = (0, hidden_1.carrierOf)(unit, transports)) !== null && _a !== void 0 ? _a : unit;
    // Where the unit is, as its vessel goes into port, or puts to sea, just before it does.
    return vessel.hasTrait(Submerged_1.default) && cities.getByTile(tile) === null
        ? vessel
        : null;
};
exports.submergedVessel = submergedVessel;
/** Whether a unit of `player`'s that detects what is submerged has `tile` in sight. */
const detects = (player, tile, units, furthest = hidden_1.FURTHEST_SIGHT) => (0, hidden_1.findsOn)(player, tile, units, (unit) => unit.hasTrait(DetectsSubmerged_1.default), furthest);
exports.detects = detects;
/**
 * What is `Submerged`, and whatever it carries, is seen at sea only by whoever has a unit that `DetectsSubmerged` with it in
 *  sight, or has `found` it where it is some other way: by running into it, say. The rule's id is
 *  `<prefix>:unit/seen/submerged`.
 */
const submergedRules = (prefix, game, furthest = hidden_1.FURTHEST_SIGHT, found = () => false) => (0, hidden_1.hiddenRules)(`${prefix}:unit/seen/submerged`, game, {
    hiddenBy: (unit, tile) => (0, exports.submergedVessel)(unit, game, tile),
    finds: (by) => by.hasTrait(DetectsSubmerged_1.default),
    furthest,
    found,
});
exports.submergedRules = submergedRules;
exports.default = exports.submergedRules;
//# sourceMappingURL=submerged.js.map