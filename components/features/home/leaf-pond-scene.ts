/**
 * A painted pond across the top of the page, with sea-grape leaves afloat on it.
 * It follows the light in Barbados, laps at the paper below, and takes on the colours of
 * whichever project is open: a swell crosses it and the new colours follow in its wake.
 * It opens on bare paper: one drop lands, and the painting spreads out from it as colour does on
 * wet paper, pale at first and then deeper. The leaves come up with the water that reaches them, and
 * rings spread from everything that touches it.
 *
 * Everything is placed in "poster units": the middle column is 1080 wide (x 0 to
 * 1080) and the scene is 510 tall, with y counting down. Wider screens simply see
 * more pond on each side; upright ones get their own framing.
 */

import { barbadosSky, type BarbadosSky } from "@/lib/barbados-time";

const ASSETS = "/assets/hero/leaf-pond";
/** Everything it loads. */
export const POND_IMAGES = [`${ASSETS}/water.webp`, `${ASSETS}/pieces.webp`] as const;
const HEIGHT = 510;
const CENTRE = 540;
/** On upright screens the view moves over and the leaves shrink, so whole leaves fit. */
const UPRIGHT = { centre: 612, scale: 0.86 };
/** The moment shown to people who prefer no motion. */
const STILL_AT = 1;

const ATLAS = { width: 2048, height: 1484 };
/** x, y, width, height in the atlas, then the anchor as a share of the size. */
const PIECES = {
    "leaf-a": [886, 2, 658, 360, 0.5, 0.5],
    "leaf-e": [2, 684, 619, 323, 0.5, 0.5],
    "leaf-b": [625, 684, 600, 299, 0.5, 0.5],
    "leaf-d": [2, 1011, 554, 286, 0.5, 0.5],
    "leaf-c": [701, 1011, 405, 246, 0.5, 0.5],
    "leaf-f": [2, 1301, 295, 181, 0.5, 0.5],
    "leaf-g": [301, 1301, 250, 144, 0.5, 0.5],
} as const;
type PieceName = keyof typeof PIECES;

/** Each sits just above the shadow painted for it in the water. On phones the logo and the menu take the place of some. */
const LEAVES = [
    { piece: "leaf-d", x: -470, y: 84, uprightX: -470 },
    { piece: "leaf-f", x: -140, y: 20, uprightX: -140 },
    { piece: "leaf-b", x: 185, y: -8, uprightX: 318, isUnderBar: true },
    { piece: "leaf-c", x: 1030, y: 14, uprightX: 962, isUnderBar: true },
    { piece: "leaf-g", x: 1330, y: 196, uprightX: 1330 },
    { piece: "leaf-e", x: 1530, y: 70, uprightX: 1530 },
    { piece: "leaf-a", x: 870, y: 208, uprightX: 850 },
] satisfies { piece: PieceName; x: number; y: number; uprightX: number; isUnderBar?: boolean }[];

/** The pond in other colours: its water from deep to pale, and the light on its leaves. */
export interface WaterScene {
    deep: string;
    middle: string;
    pale: string;
    leaf: string;
}

/** How much of the painting's own colours a scene covers. The rest keeps it looking painted. */
const COVER = 0.92;

/** The four colours for the shaders, then how strongly they show. No scene is the painting as it is. */
const paletteOf = (scene?: WaterScene) => ({
    colours: (scene ? [scene.deep, scene.middle, scene.pale, scene.leaf] : ["#000000", "#000000", "#000000", "#ffffff"]).flatMap((hex) =>
        [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255),
    ),
    cover: scene ? COVER : 0,
});

const SCENES = `
uniform vec3 uFrom[4]; // deep, middle and pale water, then the light on the leaves
uniform vec3 uTo[4];
uniform vec2 uCover;   // how strongly each covers the painting
uniform vec2 uFront;   // x the new colours have reached, and the way they are going (0 when they are everywhere)
float reached(float x) { return uFront.y == 0.0 ? 1.0 : smoothstep(-110.0, 110.0, (uFront.x - x) * uFront.y); }
vec3 recolour(vec3 c, float x) {
    float l = dot(c, vec3(0.3, 0.59, 0.11)), lo = smoothstep(0.30, 0.56, l), hi = smoothstep(0.56, 0.82, l);
    vec3 before = mix(c, mix(mix(uFrom[0], uFrom[1], lo), uFrom[2], hi), uCover.x);
    vec3 after = mix(c, mix(mix(uTo[0], uTo[1], lo), uTo[2], hi), uCover.y);
    return mix(before, after, reached(x));
}
vec3 relit(vec3 c, float x) { return c * mix(uFrom[3], uTo[3], reached(x)); }
// Night and sunset barely touch a project's colours, so they are its own at any hour.
vec2 skyOver(vec2 sky, float x) { return sky * (1.0 - mix(uCover.x, uCover.y, reached(x))); }`;

/** Seconds the swell takes to cross when the page changes. */
const SWEEP_TIME = 2;

/** The opening, in seconds: how long the colour spreads, how long a leaf takes to show, and all of it. */
const SPREAD_TIME = 2.3;
const LEAF_TIME = 0.9;
const TIDE_TIME = 2.8;
/** How far down the drop lands that it all spreads from. */
const DROP_AT = 150;

/** Rings on the water: how many can show at once, and how long each lasts in seconds. */
const DROPS = 14;
const DROP_TIME = 4;
/** How fast they spread, in poster units a second. */
const DROP_SPEED = 130;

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

const FULLSCREEN = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const NOISE = `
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

const POND = `#version 300 es
precision highp float;
uniform sampler2D uWater;
uniform vec2 uSize;
uniform float uCentre;
uniform float uTime;
uniform vec3 uPaper;
uniform float uBar; // on phones, how far down the logo and the menu reach, or 0
uniform vec2 uSky;
uniform vec3 uSweep; // x of the crest, direction, strength
uniform float uTide;  // seconds into the opening, or below 0 once the pond is full
uniform vec4 uDrops[${DROPS}]; // x, y, age and strength of each ring
out vec4 colour;
${NOISE}
${LIGHT}
${SCENES}
float bowl(float x) { float k = (x - 540.0) / 420.0; return 190.0 * (sqrt(1.0 + k * k) - 1.0); }

void main() {
    float unit = ${HEIGHT}.0 / uSize.y;
    vec2 p = vec2(gl_FragCoord.x - uSize.x * 0.5, uSize.y - gl_FragCoord.y) * unit + vec2(uCentre, 0.0);
    float t = uTime;
    vec3 col = uPaper;

    if (p.y < 500.0) {
        // Strokes follow curves that bow downwards in the middle.
        float k = (p.x - 540.0) / 420.0, slope = -190.0 / 420.0 * k / sqrt(1.0 + k * k);
        vec2 along = normalize(vec2(1.0, slope)), across = vec2(-along.y, along.x);
        float sway = noise(p / vec2(150.0, 70.0) + vec2(-t * 0.16, t * 0.10)) - 0.5;
        float shiver = noise(p / vec2(46.0, 20.0) + vec2(t * 0.34, -t * 0.22)) - 0.5;
        vec2 bend = along * (sway * 30.0 + shiver * 8.0) + across * (sway * 9.0 + shiver * 5.0);

        // A long swell that crosses the pond when the page changes.
        float crest = 0.0;
        if (uSweep.z > 0.0) {
            float d = p.x - uSweep.x + (noise(p / 60.0 + 20.0) - 0.5) * 70.0;
            float band = exp(-d * d / 26000.0) * uSweep.z;
            bend += along * sin(d / 26.0) * 13.0 * band * uSweep.y;
            crest = smoothstep(0.35, 1.0, sin(d / 26.0)) * band;
        }

        // Rings spreading from whatever touched the water bend what is under them and catch the light.
        float ring = 0.0;
        for (int i = 0; i < ${DROPS}; i++) {
            vec4 drop = uDrops[i];
            if (drop.w <= 0.0) continue;
            vec2 away = (p - drop.xy) * vec2(1.0, 1.8);
            float r = length(away) + 0.001, g = r - ${DROP_SPEED}.0 * drop.z;
            float w = exp(-g * g / 1500.0 - drop.z * 1.15) * drop.w * smoothstep(0.0, 0.12, drop.z);
            bend += away / r * sin(g / 7.5) * w * 10.0;
            ring += cos(g / 7.5) * w;
        }

        // The opening: colour spreads out from one drop, thin and uneven at its edge, with a low swell behind that.
        float film = 1.0;
        if (uTide >= 0.0) {
            vec2 away = (p - vec2(uCentre, ${DROP_AT}.0)) * vec2(1.0, 1.5);
            float far = length(away) + 0.001, wide = uSize.x * unit * 0.5;
            float grown = 1.0 - pow(1.0 - clamp(uTide / ${SPREAD_TIME}, 0.0, 1.0), 2.4);
            float d = grown * (wide + 760.0) - 110.0 - far + (noise(p / 90.0 + 3.0) - 0.5) * 150.0 + (noise(p / 30.0 + 9.0) - 0.5) * 50.0;
            film = smoothstep(0.0, 190.0, d);
            float swell = exp(-(d - 150.0) * (d - 150.0) / 14000.0) * (1.0 - smoothstep(1.7, 2.5, uTide));
            bend += away / far * sin(d / 24.0) * 9.0 * swell;
            ring += cos(d / 24.0) * 0.4 * swell;
        }

        // The lower edge laps up and down the paper, never in step along its length.
        float lap = 9.0 * sin(t * 0.72 + p.x * 0.0041) + 6.0 * sin(t * 0.43 - p.x * 0.0093);
        float reachY = p.y + bend.y - lap * smoothstep(90.0, 330.0, p.y + bowl(p.x) * 0.6);
        vec4 wash = texture(uWater, vec2((p.x + bend.x + 960.0) / 3000.0, clamp(reachY, 1.0, 479.0) / 480.0));
        wash *= step(reachY, 479.0) * (1.0 - smoothstep(484.0, 499.0, p.y));
        vec3 paint = wash.rgb / max(wash.a, 0.004);
        float under = wash.a * film;

        // Dry-brush flecks: long, torn, gathered in drifts, always slowly re-forming.
        vec2 f = p + bend * 0.7;
        float near = mix(0.72, 1.2, smoothstep(0.0, 330.0, p.y)), v = (f.y + bowl(f.x)) / near;
        float u = (f.x - t * 7.0) / near + (noise(vec2(f.x / 210.0, v / 60.0)) - 0.5) * 60.0;
        v += (noise(vec2(u / 160.0, v / 70.0 + t * 0.03)) - 0.5) * 46.0;
        float drift = smoothstep(0.42, 0.74, living(vec2(u / 300.0, v / 62.0), t * 0.10));
        float tear = noise(vec2(u / 26.0, v / 2.3)), shape = living(vec2(u / 78.0, v / 12.0), t * 0.24);
        float fleck = smoothstep(0.0, 0.035, shape * 0.84 + tear * 0.16 - mix(0.80, 0.545, drift));
        float hair = smoothstep(0.0, 0.05, living(vec2(u / 44.0, v / 3.4) + 40.0, t * 0.3) - mix(0.90, 0.715, drift));
        float dark = smoothstep(0.0, 0.05, living(vec2(u / 66.0, v / 9.0) + 90.0, t * 0.2) * 0.86 + tear * 0.14 - 0.655);
        paint = mix(paint, vec3(0.16, 0.50, 0.74), dark * 0.42);
        paint = recolour(paint, p.x + sway * 120.0);
        vec3 light = mix(vec3(0.992, 0.973, 0.925), vec3(0.984, 0.855, 0.765), smoothstep(0.55, 0.62, noise(vec2(u / 170.0, v / 34.0) + 5.0)));
        vec2 sky = skyOver(uSky, p.x + sway * 120.0);
        // At sunset the light turns gold; by moonlight it gathers into one bright path.
        float off = (p.x - 470.0 + sway * 60.0) / 170.0, path = exp(-off * off);
        light = mix(light, vec3(1.0, 0.80, 0.52), sky.y * 0.6 * (1.0 - sky.x));
        light = mix(light, mix(vec3(0.36, 0.50, 0.80), vec3(0.93, 0.95, 1.0), path), sky.x);
        paint = relight(paint, sky, 1.0);
        // Light gathered into a slow net by the surface above it.
        float net = pow(1.0 - abs(2.0 * living((p + bend * 1.6) / vec2(64.0, 26.0), t * 0.45) - 1.0), 7.0);
        paint = mix(paint, light, net * 0.17);
        paint = mix(paint, light, max(fleck, hair * 0.8));
        paint = mix(paint, light, clamp(ring, 0.0, 1.0) * 0.5) * (1.0 - 0.26 * clamp(-ring, 0.0, 1.0));
        paint = mix(paint, mix(vec3(0.996, 0.984, 0.949), vec3(0.70, 0.80, 0.97), sky.x), crest * 0.55);
        // A little darker at the very top, so the white logo and menu always show.
        if (uBar > 0.0) paint *= mix(0.84, 1.0, smoothstep(uBar * 0.4, uBar * 1.5, p.y));
        col = mix(uPaper, paint, under);
    }
    colour = vec4(col, 1.0);
}`;

const PIECE_VERTEX = `#version 300 es
precision highp float;
uniform vec4 uCell;   // atlas x, y, width, height
uniform vec3 uPlace;  // x, y, angle
uniform vec4 uShape;  // width, height, anchor x, anchor y
uniform vec2 uSize;
uniform float uCentre;
out vec2 vUv;
out vec2 vCorner;
out vec2 vPlace;
void main() {
    vCorner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    vUv = (uCell.xy + vCorner * uCell.zw) / vec2(${ATLAS.width}.0, ${ATLAS.height}.0);
    vec2 q = (vCorner - uShape.zw) * uShape.xy;
    float s = sin(uPlace.z), k = cos(uPlace.z);
    vPlace = vec2(q.x * k - q.y * s, q.x * s + q.y * k) + uPlace.xy;
    vec2 px = (vPlace - vec2(uCentre, 0.0)) * uSize.y / ${HEIGHT}.0 + vec2(uSize.x * 0.5, 0.0);
    gl_Position = vec4(px / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const PIECE = `#version 300 es
precision highp float;
uniform sampler2D uPieces;
uniform sampler2D uWater;
uniform vec2 uSky;
uniform float uShadow; // above 0, only the piece's soft shadow is drawn
uniform float uFade;
in vec2 vUv;
in vec2 vCorner;
in vec2 vPlace;
out vec4 colour;
${LIGHT}
${SCENES}
void main() {
    if (uShadow > 0.0) {
        // A smaller copy of the picture is a blurred one. The shadow falls on water, not on paper.
        float shape = texture(uPieces, vUv, 3.0).a;
        vec2 edge = smoothstep(vec2(0.0), vec2(0.07), min(vCorner, 1.0 - vCorner));
        float water = texture(uWater, vec2((vPlace.x + 960.0) / 3000.0, clamp(vPlace.y, 1.0, 479.0) / 480.0)).a;
        float a = shape * edge.x * edge.y * water * uShadow * uFade;
        colour = vec4(relight(recolour(vec3(0.06, 0.25, 0.45), vPlace.x) * 0.9, skyOver(uSky, vPlace.x), 1.0) * a, a);
        return;
    }
    vec4 c = texture(uPieces, vUv) * uFade;
    colour = vec4(relight(relit(c.rgb / max(c.a, 0.004), vPlace.x), skyOver(uSky, vPlace.x), 0.8) * c.a, c.a);
}`;

interface Draw {
    x: number;
    y: number;
    scale: number;
    angle: number;
    /** How far above the water it sits, which sets how far away its shadow falls. */
    height: number;
    /** From 0, not there yet, to 1. */
    fade: number;
}

async function loadImage(src: string, signal: AbortSignal) {
    const image = new Image();
    image.src = src;
    await image.decode();
    signal.throwIfAborted();
    return image;
}

const share = (x: number) => Math.min(1, Math.max(0, x));

/** When the spreading colour gets to a place, in seconds. The same sum as in the shader, turned around. */
const reachedAt = (x: number, y: number, half: number) =>
    SPREAD_TIME * (1 - (1 - share((Math.hypot(x, (y - DROP_AT) * 1.5) + 260) / (half + 760))) ** (1 / 2.4));

const smooth = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface LeafPondScene {
    /** Sends a swell across the pond with new colours behind it: 1 for left to right, -1 for right to left. */
    change: (scene: WaterScene | undefined, direction: 1 | -1) => void;
    destroy: () => void;
}

/** A second canvas showing the very same water, while something needs one. */
let mirror: HTMLCanvasElement | null = null;
/** Tells the pond on the page that the mirror has come or gone. */
let wake: (() => void) | undefined;

/** Shows the pond, as it is at each moment, on this canvas too. Pass null when it is no longer needed. */
export function mirrorPond(canvas: HTMLCanvasElement | null) {
    mirror = canvas;
    wake?.();
}

/** Returns null when the browser has no WebGL2. The first frame is drawn before it resolves. */
export async function createLeafPondScene(
    canvas: HTMLCanvasElement,
    {
        still,
        hour,
        scene,
        hasBar,
        onFull,
        signal,
    }: {
        still: boolean;
        hour?: number;
        scene?: WaterScene;
        /** Whether the logo and the menu lie over it just now, as they do on phones. */
        hasBar: () => boolean;
        /** Called once, when the opening is over: the pond is full and its leaves have landed. */
        onFull: () => void;
        signal: AbortSignal;
    },
): Promise<LeafPondScene | null> {
    const context = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!context) return null;
    const gl: WebGL2RenderingContext = context;

    const [water, pieces] = await Promise.all([
        loadImage(POND_IMAGES[0], signal),
        loadImage(POND_IMAGES[1], signal),
    ]);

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
    const pond = build(FULLSCREEN, POND);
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
    const textures = [upload(water), upload(pieces)];
    const vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);

    let width = 0;
    let height = 0;
    let quality = 1;
    let clock = still ? STILL_AT : 0;
    let sky: BarbadosSky = barbadosSky(new Date(), hour);
    let skyCheckedAt = clock;
    /** 1 on upright screens, 0 on wide ones. */
    let upright = 0;
    let centre = CENTRE;
    let swell = { at: -1, direction: 1 };
    let palette = paletteOf(scene);
    let lastPalette = palette;

    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
        const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
        const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
        if (w === width && h === height) return;
        width = canvas.width = w;
        height = canvas.height = h;
    };

    const measure = () => {
        const half = (width / height) * (HEIGHT / 2);
        upright = 1 - smooth(480, 640, half);
        centre = mix(CENTRE, UPRIGHT.centre, upright);
        return half;
    };

    const draw = (name: PieceName, o: Draw) => {
        const [x, y, w, h, anchorX, anchorY] = PIECES[name];
        gl.uniform4f(piece.at("uCell"), x, y, w, h);
        gl.uniform4f(piece.at("uShape"), w * o.scale, h * o.scale, anchorX, anchorY);
        gl.uniform1f(piece.at("uFade"), o.fade);
        gl.uniform1f(piece.at("uShadow"), 0.42);
        gl.uniform3f(piece.at("uPlace"), o.x + 11 * o.height, o.y + 17 * o.height, o.angle);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.uniform1f(piece.at("uShadow"), 0);
        gl.uniform3f(piece.at("uPlace"), o.x, o.y, o.angle);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    /** Where the swell's crest is now, and how strong it still is. */
    const crest = (half: number) => {
        const age = swell.at < 0 ? 2 : (clock - swell.at) / SWEEP_TIME;
        if (age >= 1) return { x: 0, strength: 0, direction: 0 };
        const span = half + 260;
        return { x: centre + swell.direction * mix(-span, span, age), direction: swell.direction, strength: smooth(0, 0.12, age) * (1 - smooth(0.8, 1, age)) };
    };

    /** How much the swell passing under a leaf lifts it just now. */
    const lift = (x: number, wave: { x: number; strength: number }) => {
        const d = (x - wave.x) / 130;
        return 1.9 * wave.strength * d * Math.exp(-d * d);
    };

    /** Rings, oldest first. */
    let drops: { x: number; y: number; at: number; strength: number }[] = [];
    const landed = new Set<number>();
    let nextDropAt = TIDE_TIME + 1.5;
    const drop = (x: number, y: number, strength: number) => {
        drops = [...drops.slice(1 - DROPS), { x, y, at: clock, strength }];
    };
    const ringData = () => {
        const data = new Float32Array(DROPS * 4);
        drops.forEach(({ x, y, at, strength }, i) => {
            const age = clock - at;
            if (age < DROP_TIME) data.set([x, y, age, strength], i * 4);
        });
        return data;
    };
    /** How much passing rings rock a leaf just now. */
    const rock = (x: number, y: number) =>
        drops.reduce((sum, { x: fromX, y: fromY, at, strength }) => {
            const age = clock - at;
            const g = Math.hypot(x - fromX, (y - fromY) * 1.8) - DROP_SPEED * age;
            return sum + 0.8 * strength * Math.sin(g / 24) * Math.exp((-g * g) / 3600 - age);
        }, 0);

    const paintScene = ({ at }: typeof pond, front: { x: number; direction: number }) => {
        gl.uniform3fv(at("uFrom[0]"), lastPalette.colours);
        gl.uniform3fv(at("uTo[0]"), palette.colours);
        gl.uniform2f(at("uCover"), lastPalette.cover, palette.cover);
        gl.uniform2f(at("uFront"), front.x, front.direction);
    };

    const render = () => {
        const half = measure();
        const isUnderBar = hasBar();
        if (clock - skyCheckedAt > 20) {
            sky = barbadosSky(new Date(), hour);
            skyCheckedAt = clock;
        }
        const wave = crest(half);
        if (!still && clock > nextDropAt) {
            // Now and then something small touches the water by itself.
            drop(centre + (Math.random() * 2 - 1) * half, 30 + Math.random() * 200, 0.5);
            nextDropAt = clock + 2.6 + Math.random() * 3.6;
        }

        gl.viewport(0, 0, width, height);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[1]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[0]);

        gl.disable(gl.BLEND);
        gl.useProgram(pond.program);
        gl.uniform1i(pond.at("uWater"), 0);
        gl.uniform2f(pond.at("uSize"), width, height);
        gl.uniform1f(pond.at("uCentre"), centre);
        gl.uniform1f(pond.at("uTime"), clock);
        gl.uniform1f(pond.at("uTide"), still || clock > TIDE_TIME ? -1 : clock);
        gl.uniform4fv(pond.at("uDrops[0]"), ringData());
        gl.uniform3f(pond.at("uPaper"), 249 / 255, 247 / 255, 240 / 255);
        gl.uniform2f(pond.at("uSky"), sky.night, sky.gold);
        gl.uniform1f(pond.at("uBar"), isUnderBar ? (56 * HEIGHT) / Math.max(canvas.clientHeight, 1) : 0);
        paintScene(pond, wave);
        gl.uniform3f(pond.at("uSweep"), wave.x, swell.direction, wave.strength);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(piece.program);
        gl.uniform1i(piece.at("uPieces"), 1);
        gl.uniform1i(piece.at("uWater"), 0);
        gl.uniform2f(piece.at("uSize"), width, height);
        gl.uniform1f(piece.at("uCentre"), centre);
        gl.uniform2f(piece.at("uSky"), sky.night, sky.gold);
        paintScene(piece, wave);

        const turn = (seconds: number, offset: number) => Math.sin((clock * 2 * Math.PI) / seconds + offset);
        LEAVES.forEach((leaf, i) => {
            if (isUnderBar && leaf.isUnderBar) return;
            const scale = mix(1, UPRIGHT.scale, upright) / 1.5;
            const homeX = mix(leaf.x, leaf.uprightX, upright);
            const push = lift(homeX, wave) + rock(homeX, leaf.y);
            // Shows as the water gets to it, and touches off a ring.
            const landing = still ? 1 : (clock - reachedAt(homeX - centre, leaf.y, half) - 0.2) / LEAF_TIME;
            if (!still && landing > 0.4 && !landed.has(i)) {
                landed.add(i);
                drop(homeX, leaf.y, 0.6);
            }
            draw(leaf.piece, {
                x: homeX + 13 * turn(27 + i * 2.3, i * 1.7) + 1.6 * turn(12, i * 1.7),
                y: leaf.y - 7 * push + 5 * turn(19 + i * 1.7, i * 2.1) + 1.7 * turn(6, i * 2.1),
                scale: scale * (0.94 + 0.06 * smooth(0, 1, landing)),
                angle: 0.03 * push + 0.04 * turn(33 + i * 2.9, i * 1.3) + 0.009 * turn(12, i),
                height: 1 + 0.35 * push,
                fade: smooth(0, 1, landing),
            });
        });

        // Straight after drawing, as the picture is only kept until the browser shows it.
        const pen = mirror?.getContext("2d");
        if (!mirror || !pen) return;
        if (mirror.width !== width || mirror.height !== height) {
            mirror.width = width;
            mirror.height = height;
        }
        pen.drawImage(canvas, 0, 0);
    };

    let frame = 0;
    let last = 0;
    let isVisible = true;
    let isDestroyed = false;
    let slowFrames = 0;
    let isFull = false;

    const tick = (now: number) => {
        const elapsed = last ? now - last : 16;
        last = now;
        // A background tab or a pause must not make the water jump.
        clock += Math.min(elapsed, 100) / 1000;
        if (elapsed > 26 && elapsed < 100) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 40 && quality > 0.7) {
            quality -= 0.2;
            slowFrames = 0;
        }
        resize();
        render();
        if (!isFull && clock > TIDE_TIME) {
            isFull = true;
            onFull();
        }
        frame = requestAnimationFrame(tick);
    };
    const update = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (isDestroyed) return;
        if (still) {
            resize();
            render();
        } else if ((isVisible || mirror) && !document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    };

    const sizes = new ResizeObserver(() => still && update());
    const visibility = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        update();
    });

    /** The pointer trails rings behind it, and a press makes a bigger one. */
    let trailed = { x: 0, y: 0 };
    const touch = (event: PointerEvent) => {
        if (still || clock < TIDE_TIME) return;
        // The menu button lies over the water, but pressing it is not touching the water.
        if (event.target instanceof Element && event.target.closest("button")) return;
        const box = canvas.getBoundingClientRect();
        if (event.clientY < box.top || event.clientY > box.bottom) return;
        const unit = HEIGHT / box.height;
        const x = (event.clientX - box.left - box.width / 2) * unit + centre;
        const y = (event.clientY - box.top) * unit;
        const isPress = event.type === "pointerdown";
        if (!isPress && Math.hypot(x - trailed.x, y - trailed.y) < 60) return;
        trailed = { x, y };
        drop(x, y, isPress ? 1.2 : 0.45);
    };
    // From the whole window, as on phones the logo and the menu lie over the water.
    window.addEventListener("pointermove", touch, { passive: true });
    window.addEventListener("pointerdown", touch, { passive: true });
    sizes.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", update);
    resize();
    measure();
    if (!still) drop(centre, DROP_AT, 1.4); // the one it all spreads from
    render();
    wake = update;
    update();

    return {
        change: (next, direction) => {
            lastPalette = palette;
            palette = paletteOf(next);
            if (still) render();
            else swell = { at: clock, direction };
        },
        destroy: () => {
            isDestroyed = true;
            if (wake === update) wake = undefined;
            cancelAnimationFrame(frame);
            sizes.disconnect();
            visibility.disconnect();
            document.removeEventListener("visibilitychange", update);
            window.removeEventListener("pointermove", touch);
            window.removeEventListener("pointerdown", touch);
            textures.forEach((texture) => gl.deleteTexture(texture));
            [pond, piece].forEach(({ program }) => gl.deleteProgram(program));
            gl.deleteVertexArray(vertexArray);
        },
    };
}
