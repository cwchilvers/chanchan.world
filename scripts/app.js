// ---------- Views ----------
var win = document.querySelector(".window");
var titleEl = document.querySelector(".window-title");
var backBtn = document.querySelector(".button-back");
var homeBtn = document.querySelector(".button-home");
var enterBtn = document.querySelector(".button-enter");

var VIEWS = {
    welcome: { title: "Welcome!" },
    home:    { title: "Home",  parent: "welcome" },
    music:   { title: "Music", parent: "home" },
    misc:         { title: "misc",   parent: "home" },
    email:        { title: "e-mail", parent: "home" },
    "email-sent": { title: "e-mail", parent: "home" },
    "where-im-meant-to-be": { title: "Where I'm Meant to Be", parent: "music" },
    worth:            { title: "worth",            parent: "music" },
    connection:       { title: "connection",       parent: "music" },
    "good-morning":   { title: "good.morning",     parent: "music" },
    "here-then-gone": { title: "here::then::gone", parent: "music" },
    "2-steps":        { title: "2:steps",          parent: "music" },
    "where-im-meant-to-be-info": { title: "song info", parent: "where-im-meant-to-be" },
    "here-then-gone-info": { title: "song info", parent: "here-then-gone" },
    "good-morning-info": { title: "song info", parent: "good-morning" },
    "connection-info": { title: "song info", parent: "connection" },
    "worth-info": { title: "song info", parent: "worth" },
    "where-im-meant-to-be-lyrics": { title: "lyrics", parent: "where-im-meant-to-be", scroll: true },
    "worth-lyrics": { title: "lyrics", parent: "worth", scroll: true },
    "connection-lyrics": { title: "lyrics", parent: "connection", scroll: true },
    "good-morning-lyrics": { title: "lyrics", parent: "good-morning", scroll: true },
    "here-then-gone-lyrics": { title: "lyrics", parent: "here-then-gone", scroll: true },
    "2-steps-lyrics": { title: "lyrics", parent: "2-steps", scroll: true },
    "2-steps-info":              { title: "song info", parent: "2-steps" }
};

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
    backBtn.disabled = (view === "welcome");
    homeBtn.disabled = (view === "welcome" || view === "home");
    current = view;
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
}

function go(view) {
    if (view === current) return;
    navCount++;
    location.hash = view === "welcome" ? "" : view; // hashchange calls switchTo
    if (view === "welcome") switchTo("welcome");     // empty hash may not fire
}

window.addEventListener("hashchange", function () {
    switchTo(location.hash.slice(1) || "welcome");
});

// ---------- Music ----------
var TRACK = "audio/music/good-morning-8bit.mp3";
var VOLUME = 1;
var ctx, gain, fallbackAudio, musicStarted = false;

// Remember mute choice between visits
var muted = false;
try { muted = localStorage.getItem("muted") === "1"; } catch (e) {}

async function startMusic() {
    if (musicStarted) return;
    musicStarted = true;
    try {
        // Web Audio: tighter looping
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        loadSfxBuffers();   // decode sound effects for low-latency playback
        await ctx.resume();
        var res = await fetch(TRACK);
        var buf = await ctx.decodeAudioData(await res.arrayBuffer());
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        gain = ctx.createGain();
        gain.gain.value = muted ? 0 : VOLUME;
        src.connect(gain).connect(ctx.destination);
        src.start();
    } catch (e) {
        // Fallback (e.g. opened via file://, where fetch is blocked)
        fallbackAudio = new Audio(TRACK);
        fallbackAudio.loop = true;
        fallbackAudio.volume = VOLUME;
        fallbackAudio.muted = muted;
        fallbackAudio.play().catch(function () {});
    }
}

// ---------- Mute (all sounds) ----------
var soundBtn = document.querySelector(".button-sound");
var soundIcon = soundBtn.querySelector("img");

function applyMute() {
    // background music (Web Audio)
    if (gain) gain.gain.setTargetAtTime(muted ? 0 : VOLUME, ctx.currentTime, 0.05);
    // every <audio>/<video> on the page, including the fallback player
    document.querySelectorAll("audio, video").forEach(function (m) { m.muted = muted; });
    if (fallbackAudio) fallbackAudio.muted = muted;

    // Icon shows "on" only if music is actually playing and not muted
    var on = musicStarted && !muted;
    soundIcon.src = on ? "images/sound-on.svg" : "images/sound-off.svg";
    soundBtn.setAttribute("aria-pressed", String(!on));
    soundBtn.setAttribute("aria-label", on ? "Mute sound" : "Turn sound on");
}

function setMuted(value) {
    muted = value;
    try { localStorage.setItem("muted", muted ? "1" : "0"); } catch (e) {}
    applyMute();
}

function toggleMute() {
    if (!musicStarted) {
        // Music never started (e.g. landed on #home directly): this click starts it
        setMuted(false);
        startMusic();
        applyMute();
        return;
    }
    setMuted(!muted);
}

// Any media that starts playing later also obeys the mute
document.addEventListener("play", function (e) { e.target.muted = muted; }, true);

soundBtn.addEventListener("click", toggleMute);
applyMute();

// ---------- Sound effects ----------
var SFX_VOLUME = 0.9;
var sfx = {
    home:    new Audio("audio/sfx/home.mp3"),
    forward: new Audio("audio/sfx/forward.mp3"),
    back:    new Audio("audio/sfx/back.mp3")
};
Object.keys(sfx).forEach(function (k) {
    sfx[k].preload = "auto";
    sfx[k].volume = SFX_VOLUME;
});

// Web Audio versions of the effects. Very short clips (forward.mp3 is
// 0.13s) can get dropped by some mobile browsers when played through
// <audio>, so effects go through the same Web Audio context as the music.
var sfxFiles = {};
Object.keys(sfx).forEach(function (k) {
    sfxFiles[k] = fetch(sfx[k].src)
        .then(function (r) { return r.arrayBuffer(); })
        .catch(function () { return null; });
});
var sfxBuffers = {}, sfxPlaying = {}, sfxGain = null;

function loadSfxBuffers() {
    sfxGain = ctx.createGain();
    sfxGain.gain.value = SFX_VOLUME;
    sfxGain.connect(ctx.destination);
    Object.keys(sfxFiles).forEach(function (k) {
        sfxFiles[k].then(function (data) {
            if (!data) return;
            return ctx.decodeAudioData(data.slice(0)).then(function (buf) {
                sfxBuffers[k] = buf;
            });
        }).catch(function () {});
    });
}

function playSfx(name) {
    // Same rule as the sound button: silent unless sound is on
    if (muted || !musicStarted) return;

    // Preferred: Web Audio
    if (ctx && sfxBuffers[name]) {
        if (sfxPlaying[name]) return;           // anti-spam
        var src = ctx.createBufferSource();
        src.buffer = sfxBuffers[name];
        src.connect(sfxGain);
        sfxPlaying[name] = true;
        src.onended = function () { sfxPlaying[name] = false; };
        src.start();
        return;
    }

    // Fallback: <audio> (e.g. before decoding finishes, or on file://)
    var a = sfx[name];
    if (!a) return;
    // Anti-spam: ignore if this sound is still playing
    if (!a.paused && !a.ended) return;
    a.currentTime = 0;
    a.muted = false;
    a.play().catch(function () {});
}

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

// Back goes to the view's parent (music -> home, home -> welcome)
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
        if (VIEWS[href.slice(1)] && href.slice(1) !== current) playSfx("forward");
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

// ---------- Email form ----------
// Sends in the background so the page (and music) never reloads
var emailForm = document.querySelector(".email-form");
var emailError = emailForm.querySelector(".email-error");
var emailButton = emailForm.querySelector("button[type=submit]");

emailForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    emailError.hidden = true;
    emailButton.disabled = true;
    emailButton.textContent = "Sending...";
    try {
        var res = await fetch(emailForm.action, {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: new FormData(emailForm)
        });
        var data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Send failed");
        emailForm.reset();
        go("email-sent");
    } catch (err) {
        emailError.textContent = "Couldn't send your message. Please try again.";
        emailError.hidden = false;
    } finally {
        emailButton.disabled = false;
        emailButton.textContent = "Send";
    }
});

// ---------- Initial view ----------
var start = location.hash.slice(1);
show(VIEWS[start] ? start : "welcome");