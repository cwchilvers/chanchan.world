var getUrlParameter = function getUrlParameter(sParam) {
    var sPageURL = decodeURIComponent(window.location.search.substring(1)),
        sURLVariables = sPageURL.split('&'),
        sParameterName,
        i;

    for (i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i].split('=');

        if (sParameterName[0] === sParam) {
            return sParameterName[1] === undefined ? true : sParameterName[1];
        }
    }
};

var field = document.getElementById("stars");
var f = field.getContext("2d");

var stars = {};
var starIndex = 0;
var numStars = 0;
var acceleration = 1;
var starsToDraw = (field.width * field.height) / 200;

if (getUrlParameter("stars")) {
    starsToDraw = getUrlParameter("stars");
}

if (getUrlParameter("accel")) {
    acceleration = getUrlParameter("accel");
}

function Star() {
    this.X = field.width / 2;
    this.Y = field.height / 2;

    this.SX = Math.random() * 10 - 5;
    this.SY = Math.random() * 10 - 5;

    var start = 0;

    if (field.width > field.height)
        start = field.width;
    else
        start = field.height;

    this.X += this.SX * start / 10;
    this.Y += this.SY * start / 10;

    this.W = 2;
    this.H = 2;

    this.age = 0;
    this.dies = 500;

    starIndex++;
    stars[starIndex] = this;

    this.ID = starIndex;
    this.C = "white";
}

Star.prototype.Draw = function () {
    this.X += this.SX;
    this.Y += this.SY

    this.SX += this.SX / (50 / acceleration);
    this.SY += this.SY / (50 / acceleration);

    this.age++;

    if (this.age == Math.floor(50 / acceleration) | this.age == Math.floor(150 / acceleration) | this.age == Math.floor(300 / acceleration)) {
        this.W++;
        this.H++;
    }

    if (this.X + this.W < -MAX_SHIFT | this.X > field.width + MAX_SHIFT |
        this.Y + this.H < -MAX_SHIFT | this.Y > field.height + MAX_SHIFT)
        {
            delete stars[this.ID];
            numStars--;
        }

    f.fillStyle = this.C;
    f.fillRect(this.X, this.Y, this.W, this.H);
}

field.width = window.innerWidth;
field.height = window.innerHeight;

// Steering: starfield shifts opposite to the mouse, eased
var MAX_SHIFT = 150;   // px at the screen edge
var EASE = 0.08;      // 0-1, lower = floatier
var targetX = 0, targetY = 0, offX = 0, offY = 0;
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
    window.addEventListener("pointermove", function (e) {
        var nx = (e.clientX / window.innerWidth) * 2 - 1;  // -1..1
        var ny = (e.clientY / window.innerHeight) * 2 - 1;
        targetX = -nx * MAX_SHIFT;
        targetY = -ny * MAX_SHIFT;
    });
    document.addEventListener("mouseleave", function () {
        targetX = 0;
        targetY = 0;
    });
}

function draw() {
    if (field.width != window.innerWidth)
        field.width = window.innerWidth;
    if (field.height != window.innerHeight)
        field.height = window.innerHeight;

    offX += (targetX - offX) * EASE;
    offY += (targetY - offY) * EASE;

    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, field.width, field.height);
    f.setTransform(1, 0, 0, 1, offX, offY);

    for (var i = numStars; i < starsToDraw; i++) {
        new Star();
        numStars++;
    }

    for (var star in stars) {
        stars[star].Draw();
    }
}

setInterval(draw, 40);