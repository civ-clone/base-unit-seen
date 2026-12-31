"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSeenBy = exports.mayGoUnseen = exports.hidesUnits = void 0;
const Seen_1 = require("../Rules/Seen");
/** Whether anything can go unseen at all under `rules`: cheap, to ask before looking at any unit. */
const hidesUnits = (rules) => rules.get(Seen_1.default).length > 0;
exports.hidesUnits = hidesUnits;
/**
 * Whether `unit` is one `player` might not see, as it is now (a submarine at sea, but not one in port), whether or not they
 *  do. Never their own. Not to be kept, as it changes with where the unit is.
 */
const mayGoUnseen = (unit, player, rules) => unit.player() !== player &&
    rules.get(Seen_1.default).some((rule) => rule.validate(unit, player));
exports.mayGoUnseen = mayGoUnseen;
/** Whether `player` sees `unit` now, were it on a tile they know: always, for one of their own. */
const isSeenBy = (unit, player, rules) => unit.player() === player ||
    rules.process(Seen_1.default, unit, player).every((seen) => seen);
exports.isSeenBy = isSeenBy;
exports.default = exports.isSeenBy;
//# sourceMappingURL=seen.js.map