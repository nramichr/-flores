/*
  holidays/labor.js: the four days before the first Monday of September.
  Scene: a relaxed late-summer work party. A big slow sun, a pile of planks, a sawhorse where a kid hammers, a crate of
  toy blocks and a tower the kids stack, a kettle grill with a flickering flame and a watermelon beside it.
  The kids wear toy hard hats and tool belts. One stacks the tower block by block (when it is finished everyone cheers,
  then it tips over softly or the blocks are packed away one by one), one runs a plank over to the hammering kid, and
  one tosses beanbags high up onto the heatmap so gold and blue squares light up.
  Nothing repeats on a timer: every action is picked at random after a short random pause, and several run at once.
  Background: a few warm golden motes.
*/
PortfolioHoliday.define("labor", {
    label: "Labor Day",

    cells: ["#f5b930", "#2f7ad0", "#f28c28", "#44c0c9"],

    // The heatmap wears the colors too: cream, pale gold, teal, blue, orange and gold.
    heat: {
        light: ["#f6f3ea", "#ffe3a8", "#44c0c9", "#2f7ad0", "#f28c28", "#f5b930"],
        dark: ["#1b2431", "#5a4416", "#2aa3ad", "#2563b0", "#e07a1c", "#d9a012"]
    },

    glow: {
        light: ["rgba(245, 185, 48, .1)", "rgba(38, 132, 240, .06)", "rgba(242, 140, 40, .07)", "rgba(68, 192, 201, .07)"],
        dark: ["rgba(245, 185, 48, .13)", "rgba(38, 132, 240, .12)", "rgba(242, 140, 40, .1)", "rgba(68, 192, 201, .11)"]
    },

    // A few big, soft, warm motes of late-summer light, drifting slowly.
    ambient: {
        count: { divisor: 28000, min: 14, max: 26, mobileMin: 8, mobileMax: 14 },
        wind: .2,
        kinds: [
            { shape: "mote", weight: 4, size: [22, 46], speed: [5, 11], alpha: [.28, .5], sway: [5, 11], motion: "drift", depth: .25,
              colors: { light: ["#f5b930", "#f28c28", "#ffd77a"], dark: ["#ffd24a", "#ff9d4d", "#ffe3a0"] } },
            { shape: "mote", weight: 3, size: [10, 20], speed: [7, 13], alpha: [.45, .75], sway: [5, 10], motion: "drift", depth: .35,
              colors: { light: ["#f5b930", "#f28c28", "#44c0c9"], dark: ["#ffd24a", "#ff9d4d", "#7fe0e8"] } }
        ]
    },

    css: ".holiday-scene { --hs-wood: #c98c52; --hs-wood2: #dcae78; --hs-steel: #7a8696; }\n" +
        ":root[data-theme=\"dark\"] .holiday-scene { --hs-wood: #d89a60; --hs-wood2: #e8bd8a; --hs-steel: #94a3b5; }\n" +
        "@media (prefers-reduced-motion: no-preference) {\n" +
        "  .lab-spin { transform-box: fill-box; transform-origin: 50% 50%; animation: lab-spin 90s linear infinite; }\n" +
        "  @keyframes lab-spin { to { transform: rotate(360deg); } }\n" +
        "  .lab-smoke { transform-box: fill-box; transform-origin: 50% 100%; animation: lab-smoke 4.6s ease-out infinite; }\n" +
        "  @keyframes lab-smoke { 0% { opacity: 0; transform: translateY(0) scale(.6); } 22% { opacity: .5; } 100% { opacity: 0; transform: translate(3px, -17px) scale(1.8); } }\n" +
        "}",

    scene: function (kit) {
        var c = kit.c;
        var GOLD = "#f5b930", BLUE = "#2f7ad0", ORANGE = "#f28c28", TEAL = "#44c0c9";
        var HEAD = [GOLD, BLUE, ORANGE, TEAL];

        function blockArt(color) {
            return '<rect class="ln" style="fill:' + color + '" x="-5" y="-8.6" width="10" height="8.6" rx=".9"/>' +
                '<path class="ln-thin" style="stroke-opacity:.45" d="M-3.4 -6.2 L-1.2 -6.2"/>';
        }

        // ---- hard hats, tool belts and the plank (all drawn in the kid's own space, on top of the head and body) ----
        function hardHat(color) {
            return '<path class="ln" style="fill:' + color + '" d="M-7.9 13.2 Q-8.3 4.8 0 4.6 Q8.3 4.8 7.9 13.2 Z"/>' +
                '<path class="ln-thin" style="stroke-opacity:.5;stroke-width:.9" d="M0 5.2 L0 10.6"/>' +
                '<path class="ln" style="fill:' + color + '" d="M-9 11.6 L12 11.6 Q13 13 11.2 13.9 L-9 13.9 Z"/>' +
                '<path style="fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:1;stroke-linecap:round" d="M-5.4 9.2 Q-5 6.8 -2.8 6.2"/>';
        }
        function belt(pouch, tool) {
            return '<rect class="ln" style="fill:#8a5a35;stroke-width:.9" x="-6.7" y="33.4" width="13.4" height="3" rx=".8"/>' +
                '<rect class="ln" style="fill:' + GOLD + ';stroke-width:.7" x="-1.2" y="33.7" width="2.8" height="2.4" rx=".5"/>' +
                (tool || "") +
                '<path class="ln" style="fill:' + pouch + ';stroke-width:.9" d="M2.8 36.2 L7.2 36.2 L6.8 41.8 L3.2 41.8 Z"/>';
        }
        var screwdriver = '<rect class="ln" style="fill:' + ORANGE + ';stroke-width:.7" x="3.9" y="30.8" width="1.6" height="3.4" rx=".5"/>';
        var plankOnShoulder = '<g class="lab-carry"><g transform="rotate(-20 0 25)">' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-15" y="23" width="32" height="3.6" rx=".8"/>' +
            '<path class="ln-thin" style="stroke-opacity:.4;stroke-width:.8" d="M-11 24.8 L9 24.8"/></g></g>';

        // ---- what the kids hold (drawn in the arm's own space: +y runs out along the arm, past the hand) ----
        var heldBlock = '<rect class="ln lab-held-rect" style="fill:' + GOLD + '" x="-3.6" y="9.9" width="7.2" height="6.8" rx=".8"/>';
        var hammer = '<rect class="ln" style="fill:var(--hs-wood);stroke-width:.8" x="-.9" y="9.6" width="1.8" height="12" rx=".5"/>' +
            '<rect class="ln lab-hhead" style="fill:var(--hs-steel);stroke-width:.9" x="-3.8" y="20" width="7.6" height="3.6" rx=".8"/>';
        var beanbag = '<rect class="ln" style="fill:' + BLUE + '" x="-3.1" y="10.4" width="6.2" height="5.6" rx="2"/>' +
            '<path class="ln-thin" style="stroke-opacity:.5;stroke-width:.8" d="M-3.1 12.3 L3.1 12.3"/>';

        // ---- the sun: a big slow one behind everything on the left ----
        var rays = "";
        for (var r = 0; r < 12; r++) {
            var a = r * Math.PI / 6;
            rays += "M" + (Math.cos(a) * 12.6).toFixed(2) + " " + (Math.sin(a) * 12.6).toFixed(2) + " L" + (Math.cos(a) * 16.4).toFixed(2) + " " + (Math.sin(a) * 16.4).toFixed(2) + " ";
        }
        var sun =
            '<g class="lab-spin"><path style="fill:none;stroke:#f2a81d;stroke-width:1.8;stroke-linecap:round" d="' + rays + '"/></g>' +
            '<g class="a-pulse"><circle class="ln" style="fill:#ffd24a" r="10"/></g>' +
            '<path style="fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:1.4;stroke-linecap:round" d="M-6 -4.6 Q-4.6 -7.4 -1.6 -8"/>';

        // ---- plank pile ----
        var pile =
            '<rect class="ln" style="fill:var(--hs-wood)" x="-16" y="45.2" width="32" height="4.4" rx=".8"/>' +
            '<rect class="ln" style="fill:var(--hs-wood2)" x="-13" y="40.8" width="28" height="4.4" rx=".8"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-15" y="36.4" width="27" height="4.4" rx=".8"/>' +
            '<path class="ln-thin" style="stroke-opacity:.4;stroke-width:.8" d="M-11 47.4 L8 47.4 M-8 43 L10 43 M-10 38.6 L6 38.6"/>';

        // ---- sawhorse with a plank on it (the nails are revealed one by one as the kid hammers) ----
        var nails = "";
        for (var n = 0; n < 5; n++) { nails += '<circle class="ln-dot lab-nail" cx="' + (-9 + n * 3.2) + '" cy="35.4" r=".7" style="opacity:' + (n < 2 ? 1 : 0) + '"/>'; }
        var bench =
            '<path class="ln-thin" style="stroke-width:1.5" d="M-12 40.6 L-16 50 M-12 40.6 L-7 50 M12 40.6 L7 50 M12 40.6 L16 50"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-18" y="37.4" width="36" height="3.4" rx="1"/>' +
            '<rect class="ln" style="fill:var(--hs-wood2)" x="-15" y="33.6" width="30" height="3.8" rx=".8"/>' + nails;

        // ---- crate of blocks ----
        var crate =
            '<rect class="ln" style="fill:' + BLUE + '" x="-8.4" y="34.4" width="7.6" height="7.6" rx=".8"/>' +
            '<rect class="ln" style="fill:' + ORANGE + '" x="0" y="35.4" width="7.2" height="7" rx=".8" transform="rotate(8 3.6 38.9)"/>' +
            '<rect class="ln" style="fill:' + TEAL + '" x="-3.4" y="31.6" width="6.4" height="6.4" rx=".8" transform="rotate(-12 -.2 34.8)"/>' +
            '<rect class="ln" style="fill:var(--hs-wood)" x="-11" y="40" width="22" height="10" rx="1"/>' +
            '<path class="ln-thin" style="stroke-opacity:.5" d="M-11 43.4 L11 43.4 M-11 46.8 L11 46.8"/>';

        // ---- tower of blocks (kids add to it and take it down while the scene runs) ----
        function towerBlock(i, color, dx) {
            return '<g class="lab-block" data-color="' + color + '" transform="translate(' + (262 + dx) + ' ' + (50 - i * 8.6).toFixed(1) + ')"><g>' + blockArt(color) + '</g></g>';
        }
        var tower = '<g class="lab-tower" style="transform-box:view-box;transform-origin:262px 50px">' +
            towerBlock(0, BLUE, 0) + towerBlock(1, GOLD, .5) + towerBlock(2, ORANGE, -.4) + '</g>';

        // ---- kettle grill with a tiny flame, smoke and burgers ----
        function flame(x, s, delay) {
            return '<g transform="translate(' + x + ' 27.6) scale(' + s + ')"><g class="a-flicker">' +
                '<path class="ln-thin" style="fill:#ff8a3d;stroke-width:.8" d="M0 0 C-3.2 -1.2 -3.4 -5 -.4 -9 C-.2 -6.6 .8 -5.8 1.4 -7 C3.6 -4 3.2 -1 0 0 Z"/>' +
                '<path style="fill:#ffd24a" d="M0 -.2 C-1.4 -.8 -1.4 -3 0 -4.8 C1.4 -3 1.4 -.8 0 -.2 Z"/></g></g>';
        }
        var grill =
            '<path class="ln-thin" style="stroke-width:1.5" d="M-7 38 L-11 50 M7 38 L11 50 M0 40 L0 50"/>' +
            '<g class="lab-flame" style="transform-box:fill-box;transform-origin:50% 100%">' + flame(-5.6, 1, 0) + flame(0, 1.25, 0) + flame(5.6, .95, 0) + '</g>' +
            '<path class="ln" style="fill:var(--hs-steel)" d="M-13.5 29 Q-13.5 41.2 0 41.2 Q13.5 41.2 13.5 29 Z"/>' +
            '<rect class="ln" style="fill:#4f5a68" x="-15" y="27.2" width="30" height="2.8" rx="1.4"/>' +
            '<ellipse class="ln" style="fill:#8a4b2a;stroke-width:1" cx="-5.4" cy="26.2" rx="4.6" ry="1.7"/>' +
            '<ellipse class="ln" style="fill:#a65a31;stroke-width:1" cx="5.2" cy="26.4" rx="4.4" ry="1.7"/>' +
            '<circle class="lab-smoke" style="fill:#9aa5b1" cx="-3" cy="12" r="2.4"/><circle class="lab-smoke" style="fill:#9aa5b1;animation-delay:-1.6s" cx="3" cy="11" r="2"/>' +
            '<circle class="lab-smoke" style="fill:#9aa5b1;animation-delay:-3.1s" cx="0" cy="13" r="2.7"/>';

        // ---- watermelon ----
        var melon =
            '<ellipse class="ln" style="fill:#3f9b57" cx="0" cy="43.6" rx="8.6" ry="6.4"/>' +
            '<path class="ln-thin" style="stroke:#1f6b3a;stroke-width:.9" d="M-4 38 Q-6.2 43.6 -4 49.1 M0 37.3 Q-1.8 43.6 0 49.9 M4 38 Q6.2 43.6 4 49.1"/>' +
            '<path class="ln-thin" style="stroke-width:.9" d="M0 37.2 L1 35.4"/>';

        var inner =
            kit.at(32, 1, 1, '<g transform="translate(0 8)">' + sun + '</g>') +
            kit.sparkle(104, 4, .55, 1.2) + kit.sparkle(320, 2, .6, 3.4) +
            kit.at(42, 1, 1, pile) +
            kit.at(160, 1.04, 1, bench) +
            kit.at(198, 1.04, 1, crate) +
            tower +
            kit.at(372, 1.04, 1, melon) +
            kit.at(398, 1.08, 1, grill) +

            // B: carries planks on the shoulder
            kit.kid(80, { id: "B", dir: 1, coat: TEAL, pants: "#2f4b8f", skin: c.skin1, hat: plankOnShoulder + hardHat(ORANGE) + belt("#a8703f", screwdriver),
                front: { a: 50 }, back: { a: 30 }, bob: true, bobDelay: .6 }) +
            // C: hammers at the sawhorse
            kit.kid(130, { id: "C", dir: 1, coat: ORANGE, pants: "#5b6b8f", skin: c.skin3, hat: hardHat("#4aa3ff") + belt("#a8703f"),
                front: { a: 62, item: hammer }, back: { a: 36 }, stance: "wide" }) +
            // A: stacks the tower
            kit.kid(236, { id: "A", dir: 1, coat: BLUE, pants: "#c9a96b", skin: c.skin2, hat: hardHat(GOLD) + belt("#a8703f", screwdriver),
                front: { a: 70, item: heldBlock }, back: { a: 28 }, bob: true, bobDelay: 1.3 }) +
            // D: tosses beanbags onto the heatmap
            kit.kid(328, { id: "D", dir: -1, coat: GOLD, pants: "#2f4b8f", skin: c.skin4, hat: hardHat("#eef3fa") + belt("#a8703f"),
                front: { a: 70, item: beanbag }, back: { a: 34 }, stance: "wide" });

        return kit.svg(inner);
    },

    // Every action is picked at random after a short random pause, and several run at once.
    run: function (scene, kit, api) {
        var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
        if (!A || !B || !C || !D) { return null; }
        var all = [A, B, C, D];
        all.forEach(function (kid) { kid.base = kid.facing; });

        var NS = "http://www.w3.org/2000/svg";
        var COLORS = ["#f5b930", "#2f7ad0", "#f28c28", "#44c0c9"];
        var SPARK = '<path class="hs-spark" d="M0 -3 L.8 -.8 L3 0 L.8 .8 L0 3 L-.8 .8 L-3 0 L-.8 -.8 Z"/>';
        var TOWER_X = 262, CRATE_X = 198, STEP = 8.6, MAX_BLOCKS = 5;
        var layer = scene.querySelector(".lab-tower");
        var flames = scene.querySelector(".lab-flame");
        var nails = Array.prototype.slice.call(scene.querySelectorAll(".lab-nail"));
        var plank = B.el.querySelector(".lab-carry");
        var heldRect = A.el.querySelector(".lab-held-rect");
        var hammerArm = C.el.querySelector(".kid-arm-f"), hammerHead = C.el.querySelector(".lab-hhead");
        var blocks = [];
        Array.prototype.forEach.call(layer.querySelectorAll(".lab-block"), function (g) {
            blocks.push({ outer: g, inner: g.firstElementChild, color: g.getAttribute("data-color") });
        });
        var holding = true, heldColor = "#f5b930", carrying = true, nailCount = 2;

        function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
        function blockArt(color) {
            return '<rect class="ln" style="fill:' + color + '" x="-5" y="-4.3" width="10" height="8.6" rx=".9"/><path class="ln-thin" style="stroke-opacity:.45" d="M-3.4 -1.9 L-1.2 -1.9"/>';
        }
        function celebrate(kid) {
            kid.busy = true;
            var pick = Math.random();
            return (pick < .4 ? kid.hop(9, 520) : pick < .8 ? kid.cheer(1200) : kid.wave(1400)).then(function () { kid.busy = false; });
        }
        // Something good happened: a few of the kids who are free join in.
        function cheerSome(count, except) {
            var free = idle(all).filter(function (kid) { return kid !== except; });
            for (var i = 0; i < count && free.length; i++) {
                var kid = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                (function (k) { api.sleep(api.rand(60, 520)).then(function () { if (!k.busy) { return celebrate(k); } }); })(kid);
            }
        }
        function flare() {
            if (flames) { api.play(flames, [{ transform: "scaleY(1)" }, { transform: "scaleY(1.7) scaleX(1.1)", offset: .3 }, { transform: "scaleY(1)" }], { duration: 800, easing: "ease-out" }); }
        }

        // ---------------- the tower ----------------
        function addBlock(color) {
            var i = blocks.length;
            var outer = document.createElementNS(NS, "g");
            outer.setAttribute("class", "lab-block");
            outer.setAttribute("data-color", color);
            outer.setAttribute("transform", "translate(" + (TOWER_X + api.rand(-.7, .7)).toFixed(1) + " " + (50 - i * STEP).toFixed(1) + ")");
            var inner = document.createElementNS(NS, "g");
            inner.innerHTML = '<rect class="ln" style="fill:' + color + '" x="-5" y="-8.6" width="10" height="8.6" rx=".9"/><path class="ln-thin" style="stroke-opacity:.45" d="M-3.4 -6.2 L-1.2 -6.2"/>';
            outer.appendChild(inner);
            layer.appendChild(outer);
            var b = { outer: outer, inner: inner, color: color };
            blocks.push(b);
            return b;
        }
        function wobble(amount) {
            api.play(layer, [{ transform: "rotate(0deg)" }, { transform: "rotate(" + amount + "deg)", offset: .25 }, { transform: "rotate(" + (-amount * .7) + "deg)", offset: .55 },
                { transform: "rotate(" + (amount * .35) + "deg)", offset: .8 }, { transform: "rotate(0deg)" }], { duration: 800, easing: "ease-in-out" });
        }

        // Fetch a block from the crate, walk back and toss it up onto the tower.
        function stackOne() {
            A.busy = true;
            var color = api.pick(COLORS);
            var fetch = holding ? Promise.resolve() : A.run(212, { speed: 95 }).then(function () {
                heldColor = color;
                if (heldRect) { heldRect.style.fill = color; }
                holding = true;
                return A.scoop(750);
            });
            return fetch.then(function () { return A.run(A.home, { speed: 95 }); }).then(function () {
                return A.face(1);
            }).then(function () {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = A.throwBall({ ms: 800, onRelease: release });
                return released.then(function () {
                    holding = false;
                    var placed = heldColor;
                    var hand = A.point("hand");
                    var topY = 50 - blocks.length * STEP - STEP / 2;
                    var landed = api.fly({ from: [hand.x, hand.y], to: [TOWER_X, topY - 3], lift: 9, ms: 420, html: blockArt(placed), spin: api.rand(-40, 40) }).then(function () {
                        var b = addBlock(placed);
                        api.animate(b.inner, [{ transform: "translateY(-3px) scale(.95,1.1)" }, { transform: "scale(1.1,.86)", offset: .45 }, { transform: "none" }], { duration: 380, easing: "ease-out" });
                        api.puff(TOWER_X, 49, { grow: 1.7, ms: 420 });
                        api.burst(TOWER_X, 49, { n: 3, colors: ["#e8c79a", "#d9b27a"], speed: [14, 30], gravity: 70, ms: 420, angle: [-170, -10], size: [.8, 1.3] });
                        wobble(blocks.length > 3 ? 1.5 : .8);
                    });
                    return swing.then(function () { return landed; });
                });
            }).then(function () {
                if (blocks.length >= MAX_BLOCKS) { return finishTower(); }
                return api.chance(.35) ? A.hop(7, 440) : null;
            }).then(function () { return A.face(A.base); }).then(function () { A.busy = false; });
        }

        // The tower is done: confetti and cheers, then it tips over softly or is packed away block by block.
        function finishTower() {
            api.burst(TOWER_X, 50 - blocks.length * STEP - 4, { n: 18, colors: COLORS, speed: [26, 70], gravity: 95, ms: 1100, size: [1, 1.9] });
            cheerSome(3, A);
            return A.cheer(1300).then(function () { return api.sleep(api.rand(500, 1300)); }).then(function () {
                return api.chance(.5) ? tipOver() : packAway();
            });
        }
        function tipOver() {
            var keep = api.chance(.5) ? 1 : 2;
            return api.animate(layer, [{ transform: "rotate(0deg)" }, { transform: "rotate(2.6deg)", offset: .2 }, { transform: "rotate(-1.4deg)", offset: .45 },
                { transform: "rotate(3.4deg)", offset: .72 }, { transform: "rotate(0deg)" }], { duration: 1000, easing: "ease-in-out" }).then(function () {
                var falling = blocks.splice(keep, blocks.length - keep);
                idle(all).forEach(function (kid) { if (api.chance(.6)) { kid.busy = true; kid.flinch().then(function () { kid.busy = false; }); } });
                var done = falling.map(function (b, k) {
                    var i = keep + k, dx = 9 + k * 7 + api.rand(0, 6), dy = i * STEP, rot = api.rand(25, 80) * (api.chance(.5) ? 1 : -1);
                    return api.animate(b.inner, [{ transform: "translate(0px,0px) rotate(0deg)" },
                        { transform: "translate(" + (dx * .55).toFixed(1) + "px,-3px) rotate(" + (rot * .5).toFixed(0) + "deg)", offset: .4, easing: "ease-in" },
                        { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) rotate(" + rot.toFixed(0) + "deg)" }],
                        { duration: 650 + k * 80, delay: k * 90, easing: "ease-out", fill: "forwards" }).then(function () {
                        api.puff(TOWER_X + dx, 49, { grow: 1.6, ms: 420 });
                    });
                });
                return Promise.all(done).then(function () { return api.sleep(900); }).then(function () {
                    falling.forEach(function (b) { api.animate(b.inner, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).then(function () { if (b.outer.parentNode) { b.outer.parentNode.removeChild(b.outer); } }); });
                    return api.sleep(520);
                });
            });
        }
        function packAway() {
            var pending = [];
            var chain = Promise.resolve();
            var count = blocks.length;
            for (var k = 0; k < count; k++) {
                chain = chain.then(function () {
                    var b = blocks.pop();
                    var y = 50 - blocks.length * STEP - STEP / 2;
                    b.outer.parentNode.removeChild(b.outer);
                    pending.push(api.fly({ from: [TOWER_X, y], to: [CRATE_X, 38], lift: 18, ms: 520, html: blockArt(b.color), spin: api.rand(-240, 240) }).then(function () {
                        api.puff(CRATE_X, 36, { grow: 1.5, ms: 380 });
                    }));
                    return api.sleep(api.rand(210, 320));
                });
            }
            return chain.then(function () { return Promise.all(pending); }).then(function () { return A.hop(8, 480); });
        }

        // ---------------- planks and hammering ----------------
        // B fetches a plank from the pile, runs it over to C, and C gets a new plank to nail.
        function carry() {
            B.busy = true;
            var fetch = carrying ? Promise.resolve() : B.run(64, { speed: 100 }).then(function () { return B.scoop(800); }).then(function () {
                carrying = true;
                if (plank) { api.animate(plank, [{ opacity: 0, transform: "translateY(-3px)" }, { opacity: 1, transform: "none" }], { duration: 240 }); plank.style.opacity = "1"; }
            });
            return fetch.then(function () { return B.run(api.rand(94, 104), { speed: api.rand(95, 118) }); }).then(function () {
                carrying = false;
                if (plank) { plank.style.opacity = "0"; }
                api.puff(B.x + 12, 44, { grow: 1.8, ms: 420 });
                nails.forEach(function (n, i) { n.style.opacity = i < 1 ? "1" : "0"; });
                nailCount = 1;
                if (!C.busy) { C.busy = true; C.hop(8, 460).then(function () { C.busy = false; }); }
                return api.chance(.5) ? B.cheer(1100) : B.hop(8, 460);
            }).then(function () { return B.run(B.home, { speed: api.rand(80, 100) }); })
              .then(function () { return B.face(B.base); })
              .then(function () { B.busy = false; });
        }

        // C taps the plank a few times with the hammer; each tap sparks and shows a new nail.
        function hammerTaps() {
            C.busy = true;
            var taps = Math.round(api.rand(3, 6)), done = 0;
            function tap() {
                if (done >= taps) { return Promise.resolve(); }
                done++;
                var swing = api.animate(hammerArm, [{ transform: "rotate(0deg)" }, { transform: "rotate(-46deg)", offset: .4 }, { transform: "rotate(4deg)", offset: .62 },
                    { transform: "rotate(-7deg)", offset: .75 }, { transform: "rotate(0deg)" }], { duration: 470, easing: "ease-in-out" });
                api.sleep(285).then(function () {
                    var r = hammerHead.getBoundingClientRect();
                    var p = api.toScene(r.left + r.width / 2, r.top + r.height / 2);
                    api.puff(p.x, p.y + 1, { html: SPARK, ms: 280, grow: 1.9 });
                    api.burst(p.x, p.y + 1, { n: 3, html: '<g transform="scale(.5)">' + SPARK + '</g>', speed: [14, 34], gravity: 60, ms: 380, angle: [-160, -20] });
                    if (nailCount < nails.length) { nails[nailCount].style.opacity = "1"; nailCount++; }
                });
                return swing.then(function () { return api.sleep(api.rand(40, 170)); }).then(tap);
            }
            return tap().then(function () { return api.chance(.4) ? C.hop(7, 440) : null; }).then(function () { C.busy = false; });
        }

        // ---------------- the beanbag tosser ----------------
        function toss(kid) {
            var box = api.heat();
            if (!box || kid.busy) { return Promise.resolve(); }
            kid.busy = true;
            var lo = Math.max(18, box.left + 14), hi = Math.min(402, box.right - 14);
            var landX = api.rand(lo, hi);
            if (Math.abs(landX - kid.x) < 26) { landX = kid.x - 50; }
            return kid.face(landX > kid.x ? 1 : -1).then(function () {
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = kid.throwBall({ ms: 950, onRelease: release });
                return released.then(function () {
                    var hand = kid.point("hand");
                    var to = [landX, box.top + api.rand(8, 26)];
                    var bagColor = api.pick(["#2f7ad0", "#f5b930"]);
                    var bag = '<rect class="ln" style="fill:' + bagColor + '" x="-3.1" y="-2.8" width="6.2" height="5.6" rx="2"/>';
                    var landed = api.fly({ from: [hand.x, hand.y], to: to, lift: 32, ms: 1000 + Math.abs(landX - hand.x) * 1.8, html: bag, spin: 720 }).then(function () {
                        api.puff(to[0], to[1] - 2, { grow: 2.4 });
                        api.burst(to[0], to[1] - 2, { n: 14, colors: COLORS, speed: [30, 70], gravity: 110, ms: 900, size: [.9, 1.7] });
                        api.flash(to[0], to[1], { color: api.pick(["#f5b930", "#2f7ad0", "#f28c28"]), radius: 100, peak: .9, ms: 1300 });
                        api.sleep(200).then(function () { api.flash(to[0], to[1], { color: api.pick(["#44c0c9", "#f5b930", "#2f7ad0"]), radius: 150, peak: .55, ms: 1300, spread: 5 }); });
                        flare();
                        cheerSome(api.chance(.5) ? 2 : 1, kid);
                    });
                    return swing.then(function () { return landed; });
                });
            }).then(function () { return api.chance(.6) ? kid.hop(8, 460) : null; })
              .then(function () { return api.sleep(api.rand(120, 400)); })
              .then(function () { return kid.scoop(800); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        // A dash out and back along D's side of the yard.
        function sprint(kid, span) {
            kid.busy = true;
            var far = (kid.x - span[0] > span[1] - kid.x) ? span[0] : span[1];
            return kid.run(far, { speed: api.rand(85, 110) }).then(function () {
                return api.chance(.6) ? kid.cheer(1100) : kid.hop(8, 460);
            }).then(function () { return kid.run(kid.home, { speed: api.rand(85, 110) }); })
              .then(function () { return kid.face(kid.base); })
              .then(function () { kid.busy = false; });
        }

        return api.loop(function () {
            var roll = Math.random();
            if (roll < .3) {
                if (!A.busy) { return stackOne(); }
            } else if (roll < .46) {
                if (!B.busy) { return carry(); }
            } else if (roll < .62) {
                if (!C.busy) { return hammerTaps(); }
            } else if (roll < .76) {
                if (!D.busy) { return toss(D); }
            } else if (roll < .86) {
                if (!D.busy) { return sprint(D, [304, 362]); }
            } else if (roll < .95) {
                var rest = idle(all);
                if (rest.length) { return celebrate(api.pick(rest)); }
            }
            return null;
        }, [650, 1700]);
    }
});
