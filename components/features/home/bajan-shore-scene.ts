import { barbadosSky, type BarbadosSky } from "@/lib/barbados-time";

/**
 * A painted Barbados shoreline above an open laptop. A whistling frog leaps from a
 * floating sea-grape leaf straight into the laptop, where Bathsheba is on screen,
 * swims about and climbs back out. A flying fish skims past in between. Visitors
 * stir up ripples, a tap sends the frog off early, and the light follows the real
 * time in Barbados.
 *
 * Everything is placed in "poster units": the middle column is 1080 wide (x 0 to
 * 1080) and the scene is 900 tall. Wider screens simply see more shore on each side.
 */

const ASSETS = "/assets/hero/bajan-shore";
const HEIGHT = 900;
const CENTRE = 540;

/** Seconds after loading that the frog first leaps, and how often after that. */
const FIRST_LEAP = 2;
const EVERY = 14;
/** The frog's story, in seconds after it starts to crouch. */
const LEAP = 0.26;
const SPLASH = 1.16;
const SURFACE = 2.7;
const CLIMB_OUT = 6.3;
const LANDED = 7.15;
const TURN = 8.3;
const SETTLED = 8.55;
const FISH = 9.8;
const FISH_TIME = 2;

const ATLAS = { width: 2048, height: 1532 };
/** x, y, width, height in the atlas, then the anchor as a share of the size. */
const PIECES = {
    laptop: [2, 2, 880, 678, 0, 0],
    "branch-left": [2, 684, 1271, 371, 0, 0.1],
    "leaf-a": [886, 2, 658, 360, 0.5, 0.5],
    "branch-right": [2, 1059, 1046, 338, 1, 0.1],
    crown: [1548, 2, 264, 293, 0.5, 0.9],
    column: [1816, 2, 137, 260, 0.5, 0.92],
    sit: [1277, 684, 220, 184, 0.5, 0.93],
    crouch: [1501, 684, 220, 184, 0.5, 0.93],
    blink: [1725, 684, 220, 184, 0.5, 0.93],
    "leaf-f": [1052, 1059, 295, 181, 0.5, 0.5],
    fish: [1351, 1059, 304, 150, 0.45, 0.62],
    "leaf-g": [1659, 1059, 250, 144, 0.5, 0.5],
    leap: [2, 1401, 332, 124, 0.36, 0.5],
    song: [1957, 2, 78, 101, 1, 0.5],
    "bloom-red": [1949, 684, 94, 94, 0.5, 0.5],
    "bloom-gold": [1913, 1059, 78, 78, 0.5, 0.5],
    bead: [1995, 1059, 30, 42, 0.5, 0.5],
} as const;
type PieceName = keyof typeof PIECES;

const FROG = { x: 888, y: 190, size: 0.56 };
/** The laptop's glass, and the patch of sea in it that the frog dives into. */
const GLASS = { x: 338, y: 370, width: 403, height: 261 };
const DIVE = { x: 566, y: 598, size: 0.38 };
const POND_RINGS = 8;
const GLASS_RINGS = 4;

const FULLSCREEN = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = `
float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(vec3(i, 1.0)), hash(vec3(i + vec2(1, 0), 1.0)), f.x), mix(hash(vec3(i + vec2(0, 1), 1.0)), hash(vec3(i + 1.0, 1.0)), f.x), f.y);
}
// Flat noise that slowly turns into other flat noise.
float living(vec2 p, float t) {
    float k = floor(t), f = smoothstep(0.0, 1.0, fract(t));
    return mix(noise(p + k * 17.3), noise(p + (k + 1.0) * 17.3), f);
}`;

/** Turns daylight colours into golden or moonlit ones. sky is (night, gold). */
const LIGHT = `
vec3 relight(vec3 c, vec2 sky, float amount) {
    float l = dot(c, vec3(0.3, 0.59, 0.11));
    float blue = smoothstep(-0.05, 0.25, c.b - c.r); // the sea turns violet, everything else turns warm
    vec3 gold = mix(c * vec3(1.12, 0.86, 0.78) + vec3(0.06, 0.01, 0.02), mix(vec3(0.34, 0.36, 0.66), vec3(0.78, 0.70, 0.88), smoothstep(0.35, 0.80, l)), blue * 0.62);
    c = mix(c, gold, sky.y * amount);
    vec3 moon = mix(c * vec3(0.33, 0.44, 0.68), vec3(0.28, 0.42, 0.74) * l, 0.35) + vec3(0.012, 0.028, 0.075);
    return mix(c, moon, sky.x * amount);
}`;

const SHORE = `#version 300 es
precision highp float;
uniform sampler2D uWater;
uniform sampler2D uShore; // how far out to sea each point is
uniform vec2 uSize;
uniform float uTime;
uniform vec4 uRings[${POND_RINGS}]; // x, y, age, reach
uniform vec3 uPaper;
uniform vec2 uSky;
out vec4 colour;
${COMMON}
${LIGHT}
float bowl(float x) { float k = (x - 540.0) / 420.0; return 190.0 * (sqrt(1.0 + k * k) - 1.0); }

void main() {
    float unit = ${HEIGHT}.0 / uSize.y;
    vec2 p = vec2(gl_FragCoord.x - uSize.x * 0.5, uSize.y - gl_FragCoord.y) * unit + vec2(${CENTRE}.0, 0.0);
    float t = uTime;
    vec3 col = uPaper;

    if (p.y < 558.0) {
        vec2 spread = vec2(p.x + 960.0, p.y) / vec2(3000.0, 560.0);
        float out_ = texture(uShore, spread).r * 255.0 - 75.0;
        float sea = smoothstep(10.0, 60.0, out_);

        // Strokes follow curves that bow downwards in the middle.
        float k = (p.x - 540.0) / 420.0, slope = -190.0 / 420.0 * k / sqrt(1.0 + k * k);
        vec2 along = normalize(vec2(1.0, slope)), across = vec2(-along.y, along.x);
        float sway = noise(p / vec2(150.0, 70.0) + vec2(-t * 0.16, t * 0.10)) - 0.5;
        float shiver = noise(p / vec2(46.0, 20.0) + vec2(t * 0.34, -t * 0.22)) - 0.5;
        vec2 bend = (along * (sway * 30.0 + shiver * 8.0) + across * (sway * 9.0 + shiver * 5.0)) * sea;

        // Rings push the paint about and carry a line of bare paper.
        float foam = 0.0, trough = 0.0, calm = 0.0;
        for (int i = 0; i < ${POND_RINGS}; i++) {
            vec4 ring = uRings[i];
            if (ring.z < 0.0 || ring.z > 3.0) continue;
            vec2 q = (p - ring.xy) / vec2(1.0, 0.44);
            if (dot(q, q) > ring.w * ring.w * 1.5) continue;
            float a = atan(q.y, q.x), e = length(q) + (noise(vec2(a * 4.0, t * 0.5) + 7.0) - 0.5) * 7.0;
            float size = ring.w / 330.0, front = ring.w * (0.16 + 0.84 * (1.0 - exp(-ring.z * 2.5)));
            float fade = 1.0 - smoothstep(1.3, 2.9, ring.z / mix(0.6, 1.0, size));
            calm = max(calm, (1.0 - smoothstep(front - 6.0, front + 14.0, e)) * fade * smoothstep(0.2, 0.6, size));
            for (int j = 0; j < 4; j++) {
                if (size < 0.8 && j > 1) break;
                float r = front - float(j) * mix(40.0, 84.0, smoothstep(0.0, 1.3, ring.z)) * (1.0 - 0.07 * float(j)) * size;
                if (r < 5.0) break;
                float w = mix(1.2, 8.6, size) * (1.0 - 0.14 * float(j)) * mix(1.0, 0.5, smoothstep(0.7, 2.7, ring.z)) * (0.72 + 0.5 * noise(vec2(a * 1.6 + float(j) * 3.0, 4.0)));
                float d = abs(e - r), torn = noise(vec2(a * 9.0 + float(j) * 5.0, e / 5.0 + 3.0));
                foam = max(foam, (1.0 - smoothstep(w - 1.2, w + 0.8, d + torn * w * 0.7)) * fade);
                trough = max(trough, (1.0 - smoothstep(0.0, 17.0 * size + 3.0, abs(e - r - 13.0 * size))) * fade);
            }
            bend += normalize(q + 0.01) * sin((e - front) / 9.0) * 5.0 * fade * size * exp(-abs(e - front) / 60.0);
        }
        float wet = smoothstep(2.0, 16.0, out_);
        foam *= wet; trough *= wet; calm *= wet;

        vec4 wash = texture(uWater, vec2((p.x + bend.x + 960.0) / 3000.0, clamp(p.y + bend.y, 1.0, 559.0) / 560.0));
        vec3 paint = wash.rgb / max(wash.a, 0.004);
        paint = mix(paint, vec3(0.36, 0.75, 0.86), calm * 0.5);
        paint = mix(paint, vec3(0.14, 0.52, 0.74), trough * 0.58);

        // Dry-brush flecks: long, torn, gathered in drifts, always slowly re-forming.
        vec2 f = p + bend * 0.7;
        float near = mix(0.72, 1.1, smoothstep(0.0, 330.0, p.y)), v = (f.y + bowl(f.x)) / near;
        float u = (f.x - t * 7.0) / near + (noise(vec2(f.x / 210.0, v / 60.0)) - 0.5) * 60.0;
        v += (noise(vec2(u / 160.0, v / 70.0 + t * 0.03)) - 0.5) * 46.0;
        float drift = smoothstep(0.42, 0.74, living(vec2(u / 300.0, v / 62.0), t * 0.10));
        float tear = noise(vec2(u / 26.0, v / 2.3)), shape = living(vec2(u / 78.0, v / 12.0), t * 0.24);
        float open = smoothstep(14.0, 60.0, out_);
        // By moonlight and at sunset the light gathers into one bright path.
        float path = exp(-pow((p.x - 470.0 + sway * 60.0) / 150.0, 2.0)), gather = max(uSky.x, uSky.y * 0.7);
        float fleck = smoothstep(0.0, 0.035, shape * 0.84 + tear * 0.16 - mix(0.80, 0.585, drift) + gather * (path * 0.10 - 0.035));
        float hair = smoothstep(0.0, 0.05, living(vec2(u / 44.0, v / 3.4) + 40.0, t * 0.3) - mix(0.90, 0.715, drift));
        float dark = smoothstep(0.0, 0.05, living(vec2(u / 66.0, v / 9.0) + 90.0, t * 0.2) * 0.86 + tear * 0.14 - 0.655);
        paint = mix(paint, vec3(0.13, 0.50, 0.72), dark * 0.40 * open * (1.0 - calm * 0.8));

        // The sea washes up the sand and slides back, edged with a ragged line of foam.
        float run = pow(0.5 + 0.5 * sin(t * 0.75 + p.x * 0.004 + 1.5 * noise(vec2(p.x / 260.0, t * 0.05))), 1.3);
        float edge = out_ + 2.0 + 24.0 * run + 7.0 * (noise(vec2(p.x / 30.0, t * 0.25)) - 0.5) + 4.0 * (noise(vec2(p.x / 9.0, p.y / 9.0)) - 0.5);
        paint *= 1.0 - 0.10 * smoothstep(-13.0, -3.0, edge) * (1.0 - smoothstep(-3.0, 0.0, edge));
        paint = mix(paint, vec3(0.70, 0.93, 0.87), smoothstep(-1.0, 3.0, edge) * (1.0 - smoothstep(16.0, 44.0, out_)) * 0.72);
        float bristle = noise(vec2(u / 20.0, edge / 2.6)) * 0.55 + noise(vec2(p.x / 46.0 + 7.0, edge / 6.0 + t * 0.12)) * 0.45;
        float lace = smoothstep(-1.5, 1.5, edge) * (1.0 - smoothstep(3.0, 15.0 + 8.0 * run, edge)) * smoothstep(0.62, 0.48, bristle * (0.6 + edge / 26.0));
        float roll = fract(t / 9.0 + noise(vec2(p.x / 420.0, 2.0)) * 0.6), at = mix(120.0, 18.0, roll);
        float comb = (1.0 - smoothstep(2.0, 6.5, abs(out_ - at + 14.0 * (noise(vec2(p.x / 70.0, 5.0)) - 0.5)))) * smoothstep(0.52, 0.42, bristle) * sin(roll * 3.1416);

        vec3 light = mix(vec3(0.992, 0.973, 0.925), vec3(0.984, 0.855, 0.765), smoothstep(0.55, 0.62, noise(vec2(u / 170.0, v / 34.0) + 5.0)));
        light = mix(light, vec3(1.0, 0.80, 0.52), uSky.y * 0.6 * (1.0 - uSky.x));
        vec3 bright = mix(vec3(0.996, 0.984, 0.949), vec3(0.70, 0.80, 0.97), uSky.x);
        paint = relight(paint, uSky, 1.0);
        light = mix(light, mix(vec3(0.36, 0.50, 0.80), vec3(0.93, 0.95, 1.0), path), uSky.x);
        paint = mix(paint, light, max(fleck, hair * 0.8) * open * (1.0 - calm * 0.92));
        paint = mix(paint, bright, max(foam, max(lace, comb) * 0.95));
        col = mix(uPaper, paint, wash.a);
    }

    // The pencilled table edge, lifted off the paper in places.
    float table = 618.0 + sin(p.x * 0.045) * 1.6 + sin(p.x * 0.013 + 1.0) * 2.4;
    bool drawn = (p.x > 70.0 && p.x < 289.0) || (p.x > 308.0 && p.x < 330.0) || (p.x > 750.0 && p.x < 862.0) || (p.x > 881.0 && p.x < 1000.0);
    if (drawn) col = mix(col, vec3(0.53, 0.54, 0.54), (1.0 - smoothstep(0.7, 0.7 + unit * 1.2, abs(p.y - table))) * 0.85);
    colour = vec4(col, 1.0);
}`;

const BATHSHEBA = `#version 300 es
precision highp float;
uniform sampler2D uView;
uniform vec2 uSize;
uniform float uTime;
uniform vec4 uRings[${GLASS_RINGS}];
uniform vec3 uSky; // night, gold, sunrise
out vec4 colour;
${COMMON}
${LIGHT}
const float HORIZON = 0.598;
float isSea(vec3 c, float y) { return smoothstep(0.03, 0.16, c.b - c.r) * smoothstep(HORIZON, HORIZON + 0.015, y); }
void main() {
    float unit = ${HEIGHT}.0 / uSize.y;
    vec2 p = vec2(gl_FragCoord.x - uSize.x * 0.5, uSize.y - gl_FragCoord.y) * unit + vec2(${CENTRE}.0, 0.0);
    vec2 g = (p - vec2(${GLASS.x}.0, ${GLASS.y}.0)) / vec2(${GLASS.width}.0, ${GLASS.height}.0);
    float t = uTime, deep = clamp((g.y - HORIZON) / (1.0 - HORIZON), 0.0, 1.0);
    vec3 view = texture(uView, g).rgb;
    float sea = isSea(view, g.y);

    vec2 bend = vec2(0.0);
    float line = 0.0, dip = 0.0;
    for (int i = 0; i < ${GLASS_RINGS}; i++) {
        vec4 ring = uRings[i];
        if (ring.z < 0.0 || ring.z > 3.2) continue;
        vec2 q = (p - ring.xy) / vec2(1.0, 0.30);
        float e = length(q) + (noise(vec2(atan(q.y, q.x) * 4.0, t * 0.6)) - 0.5) * 5.0, fade = 1.0 - smoothstep(1.4, 3.1, ring.z);
        float front = ring.w * (0.12 + 0.88 * (1.0 - exp(-ring.z * 1.7)));
        for (int j = 0; j < 3; j++) {
            float r = front - float(j) * mix(12.0, 30.0, smoothstep(0.0, 1.4, ring.z));
            if (r < 3.0) break;
            line = max(line, (1.0 - smoothstep(1.6, 3.6, abs(e - r))) * fade * (1.0 - 0.2 * float(j)));
            dip = max(dip, (1.0 - smoothstep(0.0, 8.0, abs(e - r - 6.0))) * fade);
        }
        bend += normalize(q + 0.01) * sin((e - front) / 4.0) * 0.006 * fade * exp(-abs(e - front) / 26.0);
    }

    // The swell rolls in, and the brush marks on it shift with it.
    float swell = sin(pow(deep + 0.05, 0.6) * 26.0 - t * 1.5 + 2.4 * noise(vec2(g.x * 5.0, t * 0.15)));
    bend += vec2((noise(vec2(g.x * 14.0 + t * 0.5, g.y * 60.0 - t * 1.3)) - 0.5) * 0.020, swell * 0.0075) * (0.25 + deep);
    vec3 moved = texture(uView, clamp(g + bend * sea, 0.004, 0.996)).rgb;
    vec3 col = mix(view, moved, sea * max(isSea(moved, g.y + bend.y), 0.35));
    col *= 1.0 + swell * 0.06 * sea * deep;

    // Bright brush marks slide shorewards.
    vec2 m = vec2(g.x * 9.0, pow(deep, 0.7) * 26.0 - t * 0.55);
    float mark = smoothstep(0.70, 0.76, living(m, t * 0.3) * 0.85 + noise(vec2(g.x * 50.0, m.y * 4.0)) * 0.15) * sea;
    vec2 moonAt = vec2(0.885, 0.17), sunAt = vec2(0.885, HORIZON - 0.035);
    float column = exp(-pow((g.x - 0.885 + 0.02 * swell) / 0.055, 2.0)) * smoothstep(HORIZON, HORIZON + 0.02, g.y);

    col = relight(col, uSky.xy, 0.86);
    float ratio = ${(GLASS.width / GLASS.height).toFixed(3)};
    float sky = 1.0 - smoothstep(HORIZON - 0.012, HORIZON - 0.004, g.y);
    float moon = length((g - moonAt) * vec2(ratio, 1.0)), sun = length((g - sunAt) * vec2(ratio, 1.0));
    col += vec3(0.30, 0.36, 0.50) * exp(-moon * 9.0) * uSky.x * sky;
    col = mix(col, vec3(0.99, 0.97, 0.88), (1.0 - smoothstep(0.045, 0.052, moon + (noise(p * 0.5) - 0.5) * 0.008)) * uSky.x);
    float star = step(0.985, hash(vec3(floor(g * vec2(46.0, 30.0)), 3.0))) * (1.0 - smoothstep(0.10, 0.22, length(fract(g * vec2(46.0, 30.0)) - 0.5)));
    float bluish = smoothstep(0.0, 0.10, view.b - view.r) * (1.0 - smoothstep(0.30, 0.44, g.y));
    col += vec3(0.8, 0.85, 1.0) * star * bluish * uSky.x * (0.6 + 0.4 * sin(t * 2.0 + g.x * 90.0));
    col = mix(col, vec3(1.0, 0.80, 0.48), exp(-sun * 5.0) * uSky.z * 0.6 * sky);
    col = mix(col, vec3(1.0, 0.95, 0.76), (1.0 - smoothstep(0.052, 0.062, sun)) * uSky.z * sky);

    vec3 glint = mix(vec3(0.99, 0.985, 0.95), vec3(1.0, 0.86, 0.60), uSky.y);
    col = mix(col, mix(glint, vec3(0.42, 0.56, 0.84), uSky.x), mark * 0.8);
    float sparkle = smoothstep(0.50, 0.58, living(vec2(g.x * 26.0, m.y * 1.7), t * 0.8));
    col = mix(col, mix(vec3(1.0, 0.86, 0.58), vec3(0.95, 0.96, 1.0), uSky.x), column * sparkle * max(uSky.x, uSky.z) * 0.9 * sea);
    col = mix(col, relight(vec3(0.10, 0.42, 0.62), uSky.xy, 0.86), dip * 0.55 * sea);
    col = mix(col, mix(vec3(0.99, 0.985, 0.95), vec3(0.78, 0.86, 1.0), uSky.x), line * 0.92 * smoothstep(HORIZON + 0.06, HORIZON + 0.12, g.y) * max(sea, 0.45));
    colour = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const PIECE_VERTEX = `#version 300 es
uniform vec4 uCell;   // atlas x, y, width, height
uniform vec4 uPlace;  // x, y, angle, shear
uniform vec4 uShape;  // width, height, anchor x, anchor y
uniform vec2 uSize;
out vec2 vUv;
void main() {
    vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    vUv = (uCell.xy + c * uCell.zw) / vec2(${ATLAS.width}.0, ${ATLAS.height}.0);
    vec2 q = (c - uShape.zw) * uShape.xy; q.x += q.y * uPlace.w;
    float s = sin(uPlace.z), k = cos(uPlace.z);
    vec2 p = vec2(q.x * k - q.y * s, q.x * s + q.y * k) + uPlace.xy;
    vec2 px = (p - vec2(${CENTRE}.0, 0.0)) * uSize.y / ${HEIGHT}.0 + vec2(uSize.x * 0.5, 0.0);
    gl_Position = vec4(px / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const PIECE = `#version 300 es
precision highp float;
uniform sampler2D uPieces;
uniform vec4 uInk; // colour to flood the shape with, and how much
uniform float uAlpha;
uniform vec2 uSky;
uniform float uLit; // how much the time of day changes it
in vec2 vUv;
out vec4 colour;
${LIGHT}
void main() {
    vec4 c = texture(uPieces, vUv);
    vec3 flat_ = relight(c.rgb / max(c.a, 0.004), uSky, uLit);
    colour = vec4(mix(flat_ * c.a, uInk.rgb * c.a, uInk.a), c.a) * uAlpha;
}`;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
const between = (t: number, from: number, to: number) => t >= from && t < to;

interface Draw {
    x: number;
    y: number;
    scale: number;
    scaleX?: number;
    scaleY?: number;
    angle?: number;
    shear?: number;
    alpha?: number;
    /** How much the time of day changes it, from 0 to 1. */
    lit?: number;
    ink?: readonly [number, number, number, number];
}

/** A point on a leap, and the angle of travel there. */
function arc(u: number, a: { x: number; y: number }, top: { x: number; y: number }, b: { x: number; y: number }) {
    const v = 1 - u;
    return {
        x: v * v * a.x + 2 * v * u * top.x + u * u * b.x,
        y: v * v * a.y + 2 * v * u * top.y + u * u * b.y,
        angle: Math.atan2(v * (top.y - a.y) + u * (b.y - top.y), v * (top.x - a.x) + u * (b.x - top.x)),
    };
}

async function loadImage(src: string, signal: AbortSignal) {
    const image = new Image();
    image.src = src;
    await image.decode();
    signal.throwIfAborted();
    return image;
}

class Rings {
    private readonly items: { x: number; y: number; start: number; reach: number }[] = [];
    readonly data: Float32Array;

    constructor(private readonly count: number) {
        this.data = new Float32Array(count * 4);
    }
    add(x: number, y: number, reach: number, start: number) {
        this.items.push({ x, y, start, reach });
        if (this.items.length > this.count) this.items.shift();
    }
    at(clock: number) {
        for (let i = 0; i < this.count; i++) {
            const ring = this.items[i];
            this.data.set(ring ? [ring.x, ring.y, clock - ring.start, ring.reach] : [0, 0, -1, 1], i * 4);
        }
        return this.data;
    }
}

export interface BajanShoreScene {
    destroy: () => void;
}

/** Returns null when the browser has no WebGL2. `hour` shows another time of day in Barbados. */
export async function createBajanShoreScene(
    canvas: HTMLCanvasElement,
    { still, hour, signal }: { still: boolean; hour?: number; signal: AbortSignal },
): Promise<BajanShoreScene | null> {
    const context = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!context) return null;
    const gl: WebGL2RenderingContext = context;

    const images = await Promise.all(
        ["water", "shore", "screen", "pieces"].map((name) => loadImage(`${ASSETS}/${name}.webp`, signal)),
    );

    const build = (vertex: string, fragment: string) => {
        const program = gl.createProgram();
        for (const [type, source] of [
            [gl.VERTEX_SHADER, vertex],
            [gl.FRAGMENT_SHADER, fragment],
        ] as const) {
            const shader = gl.createShader(type);
            if (!shader) throw new Error("Could not create a shader");
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
                throw new Error(gl.getShaderInfoLog(shader) ?? "Shader did not compile");
            }
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
            throw new Error(gl.getProgramInfoLog(program) ?? "Program did not link");
        }
        const cache = new Map<string, WebGLUniformLocation | null>();
        const at = (name: string) => {
            if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
            return cache.get(name) ?? null;
        };
        return { program, at };
    };
    const shore = build(FULLSCREEN, SHORE);
    const glass = build(FULLSCREEN, BATHSHEBA);
    const piece = build(PIECE_VERTEX, PIECE);

    const upload = (image: HTMLImageElement) => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return texture;
    };
    const textures = images.map(upload);
    const vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);

    let width = 0;
    let height = 0;
    let quality = 1;
    let sky: BarbadosSky = barbadosSky(new Date(), hour);
    let skyCheckedAt = 0;

    const pondRings = new Rings(POND_RINGS);
    const glassRings = new Rings(GLASS_RINGS);

    /** When the frog last set off, and when the fish did, on the scene's own clock. */
    let clock = 0;
    let leapAt = FIRST_LEAP;
    let fishAt = -Infinity;
    let lastStory = -1;

    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
        const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
        const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
        if (w === width && h === height) return;
        width = canvas.width = w;
        height = canvas.height = h;
    };

    const draw = (name: PieceName, o: Draw) => {
        const [x, y, w, h, anchorX, anchorY] = PIECES[name];
        gl.uniform4f(piece.at("uCell"), x, y, w, h);
        gl.uniform4f(piece.at("uPlace"), o.x, o.y, o.angle ?? 0, o.shear ?? 0);
        gl.uniform4f(piece.at("uShape"), w * o.scale * (o.scaleX ?? 1), h * o.scale * (o.scaleY ?? 1), anchorX, anchorY);
        gl.uniform4f(piece.at("uInk"), ...(o.ink ?? ([0, 0, 0, 0] as const)));
        gl.uniform1f(piece.at("uAlpha"), o.alpha ?? 1);
        gl.uniform1f(piece.at("uLit"), o.lit ?? 0.8);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    /** Limits drawing to a box in poster units. */
    const clip = (x: number, y: number, w: number, h: number) => {
        const unit = height / HEIGHT;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.floor(width / 2 + (x - CENTRE) * unit), Math.floor(height - (y + h) * unit), Math.ceil(w * unit), Math.ceil(h * unit));
    };

    const shadowInk = (alpha: number) => ({ alpha, ink: sky.night > 0.5 ? ([0.02, 0.06, 0.16, 1] as const) : ([0.07, 0.34, 0.48, 1] as const) });
    const isResting = (a: number) => a < 0 || a >= SETTLED;
    const isBlinking = (t: number) => between(t % 5.3, 1.2, 1.33) || between(t % 5.3, 3.9, 4.0) || between(t % 5.3, 4.16, 4.27);

    /** The frog on its leaf. `a` is its place in the story, `dip` how far the leaf is pressed down. */
    const drawFrogOnLeaf = (a: number, dip: number) => {
        const seat = { x: FROG.x, y: FROG.y + dip, scale: FROG.size };
        const breath = 1 + 0.014 * Math.sin(clock * 5.2);
        if (isResting(a)) {
            draw(isBlinking(clock) ? "blink" : "sit", { ...seat, scaleY: breath });
            // Whistling frogs sing once it is dark.
            const beat = clock % 2.4;
            if (sky.night > 0.4 && beat < 1.1) {
                draw("song", { x: FROG.x - 74 - 10 * beat, y: FROG.y - 72 + dip, scale: 0.5 + 0.12 * beat, alpha: sky.night * smooth(0, 0.15, beat) * (1 - smooth(0.6, 1.1, beat)), lit: 0 });
            }
            return;
        }
        if (a < LEAP) return draw("crouch", seat);
        if (a < LANDED) return;
        if (a < LANDED + 0.18) return draw("crouch", { ...seat, scaleX: -1 });
        if (a < TURN) return draw("sit", { ...seat, scaleX: -1, scaleY: breath });
        const u = (a - TURN) / (SETTLED - TURN); // a small hop round to face the sea again
        draw(u < 0.5 ? "sit" : "crouch", { ...seat, y: seat.y - 13 * Math.sin(u * Math.PI), scaleX: u < 0.5 ? -1 : 1 });
    };

    /** The frog in the air, on the way into the laptop or back out of it. */
    const drawFrogInAir = (a: number) => {
        if (between(a, LEAP, SPLASH)) {
            const u = (a - LEAP) / (SPLASH - LEAP);
            const at = arc(u, { x: FROG.x - 6, y: FROG.y - 28 }, { x: 660, y: -110 }, { x: DIVE.x + 4, y: DIVE.y - 6 });
            draw("leap", { x: at.x, y: at.y, scale: FROG.size * (1 + 0.16 * Math.sin(u * Math.PI)) + (DIVE.size - FROG.size) * smooth(0.45, 1, u), scaleX: 0.92 + 0.1 * Math.sin(u * Math.PI), angle: at.angle - Math.PI });
        } else if (between(a, CLIMB_OUT, LANDED)) {
            const u = (a - CLIMB_OUT) / (LANDED - CLIMB_OUT);
            const at = arc(u, { x: DIVE.x + 6, y: DIVE.y - 10 }, { x: 700, y: -90 }, { x: FROG.x, y: FROG.y - 26 });
            draw("leap", { x: at.x, y: at.y, scale: DIVE.size + (FROG.size - DIVE.size) * smooth(0, 0.5, u), scaleX: -(0.88 + 0.1 * Math.sin(u * Math.PI)), angle: at.angle * 0.9, alpha: smooth(0, 0.06, u) });
        }
    };

    const drawAirShadow = (a: number) => {
        if (!between(a, LEAP, SPLASH)) return;
        const u = (a - LEAP) / (SPLASH - LEAP);
        draw("leap", { x: FROG.x - 6 - 420 * u, y: 238 + 60 * u, scale: FROG.size * 0.82, scaleY: 0.62, angle: -0.12, ...shadowInk(0.5 * smooth(0.06, 0.2, u) * (1 - smooth(0.36, 0.56, u))) });
    };

    /** The frog taking a look round Bathsheba, up to its chin in the sea. */
    const drawFrogInGlass = (a: number) => {
        if (!between(a, SURFACE, CLIMB_OUT)) return;
        const rise = smooth(SURFACE, SURFACE + 0.35, a);
        const bob = 1.6 * Math.sin(a * 2.6);
        const line = DIVE.y + 1;
        clip(GLASS.x, GLASS.y, GLASS.width, line - GLASS.y);
        const isTurned = a > 4.4;
        draw(isBlinking(clock) ? "blink" : "sit", { x: DIVE.x, y: line + 22 + (1 - rise) * 46 + bob, scale: DIVE.size * 1.12, scaleX: isTurned ? -1 : 1 });
        gl.disable(gl.SCISSOR_TEST);
    };

    const drawSplash = (age: number, size: number) => {
        if (age < 0 || age > 1.3) return;
        const { x, y } = DIVE;
        const alpha = 1;
        // Drops fly right out of the laptop.
        if (age < 0.7) {
            for (const [vx, vy, scale] of [[-210, -330, 0.5], [-120, -430, 0.38], [150, -390, 0.46], [235, -290, 0.36], [-290, -210, 0.32], [60, -500, 0.32]]) {
                draw("bead", { x: x + vx * age * size, y: y - 20 + (vy * age + 900 * age * age) * size, scale: scale * (0.6 + 0.4 * size), alpha: alpha * (1 - smooth(0.52, 0.7, age)), lit: 0.4 });
            }
        }
        if (age < 0.36) {
            const rise = 1 - (1 - clamp01(age / 0.16)) ** 3;
            draw("crown", { x, y: y + 6, scale: 0.44 * size, scaleX: 0.55 + 0.5 * rise, scaleY: (0.3 + 0.75 * rise) * (1 - 0.35 * smooth(0.22, 0.36, age)), alpha: 1 - smooth(0.27, 0.36, age), lit: 0.4 });
        }
        if (between(age, 0.22, 0.86)) {
            const rise = smooth(0.22, 0.34, age) * (1 - smooth(0.5, 0.86, age));
            draw("column", { x, y: y + 4, scale: 0.4 * size, scaleX: 0.75 + 0.3 * rise, scaleY: 0.12 + 0.95 * rise, alpha: smooth(0.2, 0.28, age) * (1 - smooth(0.74, 0.86, age)), lit: 0.4 });
        }
    };

    /** Two long skims over the shallows, tapping the water in between. */
    const FISH_HOPS = [
        [{ x: 96, y: 214 }, { x: 236, y: 10 }, { x: 388, y: 232 }],
        [{ x: 388, y: 232 }, { x: 520, y: 86 }, { x: 668, y: 270 }],
    ] as const;
    const drawFish = (age: number) => {
        if (age < 0 || age >= FISH_TIME) return;
        const half = FISH_TIME / 2;
        const hop = age < half ? 0 : 1;
        const u = (age - hop * half) / half;
        const [from, top, to] = FISH_HOPS[hop];
        const at = arc(u, from, top, to);
        const alpha = (hop ? 1 : smooth(0, 0.1, u)) * (hop ? 1 - smooth(0.9, 1, u) : 1);
        const floor = from.y + (to.y - from.y) * u;
        draw("fish", { x: at.x - 14, y: floor + 16, scale: 0.5, scaleX: -1, scaleY: 0.42, ...shadowInk(0.42 * alpha) });
        draw("fish", { x: at.x, y: at.y, scale: 0.62, scaleX: -1, scaleY: 1 + 0.07 * Math.sin(age * 34), angle: at.angle * 0.62, alpha });
        for (let i = 0; i < 4; i++) {
            const d = u - 0.04 * i;
            if (d > 0 && d < 0.45) draw("bead", { x: from.x + 20 + i * 15 + d * 90, y: from.y - 8 - Math.sin((d / 0.45) * Math.PI) * (46 - i * 8), scale: 0.36 - i * 0.05, alpha: 1 - smooth(0.3, 0.45, d), lit: 0.4 });
        }
    };

    /** Sets off everything that happens at a moment rather than over time. */
    const runStory = () => {
        if (clock - leapAt >= EVERY) leapAt = clock;
        const a = clock - leapAt;
        const passes = (moment: number) => lastStory < moment && a >= moment;
        if (a < lastStory) lastStory = -1;
        if (passes(LEAP)) pondRings.add(842, 238, 225, clock);
        if (passes(SPLASH)) glassRings.add(DIVE.x, DIVE.y, 170, clock);
        if (passes(SURFACE)) glassRings.add(DIVE.x, DIVE.y, 74, clock);
        if (passes(4.4)) glassRings.add(DIVE.x, DIVE.y, 60, clock);
        if (passes(CLIMB_OUT)) glassRings.add(DIVE.x, DIVE.y, 130, clock);
        if (passes(LANDED)) pondRings.add(842, 238, 180, clock);
        if (passes(FISH)) {
            fishAt = clock;
            pondRings.add(FISH_HOPS[0][0].x, FISH_HOPS[0][0].y, 110, clock);
        }
        if (passes(FISH + FISH_TIME / 2)) pondRings.add(FISH_HOPS[1][0].x, FISH_HOPS[1][0].y, 100, clock);
        if (passes(FISH + FISH_TIME)) pondRings.add(FISH_HOPS[1][2].x, FISH_HOPS[1][2].y, 170, clock);
        lastStory = a;
        return a;
    };

    const render = () => {
        const a = runStory();
        if (clock - skyCheckedAt > 20) {
            sky = barbadosSky(new Date(), hour);
            skyCheckedAt = clock;
        }
        const turn = (seconds: number, phase = 0) => Math.sin((clock * 2 * Math.PI) / seconds + phase);

        gl.viewport(0, 0, width, height);
        gl.disable(gl.BLEND);
        gl.useProgram(shore.program);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[1]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[0]);
        gl.uniform1i(shore.at("uWater"), 0);
        gl.uniform1i(shore.at("uShore"), 1);
        gl.uniform2f(shore.at("uSize"), width, height);
        gl.uniform1f(shore.at("uTime"), clock);
        gl.uniform3f(shore.at("uPaper"), 249 / 255, 247 / 255, 240 / 255);
        gl.uniform2f(shore.at("uSky"), sky.night, sky.gold);
        gl.uniform4fv(shore.at("uRings[0]"), pondRings.at(clock));
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        const bindPieces = () => {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.useProgram(piece.program);
            gl.bindTexture(gl.TEXTURE_2D, textures[3]);
            gl.uniform1i(piece.at("uPieces"), 0);
            gl.uniform2f(piece.at("uSize"), width, height);
            gl.uniform2f(piece.at("uSky"), sky.night, sky.gold);
        };
        bindPieces();

        // Things adrift: two small leaves and a pair of Pride of Barbados blossoms.
        for (const [name, x, y, scale, phase] of [["leaf-f", -640, 66, 0.667, 1], ["leaf-g", 1330, 132, 0.667, 3], ["bloom-gold", 186, 196, 0.5, 2], ["bloom-red", 250, 226, 0.62, 0]] as const) {
            const place = { x: x + 5 * turn(11, phase), y: y + 2.2 * turn(5, phase), scale, scaleY: name.startsWith("bloom") ? 0.8 : 1, angle: 0.07 * turn(8, phase) };
            draw(name, { ...place, x: place.x - 3, y: place.y + 9, ...shadowInk(0.3) });
            draw(name, place);
        }

        // The frog's leaf gives as it pushes off, and again when it lands.
        const spring = (from: number, push: number) => {
            const s = a - from;
            return s < 0 || s > 2.4 ? 0 : push * Math.exp(-s * 2.6) * Math.cos(s * 11);
        };
        const dip = 1.7 * turn(6) + 4 * smooth(0, 0.2, a) * (1 - smooth(LEAP, LEAP + 0.06, a)) + spring(LEAP + 0.06, -6) + spring(LANDED, 6);
        draw("leaf-a", { x: 870 + 1.6 * turn(12), y: 208 + dip, scale: 1 / 1.5, angle: 0.009 * turn(12) });
        drawAirShadow(a);
        drawFrogOnLeaf(a, dip);

        // Sea-grape limbs reach in from above and stir in the breeze.
        const breeze = 0.010 * turn(7) + 0.004 * turn(3.1, 1);
        const left = { x: -430, y: -76, scale: 0.924, angle: 0.062 + breeze, shear: 0.03 * turn(4.3) };
        const right = { x: 1650, y: -72, scale: 0.924, angle: -0.062 - breeze, shear: 0.03 * turn(4.7, 2) };
        draw("branch-left", { ...left, x: left.x - 14, y: left.y + 44, ...shadowInk(0.2) });
        draw("branch-right", { ...right, x: right.x - 14, y: right.y + 44, ...shadowInk(0.2) });
        draw("branch-left", left);
        draw("branch-right", right);
        drawFish(clock - fishAt);

        // The laptop looks out over Bathsheba.
        clip(GLASS.x, GLASS.y - 1, GLASS.width + 1, GLASS.height + 2);
        gl.disable(gl.BLEND);
        gl.useProgram(glass.program);
        gl.bindTexture(gl.TEXTURE_2D, textures[2]);
        gl.uniform1i(glass.at("uView"), 0);
        gl.uniform2f(glass.at("uSize"), width, height);
        gl.uniform1f(glass.at("uTime"), clock);
        gl.uniform3f(glass.at("uSky"), sky.night, sky.gold, sky.sunrise);
        gl.uniform4fv(glass.at("uRings[0]"), glassRings.at(clock));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
        bindPieces();
        drawFrogInGlass(a);
        draw("laptop", { x: 262, y: 338, scale: 1 / 1.6, lit: 0.1 });
        drawFrogInAir(a);
        drawSplash(a - SPLASH, 1);
        drawSplash(a - CLIMB_OUT, 0.62);
    };

    let frame = 0;
    let last = 0;
    let isVisible = true;
    let isDestroyed = false;
    let slowFrames = 0;

    const tick = (now: number) => {
        const elapsed = last ? now - last : 16;
        last = now;
        // A background tab or a pause must not make the frog skip ahead.
        clock += Math.min(elapsed, 100) / 1000;
        if (elapsed > 26 && elapsed < 100) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 40 && quality > 0.7) {
            quality -= 0.2;
            slowFrames = 0;
        }
        resize();
        render();
        frame = requestAnimationFrame(tick);
    };
    const update = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (isDestroyed) return;
        if (still) {
            clock = 1;
            resize();
            render();
        } else if (isVisible && !document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    };

    // Visitors can trail ripples through the sea, on the shore or in the laptop.
    const locate = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        const unit = HEIGHT / box.height;
        const x = (event.clientX - box.left - box.width / 2) * unit + CENTRE;
        const y = (event.clientY - box.top) * unit;
        return {
            x,
            y,
            isFrog: Math.abs(x - FROG.x) < 84 && Math.abs(y - (FROG.y - 48)) < 72 && isResting(clock - leapAt),
            isGlass: between(x, GLASS.x, GLASS.x + GLASS.width) && between(y, GLASS.y, GLASS.y + GLASS.height),
        };
    };
    let trail = { x: 0, y: 0, at: -1 };
    const stir = (event: PointerEvent, reach: number) => {
        const { x, y, isGlass } = locate(event);
        if (isGlass) {
            if (y > GLASS.y + GLASS.height * 0.68) glassRings.add(x, y, reach * 0.55, clock);
        } else if (y < 400) {
            pondRings.add(x, y, reach, clock);
        }
        trail = { x, y, at: clock };
    };
    const onMove = (event: PointerEvent) => {
        const { x, y, isFrog } = locate(event);
        canvas.style.cursor = isFrog ? "pointer" : "";
        if (Math.hypot(x - trail.x, y - trail.y) > 62 && clock - trail.at > 0.15) stir(event, 84);
    };
    const onDown = (event: PointerEvent) => {
        if (locate(event).isFrog) {
            leapAt = clock;
            lastStory = -1;
            canvas.style.cursor = "";
        } else {
            stir(event, 165);
        }
    };

    const sizes = new ResizeObserver(() => still && update());
    const visibility = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        update();
    });
    sizes.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", update);
    if (!still) {
        canvas.addEventListener("pointermove", onMove);
        canvas.addEventListener("pointerdown", onDown);
    }
    update();

    return {
        destroy: () => {
            isDestroyed = true;
            cancelAnimationFrame(frame);
            sizes.disconnect();
            visibility.disconnect();
            document.removeEventListener("visibilitychange", update);
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerdown", onDown);
            canvas.style.cursor = "";
            textures.forEach((texture) => gl.deleteTexture(texture));
            [shore, glass, piece].forEach(({ program }) => gl.deleteProgram(program));
            gl.deleteVertexArray(vertexArray);
        },
    };
}
