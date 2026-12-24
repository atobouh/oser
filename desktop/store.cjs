// The learner's code and progress, as ordinary files they can open and back up.
const { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } = require("node:fs");
const path = require("node:path");
const { fileFor } = require("./runner.cjs");

const EMPTY = { passed: {}, cards: {}, cases: {}, days: [], last: null };

module.exports = function store(root) {
  const progress = path.join(root, "progress.json");
  const codePath = (id, language) => {
    if (!/^[a-z]+-\d+$/.test(id)) throw new Error("Bad exercise id");
    return path.join(root, "work", id, fileFor(language));
  };
  const save = (file, text) => {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file + ".tmp", text);
    renameSync(file + ".tmp", file);
  };
  return {
    load() {
      if (!existsSync(progress)) return structuredClone(EMPTY);
      try {
        return { ...structuredClone(EMPTY), ...JSON.parse(readFileSync(progress, "utf8")) };
      } catch {
        // Keep the unreadable file for the learner rather than overwriting it.
        renameSync(progress, `${progress}.damaged-${Date.now()}`);
        return structuredClone(EMPTY);
      }
    },
    saveProgress: (data) => save(progress, JSON.stringify(data, null, 1)),
    readCode: (id, language) => (existsSync(codePath(id, language)) ? readFileSync(codePath(id, language), "utf8") : null),
    saveCode: (id, language, text) => save(codePath(id, language), text),
    codePath,
  };
};
