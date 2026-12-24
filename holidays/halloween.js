/*
  holidays/halloween.js: October 17 to 31.
  Scene: trick-or-treat night. A little house at each end with a glowing window, a door and a jack-o'-lantern, a bare tree
  with a hanging lantern and a sleepy bat, and a friendly ghost floating in the middle. Four kids in original costumes
  (ghost sheet, witch, wizard, pumpkin) run from door to door, knock, collect candy, duck when a bat swoops over, get
  startled by the ghost, hop for joy, and toss candy high so it lands on the heatmap and lights up orange, purple and green squares.
  Nothing repeats on a timer: every action is picked at random and several overlap.
  Background: a few slow bats and drifting orange and purple specks.
*/
(function () {
    var NS = "http://www.w3.org/2000/svg";

    // Each kid's candy color doubles as the color its candy lights up on the heatmap.
    var TINT = { A: "#8b5cf6", B: "#84cc16", C: "#ff8a1f", D: "#8b5cf6" };
    var MIX = ["#8b5cf6", "#84cc16", "#ff8a1f"];

    // A wrapped candy, drawn around 0,0 (long way along x).
    function candy(color) {
        return '<path class="ln-thin" style="fill:' + color + ';stroke-width:.8" d="M-2.6 0 L-5.8 -2.4 L-5.8 2.4 Z M2.6 0 L5.8 -2.4 L5.8 2.4 Z"/>' +
            '<ellipse class="ln" style="fill:' + color + ';stroke-width:1.1" rx="3.2" ry="2.3"/>' +
            '<path class="ln-thin" style="stroke:#fff;stroke-width:.8;opacity:.85" d="M-1.3 -1.3 L-.2 1.4"/>';
    }
    // The candy a kid holds: out at the end of the arm.
    function heldCandy(color) { return '<g transform="translate(0 13.4)">' + candy(color) + "</g>"; }

    // A jack-o'-lantern standing on y = 50 around x = 0. The face glows and flickers.
    function jackOLantern() {
        return '<g class="a-blink"><ellipse cx="0" cy="43.5" rx="11" ry="9.4" fill="#ffcf4a" opacity=".3"/></g>' +
            '<ellipse class="ln" style="fill:#ff8a1f" cx="0" cy="43.6" rx="7.8" ry="6.4"/>' +
            '<path class="ln-thin" style="stroke-width:.8" d="M-3.2 37.6 Q-5.8 43.6 -3.2 49.4 M3.2 37.6 Q5.8 43.6 3.2 49.4"/>' +
            '<path class="ln" style="fill:#4caf50;stroke-width:1.1" d="M-1.2 37.6 L-.8 34.4 L1.7 34.6 L1.3 37.8 Z"/>' +
            '<g class="a-flicker"><path class="ln-thin" style="fill:#ffe27a;stroke-width:.6" d="M-4.8 42.2 L-1.8 42.2 L-3.3 39.4 Z M1.8 42.2 L4.8 42.2 L3.3 39.4 Z"/>' +
            '<path class="ln-thin" style="fill:#ffe27a;stroke-width:.6" d="M-4.8 44.8 L-3.2 46.4 L-1.6 45 L0 46.6 L1.6 45 L3.2 46.4 L4.8 44.8 L4 47.8 Q0 49.6 -4 47.8 Z"/></g>';
    }

    // A small house, drawn around x = 0 with its feet on y = 50. The door is on the right (placed mirrored for the other house).
    function house(o) {
        var side = o.side;
        return (o.chimney ? '<rect class="ln" style="fill:' + o.trim + '" x="7" y="11" width="6.4" height="13"/><rect class="ln" style="fill:' + o.trim + '" x="6" y="9.4" width="8.4" height="2.8" rx=".6"/>' : "") +
            '<rect class="ln" style="fill:' + o.wall + '" x="-16" y="26" width="32" height="24" rx=".8"/>' +
            '<path class="ln-thin" d="M-16 45.4 L16 45.4"/>' +
            '<path class="ln" style="fill:' + o.roof + '" d="M-21.5 27.6 L0 6.8 L21.5 27.6 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-12.5 24.6 L0 12.6 L12.5 24.6"/>' +
            // attic window and the big window, both glowing
            '<g class="a-blink"><circle cx="0" cy="19.4" r="5.4" fill="#ffd45a" opacity=".28"/></g>' +
            '<circle class="ln" style="fill:#ffe27a" cx="0" cy="19.4" r="3.1"/><path class="ln-thin" style="stroke-width:.7" d="M-3.1 19.4 L3.1 19.4 M0 16.3 L0 22.5"/>' +
            '<g class="a-blink"><rect x="-15" y="28" width="14" height="14" rx="3" fill="#ffd45a" opacity=".3"/></g>' +
            '<rect class="ln" style="fill:#ffe27a" x="-12.4" y="30" width="9.4" height="9" rx=".8"/>' +
            '<path class="ln-thin" style="stroke-width:.8" d="M-7.7 30 L-7.7 39 M-12.4 34.5 L-3 34.5"/>' +
            // doorway: the lit hall behind the door, and the glow that spills out when the door opens
            '<g class="hw-light-' + side + '" style="opacity:0"><ellipse cx="8" cy="42" rx="14" ry="16" fill="#ffd45a" opacity=".34"/>' +
            '<path d="M4.6 50 L11.4 50 L22 53.6 L-4 53.6 Z" fill="#ffd45a" opacity=".34"/></g>' +
            '<path class="ln-thin" style="fill:#ffe9a6" d="M4.6 50 L4.6 38 Q4.6 34.2 8 34.2 Q11.4 34.2 11.4 38 L11.4 50 Z"/>' +
            '<g class="hw-door hw-door-' + side + '"><path class="ln" style="fill:#a0693d" d="M4 50 L4 38 Q4 33.6 8 33.6 Q12 33.6 12 38 L12 50 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M8 34.2 L8 50 M4.4 42 L11.6 42"/><circle cx="10.2" cy="44" r=".95" fill="#ffd24a" stroke="#1f2933" stroke-width=".4"/></g>' +
            '<g transform="translate(-9.6 0)">' + jackOLantern() + "</g>";
    }

    // A friendly ghost drawn around 0,0 (about 26 tall).
    function ghostArt() {
        return '<ellipse class="ln" style="fill:#f1ecff" cx="-10.4" cy="1.6" rx="3.4" ry="1.9" transform="rotate(-28 -10.4 1.6)"/>' +
            '<ellipse class="ln" style="fill:#f1ecff" cx="10.4" cy="1.6" rx="3.4" ry="1.9" transform="rotate(28 10.4 1.6)"/>' +
            '<path class="ln" style="fill:#f1ecff" d="M-9 11.6 L-9 -2 Q-9 -12.6 0 -12.6 Q9 -12.6 9 -2 L9 11.6 ' +
            'Q6.75 15.2 4.5 11.6 Q2.25 8.2 0 11.6 Q-2.25 15.2 -4.5 11.6 Q-6.75 8.2 -9 11.6 Z"/>' +
            '<ellipse class="ln-dot" cx="-3.2" cy="-4.6" rx="1.3" ry="1.9"/><ellipse class="ln-dot" cx="3.2" cy="-4.6" rx="1.3" ry="1.9"/>' +
            '<path class="ln-thin" style="stroke-width:1.1" d="M-2.4 .2 Q0 2.8 2.4 .2"/>' +
            '<circle cx="-6.2" cy="-.4" r="1.5" fill="#ff8fa3" opacity=".6"/><circle cx="6.2" cy="-.4" r="1.5" fill="#ff8fa3" opacity=".6"/>';
    }

    // The bat that swoops (flies by itself, wings flapping), facing the camera, drawn around 0,0.
    function batArt() {
        var wing = '<path class="ln" style="fill:var(--hs-bat)" d="M0 0 Q4.4 -9.6 14 -7.4 Q12.2 -5 12.4 -2.8 Q9.8 -4.3 7.8 -1.8 Q6 -3.4 4 0 Z"/>';
        return '<g transform="scale(1.2)">' +
            '<g transform="translate(1.8 -.8)"><g class="hw-wing">' + wing + '</g></g>' +
            '<g transform="translate(-1.8 -.8) scale(-1 1)"><g class="hw-wing">' + wing + '</g></g>' +
            '<ellipse class="ln" style="fill:var(--hs-bat)" cx="0" cy="0" rx="3" ry="3.5"/>' +
            '<path class="ln" style="fill:var(--hs-bat)" d="M-2.4 -2.4 L-2.9 -6.2 L-.6 -3.3 Z M2.4 -2.4 L2.9 -6.2 L.6 -3.3 Z"/>' +
            '<circle fill="#ffe27a" cx="-1.2" cy="-.6" r=".75"/><circle fill="#ffe27a" cx="1.2" cy="-.6" r=".75"/></g>';
    }

    // Costumes (drawn over the kid, see the hat option of kit.kid).
    function sheetCostume() {
        return '<path class="ln" style="fill:#f6f3ff" d="M-11.8 41 C-11.2 33 -10.8 27 -10.8 19 C-10.8 9.4 -6 5.2 0 5.2 C6 5.2 10.8 9.4 10.8 19 C10.8 27 11.2 33 11.8 41 ' +
            'Q9.8 44.2 7.9 41 Q5.9 38 3.9 41 Q2 44.2 0 41 Q-2 38 -3.9 41 Q-5.9 44.2 -7.9 41 Q-9.8 38 -11.8 41 Z"/>' +
            '<path class="ln-thin" style="stroke-width:.7" d="M-6.4 27 Q-5.4 32 -6.6 38"/>' +
            '<ellipse class="ln-dot" cx="1.6" cy="14" rx="1.3" ry="1.9"/><ellipse class="ln-dot" cx="5.8" cy="14" rx="1.3" ry="1.9"/>' +
            '<ellipse class="ln-dot" cx="3.8" cy="19.8" rx="1.3" ry="1.7"/>';
    }
    function witchHat() {
        return '<path class="ln-thin" style="fill:#7fd13b;stroke-width:.9" d="M-6.4 14.6 Q-10.8 19.6 -9.2 28.4 Q-6.6 25 -5.8 19.4 Z"/>' +
            '<path class="ln-thin" style="fill:#7fd13b" d="M-7.1 13.6 Q-7.1 9.4 0 9.8 Q7.1 9.4 7.1 13.6 Q3.2 11.6 0 12.2 Q-3.2 11.6 -7.1 13.6 Z"/>' +
            '<ellipse class="ln" style="fill:#5b3a9a" cx=".6" cy="9.6" rx="11.4" ry="2.6"/>' +
            '<path class="ln" style="fill:#5b3a9a" d="M-6 9.6 C-5.2 6.2 -3.2 3.8 0 2.4 C1.8 1.6 3.8 1.4 5.2 2.8 C3.8 2.7 2.9 3.3 2.7 4.8 C4 6.2 5.4 7.8 6.2 9.6 Z"/>' +
            '<path class="ln-thin" style="fill:#ffb81c" d="M-5.4 8.2 Q.4 9.8 5.7 8.2 L6.1 9.8 Q.4 11.2 -5.8 9.8 Z"/>';
    }
    function wizardHat() {
        return '<path class="ln-thin" style="fill:#3a2a22" d="M-7.1 13.6 Q-7.1 9.8 0 10 Q7.1 9.8 7.1 13.6 Q3.2 11.8 0 12.4 Q-3.2 11.8 -7.1 13.6 Z"/>' +
            '<ellipse class="ln" style="fill:#3b4fb8" cx="-.2" cy="9.8" rx="11.2" ry="2.5"/>' +
            '<path class="ln" style="fill:#3b4fb8" d="M-6.2 9.8 C-5.6 6.6 -3.6 4.2 -.8 2.6 C.6 1.8 2 1.4 3.6 1.8 C2.6 2.8 2.6 4 3 5 C4.6 6.4 5.6 8 6 9.8 Z"/>' +
            '<path style="fill:#ffd24a" d="M-1.6 7 L-.9 5.4 L.7 5.4 L-.6 4.4 L-.1 2.9 L-1.6 3.8 L-3.1 2.9 L-2.6 4.4 L-3.9 5.4 L-2.3 5.4 Z"/>' +
            '<circle cx="2.2" cy="7.6" r=".7" fill="#ffd24a"/>' +
            '<path class="ln-thin" style="fill:#ffd24a" d="M-5.6 8.4 Q-.2 9.9 5.6 8.4 L5.9 9.8 Q-.2 11.2 -5.9 9.8 Z"/>' +
            // two little stars on the robe
            '<path style="fill:#ffd24a" d="M-3.4 29 L-2.8 27.6 L-1.4 27.6 L-2.5 26.8 L-2.1 25.4 L-3.4 26.2 L-4.7 25.4 L-4.3 26.8 L-5.4 27.6 L-4 27.6 Z"/>' +
            '<path style="fill:#ffd24a" d="M3 34.4 L3.5 33.2 L4.8 33.2 L3.8 32.5 L4.2 31.3 L3 32 L1.8 31.3 L2.2 32.5 L1.2 33.2 L2.5 33.2 Z"/>';
    }
    function pumpkinCostume() {
        return '<ellipse class="ln" style="fill:#ff8a1f" cx="0" cy="31.8" rx="10.8" ry="9.6"/>' +
            '<path class="ln-thin" style="stroke-width:.8" d="M-4.2 23 Q-7.4 31.8 -4.2 40.2 M4.2 23 Q7.4 31.8 4.2 40.2"/>' +
            '<g class="a-flicker"><path class="ln-thin" style="fill:#ffe27a;stroke-width:.6" d="M-4.6 30.6 L-1.8 30.6 L-3.2 28 Z M1.8 30.6 L4.6 30.6 L3.2 28 Z"/>' +
            '<path class="ln-thin" style="fill:#ffe27a;stroke-width:.6" d="M-4 33.6 L-2.4 35 L-.8 33.8 L.8 35 L2.4 33.8 L4 33.6 Q0 38.2 -4 33.6 Z"/></g>' +
            '<path class="ln" style="fill:#5fbf5a" d="M-7.4 12 Q-7 5.8 0 5.4 Q7 5.8 7.4 12 Q3.6 9.8 0 10.4 Q-3.6 9.8 -7.4 12 Z"/>' +
            '<path class="ln-thin" style="stroke:#3d8f3a;stroke-width:1.6" d="M0 5.6 Q-.4 2.6 2.4 1.8 Q4.6 1.4 4.8 3.4"/>';
    }

    PortfolioHoliday.define("halloween", {
        label: "Halloween",

        cells: ["#ff8a1f", "#8b5cf6", "#84cc16"],
        cellCount: 12,

        // The heatmap itself wears the holiday: a pale lavender, pale orange, two purples, pumpkin orange and lime.
        heat: {
            light: ["#f4effa", "#ffd29a", "#a678f2", "#5d34b9", "#ff8a1f", "#84cc16"],
            dark: ["#1d1830", "#7a3d0f", "#8458dd", "#4a2a9c", "#e27510", "#6aab12"]
        },

        glow: {
            light: ["rgba(255, 138, 31, .09)", "rgba(139, 92, 246, .08)", "rgba(132, 204, 22, .06)", "rgba(255, 138, 31, .07)"],
            dark: ["rgba(255, 138, 31, .15)", "rgba(139, 92, 246, .15)", "rgba(132, 204, 22, .09)", "rgba(139, 92, 246, .11)"]
        },

        // A few slow bats, and orange and purple specks drifting about like embers and fireflies.
        ambient: {
            count: { divisor: 15000, min: 40, max: 64, mobileMin: 20, mobileMax: 30 },
            wind: .35,
            kinds: [
                { shape: "bat", weight: 1.3, size: [26, 38], speed: [34, 56], alpha: [.5, .7], sway: [8, 14], depth: .5, motion: "fly", colors: { light: ["#4a2f8f"], dark: ["#9a7cf0"] } },
                { shape: "speck", weight: 9, size: [8, 14], speed: [10, 20], alpha: [.55, .85], sway: [5, 11], depth: .45, motion: "rise", twinkle: .25, colors: ["#ff9a2e", "#ff7a00"] },
                { shape: "speck", weight: 6, size: [8, 13], speed: [14, 26], alpha: [.5, .8], sway: [8, 18], depth: .35, motion: "drift", colors: ["#b583ff", "#9b5de5"] },
                { shape: "spark", weight: 3, size: [12, 18], speed: [8, 14], alpha: [.55, .8], sway: [4, 9], depth: .4, motion: "rise", twinkle: .3, colors: ["#8bd33a", "#ff9a2e"] }
            ]
        },

        css: ".holiday-scene { --hs-bark: #8a5a35; --hs-bat: #5b3fa0; }\n" +
            ":root[data-theme=\"dark\"] .holiday-scene { --hs-bark: #b0804f; --hs-bat: #8d6fe0; }\n" +
            ".hw-br-ink { fill: none; stroke: var(--hs-ink); stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round; }\n" +
            ".hw-br { fill: none; stroke: var(--hs-bark); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }\n" +
            ".hw-door { transform-box: fill-box; transform-origin: 0% 50%; }\n" +
            ".hw-wing { transform-box: view-box; transform-origin: 0 0; animation: hw-flap .2s ease-in-out infinite alternate; }\n" +
            "@keyframes hw-flap { from { transform: rotate(-32deg); } to { transform: rotate(34deg); } }",

        scene: function (kit) {
            var c = kit.c;

            // ---- bare tree in the middle, with a hanging lantern, a sleepy bat and glowing eyes in the trunk ----
            var branches = ["M-1 27 Q-7 21 -14 14.5 Q-19 10 -22 4.5", "M-14 14.5 Q-15.4 9.6 -13.4 5.4", "M1 25 Q8 19 13 12 Q17 7 16.4 2.6",
                "M13 12 Q18 12.4 22 9", "M-2 34 Q-9 32 -15.6 34.4", "M2 31 Q10 28 17 29.4"];
            var tree = branches.map(function (d) { return '<path class="hw-br-ink" d="' + d + '"/>'; }).join("") +
                '<path class="ln" style="fill:var(--hs-bark)" d="M-4.8 50 C-3.2 41 -2.8 33 -2.6 22.6 L2.6 22.6 C2.8 33 3.2 41 5.2 50 Z"/>' +
                branches.map(function (d) { return '<path class="hw-br" d="' + d + '"/>'; }).join("") +
                '<ellipse class="ln-dot" cx=".2" cy="38" rx="3" ry="3.6"/>' +
                '<g class="a-glint"><ellipse fill="#ffe27a" cx="-1" cy="37.4" rx=".85" ry="1.15"/><ellipse fill="#ffe27a" cx="1.5" cy="37.4" rx=".85" ry="1.15"/></g>' +
                '<g transform="translate(-13.6 15)"><g class="a-pivot a-sway" style="--amp:5deg"><path class="ln-thin" d="M0 0 L0 6.4"/>' +
                '<ellipse class="ln" style="fill:#ff8a1f" cx="0" cy="10.6" rx="4.8" ry="4.2"/><path class="ln-thin" style="stroke-width:.7" d="M-1.8 6.7 Q-3 10.6 -1.8 14.4 M1.8 6.7 Q3 10.6 1.8 14.4"/>' +
                '<g class="a-flicker"><path class="ln-thin" style="fill:#ffe27a;stroke-width:.5" d="M-2.6 10 L-.8 10 L-1.7 8.4 Z M.8 10 L2.6 10 L1.7 8.4 Z M-2.4 11.6 L-1 12.8 L0 11.8 L1 12.8 L2.4 11.6 L1.6 13.6 Q0 14.2 -1.6 13.6 Z"/></g></g></g>' +
                '<g transform="translate(13.8 12.4)"><g class="a-pivot a-sway" style="--amp:4deg"><path class="ln-thin" d="M0 0 L0 1.8"/>' +
                '<path class="ln" style="fill:var(--hs-bat)" d="M0 1.4 Q-3.8 3.4 -3.2 8.6 Q-1.6 7.2 0 8.8 Q1.6 7.2 3.2 8.6 Q3.8 3.4 0 1.4 Z"/>' +
                '<path class="ln" style="fill:var(--hs-bat)" d="M-1.8 8 L-2 10.6 L-.3 8.6 Z M1.8 8 L2 10.6 L.3 8.6 Z"/>' +
                '<circle fill="#ffe27a" cx="-1" cy="7.4" r=".55"/><circle fill="#ffe27a" cx="1" cy="7.4" r=".55"/></g></g>';

            var inner =
                kit.sparkle(120, 4, .6, 0) + kit.sparkle(176, -2, .5, 1.6) + kit.sparkle(300, 2, .6, 3) + kit.sparkle(262, 14, .45, 4.2) +
                kit.at(238, 1.14, 1, tree) +
                kit.at(34, 1.14, 1, house({ side: "l", wall: "#ffb457", roof: "#7b4fc9", trim: "#e7a24a" })) +
                kit.at(386, 1.14, -1, house({ side: "r", wall: "#a98bdc", roof: "#ff8a1f", trim: "#8d6fc4", chimney: true })) +

                // trick-or-treaters (A and B face right, C and D face left)
                kit.kid(98, { id: "A", dir: 1, coat: "#f6f3ff", pants: "#3b4a7a", skin: c.skin2, hat: sheetCostume(),
                    front: { a: 62, item: heldCandy(TINT.A) }, back: { a: 22 } }) +
                kit.kid(154, { id: "B", dir: 1, coat: "#7b4fc9", pants: "#4b3a7a", skin: c.skin1, hat: witchHat(),
                    front: { a: 62, item: heldCandy(TINT.B) }, back: { a: 24 }, stance: "wide" }) +
                kit.kid(274, { id: "C", dir: -1, coat: "#ff8a1f", pants: "#5a3d7a", skin: c.skin4, hat: pumpkinCostume(),
                    front: { a: 62, item: heldCandy(TINT.C) }, back: { a: 26 } }) +
                kit.kid(334, { id: "D", dir: -1, coat: "#4a3fb0", pants: "#2f3a6e", skin: c.skin3, hat: wizardHat(),
                    front: { a: 62, item: heldCandy(TINT.D) }, back: { a: 24 }, stance: "wide" }) +

                // the floating ghost (in front of everyone). The static spot is the transform; the other groups move it.
                '<ellipse class="hs-shadow hw-ghost-shadow" cx="200" cy="49.4" rx="9" ry="1.5"/>' +
                '<g transform="translate(200 15)"><g class="hw-ghost-go"><g class="hw-ghost-dx"><g class="hw-ghost-dy"><g class="a-sway" style="--amp:5deg"><g class="a-bob"><g class="hw-ghost-pop">' +
                ghostArt() + "</g></g></g></g></g></g></g>";

            return kit.svg(inner);
        },

        run: function (scene, kit, api) {
            var A = api.actor("A"), B = api.actor("B"), C = api.actor("C"), D = api.actor("D");
            if (!A || !B || !C || !D) { return null; }
            var kids = [A, B, C, D];       // left to right: the order never changes (nobody runs through anybody)
            kids.forEach(function (kid) { kid.ready = true; kid.base = kid.facing; });
            // Where each kid may dash on its own (the ranges do not overlap).
            var room = { A: [66, 124], B: [132, 180], C: [262, 302], D: [312, 346] };
            var doors = {
                left: { x: 43.2, y: 40, stops: [68, 98, 128, 158], face: -1, door: scene.querySelector(".hw-door-l"), light: scene.querySelector(".hw-light-l") },
                right: { x: 376.8, y: 40, stops: [352, 322, 292, 262], face: 1, door: scene.querySelector(".hw-door-r"), light: scene.querySelector(".hw-light-r") }
            };
            var ghost = { go: scene.querySelector(".hw-ghost-go"), dx: scene.querySelector(".hw-ghost-dx"), dy: scene.querySelector(".hw-ghost-dy"),
                pop: scene.querySelector(".hw-ghost-pop"), shadow: scene.querySelector(".hw-ghost-shadow"), home: 200, y: 15, at: { x: 0, y: 0 }, busy: false };
            var visiting = false, batBusy = false;
            var stopLoops = [];

            function idle(list) { return list.filter(function (kid) { return !kid.busy; }); }
            function noop() {}
            // resolves when an animation finishes (never if it is cancelled because the holiday stopped)
            function done(anim) { return new Promise(function (resolve) { anim.finished.then(function () { resolve(); }, noop); }); }
            function free(kid) { kid.busy = false; }
            function sparkleHtml() { return '<path class="hs-spark" d="M0 -2.6 L.75 -.75 L2.6 0 L.75 .75 L0 2.6 L-.75 .75 L-2.6 0 L-.75 -.75 Z"/>'; }
            // a little spray where candy lands or is caught
            function candyBurst(x, y, color, many) {
                api.burst(x, y, { n: many ? 14 : 7, colors: [color, "#ffd24a", "#ffffff"], speed: [26, 66], gravity: 150, size: [1, 1.9], ms: 820 });
                api.burst(x, y, { n: many ? 6 : 3, html: sparkleHtml(), speed: [14, 40], gravity: 40, ms: 900 });
            }
            // lines radiating from a spot: someone got a fright
            function startle(x, y) {
                api.puff(x, y, { ms: 480, grow: 1.5, html: '<path class="ln-thin" style="stroke-width:1.2" d="M0 -5.6 L0 -8.6 M-4.4 -3.4 L-6.6 -5.6 M4.4 -3.4 L6.6 -5.6 M-5.4 .6 L-8.4 .8 M5.4 .6 L8.4 .8"/>' });
            }
            function weighted(table) {
                var total = table.reduce(function (sum, row) { return sum + row[1]; }, 0), roll = Math.random() * total;
                for (var i = 0; i < table.length; i++) { roll -= table[i][1]; if (roll <= 0) { return table[i]; } }
                return table[table.length - 1];
            }

            // ---------- the ghost floats on its own, slowly and never quite the same ----------
            [[ghost.dx, "translate(-9px,-1.5px)", "translate(9px,1.5px)", 6200, 8600], [ghost.dy, "translateY(-3.4px)", "translateY(3.4px)", 2600, 3600]].forEach(function (row) {
                api.play(row[0], [{ transform: row[1] }, { transform: row[2] }], { duration: api.rand(row[3], row[4]), iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
            });
            // slide the ghost (and its shadow) from where it is to a new spot
            function glide(x, y, ms) {
                var from = ghost.at, to = { x: x, y: y };
                var moving = api.play(ghost.go, [{ transform: "translate(" + from.x + "px," + from.y + "px)" }, { transform: "translate(" + to.x + "px," + to.y + "px)" }],
                    { duration: ms, easing: "ease-in-out", fill: "forwards" });
                var shade = api.play(ghost.shadow, [{ transform: "translateX(" + from.x + "px)" }, { transform: "translateX(" + to.x + "px)" }],
                    { duration: ms, easing: "ease-in-out", fill: "forwards" });
                ghost.at = to;
                return done(moving).then(function () {
                    ghost.go.style.transform = "translate(" + to.x + "px," + to.y + "px)";
                    ghost.shadow.style.transform = "translateX(" + to.x + "px)";
                    moving.cancel(); shade.cancel();
                });
            }

            // ---------- doors ----------
            function openDoor(d) {
                d.open = [api.play(d.door, [{ transform: "scaleX(1)" }, { transform: "scaleX(.14)" }], { duration: 460, easing: "ease-out", fill: "forwards" }),
                    api.play(d.light, [{ opacity: 0 }, { opacity: 1 }], { duration: 460, fill: "forwards" })];
                return done(d.open[0]);
            }
            function closeDoor(d) {
                if (!d.open) { return Promise.resolve(); }
                var list = d.open;
                d.open = null;
                list.forEach(function (a) { a.reverse(); });
                return done(list[0]).then(function () { list.forEach(function (a) { a.cancel(); }); });
            }
            function knock(kid) {
                var arm = kid.el.querySelector(".kid-arm-f");
                function rot(deg, at) { return { transform: "rotate(" + deg + "deg)", offset: at }; }
                return api.animate(arm, [rot(0, 0), rot(-30, .1), rot(-4, .2), rot(-30, .32), rot(-4, .42), rot(-30, .54), rot(0, .66), rot(0, 1)], { duration: 1000, easing: "ease-in-out" });
            }

            // ---------- the bat ----------
            // Fly the bat along path(u) (u from 0 to 1) in ms milliseconds. With scare = true, anyone it passes close to ducks or jumps.
            function flyBat(path, ms, scare) {
                var g = document.createElementNS(NS, "g");
                g.innerHTML = batArt();
                api.svg.appendChild(g);
                var frames = [], i;
                for (i = 0; i <= 44; i++) {
                    var u = i / 44, p = path(u);
                    frames.push({ transform: "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) rotate(" + (Math.sin(u * 17) * 7).toFixed(1) + "deg)", offset: u });
                }
                if (scare) {
                    kids.forEach(function (kid) {
                        if (kid.busy) { return; }
                        var head = kid.point("head");
                        for (var k = 0; k <= 80; k++) {
                            var u2 = k / 80, p2 = path(u2);
                            if (Math.abs(p2.x - kid.x) < 15 && p2.y > head.y - 15 && p2.y < head.y + 13) {
                                kid.busy = true;
                                api.sleep(Math.max(0, ms * u2 - 440)).then(function () {
                                    startle(kid.x - kid.facing * 2, head.y - 12);
                                    return api.chance(.62) ? kid.duck(1000) : kid.flinch().then(function () { return kid.hop(6, 420); });
                                }).then(function () { free(kid); });
                                return;
                            }
                        }
                    });
                }
                return new Promise(function (resolve) {
                    var a = api.play(g, frames, { duration: ms, easing: "linear", fill: "forwards" });
                    a.finished.then(function () { if (g.parentNode) { g.parentNode.removeChild(g); } resolve(); }, noop);
                });
            }

            // A bat dives over somebody's head from one side of the strip to the other.
            function swoop() {
                if (batBusy) { return null; }
                var targets = idle(kids);
                var target = targets.length ? api.pick(targets) : api.pick(kids);
                var leftToRight = api.chance(.5);
                var x0 = leftToRight ? -22 : 442, x1 = leftToRight ? 442 : -22;
                var uc = (target.x - x0) / (x1 - x0), low = target.point("head").y - 5 + api.rand(-2, 2), wobble = api.rand(0, 6);
                batBusy = true;
                return flyBat(function (u) {
                    var bell = Math.exp(-Math.pow((u - uc) / .12, 2));
                    return { x: x0 + (x1 - x0) * u, y: -16 + (low + 16) * bell + Math.sin(u * 15 + wobble) * 1.6 };
                }, Math.abs(x1 - x0) / api.rand(170, 215) * 1000, true).then(function () { batBusy = false; });
            }

            // The door opens and a bat flutters out right over the trick-or-treaters.
            function batOut(d) {
                if (batBusy) { return Promise.resolve(); }
                batBusy = true;
                var dir = d.face === -1 ? 1 : -1, span = api.rand(380, 430);
                return flyBat(function (u) {
                    return { x: d.x + dir * u * span, y: -14 + 54 * Math.exp(-u * 15) + Math.sin(u * 20) * 1.5 };
                }, 2300, false).then(function () { batBusy = false; });
            }

            // ---------- candy onto the heatmap ----------
            function warn(from, to, lift, ms, except) {
                kids.forEach(function (kid) {
                    if (kid === except || kid.busy) { return; }
                    var lo = Math.min(from[0], to[0]), hi = Math.max(from[0], to[0]);
                    if (kid.x < lo + 6 || kid.x > hi - 6) { return; }
                    var u = (kid.x - from[0]) / (to[0] - from[0]);
                    var p = api.arc(from, to, lift, u);
                    if (Math.abs(p.y - kid.point("head").y) < 11) {
                        kid.busy = true;
                        api.sleep(Math.max(0, ms * u - 380)).then(function () { return kid.duck(900); }).then(function () { free(kid); });
                    }
                });
            }
            function reload(kid) {
                return api.sleep(api.rand(120, 380)).then(function () { return kid.scoop(800); }).then(function () { kid.ready = true; });
            }
            // The throw itself (the caller handles busy). Resolves after the candy has landed and the kid has reloaded.
            function toss(thrower) {
                var box = api.heat();
                if (!box) { return Promise.resolve(); }
                thrower.ready = false;
                var color = TINT[thrower.id];
                var release;
                var released = new Promise(function (resolve) { release = resolve; });
                var swing = thrower.throwBall({ ms: 900, onRelease: release });
                return released.then(function () {
                    var hand = thrower.point("hand");
                    var lo = Math.max(14, box.left + 12), hi = Math.min(406, box.right - 12);
                    var landX = Math.max(lo, Math.min(hi, thrower.x + thrower.facing * api.rand(50, 180)));
                    var to = [landX, box.top + api.rand(8, 26)], from = [hand.x, hand.y];
                    warn(from, to, 26, 1150, thrower);
                    var landed = api.fly({ from: from, to: to, lift: 26, ms: 1150, spin: 720, html: candy(color) }).then(function () {
                        api.puff(to[0], to[1] - 2, { grow: 2.2, ms: 520, html: '<circle class="ln-thin" style="fill:' + color + ';opacity:.5;stroke-width:.5" r="3.6"/><path class="hs-spark" d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z"/>' });
                        candyBurst(to[0], to[1] - 2, color, true);
                        api.flash(to[0], to[1], { color: color, radius: 105, peak: .9, ms: 1300 });
                        api.sleep(200).then(function () { api.flash(to[0], to[1], { color: api.pick(MIX), radius: 150, peak: .55, ms: 1300, spread: 5 }); });
                    });
                    return swing.then(function () { return landed; });
                }).then(function () { return api.chance(.65) ? thrower.hop(8, 460) : null; }).then(function () { return reload(thrower); });
            }
            function lob() {
                var armed = kids.filter(function (kid) { return !kid.busy && kid.ready; });
                if (!armed.length) { return null; }
                var thrower = api.pick(armed);
                thrower.busy = true;
                return toss(thrower).then(function () { free(thrower); });
            }
            // Two kids toss at nearly the same moment: candy flying up from both.
            function volley() {
                var armed = kids.filter(function (kid) { return !kid.busy && kid.ready; });
                if (armed.length < 2) { return null; }
                var one = api.pick(armed), two = api.pick(armed.filter(function (kid) { return kid !== one; }));
                one.busy = true; two.busy = true;
                return Promise.all([toss(one), api.sleep(api.rand(250, 650)).then(function () { return toss(two); })]).then(function () { free(one); free(two); });
            }

            // ---------- running ----------
            // Run several kids at once; whoever is furthest ahead in the running direction leaves first, so nobody ever overtakes or passes through anyone.
            function runGroup(party, dests, speed) {
                var dir = 0;
                party.forEach(function (kid, i) { dir += dests[i] - kid.x; });
                dir = dir >= 0 ? 1 : -1;
                var order = party.map(function (kid, i) { return i; }).sort(function (a, b) { return (party[b].x - party[a].x) * dir; });
                return Promise.all(order.map(function (index, n) {
                    return api.sleep(n * api.rand(80, 190)).then(function () { return party[index].run(dests[index], { speed: speed }); });
                }));
            }

            // Door to door: some kids run to a door, knock, the door opens, candy comes out (sometimes a bat does too), everybody cheers, and they run home.
            // With everyone along they may also race on to the other house.
            function visit() {
                if (visiting) { return null; }
                var side = api.chance(.5) ? "left" : "right";
                var d = doors[side];
                var order = side === "left" ? kids : kids.slice().reverse();
                var n = weighted([[1, 26], [2, 30], [3, 22], [4, 22]])[0];
                var party = order.slice(0, n);
                if (party.some(function (kid) { return kid.busy; })) { return null; }
                visiting = true;
                party.forEach(function (kid) { kid.busy = true; });
                var speed = api.rand(78, 105);
                var tour = n === 4 && api.chance(.5);

                function arriveAt(dd) {
                    var dests = party.map(function (kid) { return dd.stops[dd === doors.left ? kids.indexOf(kid) : 3 - kids.indexOf(kid)]; });
                    return runGroup(party, dests, speed).then(function () {
                        return Promise.all(party.map(function (kid) { return kid.face(dd.face); }));
                    });
                }
                function treats(dd, line) {
                    return Promise.all(line.map(function (kid, i) {
                        return api.sleep(260 + i * api.rand(130, 260)).then(function () {
                            var hand = kid.point("hand"), color = api.pick(MIX);
                            return api.fly({ from: [dd.x + (dd.face === -1 ? 1 : -1) * 2, dd.y - 2], to: [hand.x, hand.y], lift: 8 + i * 2, ms: 520 + i * 60, html: candy(color), spin: 480, fadeFrom: .9 })
                                .then(function () { var h = kid.point("hand"); candyBurst(h.x, h.y, color, false); return api.chance(.5) ? kid.hop(8, 460) : kid.cheer(1000); });
                        });
                    }));
                }
                function atTheDoor(dd) {
                    var line = party.slice().sort(function (a, b) { return Math.abs(a.x - dd.x) - Math.abs(b.x - dd.x); });
                    var scary = api.chance(.3);
                    return api.sleep(api.rand(120, 320)).then(function () { return knock(line[0]); })
                        .then(function () { return openDoor(dd); })
                        .then(function () {
                            if (!scary) { return treats(dd, line); }
                            batOut(dd);
                            return Promise.all(line.map(function (kid) {
                                return api.sleep(api.rand(120, 380)).then(function () {
                                    startle(kid.x, kid.point("head").y - 12);
                                    return api.chance(.6) ? kid.duck(1000) : kid.flinch();
                                });
                            })).then(function () { return treats(dd, line); });
                        })
                        .then(function () { return api.sleep(api.rand(100, 300)); })
                        .then(function () { return Promise.all([closeDoor(dd), line[0].wave(900)]); });
                }
                function home() {
                    return runGroup(party, party.map(function (kid) { return kid.home; }), speed).then(function () {
                        return Promise.all(party.map(function (kid) { return kid.face(kid.base); }));
                    });
                }

                return arriveAt(d).then(function () { return atTheDoor(d); })
                    .then(function () {
                        if (!tour) { return null; }
                        var other = side === "left" ? doors.right : doors.left;
                        return arriveAt(other).then(function () { return atTheDoor(other); });
                    })
                    .then(home)
                    .then(function () { party.forEach(free); visiting = false; });
            }

            // A kid sprints out a little way, maybe tosses candy up onto the heatmap from there, and sprints home.
            function dash() {
                if (visiting) { return null; }
                var runners = idle(kids);
                if (!runners.length) { return null; }
                var kid = api.pick(runners), span = room[kid.id];
                kid.busy = true;
                var dest = api.rand(span[0], span[1]);
                if (Math.abs(dest - kid.x) < 22) { dest = kid.x < (span[0] + span[1]) / 2 ? span[1] : span[0]; }
                return kid.run(dest, { speed: api.rand(88, 120) }).then(function () {
                    var roll = Math.random();
                    if (roll < .42 && kid.ready) { return toss(kid); }
                    if (roll < .7) { return kid.cheer(1000); }
                    return kid.scoop(700).then(function () { kid.ready = true; });
                }).then(function () { return api.sleep(api.rand(60, 260)); })
                    .then(function () { return kid.run(kid.home, { speed: api.rand(88, 120) }); })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { free(kid); });
            }

            // ---------- the ghost gives somebody a fright ----------
            function boo() {
                if (ghost.busy) { return null; }
                var targets = idle(kids);
                if (!targets.length) { return null; }
                var kid = api.pick(targets);
                ghost.busy = true; kid.busy = true;
                var side = kid.x < ghost.home ? 1 : -1;
                var spot = kid.x + side * 24;
                var head = kid.point("head");
                return Promise.all([glide(spot - ghost.home, head.y - 7 - ghost.y, api.rand(1100, 1500)), kid.face(side)]).then(function () {
                    api.play(ghost.pop, [{ transform: "scale(1)" }, { transform: "scale(1.32)", offset: .3 }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
                    startle(ghost.home + ghost.at.x - side * 4, ghost.y + ghost.at.y - 20);
                    var r = Math.random();
                    // (the sheet costume would squash into a heap if it sat down, so that kid never falls over)
                    return r < .4 ? kid.duck(1000) : (r < .75 || kid.id === "A") ? kid.flinch().then(function () { return kid.hop(7, 440); }) : kid.fall(1500);
                }).then(function () { return api.sleep(api.rand(150, 450)); })
                    .then(function () { return Promise.all([glide(0, 0, api.rand(1500, 2100)), api.chance(.5) ? kid.cheer(1100) : kid.face(kid.base)]); })
                    .then(function () { return kid.face(kid.base); })
                    .then(function () { free(kid); ghost.busy = false; });
            }

            function celebrate() {
                var rest = idle(kids);
                if (!rest.length) { return null; }
                var kid = api.pick(rest), r = Math.random();
                kid.busy = true;
                var action = r < .3 ? kid.hop(10, 500) : r < .65 ? kid.cheer(1200) : r < .85 ? kid.dance(1800) : kid.wave(1300);
                return action.then(function () { free(kid); });
            }

            // ---------- smoke from the chimney ----------
            stopLoops.push(api.loop(function () {
                api.burst(374.2, 2.6, { n: 1, html: '<circle class="ln-thin ln-paper" style="stroke-width:.6;opacity:.8" r="2.1"/>', angle: [-102, -78], speed: [9, 15], gravity: -6, ms: 2200 });
            }, [900, 1900]));

            // ---------- the loop: random choices, short random gaps, and plenty of overlap ----------
            var last = "";
            var table = [["visit", 20, visit], ["dash", 22, dash], ["lob", 20, lob], ["volley", 8, volley], ["swoop", 11, swoop], ["boo", 8, boo], ["cheer", 11, celebrate]];
            stopLoops.push(api.loop(function () {
                for (var tries = 0; tries < 5; tries++) {
                    var pick = weighted(table);
                    if (pick[0] === last && tries < 3) { continue; }
                    var result = pick[2]();
                    if (result) { last = pick[0]; return result; }
                }
                return null;
            }, [650, 1700]));

            return function () { stopLoops.forEach(function (stop) { stop(); }); };
        }
    });
})();
