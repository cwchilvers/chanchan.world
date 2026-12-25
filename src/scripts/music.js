// Background music and the sound (mute) button.

// ---------- Music ----------
var TRACK = "audio/music/good-morning-8bit.mp3";
var VOLUME = 1;
var ctx, gain, fallbackAudio, musicStarted = false;
var musicSilenced = false; // true while a Traditional Works piece plays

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
    var silent = muted || musicSilenced;
    if (gain) gain.gain.setTargetAtTime(silent ? 0 : VOLUME, ctx.currentTime, 0.05);
    // every <audio>/<video> on the page, except players with their own
    // controls (data-own-volume), like the Traditional Works player
    document.querySelectorAll("audio:not([data-own-volume]), video").forEach(function (m) { m.muted = muted; });
    if (fallbackAudio) fallbackAudio.muted = silent;

    // Icon shows "on" only if music is actually playing and not muted
    var on = musicStarted && !muted;
    soundIcon.src = on ? "images/icons/sound-on.svg" : "images/icons/sound-off.svg";
    soundBtn.setAttribute("aria-pressed", String(!on));
    soundBtn.setAttribute("aria-label", on ? "Mute sound" : "Turn sound on");
}

// Silence/restore the background music without touching the mute setting
function silenceMusic(on) {
    musicSilenced = on;
    applyMute();
}

function setMuted(value) {
    muted = value;
    // Muting also stops a Traditional Works piece that's playing
    if (muted && typeof workAudio !== "undefined" && !workAudio.paused) workAudio.pause();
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
document.addEventListener("play", function (e) {
    if (!e.target.hasAttribute("data-own-volume")) e.target.muted = muted;
}, true);

soundBtn.addEventListener("click", toggleMute);
applyMute();
