// Reads src/lyrics/<slug>.txt into { slug: [verse, verse, ...] },
// where each verse is a list of lines. A blank line starts a new verse.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(import.meta.dirname, "..", "lyrics");

export default function () {
    const lyrics = {};
    for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith(".txt")) continue;
        const text = fs.readFileSync(path.join(dir, file), "utf8").replace(/\r/g, "").trim();
        lyrics[path.basename(file, ".txt")] = text
            .split(/\n\s*\n/)
            .map((verse) => verse.split("\n").map((line) => line.trim()));
    }
    return lyrics;
}
