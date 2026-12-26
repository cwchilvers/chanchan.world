// Title-bar text and Back target for every song page, passed to
// scripts/views.js. Built from songs.js and the lyrics files.
import songs from "./songs.js";
import getLyrics from "./lyrics.js";

export default function () {
    const lyrics = getLyrics();
    const views = {};
    for (const s of songs.filter((s) => !s.hidden)) {
        views[s.slug] = { title: s.title, parent: "releases" };
        views[s.slug + "-info"] = { title: "song info", parent: s.slug, scroll: true };
        if (lyrics[s.slug]) {
            views[s.slug + "-lyrics"] = { title: "lyrics", parent: s.slug, scroll: true };
        }
    }
    return views;
}