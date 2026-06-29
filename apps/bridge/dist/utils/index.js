"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveDuplicate = exports.getFileTimestamps = exports.getFileSize = exports.moveFile = exports.ensureDir = exports.isFile = exports.isDirectory = exports.pathExists = exports.getBaseName = exports.getExtension = exports.getRelativePath = exports.isInsideBase = void 0;
var path_utils_1 = require("./path-utils");
Object.defineProperty(exports, "isInsideBase", { enumerable: true, get: function () { return path_utils_1.isInsideBase; } });
Object.defineProperty(exports, "getRelativePath", { enumerable: true, get: function () { return path_utils_1.getRelativePath; } });
Object.defineProperty(exports, "getExtension", { enumerable: true, get: function () { return path_utils_1.getExtension; } });
Object.defineProperty(exports, "getBaseName", { enumerable: true, get: function () { return path_utils_1.getBaseName; } });
var fs_utils_1 = require("./fs-utils");
Object.defineProperty(exports, "pathExists", { enumerable: true, get: function () { return fs_utils_1.pathExists; } });
Object.defineProperty(exports, "isDirectory", { enumerable: true, get: function () { return fs_utils_1.isDirectory; } });
Object.defineProperty(exports, "isFile", { enumerable: true, get: function () { return fs_utils_1.isFile; } });
Object.defineProperty(exports, "ensureDir", { enumerable: true, get: function () { return fs_utils_1.ensureDir; } });
Object.defineProperty(exports, "moveFile", { enumerable: true, get: function () { return fs_utils_1.moveFile; } });
Object.defineProperty(exports, "getFileSize", { enumerable: true, get: function () { return fs_utils_1.getFileSize; } });
Object.defineProperty(exports, "getFileTimestamps", { enumerable: true, get: function () { return fs_utils_1.getFileTimestamps; } });
var name_utils_1 = require("./name-utils");
Object.defineProperty(exports, "resolveDuplicate", { enumerable: true, get: function () { return name_utils_1.resolveDuplicate; } });
//# sourceMappingURL=index.js.map