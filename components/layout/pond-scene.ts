/**
 * A painted pond that rises from the bottom of the page, with sea-grape leaves
 * afloat on it. Above the water the canvas is see-through. It follows the light in
 * Barbados and ripples when touched.
 *
 * Everything is placed in "poster units": the middle column is 1080 wide (x 0 to
 * 1080) and the scene is 480 tall. Wider screens simply see more pond on each side.
 */

import { barbadosSky, type BarbadosSky } from "@/lib/barbados-time";

const ASSETS = "/assets/hero/leaf-pond";
const HEIGHT = 480;
const CENTRE = 540;
const RINGS = 8;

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

/** Each sits just above the shadow painted for it in the water. */
const LEAVES = [
    { piece: "leaf-d", x: -470, y: 378 },
    { piece: "leaf-f", x: -140, y: 442 },
    { piece: "leaf-b", x: 185, y: 470 },
    { piece: "leaf-c", x: 1030, y: 448 },
    { piece: "leaf-g", x: 1330, y: 266 },
    { piece: "leaf-e", x: 1530, y: 392 },
    { piece: "leaf-a", x: 870, y: 254 },
] as const;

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
uniform float uTime;
uniform vec2 uSky;
uniform vec4 uRings[${RINGS}]; // x, y up from the bottom, age, reach
out vec4 colour;
${NOISE}
${LIGHT}
float bowl(float x) { float k = (x - 540.0) / 420.0; return 190.0 * (sqrt(1.0 + k * k) - 1.0); }

void main() {
    float unit = ${HEIGHT}.0 / uSize.y;
    // The water is painted hanging down from y 0, so here y counts up from the bottom edge.
    vec2 p = vec2(gl_FragCoord.x - uSize.x * 0.5, gl_FragCoord.y) * unit + vec2(${CENTRE}.0, 0.0);
    float t = uTime;
    colour = vec4(0.0);

    if (p.y < 478.0) {
        // Strokes follow curves that arch in the middle.
        float k = (p.x - 540.0) / 420.0, slope = -190.0 / 420.0 * k / sqrt(1.0 + k * k);
        vec2 along = normalize(vec2(1.0, slope)), across = vec2(-along.y, along.x);
        float sway = noise(p / vec2(150.0, 70.0) + vec2(-t * 0.16, t * 0.10)) - 0.5;
        float shiver = noise(p / vec2(46.0, 20.0) + vec2(t * 0.34, -t * 0.22)) - 0.5;
        vec2 bend = along * (sway * 30.0 + shiver * 8.0) + across * (sway * 9.0 + shiver * 5.0);

        // Rings push the paint about and carry a line of bare paper.
        float foam = 0.0, trough = 0.0, calm = 0.0;
        for (int i = 0; i < ${RINGS}; i++) {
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

        vec4 wash = texture(uWater, vec2((p.x + bend.x + 960.0) / 3000.0, clamp(p.y + bend.y, 1.0, 479.0) / 480.0));
        vec3 paint = wash.rgb / max(wash.a, 0.004);

        paint = mix(paint, vec3(0.31, 0.66, 0.86), calm * 0.45);
        paint = mix(paint, vec3(0.15, 0.49, 0.76), trough * 0.6);

        // Dry-brush flecks: long, torn, gathered in drifts, always slowly re-forming.
        vec2 f = p + bend * 0.7;
        float near = mix(1.2, 0.72, smoothstep(0.0, 330.0, p.y)), v = (f.y + bowl(f.x)) / near;
        float u = (f.x - t * 7.0) / near + (noise(vec2(f.x / 210.0, v / 60.0)) - 0.5) * 60.0;
        v += (noise(vec2(u / 160.0, v / 70.0 + t * 0.03)) - 0.5) * 46.0;
        float drift = smoothstep(0.42, 0.74, living(vec2(u / 300.0, v / 62.0), t * 0.10));
        float tear = noise(vec2(u / 26.0, v / 2.3)), shape = living(vec2(u / 78.0, v / 12.0), t * 0.24);
        float fleck = smoothstep(0.0, 0.035, shape * 0.84 + tear * 0.16 - mix(0.80, 0.545, drift));
        float hair = smoothstep(0.0, 0.05, living(vec2(u / 44.0, v / 3.4) + 40.0, t * 0.3) - mix(0.90, 0.715, drift));
        float dark = smoothstep(0.0, 0.05, living(vec2(u / 66.0, v / 9.0) + 90.0, t * 0.2) * 0.86 + tear * 0.14 - 0.655);
        paint = mix(paint, vec3(0.16, 0.50, 0.74), dark * 0.42 * (1.0 - calm * 0.8));
        vec3 light = mix(vec3(0.992, 0.973, 0.925), vec3(0.984, 0.855, 0.765), smoothstep(0.55, 0.62, noise(vec2(u / 170.0, v / 34.0) + 5.0)));
        // At sunset the light turns gold; by moonlight it gathers into one bright path.
        float path = exp(-pow((p.x - 470.0 + sway * 60.0) / 170.0, 2.0));
        light = mix(light, vec3(1.0, 0.80, 0.52), uSky.y * 0.6 * (1.0 - uSky.x));
        light = mix(light, mix(vec3(0.36, 0.50, 0.80), vec3(0.93, 0.95, 1.0), path), uSky.x);
        paint = relight(paint, uSky, 1.0);
        paint = mix(paint, light, max(fleck, hair * 0.8) * (1.0 - calm * 0.92));
        paint = mix(paint, mix(vec3(0.996, 0.984, 0.949), vec3(0.70, 0.80, 0.97), uSky.x), foam);
        colour = vec4(paint, 1.0) * wash.a;
    }
}`;

const PIECE_VERTEX = `#version 300 es
uniform vec4 uCell;   // atlas x, y, width, height
uniform vec3 uPlace;  // x, y, angle
uniform vec4 uShape;  // width, height, anchor x, anchor y
uniform vec2 uSize;
out vec2 vUv;
void main() {
    vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    vUv = (uCell.xy + c * uCell.zw) / vec2(${ATLAS.width}.0, ${ATLAS.height}.0);
    vec2 q = (c - uShape.zw) * uShape.xy;
    float s = sin(uPlace.z), k = cos(uPlace.z);
    vec2 p = vec2(q.x * k - q.y * s, q.x * s + q.y * k) + uPlace.xy;
    vec2 px = (p - vec2(${CENTRE}.0, 0.0)) * uSize.y / ${HEIGHT}.0 + vec2(uSize.x * 0.5, 0.0);
    gl_Position = vec4(px / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const PIECE = `#version 300 es
precision mediump float;
uniform sampler2D uPieces;
uniform vec2 uSky;
in vec2 vUv;
out vec4 colour;
${LIGHT}
void main() {
    vec4 c = texture(uPieces, vUv);
    colour = vec4(relight(c.rgb / max(c.a, 0.004), uSky, 0.8) * c.a, c.a);
}`;

interface Draw {
    x: number;
    y: number;
    scale: number;
    angle: number;
}

async function loadImage(src: string, signal: AbortSignal) {
    const image = new Image();
    image.src = src;
    await image.decode();
    signal.throwIfAborted();
    return image;
}

/** How far the water reaches up from the bottom edge, every 10 units from x -960. */
function measureSurface(water: HTMLImageElement) {
    const columns = 300;
    const rows = HEIGHT / 10;
    const sketch = document.createElement("canvas");
    sketch.width = columns;
    sketch.height = rows;
    const pen = sketch.getContext("2d", { willReadFrequently: true });
    if (!pen) return () => 0;
    pen.drawImage(water, 0, 0, columns, rows);
    const { data } = pen.getImageData(0, 0, columns, rows);
    const heights = Array.from({ length: columns }, (_, x) => {
        for (let y = rows - 1; y >= 0; y--) if (data[(y * columns + x) * 4 + 3] > 128) return (y + 1) * 10;
        return 0;
    });
    return (x: number) => heights[Math.min(columns - 1, Math.max(0, Math.round((x + 960) / 10)))];
}

export interface PondScene {
    destroy: () => void;
}

/** Returns null when the browser has no WebGL2. */
export async function createPondScene(
    canvas: HTMLCanvasElement,
    { still, hour, signal }: { still: boolean; hour?: number; signal: AbortSignal },
): Promise<PondScene | null> {
    const context = canvas.getContext("webgl2", { alpha: true, antialias: false });
    if (!context) return null;
    const gl: WebGL2RenderingContext = context;

    const [water, pieces] = await Promise.all([
        loadImage(`${ASSETS}/water.webp`, signal),
        loadImage(`${ASSETS}/pieces.webp`, signal),
    ]);

    const surface = measureSurface(water);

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
    let skyCheckedAt = 0;
    const rings: { x: number; y: number; at: number; reach: number }[] = [];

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
        gl.uniform3f(piece.at("uPlace"), o.x, o.y, o.angle);
        gl.uniform4f(piece.at("uShape"), w * o.scale, h * o.scale, anchorX, anchorY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    /** How much the ripples passing under a leaf lift it just now. */
    const lift = (x: number, y: number) => {
        let sum = 0;
        for (const ring of rings) {
            const distance = Math.hypot(x - ring.x, (y - ring.y) / 0.44);
            const age = clock - ring.at - distance / 420;
            if (age > 0) sum += (ring.reach / 165) * Math.exp(-distance / 260) * Math.exp(-age * 2) * Math.sin(age * 8);
        }
        return Math.max(-1.6, Math.min(1.6, sum));
    };

    const render = () => {
        if (clock - skyCheckedAt > 20) {
            sky = barbadosSky(new Date(), hour);
            skyCheckedAt = clock;
        }
        gl.viewport(0, 0, width, height);
        gl.activeTexture(gl.TEXTURE0);

        gl.disable(gl.BLEND);
        gl.useProgram(pond.program);
        gl.bindTexture(gl.TEXTURE_2D, textures[0]);
        gl.uniform1i(pond.at("uWater"), 0);
        gl.uniform2f(pond.at("uSize"), width, height);
        gl.uniform1f(pond.at("uTime"), clock);
        gl.uniform2f(pond.at("uSky"), sky.night, sky.gold);
        gl.uniform4fv(
            pond.at("uRings[0]"),
            Array.from({ length: RINGS }, (_, i) => rings[i]).flatMap((ring) => (ring ? [ring.x, ring.y, clock - ring.at, ring.reach] : [0, 0, -1, 0])),
        );
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(piece.program);
        gl.bindTexture(gl.TEXTURE_2D, textures[1]);
        gl.uniform1i(piece.at("uPieces"), 0);
        gl.uniform2f(piece.at("uSize"), width, height);
        gl.uniform2f(piece.at("uSky"), sky.night, sky.gold);

        LEAVES.forEach((leaf, i) => {
            const push = lift(leaf.x, HEIGHT - leaf.y);
            draw(leaf.piece, {
                x: leaf.x + 1.6 * Math.sin((clock * 2 * Math.PI) / 12 + i * 1.7),
                y: leaf.y - 7 * push + 1.7 * Math.sin((clock * 2 * Math.PI) / 6 + i * 2.1),
                scale: 1 / 1.5,
                angle: 0.03 * push + 0.009 * Math.sin((clock * 2 * Math.PI) / 12 + i),
            });
        });
    };

    let frame = 0;
    let last = 0;
    let isVisible = true;
    let isDestroyed = false;
    let slowFrames = 0;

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
        frame = requestAnimationFrame(tick);
    };
    const update = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (isDestroyed) return;
        if (still) {
            resize();
            render();
        } else if (isVisible && !document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    };

    // Touching the water leaves a ring; moving across it leaves a trail of small ones.
    let trail = { x: 0, y: 0, at: -1 };
    const locate = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        const unit = HEIGHT / box.height;
        return {
            x: (event.clientX - box.left - box.width / 2) * unit + CENTRE,
            y: (box.bottom - event.clientY) * unit,
        };
    };
    const stir = ({ x, y }: { x: number; y: number }, reach: number) => {
        if (y > surface(x) + 10) return;
        rings.push({ x, y, at: clock, reach });
        if (rings.length > RINGS) rings.shift();
        trail = { x, y, at: clock };
    };
    const onMove = (event: PointerEvent) => {
        const point = locate(event);
        if (Math.hypot(point.x - trail.x, point.y - trail.y) > 62 && clock - trail.at > 0.15) stir(point, 84);
    };
    const onDown = (event: PointerEvent) => stir(locate(event), 165);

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
            textures.forEach((texture) => gl.deleteTexture(texture));
            [pond, piece].forEach(({ program }) => gl.deleteProgram(program));
            gl.deleteVertexArray(vertexArray);
        },
    };
}
