// Player for Traditional Works on the misc page.
// Each piece has its own play/pause button; the player below shows the
// loaded piece. While a piece plays, the background music is silenced;
// it comes back when the piece is paused, ends, or the visitor leaves misc.

var workPlayer = document.querySelector(".work-player");
var workAudio = document.querySelector(".work-audio");
var workPlayBtn = document.querySelector(".work-play");
var workSeek = document.querySelector(".work-seek");
var workTime = document.querySelector(".work-time");
var workNow = document.querySelector(".work-now");
var workItems = document.querySelectorAll(".work");
var seeking = false;

function formatTime(s) {
    if (!isFinite(s)) s = 0;
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return m + ":" + (sec < 10 ? "0" : "") + sec;
}

function updateTime() {
    workTime.textContent = formatTime(workAudio.currentTime) + " / " + formatTime(workAudio.duration);
    if (!seeking) workSeek.value = workAudio.currentTime;
}

// Show play/pause on the player button and on the loaded piece's button
function updateButtons() {
    var playing = !workAudio.paused;
    workPlayBtn.classList.toggle("is-playing", playing);   // icons drawn in misc.css
    workPlayBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    workItems.forEach(function (item) {
        var btn = item.querySelector(".work-toggle");
        var on = playing && item.classList.contains("is-selected");
        btn.classList.toggle("is-playing", on);   // icon drawn in misc.css
        btn.setAttribute("aria-label", (on ? "Pause " : "Play ") + item.dataset.title);
    });
}

function loadWork(item) {
    workItems.forEach(function (i) { i.classList.toggle("is-selected", i === item); });
    workNow.textContent = item.dataset.title;
    // First pick: leave the empty "-:--" state
    workPlayer.classList.remove("is-empty");
    workPlayBtn.disabled = false;
    workSeek.disabled = false;
    if (workAudio.getAttribute("src") !== item.dataset.src) {
        workAudio.src = item.dataset.src;
        workSeek.value = 0;
    }
}

workItems.forEach(function (item) {
    item.querySelector(".work-toggle").addEventListener("click", function () {
        if (item.classList.contains("is-selected") && !workAudio.paused) {
            workAudio.pause();
        } else {
            loadWork(item);
            workAudio.play().catch(function () {});
        }
    });
});

workPlayBtn.addEventListener("click", function () {
    if (!workAudio.getAttribute("src")) return;
    if (workAudio.paused) workAudio.play().catch(function () {});
    else workAudio.pause();
});

workSeek.addEventListener("input", function () {
    seeking = true;
    workTime.textContent = formatTime(workSeek.value) + " / " + formatTime(workAudio.duration);
});
workSeek.addEventListener("change", function () {
    workAudio.currentTime = Number(workSeek.value);
    seeking = false;
});

workAudio.addEventListener("loadedmetadata", function () {
    workSeek.max = workAudio.duration;
    updateTime();
});
workAudio.addEventListener("timeupdate", updateTime);

workAudio.addEventListener("play", function () {
    updateButtons();
    silenceMusic(true);
});
workAudio.addEventListener("pause", function () {
    updateButtons();
    silenceMusic(false);
});
workAudio.addEventListener("ended", function () {
    workAudio.currentTime = 0;
    updateButtons();
    silenceMusic(false);
});
// File missing or unplayable: don't leave the music silenced
workAudio.addEventListener("error", function () {
    updateButtons();
    silenceMusic(false);
});

// ---------- Player window ----------
// Shown under the main window on the misc page only
var playerWin = document.querySelector(".player-window");

document.addEventListener("viewchange", function (e) {
    var onMisc = e.detail === "misc";
    if (!onMisc && !workAudio.paused) workAudio.pause();   // leaving misc stops the piece
    playerWin.classList.remove("is-closing");
    playerWin.hidden = !onMisc;                             // unhiding replays the open animation
});

// Close together with the main window when leaving the page
new MutationObserver(function () {
    if (win.classList.contains("is-closing") && !playerWin.hidden) {
        playerWin.classList.add("is-closing");
    }
}).observe(win, { attributes: true, attributeFilter: ["class"] });
