// Page switching: which view is showing, the title bar, Back/Home state,
// and the window close/open animation between views.

// ---------- Views ----------
var win = document.querySelector(".window");
var titleEl = document.querySelector(".window-title");
var backBtn = document.querySelector(".button-back");
var homeBtn = document.querySelector(".button-home");

// Fixed pages. Song, song info and lyrics pages come from
// window.SONG_VIEWS (built from src/_data/ by Eleventy, see index.njk).
var VIEWS = Object.assign({
    welcome:      { title: "Welcome!" },
    home:         { title: "Home",   parent: "welcome" },
    releases:     { title: "Releases", parent: "home" },
    collabs:      { title: "Collabs",  parent: "home" },
    misc:         { title: "misc",     parent: "home" },
    shop:         { title: "shop",     parent: "home", scroll: true },
    email:        { title: "e-mail", parent: "home" },
    "email-sent": { title: "e-mail", parent: "home" }
}, window.SONG_VIEWS);

var current = null;
var navCount = 0; // in-site navigations, so Back never leaves the site
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var busy = false;

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function show(view) {
    Object.keys(VIEWS).forEach(function (v) {
        document.getElementById(v).hidden = (v !== view);
    });
    titleEl.textContent = VIEWS[view].title;
    // Long views (lyrics) scroll inside a window capped to the screen height
    win.classList.toggle("is-scroll", !!VIEWS[view].scroll);
    win.querySelector(".content").scrollTop = 0;
    // Views are real HTML, so the browser may jump to the #id in the URL
    // a moment later; undo that jump
    requestAnimationFrame(function () {
        win.querySelector(".content").scrollTop = 0;
        window.scrollTo(0, 0);
    });
    backBtn.disabled = (view === "welcome");
    homeBtn.disabled = (view === "welcome" || view === "home");
    current = view;
    // Lets other scripts react to page changes (works-player.js)
    document.dispatchEvent(new CustomEvent("viewchange", { detail: view }));
}

async function switchTo(view) {
    if (!VIEWS[view] || view === current || busy) return;
    busy = true;
    if (!reduceMotion && current) {
        win.classList.add("is-closing");
        await wait(220);               // matches window-close duration
    }
    show(view);
    win.classList.remove("is-closing"); // re-triggers window-open animation
    busy = false;

    // If the URL changed during the animation (fast clicks or browser
    // back/forward), catch up to it
    var wanted = viewFromUrl();
    if (wanted !== current) switchTo(wanted);
}

// Old page names that now live elsewhere (keeps shared links working)
var ALIASES = { music: "releases" };

function viewFromUrl() {
    var v = location.hash.slice(1);
    if (ALIASES[v]) {
        v = ALIASES[v];
        history.replaceState(history.state, "", "#" + v);
    }
    return VIEWS[v] ? v : "welcome";
}

// ---------- History ----------
// Each in-site step is a history entry numbered 0, 1, 2...
// so browser back/forward can tell which way it went and play a sound.
var historyIndex = 0;

function go(view) {
    if (view === current) return;
    navCount++;
    historyIndex++;
    var url = view === "welcome" ? location.pathname + location.search : "#" + view;
    history.pushState({ index: historyIndex }, "", url);
    switchTo(view);
}

// Browser back/forward (and hand-edited URLs)
window.addEventListener("popstate", function (e) {
    var index = e.state && typeof e.state.index === "number" ? e.state.index : null;
    var view = viewFromUrl();

    if (index !== null && view !== current) {
        if (index < historyIndex) playSfx(view === "home" ? "home" : "back");
        else if (index > historyIndex) playSfx("forward");
    }
    if (index !== null) historyIndex = index;
    else history.replaceState({ index: ++historyIndex }, "", location.href); // typed-in URL
    switchTo(view);
});

// Number the entry the visitor landed on
history.replaceState({ index: 0 }, "", location.href);