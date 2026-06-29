"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDestinationFolder = exports.CATEGORY_FOLDER_NAMES = exports.CATEGORY_MAP = exports.classifyFile = exports.scanFolder = void 0;
var walk_1 = require("./walk");
Object.defineProperty(exports, "scanFolder", { enumerable: true, get: function () { return walk_1.scanFolder; } });
var classify_1 = require("./classify");
Object.defineProperty(exports, "classifyFile", { enumerable: true, get: function () { return classify_1.classifyFile; } });
Object.defineProperty(exports, "CATEGORY_MAP", { enumerable: true, get: function () { return classify_1.CATEGORY_MAP; } });
Object.defineProperty(exports, "CATEGORY_FOLDER_NAMES", { enumerable: true, get: function () { return classify_1.CATEGORY_FOLDER_NAMES; } });
Object.defineProperty(exports, "getDestinationFolder", { enumerable: true, get: function () { return classify_1.getDestinationFolder; } });
//# sourceMappingURL=index.js.map