// ---------- Initial view ----------
var start = location.hash.slice(1);
show(VIEWS[start] ? start : "welcome");

// The pages are real HTML now, so on a direct visit (e.g. /#worth-lyrics)
// the browser jumps to that element. Undo the jump; views.js handles display.
window.addEventListener("load", function () {
    requestAnimationFrame(function () {
        window.scrollTo(0, 0);
        document.querySelector(".content").scrollTop = 0;
    });
});
