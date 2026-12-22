// Enter, Home and Back buttons, and sounds for link clicks.

var enterBtn = document.querySelector(".button-enter");

// ---------- Buttons ----------
enterBtn.addEventListener("click", function () {
    startMusic();   // must run inside the click for autoplay rules
    applyMute();
    playSfx("home");
    go("home");
});

homeBtn.addEventListener("click", function () {
    playSfx("home");
    go("home");
});

// Back goes to the view's parent (releases -> home, home -> welcome)
backBtn.addEventListener("click", function () {
    var parent = VIEWS[current] && VIEWS[current].parent;
    if (!parent) return;
    playSfx("back");
    go(parent);
});

// Links: in-site pages and external links play "forward"
document.addEventListener("click", function (e) {
    var link = e.target.closest("a[href]");
    if (!link) return;
    var href = link.getAttribute("href");

    if (href.charAt(0) === "#") {
        var view = href.slice(1);
        if (!VIEWS[view]) return;
        // Handle in-site links ourselves so each step gets a numbered
        // history entry (needed for browser back/forward sounds)
        e.preventDefault();
        if (view !== current) {
            playSfx("forward");
            go(view);
        }
        return;
    }

    // External link
    playSfx("forward");
    var newTab = link.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0;
    if (!newTab && !muted && musicStarted) {
        // Give the sound a moment before leaving the page
        e.preventDefault();
        setTimeout(function () { location.href = link.href; }, 150);
    }
});
