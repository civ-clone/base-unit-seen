"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Seen = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` sees `unit`, another player's, on `tile`, one they know: where it is, or where it was before it moved,
 *  so a rule reads the tile it's given and not the unit's. A rule applies only to units that can go unseen,
 *  so its `Criterion`s say which those are (`mayGoUnseen`), and every one that applies must answer `true` for the unit to be
 *  seen. A unit that no rule applies to is seen by everybody, and one
 *  that a rule with no `Effect` applies to is seen by nobody else.
 */
class Seen extends Rule_1.default {
}
exports.Seen = Seen;
exports.default = Seen;
//# sourceMappingURL=Seen.js.map