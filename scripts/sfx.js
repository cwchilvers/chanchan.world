// Sound effects: home, forward, back.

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
