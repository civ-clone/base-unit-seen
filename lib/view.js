"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitsSeenBy = void 0;
const seen_1 = require("./seen");
/**
 * `units` as `viewer` knows them: without the ones hidden from them, wherever they're looked for by tile or gone through.
 *  For what decides something on a player's behalf (a computer player, the orders a unit is offered), which would give a
 *  hidden unit away by reading it. It's the same registry underneath, always up to date, and not one to add units to.
 *
 * `viewer` is asked each time, and with `null`, or under rules that hide nothing, every unit is there. So are all of a
 *  player's in `getByPlayer`, which says how many they have, and a city's in `getByCity`.
 */
const unitsSeenBy = (units, rules, viewer) => {
    const seen = (found) => {
        // Most tiles are empty.
        const player = found.length > 0 && (0, seen_1.hidesUnits)(rules) ? viewer() : null;
        return player === null
            ? found
            : found.filter((unit) => (0, seen_1.isSeenBy)(unit, player, rules));
    };
    // `every`, `filter`, `forEach`, `getBy`, `map` and `some` all go through `entries`.
    return Object.create(units, {
        entries: { value: () => seen(units.entries()) },
        getByTile: { value: (tile) => seen(units.getByTile(tile)) },
    });
};
exports.unitsSeenBy = unitsSeenBy;
exports.default = exports.unitsSeenBy;
//# sourceMappingURL=view.js.map