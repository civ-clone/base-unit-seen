"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSeenBy = exports.mayGoUnseen = exports.hidesUnits = void 0;
const Seen_1 = require("../Rules/Seen");
/** Whether anything can go unseen at all under `rules`: cheap, to ask before looking at any unit. */
const hidesUnits = (rules) => rules.get(Seen_1.default).length > 0;
exports.hidesUnits = hidesUnits;
/** Whether `unit` is of a kind that `player` might not see, whether or not they see it now. Never their own. */
const mayGoUnseen = (unit, player, rules) => unit.player() !== player &&
    rules.get(Seen_1.default).some((rule) => rule.validate(unit, player));
exports.mayGoUnseen = mayGoUnseen;
/** Whether `player` sees `unit` now, were it on a tile they know: always, for one of their own. */
const isSeenBy = (unit, player, rules) => unit.player() === player ||
    rules.process(Seen_1.default, unit, player).every((seen) => seen);
exports.isSeenBy = isSeenBy;
exports.default = exports.isSeenBy;
//# sourceMappingURL=seen.js.map