// ---------- Song pages ----------
// Builds every song page, song info page and lyrics page from
// data/songs.js and data/lyrics/*.js, plus the list on the Music page.

(function () {
    var content = document.querySelector(".content");
    var musicList = document.querySelector("[data-song-list]");
    var LYRICS = window.LYRICS || {};

    // Tiny element helper: el("div", { class: "x" }, child, "text", ...)
    function el(tag, attrs) {
        var node = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (k === "hidden") node.hidden = attrs[k];
            else node.setAttribute(k, attrs[k]);
        });
        for (var i = 2; i < arguments.length; i++) {
            var c = arguments[i];
            if (c == null) continue;
            node.append(typeof c === "string" ? document.createTextNode(c) : c);
        }
        return node;
    }

    var INFO_ICON =
        '<svg class="info-icon" viewBox="0 0 16 16" aria-hidden="true">' +
        '<circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="7.25" y="7" width="1.5" height="5" fill="currentColor"/>' +
        '<circle cx="8" cy="4.75" r="1" fill="currentColor"/></svg>';

    function songPage(s) {
        var right = el("div", { class: "column-right" },
            el("h2", { class: "section-title" }, s.title));

        if (s.links.length) {
            var ul = el("ul", { class: "song-links" });
            s.links.forEach(function (l) {
                ul.append(el("li", {},
                    el("a", { href: l.url },
                        l.name + " ",
                        el("img", { src: "images/icons/" + l.icon + ".svg", alt: "" }))));
            });
            right.append(ul);
        } else {
            right.append(el("p", { class: "song-status" }, "coming soon"));
        }

        var released = s.released
            ? el("span", {}, "release date: ",
                el("time", { datetime: s.released.date }, s.released.label))
            : el("span", {}, "release date: TBA");

        var infoLink = el("a", { href: "#" + s.slug + "-info" },
            el("span", { class: "song-meta-link" }, "song info"));
        infoLink.insertAdjacentHTML("beforeend", INFO_ICON);

        var meta = el("div", { class: "song-meta" }, released, infoLink);
        if (LYRICS[s.slug]) {
            meta.append(el("a", { href: "#" + s.slug + "-lyrics" },
                el("span", { class: "song-meta-link" }, "lyrics")));
        }

        return el("div", { id: s.slug, class: "song", hidden: true },
            el("div", { class: "row" },
                el("div", { class: "column-left" },
                    el("img", { class: "song-cover", src: "images/covers/" + s.cover, alt: s.title + " cover art" })),
                right),
            meta);
    }

    function infoPage(s) {
        var about = el("div", { class: "column-left song-info-description" },
            el("h2", { class: "section-title" }, s.title));
        s.about.forEach(function (p) { about.append(el("p", {}, p)); });

        var credits = el("div", { class: "column-right song-info-credits" },
            el("h2", { class: "section-title" }, "Credits"));
        s.credits.forEach(function (g) {
            var dl = el("dl");
            g.items.forEach(function (item) {
                dl.append(el("dt", {}, item.role));
                item.names.forEach(function (n) { dl.append(el("dd", {}, n)); });
            });
            credits.append(el("div", { class: "credits-group" },
                el("h3", { class: "credits-heading" }, g.group), dl));
        });

        return el("div", { id: s.slug + "-info", class: "song-info", hidden: true },
            el("div", { class: "row" }, about, credits));
    }

    function lyricsPage(s) {
        var text = el("section", { class: "lyrics-text" });
        LYRICS[s.slug].trim().split(/\n\s*\n/).forEach(function (verse) {
            var p = el("p");
            verse.trim().split("\n").forEach(function (line, i) {
                if (i) p.append(el("br"));
                p.append(line.trim());
            });
            text.append(el("div", { class: "verse" }, p));
        });
        return el("div", { id: s.slug + "-lyrics", class: "lyrics-view", hidden: true },
            el("h2", { class: "section-title" }, s.title),
            s.lyricsNote ? el("p", { class: "lyrics-note" }, s.lyricsNote) : null,
            text);
    }

    // Views for views.js: title in the title bar, and where Back goes
    window.SONG_VIEWS = {};

    window.SONGS.forEach(function (s) {
        musicList.append(el("li", {}, el("a", { href: "#" + s.slug }, s.title)));

        content.append(songPage(s), infoPage(s));
        SONG_VIEWS[s.slug] = { title: s.title, parent: "music" };
        SONG_VIEWS[s.slug + "-info"] = { title: "song info", parent: s.slug };

        if (LYRICS[s.slug]) {
            content.append(lyricsPage(s));
            SONG_VIEWS[s.slug + "-lyrics"] = { title: "lyrics", parent: s.slug, scroll: true };
        }
    });
})();
