/**
 * The painted Bathsheba beach, drawn live in WebGL2.
 *
 * The layers in public/assets/hero/bathsheba-painted come from
 * design-samples/bathsheba-layers.cjs. Surf, sparkle, grass and birds are not in
 * them: they are individual brush strokes, placed and moved here.
 *
 * Every position is in "painting pixels" on a 2400 x 1600 sheet.
 */

const PAINTING = { width: 2400, height: 1600 };
const HORIZON = 953;
const FOLDER = "/assets/hero/bathsheba-painted/";
const LAYERS = ["sky", "clouds", "land", "sea", "sea-mask", "rock", "figure"] as const;
type Layer = (typeof LAYERS)[number];

const ROCK = { x: 960, y: 490, width: 880, height: 610 };
const FIGURE = { x: 360, y: 1248, width: 220, height: 140 };

/** Where the calm waterline sits, far to near. */
const WATERLINE = [
    [0, 1066],
    [314, 1088],
    [554, 1140],
    [738, 1228],
    [868, 1317],
    [997, 1402],
    [1218, 1479],
    [1440, 1568],
    [1606, 1649],
];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (from: number, to: number, value: number) => {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
};

/** Same strokes on every visit. */
function createRandom(seed: number) {
    let state = seed;
    return (min = 0, max = 1) => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return min + (max - min) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
    };
}

// ---------------------------------------------------------------- shaders

const SHARED = /* glsl */ `#version 300 es
precision highp float;
uniform vec4 uMap;      // the part of the sheet on screen: x, y, width, height
uniform float uTime;
uniform float uReveal;  // 0 to 1 while the picture paints itself in
uniform float uCrop;    // 1 when the screen is narrower than the sheet
uniform sampler2D uGrain; // r: paper tooth, g: soft noise

const float PI = 3.14159265;

float tooth(vec2 p) { return texture(uGrain, p / 512.0).r; }
float soft(vec2 p) { return texture(uGrain, p / 512.0).g; }

vec4 toClip(vec2 p) {
    vec2 at = (p - uMap.xy) / uMap.zw;
    return vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
}

// How much paint is on the paper here: grows on load, runs out at cropped sides.
float laid(vec2 p) {
    float rough = soft(p * vec2(0.5, 1.7)) - 0.5;
    float from = length((p - vec2(1250.0, 960.0)) / vec2(1500.0, 1050.0));
    float painted = smoothstep(0.0, 0.09, uReveal * 1.75 - 0.1 - from + rough * 0.5 + (tooth(p) - 0.5) * 0.16);
    float side = min(p.x - uMap.x, uMap.x + uMap.z - p.x);
    float inside = smoothstep(0.0, 60.0, side - 60.0 + rough * 190.0 + (tooth(p) - 0.5) * 60.0);
    return painted * mix(1.0, inside, uCrop);
}

// The bumps of the paper, over everything.
vec3 relief(vec3 colour, float alpha, vec2 p) {
    float bump = (tooth(p) - tooth(p - 1.5)) * 0.045 + (tooth(p) - 0.5) * 0.014;
    return colour + bump * alpha;
}

// ---- waves. "away" is the distance out from the waterline, "along" runs beside it.
const float WAVE = 620.0;
const float SPEED = 84.0;
const float REACH = 105.0;

float waveAt(float away, float along) {
    return (away + uTime * SPEED) / WAVE + 0.13 * sin(along / 330.0) + 0.05 * sin(along / 121.0 + 2.0);
}
// How far up the sand the water has run.
float runUp(float turn, float along) {
    return REACH * pow(max(sin(PI * pow(turn, 0.52)), 0.0), 1.25) * (0.8 + 0.2 * sin(along / 190.0));
}
float breaker(float away, float along) {
    float w = waveAt(away, along);
    float k = floor(w), f = w - k;
    float patchy = soft(vec2(along * 0.42 + k * 91.0, k * 57.0 + away * 0.05));
    float near = smoothstep(2300.0, 300.0, away);
    float strength = smoothstep(0.46, 0.7, patchy + near * 0.3);
    return strength * smoothstep(0.0, 0.03, f) * exp(-f * mix(10.0, 6.0, near)) * smoothstep(0.0, 60.0, away);
}
`;

const SCENE_VERTEX = `${SHARED}
in vec2 uv;
out vec2 vP;
void main() {
    vP = uMap.xy + uv * uMap.zw;
    gl_Position = toClip(vP);
}`;

const SCENE_FRAGMENT = `${SHARED}
uniform sampler2D uSky, uClouds, uLand, uSea, uMask, uField;
in vec2 vP;
out vec4 outColor;

vec4 layer(sampler2D image, vec2 p, vec4 box) {
    vec2 at = (p - box.xy) / box.zw;
    vec4 c = texture(image, at);
    vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
    return c * inside.x * inside.y;
}
vec3 over(vec3 below, vec4 paint) { return below * (1.0 - paint.a) + paint.rgb; }

vec4 clouds(vec2 p) {
    float near = p.y - 70.0, far = p.y - 690.0;
    vec4 high = near > 1.0 && near < 519.0 ? texture(uClouds, vec2((p.x + uTime * 10.0) / 2400.0, near / 760.0)) : vec4(0.0);
    vec4 low = far > 1.0 && far < 239.0 ? texture(uClouds, vec2((p.x + 700.0 + uTime * 4.5) / 2400.0, (520.0 + far) / 760.0)) : vec4(0.0);
    return high + low * (1.0 - high.a);
}

vec3 seaColour(vec2 p) { return texture(uSea, vec2(p.x / 2400.0, clamp((p.y - 952.0) / 648.0, 0.004, 0.996))).rgb; }

void main() {
    vec2 p = vP;
    vec3 colour = vec3(0.980, 0.969, 0.937);
    float paint = laid(p);

    // a slow wander, so the pencil in the sky never sits perfectly still
    vec2 wander = vec2(soft(p * 0.4 + uTime * 1.5), soft(p * 0.4 + 200.0 - uTime * 1.2)) - 0.5;
    if (p.y < 985.0) {
        colour = over(colour, layer(uSky, p + wander * 14.0, vec4(0.0, 100.0, 2400.0, 880.0)) * paint);
        colour = over(colour, clouds(p + wander * 9.0) * paint);
    }
    colour = over(colour, layer(uLand, p, vec4(0.0, 780.0, 1920.0, 820.0)) * paint);

    if (p.y > 952.0) {
        float depth = clamp((p.y - 953.0) / 647.0, 0.0, 1.0);
        vec2 field = texture(uField, vec2((p.x + 200.0) / 2800.0, (p.y - 953.0) / 650.0)).rg;
        float away = field.x, along = field.y;
        float w = waveAt(away, along);
        float rolling = smoothstep(5200.0, 1500.0, away) * smoothstep(-20.0, 260.0, away);

        // paint carried shorewards: two copies take turns, so it never jumps
        vec2 q = p + vec2(0.0, sin(w * 2.0 * PI) * 9.0 * depth * rolling);
        q += (vec2(soft(p * 0.8 + uTime * 9.0), soft(p * 0.8 + 130.0 - uTime * 7.0)) - 0.5) * (4.0 + 18.0 * depth);
        vec2 flow = vec2(-0.94, 0.34) * (4.0 + 24.0 * depth);
        float turn = uTime / 7.0;
        float a = fract(turn), b = fract(turn + 0.5);
        vec3 sea = mix(seaColour(q - flow * 7.0 * (a - 0.5)), seaColour(q - flow * 7.0 * (b - 0.5)), abs(a * 2.0 - 1.0));

        // light on the front of each swell, shade behind it
        float f = fract(w);
        float face = exp(-pow((f - 0.94) * 7.0, 2.0)) + exp(-pow((f + 0.06) * 7.0, 2.0));
        float grainy = 0.55 + 0.9 * soft(vec2(along * 1.6, away * 0.5));
        sea = mix(sea, vec3(0.56, 0.87, 0.86), face * rolling * 0.42 * grainy);
        sea *= 1.0 - 0.13 * rolling * exp(-pow((f - 0.3) * 4.0, 2.0));

        // brush marks that ride along with the water
        float marks = soft(vec2(along * 0.8 + 60.0, (away + uTime * SPEED * 0.55) * 2.1)) - 0.5;
        sea *= 1.0 + marks * 0.34 * smoothstep(4200.0, 600.0, away);

        // the water's edge, running up the sand and sliding back
        float cycle = fract(waveAt(0.0, along));
        float edge = away + runUp(cycle, along);
        float ragged = edge + (tooth(p) - 0.5) * 26.0 + (soft(p * 2.2) - 0.5) * 34.0;
        float shallow = smoothstep(-10.0, 230.0, edge);
        sea = mix(vec3(0.70, 0.91, 0.90), sea, 0.35 + 0.65 * shallow);
        float cover = texture(uMask, vec2(p.x / 2400.0, (p.y - 952.0) / 648.0)).r * paint;

        // sand stays dark where the last wave wet it
        float wet = smoothstep(-REACH, -REACH * 0.55, away) * cover;
        colour *= mix(vec3(1.0), vec3(0.90, 0.925, 0.965), wet);

        float wash = smoothstep(-4.0, 8.0, ragged) * mix(0.62, 1.0, shallow);
        colour = mix(colour, sea, wash * cover);

        // soft white underneath the surf strokes
        float streak = smoothstep(0.35, 0.7, soft(vec2(along * 0.9, away * 2.6)) * 0.7 + tooth(p) * 0.4);
        float foam = breaker(away, along) * rolling * 0.75 * streak;
        float lace = smoothstep(-2.0, 6.0, ragged) * smoothstep(34.0, 6.0, ragged) * mix(0.9, 0.3, smoothstep(0.25, 0.95, cycle));
        colour = mix(colour, vec3(1.0, 0.988, 0.957), clamp(foam + lace, 0.0, 0.92) * cover);
    }
    outColor = vec4(relief(colour, 1.0, p), 1.0);
}`;

/** Surf, sparkle and the white water round the rock: one dry brush mark each. */
const MARK_VERTEX = `${SHARED}
in vec2 uv;
in vec4 aPlace; // x, y, length, width
in vec4 aField; // away, along, angle, kind
in vec3 aMore;  // shore direction x, y, seed
out vec2 vUv;
out vec2 vP;
flat out vec3 vLook; // alpha, seed, kind
void main() {
    vec2 at = aPlace.xy;
    float away = aField.x, along = aField.y, kind = aField.w, seed = aMore.z;
    float depth = clamp((at.y - 953.0) / 647.0, 0.0, 1.0);
    float alpha = 0.0, grow = 1.0;
    if (kind < 0.5) { // breaking waves
        float foam = breaker(away, along) * smoothstep(9000.0, 5000.0, away);
        alpha = smoothstep(seed * 0.62 + 0.05, seed * 0.62 + 0.2, foam);
        at.y += sin(waveAt(away, along) * 2.0 * PI) * 9.0 * depth;
        at += vec2(-0.94, 0.34) * 26.0 * depth * (fract(waveAt(away, along)) - 0.2);
        grow = 0.6 + 0.4 * alpha;
    } else if (kind < 1.5) { // the edge of the water on the sand
        float cycle = fract(waveAt(0.0, along));
        bool left = seed > 0.7; // these stay behind at the high mark and fade
        float reach = left && cycle > 0.26 ? runUp(0.26, along) : runUp(cycle, along);
        at -= aMore.xy * (reach - away);
        alpha = left ? smoothstep(0.1, 0.26, cycle) * (1.0 - smoothstep(0.3, 0.75, cycle)) : mix(0.95, 0.3, smoothstep(0.3, 0.95, cycle));
    } else if (kind < 2.5) { // sparkle
        float beat = uTime * (0.16 + 0.2 * fract(seed * 17.0)) + seed * 43.0;
        float turn = fract(beat);
        alpha = smoothstep(0.0, 0.25, turn) * smoothstep(1.0, 0.6, turn) * 0.85;
        at += vec2(-0.94, 0.34) * (turn - 0.5) * 46.0 * depth;
        at += (vec2(fract(sin(floor(beat) * 12.9 + seed * 78.2) * 437.5), fract(sin(floor(beat) * 39.3 + seed * 11.1) * 213.7)) - 0.5) * vec2(120.0, 26.0) * (0.2 + depth);
    } else { // round the foot of the rock
        float lap = sin(uTime * 0.86 - at.x / 95.0);
        at.y += lap * 5.0 + (seed - 0.5) * 5.0 * sin(uTime * 1.3 + seed * 40.0);
        alpha = smoothstep(-1.2, 1.0, lap + (seed - 0.5) * 1.6) * 0.85;
        grow = 0.8 + 0.25 * lap;
    }
    float a = aField.z + 0.05 * sin(uTime * 0.9 + seed * 60.0);
    vec2 dir = vec2(cos(a), sin(a));
    vec2 half2 = vec2(aPlace.z * grow, aPlace.w) * 0.5;
    vec2 box = uv * 2.0 - 1.0;
    vP = at + dir * box.x * half2.x + vec2(-dir.y, dir.x) * box.y * half2.y;
    vUv = box;
    vLook = vec3(alpha, seed, kind);
    gl_Position = alpha < 0.01 ? vec4(2.0, 2.0, 0.0, 1.0) : toClip(vP);
}`;

const MARK_FRAGMENT = `${SHARED}
uniform sampler2D uMask;
in vec2 vUv;
in vec2 vP;
flat in vec3 vLook;
out vec4 outColor;
void main() {
    float body = (1.0 - smoothstep(0.55, 1.0, abs(vUv.x))) * (1.0 - smoothstep(0.35, 1.0, abs(vUv.y) + 0.25 * vUv.x * vUv.x));
    float bristle = soft(vec2(vUv.x * 26.0 + vLook.y * 900.0, vUv.y * 60.0 + vLook.y * 300.0));
    float dry = smoothstep(0.24, 0.56, tooth(vP) * 0.62 + bristle * 0.5 - (1.0 - body) * 0.3);
    float cover = texture(uMask, vec2(vP.x / 2400.0, (vP.y - 952.0) / 648.0)).r * step(953.0, vP.y);
    if (vLook.z > 2.5) cover = 1.0;
    float alpha = vLook.x * dry * smoothstep(0.0, 0.35, body) * cover * laid(vP) * 0.94;
    vec3 colour = vec3(1.0, 0.988, 0.957);
    if (vLook.z > 1.5 && vLook.z < 2.5 && fract(vLook.y * 7.0) > 0.72) colour = vec3(0.988, 0.870, 0.808);
    if (vLook.z > 2.5 && vLook.y < 0.2) colour = vec3(0.745, 0.886, 0.910);
    outColor = vec4(relief(colour * alpha, alpha, vP), alpha);
}`;

/** Grass on the rock, and the birds: tapered strokes that can bend. */
const BLADE_VERTEX = `${SHARED}
in vec2 uv;
in vec4 aRoot;  // x, y, length, width
in vec4 aShape; // angle, curve, how much the wind moves it, seed
in vec4 aColour;
out vec2 vP;
out vec4 vColour;
void main() {
    float gust = soft(vec2(aRoot.x * 0.35 + uTime * 46.0, 40.0));
    float wind = -(0.12 + 0.95 * smoothstep(0.32, 0.72, gust)) * 0.75 + 0.13 * sin(uTime * 3.1 + aRoot.x * 0.05 + aShape.w * 6.0);
    float a = aShape.x + (aShape.y + wind * aShape.z) * uv.x;
    float a0 = aShape.x + (aShape.y + wind * aShape.z) * uv.x * 0.5;
    vec2 at = aRoot.xy + vec2(cos(a0), sin(a0)) * aRoot.z * uv.x;
    vP = at + vec2(-sin(a), cos(a)) * (uv.y - 0.5) * aRoot.w * (1.0 - 0.88 * uv.x);
    vColour = aColour;
    gl_Position = toClip(vP);
}`;

const BLADE_FRAGMENT = `${SHARED}
in vec2 vP;
in vec4 vColour;
out vec4 outColor;
void main() {
    float alpha = vColour.a * (0.72 + 0.4 * tooth(vP)) * laid(vP);
    alpha = min(alpha, 1.0);
    outColor = vec4(relief(vColour.rgb * alpha, alpha, vP), alpha);
}`;

/** The rock and the three parts of the figure. */
const SPRITE_VERTEX = `${SHARED}
in vec2 uv;
uniform vec4 uBox;
uniform vec4 uCell;
uniform vec3 uTurn; // pivot x, y, angle
out vec2 vUv;
out vec2 vP;
void main() {
    vec2 at = uBox.xy + uv * uBox.zw - uTurn.xy;
    float c = cos(uTurn.z), s = sin(uTurn.z);
    vP = uTurn.xy + vec2(at.x * c - at.y * s, at.x * s + at.y * c);
    vUv = uCell.xy + uv * uCell.zw;
    gl_Position = toClip(vP);
}`;

const SPRITE_FRAGMENT = `${SHARED}
uniform sampler2D uImage;
in vec2 vUv;
in vec2 vP;
out vec4 outColor;
void main() {
    vec4 paint = texture(uImage, vUv) * laid(vP);
    outColor = vec4(relief(paint.rgb, paint.a, vP), paint.a);
}`;

// ---------------------------------------------------------------- helpers

function loadImage(src: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Could not load ${src}`));
        image.src = src;
    });
}

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
        const shader = gl.createShader(type);
        if (!shader) throw new Error("Could not create shader");
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
            throw new Error(gl.getShaderInfoLog(shader) ?? "Could not compile shader");
        }
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, "uv");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "Could not link program");
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    const uniform = (name: string) => {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
        return locations.get(name) ?? null;
    };
    return { program, uniform };
}

/** A repeating tile of paper tooth (r) and soft noise (g). */
function createGrain() {
    const size = 512;
    const hash = (x: number, y: number, seed: number) => {
        let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 974634777);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const noise = (x: number, y: number, cells: number, seed: number) => {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        const x0 = Math.floor(u);
        const y0 = Math.floor(v);
        const fx = smooth(0, 1, u - x0);
        const fy = smooth(0, 1, v - y0);
        const at = (i: number, j: number) => hash((x0 + i) % cells, (y0 + j) % cells, seed);
        return mix(mix(at(0, 0), at(1, 0), fx), mix(at(0, 1), at(1, 1), fx), fy);
    };
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const i = (y * size + x) * 4;
            const tooth = 0.5 + (noise(x, y, 222, 1) - 0.5) * 0.95 + (noise(x, y, 93, 2) - 0.5) * 0.6;
            const soft =
                noise(x, y, 8, 3) * 0.5 + noise(x, y, 17, 4) * 0.27 + noise(x, y, 35, 5) * 0.15 + noise(x, y, 71, 6) * 0.08;
            data[i] = clamp(tooth) * 255;
            data[i + 1] = clamp(0.5 + (soft - 0.5) * 1.5) * 255;
            data[i + 3] = 255;
        }
    }
    return { data, size };
}

/**
 * Lays the sea out as flat ground seen from standing height, so waves can run
 * parallel to the real shore and bunch up towards the horizon.
 */
function createShore() {
    const EYE = 400;
    const FOCAL = 1800;
    const toGround = (x: number, y: number) => {
        const drop = Math.max(y - HORIZON, 3);
        return [((x - 1200) * EYE) / drop, (FOCAL * EYE) / drop];
    };
    const fromGround = (x: number, z: number) => [1200 + (x * FOCAL) / z, HORIZON + (FOCAL * EYE) / z];

    // a smooth line through the waterline points, near end first
    const points = [...WATERLINE].reverse();
    const line: number[][] = [];
    for (let i = 0; i < points.length - 1; i++) {
        const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
        for (let j = 0; j < 10; j++) {
            const t = j / 10;
            const at = (k: number) =>
                0.5 *
                (2 * p1[k] +
                    (p2[k] - p0[k]) * t +
                    (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
                    (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
            line.push(toGround(at(0), at(1)));
        }
    }
    line.push(toGround(points[points.length - 1][0], points[points.length - 1][1]));
    const extend = (from: number[], to: number[], length: number) => {
        const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
        return [to[0] + ((to[0] - from[0]) / d) * length, to[1] + ((to[1] - from[1]) / d) * length];
    };
    line.unshift(extend(line[6], line[0], 3000));
    line.push(extend(line[line.length - 7], line[line.length - 1], 40000));
    const lengths = [0];
    for (let i = 1; i < line.length; i++) {
        lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    }

    /** Distance out to sea (negative on the sand) and distance along the shore. */
    const locate = (x: number, y: number) => {
        const [gx, gz] = toGround(x, y);
        let best = Infinity;
        let away = 0;
        let along = 0;
        for (let i = 1; i < line.length; i++) {
            const [ax, az] = line[i - 1];
            const dx = line[i][0] - ax;
            const dz = line[i][1] - az;
            const size = dx * dx + dz * dz;
            const t = clamp(((gx - ax) * dx + (gz - az) * dz) / size);
            const ex = gx - ax - dx * t;
            const ez = gz - az - dz * t;
            const d = ex * ex + ez * ez;
            if (d < best) {
                best = d;
                away = Math.sqrt(d) * (dx * ez - dz * ex < 0 ? 1 : -1);
                along = lengths[i - 1] + Math.sqrt(size) * t;
            }
        }
        return [clamp(away, -4000, 30000), Math.min(along, 30000)];
    };

    /** A point on the waterline, with the on-screen step for one unit out to sea. */
    const pointAt = (along: number) => {
        let i = 1;
        while (i < line.length - 1 && lengths[i] < along) i++;
        const t = (along - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
        const x = mix(line[i - 1][0], line[i][0], t);
        const z = mix(line[i - 1][1], line[i][1], t);
        const dx = (line[i][0] - line[i - 1][0]) / (lengths[i] - lengths[i - 1]);
        const dz = (line[i][1] - line[i - 1][1]) / (lengths[i] - lengths[i - 1]);
        const at = fromGround(x, z);
        const out = fromGround(x + dz * 20, z - dx * 20);
        const next = fromGround(x + dx * 10, z + dz * 10);
        return {
            x: at[0],
            y: at[1],
            outX: (out[0] - at[0]) / 20,
            outY: (out[1] - at[1]) / 20,
            angle: Math.atan2(next[1] - at[1], next[0] - at[0]),
        };
    };

    const columns = 280;
    const rows = 217;
    const field = new Float32Array(columns * rows * 2);
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const [away, along] = locate(-200 + ((column + 0.5) / columns) * 2800, HORIZON + ((row + 0.5) / rows) * 650);
            field[(row * columns + column) * 2] = away;
            field[(row * columns + column) * 2 + 1] = along;
        }
    }
    return { field, columns, rows, locate, pointAt, length: lengths[lengths.length - 1] };
}

type Shore = ReturnType<typeof createShore>;

const FOAM = 0;
const EDGE = 1;
const SPARKLE = 2;
const FOOT = 3;
const MARK_SIZE = 11;

function createMarks(shore: Shore, isCovered: (x: number, y: number) => boolean) {
    const random = createRandom(1966);
    const data: number[] = [];
    const add = (x: number, y: number, length: number, width: number, away: number, along: number, angle: number, kind: number, outX = 0, outY = 0) =>
        data.push(x, y, length, width, away, along, angle, kind, outX, outY, random());

    let surf = 0;
    for (let tries = 0; tries < 60000 && surf < 6500; tries++) {
        const x = random(20, 2380);
        const y = HORIZON + 12 + Math.pow(random(), 0.8) * 630;
        if (!isCovered(x, y)) continue;
        const [away, along] = shore.locate(x, y);
        if (away < 20 || away > 8500) continue;
        // lie along the wave: find the next point at the same distance from shore
        const [awayX] = shore.locate(x + 6, y);
        const [awayY] = shore.locate(x, y + 3);
        const angle = Math.atan2(-(awayX - away) / 6, (awayY - away) / 3);
        const depth = (y - HORIZON) / 647;
        add(x, y, random(18, 64) * (0.4 + 0.9 * depth), random(4, 11) * (0.4 + 0.8 * depth), away, along, angle + random(-0.2, 0.2), FOAM);
        surf++;
    }
    for (let i = 0; i < 1500; i++) {
        const along = 2900 + Math.pow(random(), 1.7) * (Math.min(shore.length, 11000) - 2900);
        const point = shore.pointAt(along);
        const depth = clamp((point.y - HORIZON) / 647);
        add(point.x, point.y, random(14, 44) * (0.35 + 0.9 * depth), random(3, 7) * (0.4 + 0.8 * depth), random() < 0.75 ? random(-4, 12) : random(10, 50), along, point.angle + random(-0.3, 0.3), EDGE, point.outX, point.outY);
    }
    for (let i = 0, placed = 0; i < 20000 && placed < 1100; i++) {
        const x = random(20, 2380);
        const y = HORIZON + 6 + Math.pow(random(), 1.15) * 640;
        if (!isCovered(x, y)) continue;
        const [away, along] = shore.locate(x, y);
        if (away < 120) continue;
        const depth = (y - HORIZON) / 647;
        add(x, y, random(14, 60) * (0.42 + 0.7 * depth), random(2, 6.5) * (0.5 + 0.6 * depth), away, along, 0.05 + random(-0.12, 0.12), SPARKLE);
        placed++;
    }
    for (let i = 0; i < 560; i++) {
        const x = random(1088, 1742);
        const y = 1067 + 7 * Math.sin(x / 37) + random(-7, 13) + (random() < 0.22 ? random(0, 24) : 0);
        add(x, y, random(12, 46), random(3, 6.5), 0, 0, random(-0.12, 0.12), FOOT);
    }
    return new Float32Array(data);
}

const BLADE_SIZE = 12;

/** Reads the rock picture to find its green top, and plants grass there. */
function createGrass(rock: HTMLImageElement) {
    const width = 440;
    const height = 305;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return new Float32Array();
    context.drawImage(rock, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    const green: number[] = [];
    for (let i = 0; i < width * height; i++) {
        const [r, g, b, a] = [pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2], pixels[i * 4 + 3]];
        if (a > 200 && g > r + 12 && g > b + 45) green.push(i);
    }
    const random = createRandom(7);
    const blades: number[][] = [];
    for (let i = 0; i < 1700 && green.length; i++) {
        const at = green[Math.floor(random(0, green.length))];
        const pick = random();
        const colour =
            pick < 0.42
                ? [random(60, 95), random(118, 150), 52]
                : pick < 0.82
                  ? [random(126, 178), random(184, 214), random(58, 84)]
                  : [240, 240, 158];
        const tall = random() < 0.12 ? 1.5 : 1;
        blades.push([
            ROCK.x + (at % width) * 2 + random(0, 2),
            ROCK.y + Math.floor(at / width) * 2 + random(2, 8),
            random(13, 32) * tall,
            random(2.6, 4.6),
            -Math.PI / 2 + random(-0.45, 0.7),
            random(-0.35, 0.35),
            random(0.7, 1.15),
            random(),
            colour[0] / 255,
            colour[1] / 255,
            colour[2] / 255,
            0.86,
        ]);
    }
    blades.sort((a, b) => a[1] - b[1]);
    return new Float32Array(blades.flat());
}

const BIRDS = 3;
const BIRD_STROKES = 6;

/** Pelicans crossing in a loose line, now and then. */
function placeBirds(data: Float32Array, time: number) {
    const EVERY = 34;
    const turn = (time + EVERY - 7) % EVERY; // the first ones arrive after about 7 seconds
    let i = 0;
    for (let bird = 0; bird < BIRDS; bird++) {
        const t = turn - bird * 0.95;
        const x = 2350 - t * 118;
        const y = 455 + bird * 17 + Math.sin(t * 0.55 + bird) * 24 + t * 3;
        const size = 1 - bird * 0.09;
        const visible = t > 0 && x > -80 ? smooth(0, 2, t) * smooth(0, 260, x) : 0;
        // a few beats, then a glide
        const beating = smooth(0.1, 0.5, Math.sin(t * 0.9 + bird * 0.6));
        const beat = Math.sin(t * 7.2 + bird * 0.8) * beating;
        const ink = [0.29, 0.28, 0.4, 0.9 * visible];
        const add = (dx: number, dy: number, length: number, width: number, angle: number, curve: number) => {
            data.set([x + dx * size, y + dy * size, length * size, width * size, angle, curve, 0, 0, ...ink], i * BLADE_SIZE);
            i++;
        };
        add(3, 0, 25, 6.5, Math.PI + 0.06, 0.1); // body and bill
        add(-2, 0, 17, 5.5, 0.12, -0.1); // tail
        add(1, -1, 40, 7.5, -2.35 - beat * 0.42, -0.75 + beat * 0.55); // wings
        add(1, -1, 38, 7, -0.85 + beat * 0.42, 0.75 - beat * 0.55);
        add(3, -1, 24, 5, -2.2 - beat * 0.42, -0.5 + beat * 0.4);
        add(3, -1, 23, 5, -0.95 + beat * 0.42, 0.5 - beat * 0.4);
    }
}

// ---------------------------------------------------------------- the scene

export type PaintedScene = { destroy: () => void };

export async function createPaintedScene(
    canvas: HTMLCanvasElement,
    { still, signal }: { still: boolean; signal: AbortSignal },
): Promise<PaintedScene | null> {
    const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
    });
    if (!gl) return null;

    const loaded = await Promise.all(LAYERS.map((name) => loadImage(`${FOLDER}${name}.webp`)));
    if (signal.aborted) return null;
    const images = Object.fromEntries(LAYERS.map((name, i) => [name, loaded[i]])) as Record<Layer, HTMLImageElement>;

    const programs = {
        scene: createProgram(gl, SCENE_VERTEX, SCENE_FRAGMENT),
        mark: createProgram(gl, MARK_VERTEX, MARK_FRAGMENT),
        blade: createProgram(gl, BLADE_VERTEX, BLADE_FRAGMENT),
        sprite: createProgram(gl, SPRITE_VERTEX, SPRITE_FRAGMENT),
    };

    // ---- textures: each keeps its own unit, so nothing is re-bound while drawing
    const textures: WebGLTexture[] = [];
    const UNITS: Record<Layer | "grain" | "field", number> = {
        sky: 0, clouds: 1, land: 2, sea: 3, "sea-mask": 4, rock: 5, figure: 6, grain: 7, field: 8,
    };
    const addTexture = (unit: number, upload: () => void, { repeat = false, mipmaps = true } = {}) => {
        const texture = gl.createTexture();
        textures.push(texture);
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        upload();
        if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const name of LAYERS) {
        addTexture(UNITS[name], () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[name]), {
            repeat: name === "clouds",
        });
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    const grain = createGrain();
    addTexture(UNITS.grain, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, grain.size, grain.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain.data), { repeat: true });
    const shore = createShore();
    addTexture(UNITS.field, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, shore.columns, shore.rows, 0, gl.RG, gl.FLOAT, shore.field), { mipmaps: false });

    // ---- which parts of the sheet have sea on them
    const probe = document.createElement("canvas");
    probe.width = 600;
    probe.height = 162;
    const probeContext = probe.getContext("2d", { willReadFrequently: true });
    probeContext?.drawImage(images["sea-mask"], 0, 0, 600, 162);
    const covered = probeContext?.getImageData(0, 0, 600, 162).data;
    const isCovered = (x: number, y: number) =>
        !covered || covered[(clamp(Math.floor((y - 952) / 4), 0, 161) * 600 + clamp(Math.floor(x / 4), 0, 599)) * 4] > 90;

    // ---- geometry
    const buffers: WebGLBuffer[] = [];
    const arrays: WebGLVertexArrayObject[] = [];
    const addArray = (
        corners: number[],
        program?: WebGLProgram,
        data?: Float32Array,
        attributes: [string, number][] = [],
        usage: number = gl.STATIC_DRAW,
    ) => {
        const array = gl.createVertexArray();
        arrays.push(array);
        gl.bindVertexArray(array);
        const cornerBuffer = gl.createBuffer();
        buffers.push(cornerBuffer);
        gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const buffer = gl.createBuffer();
        buffers.push(buffer);
        if (program && data) {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, data, usage);
            const stride = attributes.reduce((sum, [, size]) => sum + size, 0) * 4;
            let offset = 0;
            for (const [name, size] of attributes) {
                const location = gl.getAttribLocation(program, name);
                gl.enableVertexAttribArray(location);
                gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
                gl.vertexAttribDivisor(location, 1);
                offset += size * 4;
            }
        }
        return { array, buffer };
    };
    const QUAD = [0, 0, 1, 0, 0, 1, 1, 1];
    const STRIP = Array.from({ length: 7 }, (_, i) => [i / 6, 0, i / 6, 1]).flat();
    const bladeLayout: [string, number][] = [["aRoot", 4], ["aShape", 4], ["aColour", 4]];
    const marks = createMarks(shore, isCovered);
    const grass = createGrass(images.rock);
    const birds = new Float32Array(BIRDS * BIRD_STROKES * BLADE_SIZE);
    const quad = addArray(QUAD);
    const markArray = addArray(QUAD, programs.mark.program, marks, [["aPlace", 4], ["aField", 4], ["aMore", 3]]);
    const grassArray = addArray(STRIP, programs.blade.program, grass, bladeLayout);
    const birdArray = addArray(STRIP, programs.blade.program, birds, bladeLayout, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null);

    for (const { program, uniform } of Object.values(programs)) {
        gl.useProgram(program);
        gl.uniform1i(uniform("uGrain"), UNITS.grain);
        gl.uniform1i(uniform("uMask"), UNITS["sea-mask"]);
    }
    gl.useProgram(programs.scene.program);
    gl.uniform1i(programs.scene.uniform("uSky"), UNITS.sky);
    gl.uniform1i(programs.scene.uniform("uClouds"), UNITS.clouds);
    gl.uniform1i(programs.scene.uniform("uLand"), UNITS.land);
    gl.uniform1i(programs.scene.uniform("uSea"), UNITS.sea);
    gl.uniform1i(programs.scene.uniform("uField"), UNITS.field);

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // ---- framing
    let time = still ? 16 : 0;
    let quality = 1;
    let ready = false;
    const map = { x: 0, y: 0, width: 1, height: 1, crop: 0 };

    const resize = () => {
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const density = Math.min(window.devicePixelRatio || 1, 2);
        const detail = Math.max(density * quality, Math.min(density, 0.8));
        canvas.width = Math.round(box.width * detail);
        canvas.height = Math.round(box.height * detail);
        gl.viewport(0, 0, canvas.width, canvas.height);

        // Wide screens show the whole sheet; phones move in on the figure and the rock.
        const wide = smooth(0.7, 1.45, box.width / box.height);
        const shown = mix(1760, PAINTING.width, wide);
        const scale = Math.min(box.width / shown, box.height / 1330);
        map.width = box.width / scale;
        map.height = box.height / scale;
        map.x = mix(1115, PAINTING.width / 2, wide) - map.width / 2;
        // Rest near the bottom of the screen, with spare height mostly above.
        const spare = Math.max(0, map.height - 1330);
        map.y = PAINTING.height - 15 - map.height + spare * 0.36;
        map.crop = smooth(0, 160, Math.max(-(map.x + map.width - PAINTING.width), map.x));
        ready = true;
    };

    const switchTo = ({ program, uniform }: ReturnType<typeof createProgram>) => {
        gl.useProgram(program);
        gl.uniform4f(uniform("uMap"), map.x, map.y, map.width, map.height);
        gl.uniform1f(uniform("uTime"), time);
        const t = still ? 1 : clamp(time / 3.2);
        gl.uniform1f(uniform("uReveal"), 1 - Math.pow(1 - t, 1.8));
        gl.uniform1f(uniform("uCrop"), map.crop);
    };

    const drawSprite = (unit: number, box: typeof ROCK, cell: number, cells: number, pivotX = 0, pivotY = 0, angle = 0) => {
        const { uniform } = programs.sprite;
        gl.uniform1i(uniform("uImage"), unit);
        gl.uniform4f(uniform("uBox"), box.x, box.y, box.width, box.height);
        gl.uniform4f(uniform("uCell"), cell / cells, 0, 1 / cells, 1);
        gl.uniform3f(uniform("uTurn"), pivotX, pivotY, angle);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const draw = () => {
        if (!ready) return;

        gl.bindVertexArray(quad.array);
        switchTo(programs.scene);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        switchTo(programs.mark);
        gl.bindVertexArray(markArray.array);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, marks.length / MARK_SIZE);

        switchTo(programs.sprite);
        gl.bindVertexArray(quad.array);
        drawSprite(UNITS.rock, ROCK, 0, 1);

        // Typing in short bursts, looking up from the screen now and then.
        const typing = smooth(-0.1, 0.4, Math.sin(time * 0.7)) * Math.sin(time * 13);
        const lookUp = smooth(0.55, 0.9, Math.sin(time * 0.37 + 4));
        const breath = Math.sin(time * 1.5) * 0.006;
        drawSprite(UNITS.figure, FIGURE, 0, 3);
        drawSprite(UNITS.figure, FIGURE, 1, 3, 419, 1323, typing * 0.022 + breath);
        drawSprite(UNITS.figure, FIGURE, 2, 3, 431, 1308, 0.07 - lookUp * 0.2 + breath);

        switchTo(programs.blade);
        gl.bindVertexArray(grassArray.array);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 14, grass.length / BLADE_SIZE);
        placeBirds(birds, time);
        gl.bindVertexArray(birdArray.array);
        gl.bindBuffer(gl.ARRAY_BUFFER, birdArray.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, birds);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 14, BIRDS * BIRD_STROKES);
    };

    // ---- running
    let frame = 0;
    let last = 0;
    let onScreen = true;
    let lost = false;
    let counted = 0;
    let slow = 0;

    /** Every 45 frames: if most ran below about 45fps, draw fewer pixels. */
    const adjustQuality = (frameTime: number) => {
        if (time < 1 || quality <= 0.5) return;
        counted += 1;
        if (frameTime > 22) slow += 1;
        if (counted < 45) return;
        if (slow > 27) {
            quality *= 0.8;
            resize();
        }
        counted = 0;
        slow = 0;
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        adjustQuality(now - last);
        time += Math.min((now - last) / 1000, 0.05);
        last = now;
        draw();
    };

    const update = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (still || lost || !onScreen || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
        resize();
        draw();
    });
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        update();
    });
    visibility.observe(canvas);
    const listening = new AbortController();
    document.addEventListener("visibilitychange", update, { signal: listening.signal });
    canvas.addEventListener(
        "webglcontextlost",
        () => {
            lost = true;
            update();
        },
        { signal: listening.signal },
    );

    resize();
    draw();
    update();

    return {
        destroy() {
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            visibility.disconnect();
            listening.abort();
            textures.forEach((texture) => gl.deleteTexture(texture));
            buffers.forEach((buffer) => gl.deleteBuffer(buffer));
            arrays.forEach((array) => gl.deleteVertexArray(array));
            Object.values(programs).forEach(({ program }) => gl.deleteProgram(program));
        },
    };
}
