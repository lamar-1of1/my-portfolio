/**
 * A Barbados beach that moves: clouds drift, the palm sways, boats rock and small
 * waves roll up the sand. It comes as the photo or as a painting of it; both share
 * the same layout and movement. The painting's sea also carries loose brush marks
 * that keep re-forming, drawn here rather than in the picture.
 *
 * Positions are in the prepared photo's pixels, measured from OFFSET down, so
 * y 880 is the horizon.
 */

export type BeachLook = "photo" | "painted";
export const BEACH_ASSETS: Record<BeachLook, string> = {
    photo: "/assets/hero/beach",
    painted: "/assets/hero/beach-painted",
};
const WIDTH = 2400;
const HEIGHT = 2057;
/** Which part to keep when the box is a different shape. Match object-position on the still. */
export const BEACH_FOCUS = { x: 0.69, y: 0.72 };
/** A settled moment for people who prefer no motion. */
const STILL_AT = 6;

const VERTEX = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = (look: BeachLook) => `#version 300 es
#define PAINTED ${look === "painted" ? 1 : 0}
precision highp float;
uniform sampler2D uBeach; // the picture without its palm
uniform sampler2D uPalm;  // the whole picture, cropped around the palm
uniform sampler2D uMap;   // r: palm and a little sky round it, g: building and pier, b: palm only
uniform vec2 uSize;
uniform float uTime;
out vec4 colour;

const vec2 PHOTO = vec2(${WIDTH}.0, ${HEIGHT}.0);
const float OFFSET = 531.4, HORIZON = 880.0;
// x, how far the boat reaches, and its place in the swell
const vec3 BOATS[9] = vec3[9](vec3(818, 16, 0.4), vec3(932, 30, 1.9), vec3(1079, 18, 3.1), vec3(1330, 27, 4.4), vec3(1373, 17, 0.9),
    vec3(1460, 31, 2.6), vec3(1504, 14, 5.2), vec3(1529, 11, 1.2), vec3(1561, 17, 3.8));

float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
vec2 place(vec2 p) { return clamp(p + vec2(0.0, OFFSET), vec2(1.0), PHOTO - 1.0); }
vec3 beach(vec2 p) { return texture(uBeach, place(p) / PHOTO).rgb; }
vec3 palm(vec2 p) { return texture(uPalm, clamp((place(p) - vec2(880.0, 0.0)) / vec2(1520.0, 1160.0), 0.0, 1.0)).rgb; }
vec3 map(vec2 p) { return texture(uMap, place(p) / PHOTO).rgb; }

// Flat noise that slowly turns into other flat noise.
float living(vec2 p, float t) {
    float k = floor(t);
    return mix(noise(p + k * 17.3), noise(p + (k + 1.0) * 17.3), smoothstep(0.0, 1.0, fract(t)));
}

float shoreline(float x) {
    float u = x / 2400.0;
    return 1226.0 - 74.0 * smoothstep(-0.05, 0.55, u) * (1.0 - smoothstep(0.55, 1.0, u)) + 42.0 * smoothstep(0.62, 1.02, u);
}

void main() {
    float scale = max(uSize.x / PHOTO.x, uSize.y / PHOTO.y);
    vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
    vec2 p = (PHOTO - uSize / scale) * vec2(${BEACH_FOCUS.x}, ${BEACH_FOCUS.y}) + px / scale - vec2(0.0, OFFSET);
    float t = uTime, solid = map(p).g;
    vec3 col;

    // Boats rock about their waterlines.
    vec2 seat = p;
    float afloat = 0.0;
    if (p.y > 770.0 && p.y < 925.0) {
        for (int i = 0; i < 9; i++) {
            float dx = p.x - BOATS[i].x;
            float here = (1.0 - smoothstep(BOATS[i].y * 0.75, BOATS[i].y * 1.15, abs(dx))) * smoothstep(770.0, 785.0, p.y) * (1.0 - smoothstep(908.0, 922.0, p.y));
            float roll = 0.030 * sin(t * 1.05 + BOATS[i].z) + 0.014 * sin(t * 1.83 + BOATS[i].z * 2.0);
            seat += here * roll * vec2(p.y - 890.0, -dx * 0.7);
            afloat = max(afloat, here);
        }
    }

    if (p.y < HORIZON) {
        // Clouds ride a slow flow in two overlapping passes, so they never jump back.
        float still = max(smoothstep(400.0, 640.0, p.y), smoothstep(1480.0, 1720.0, p.x) * smoothstep(540.0, 680.0, p.y));
        vec2 wind = vec2(9.0, 0.9) * (1.0 - still) * (0.75 + 0.5 * noise(p / 420.0));
        float turn = t / 15.0 + noise(p / 340.0) * 0.9;
        float a = fract(turn), b = fract(turn + 0.5);
        col = mix(beach(seat - wind * 15.0 * (a - 0.5)), beach(seat - wind * 15.0 * (b - 0.5)), abs(a * 2.0 - 1.0));
        vec2 s = (p - vec2(1329.0, 478.0)) / vec2(520.0, 300.0);
        col *= 1.0 + 0.10 * exp(-dot(s, s)) * (noise(vec2(t * 0.35, 3.0)) * 2.0 - 1.0);
    } else {
        float depth = clamp((p.y - HORIZON) / 330.0, 0.0, 1.4), shore = shoreline(p.x);
        // Each wave runs up the sand, thins out and slides back.
        float run = pow(0.5 + 0.5 * sin(t * 0.62 + p.x * 0.0011 + 1.2 * noise(vec2(p.x / 520.0, t * 0.05))), 1.4);
        float reach = 10.0 + 38.0 * run, d = p.y - shore;
        float pull = (reach - 12.0) * smoothstep(-150.0, 0.0, d) * (1.0 - smoothstep(20.0, 100.0, d));
        float sea = 1.0 - smoothstep(-26.0, 8.0, d - reach + 12.0);
        float free = sea * (1.0 - max(solid, max(map(p - vec2(0.0, 26.0)).g, map(p + vec2(0.0, 26.0)).g))) * (1.0 - afloat);

        // Ripples and a longer swell, both travelling towards the beach.
        vec2 q = vec2(p.x / mix(34.0, 130.0, depth), p.y / mix(5.0, 26.0, depth));
        float r1 = noise(q + vec2(t * 0.35, -t * 0.9)) - 0.5, r2 = noise(q * 1.9 + vec2(-t * 0.5, -t * 1.3) + 9.0) - 0.5;
        float swell = sin(pow(depth + 0.05, 0.62) * 34.0 - t * 1.15 + 2.6 * noise(vec2(p.x / 300.0, t * 0.12)));
        vec2 off = vec2(r1 * 1.8 + r2, r2 * 0.7 + swell * 0.55) * mix(0.5, 8.0, smoothstep(0.02, 0.8, depth)) * free;

        // The surface itself rolls in, in two overlapping passes like the clouds.
        float inshore = 1.0 - smoothstep(-70.0, -10.0, d);
        vec2 roll = vec2(0.6, 1.0) * mix(0.6, 9.0, smoothstep(0.0, 0.9, depth)) * free * inshore;
        float turn = t / 4.2 + noise(vec2(p.x / 240.0, p.y / 60.0)) * 1.3;
        float a = fract(turn), b = fract(turn + 0.5);
        vec2 at = p + off - vec2(0.0, pull);
        col = mix(beach(at - roll * 4.2 * (a - 0.5)), beach(at - roll * 4.2 * (b - 0.5)), abs(a * 2.0 - 1.0));

        float open = free * smoothstep(0.0, 14.0, p.y - HORIZON);
#if PAINTED
        // Loose dry-brush marks, small far out and long near the shore, riding the swell in.
        float size = 0.17 + 0.68 * depth, path = exp(-pow((p.x - 1290.0) / (230.0 + 300.0 * depth), 2.0));
        float shade = smoothstep(1580.0, 1700.0, p.x) * (1.0 - smoothstep(1050.0, 1130.0, p.y));
        vec2 w = p + off * 1.6;
        float v = log(size / 0.17) * 330.0 - t * 5.0, u = (w.x - 1290.0) / size;
        v += (w.y - p.y) / size;
        u += (noise(vec2(u / 210.0, v / 60.0)) - 0.5) * 60.0;
        v += (noise(vec2(u / 190.0, v / 80.0)) - 0.5) * 30.0;
        float drift = smoothstep(0.36, 0.72, living(vec2(u / 320.0, v / 60.0), t * 0.10) + path * 0.22);
        float tear = noise(vec2(u / 26.0, v / 2.3));
        float fleck = smoothstep(0.0, 0.05, living(vec2(u / 86.0, v / 11.0), t * 0.26) * 0.84 + tear * 0.16 - mix(0.80, 0.60 - path * 0.075, drift));
        float hair = smoothstep(0.0, 0.06, living(vec2(u / 50.0, v / 3.6) + 40.0, t * 0.3) - mix(0.93, 0.76, drift));
        float dark = smoothstep(0.0, 0.06, living(vec2(u / 74.0, v / 9.0) + 90.0, t * 0.2) * 0.86 + tear * 0.14 - 0.68);
        float tint = noise(vec2(u / 170.0, v / 30.0) + 5.0);
        vec3 pale = mix(vec3(0.996, 0.98, 0.93), tint > 0.5 ? vec3(0.988, 0.85, 0.745) : vec3(0.79, 0.93, 0.945), smoothstep(0.10, 0.14, abs(tint - 0.5)));
        pale = mix(pale, tint > 0.5 ? vec3(0.965, 0.80, 0.40) : vec3(0.56, 0.85, 0.80), shade);
        float body = open * (1.0 - smoothstep(-30.0, -4.0, d - reach + 12.0)) * smoothstep(4.0, 40.0, p.y - HORIZON);
        col = mix(col, vec3(0.17, 0.49, 0.73), dark * 0.5 * body);
        col = mix(col, pale, max(fleck, hair * 0.75) * body * 0.94);

        // The water's edge is one ragged cream stroke, with a thinner one following it.
        float edge = d - reach + 12.0 + 11.0 * (noise(vec2(p.x / 60.0, t * 0.22)) - 0.5) + 6.0 * (noise(vec2(p.x / 17.0, t * 0.3)) - 0.5);
        float bristle = noise(vec2(p.x / 34.0, edge / 2.4)) * 0.6 + noise(vec2(p.x / 90.0 + 7.0, edge / 6.0 + t * 0.12)) * 0.4;
        float band = smoothstep(-24.0 - 14.0 * run, -4.0, edge) * (1.0 - smoothstep(-1.0, 2.5, edge));
        float trail = 1.0 - smoothstep(3.0, 8.0, abs(edge + 52.0 + 16.0 * noise(vec2(p.x / 120.0, 3.0))));
        float foam = max(smoothstep(0.64, 0.52, bristle + 0.42 * (1.0 - band)) * band, smoothstep(0.46, 0.40, bristle) * trail * 0.8);
        col = mix(col, vec3(1.0, 0.985, 0.94), foam * (0.7 + 0.3 * run));
        col = mix(col, vec3(0.80, 0.72, 0.80), 0.34 * smoothstep(0.0, 5.0, edge) * (1.0 - smoothstep(8.0, 46.0, d - 8.0)) * (1.0 - run * 0.4));
#else
        float light = dot(col, vec3(0.3, 0.59, 0.11));
        // Only water that is already bright twinkles.
        float tw = noise(vec2(p.x / mix(7.0, 20.0, depth), p.y / mix(2.2, 6.0, depth)) + vec2(t * 0.9, -t * 1.7)) * noise(vec2(p.x / 13.0 - t * 1.3, p.y / 4.0 + t));
        col *= 1.0 + open * (swell * 0.055 + (tw - 0.25) * 0.28 * smoothstep(0.28, 0.7, light));
        col += open * vec3(1.0, 0.9, 0.68) * smoothstep(0.5, 0.74, tw) * smoothstep(0.4, 0.72, light) * smoothstep(0.5, 0.78, col.r)
            * mix(0.12, 0.5, exp(-pow((p.x - 1300.0) / 400.0, 2.0)));

        // A lace of foam at the water's edge, and the wet sand it leaves.
        float edge = d - reach + 12.0 + 9.0 * (noise(vec2(p.x / 46.0, t * 0.22)) - 0.5) + 5.0 * (noise(vec2(p.x / 13.0, t * 0.3)) - 0.5);
        float lace = smoothstep(0.32, 0.72, noise(vec2(p.x / 9.0, edge / 4.0 + t * 0.15)) * 0.6 + noise(vec2(p.x / 27.0, edge / 7.0)) * 0.4);
        float foam = smoothstep(-26.0, -3.0, edge) * (1.0 - smoothstep(-1.0, 3.0, edge)) * (0.35 + 0.65 * lace) * (0.45 + 0.55 * run);
        float sand = max(dot(beach(vec2(p.x, shore + 45.0)), vec3(0.33)), 0.2);
        col = mix(col, vec3(1.0, 0.985, 0.95) * min(1.0, sand * 1.45 + 0.12), foam * 0.66);
        col *= 1.0 - 0.11 * smoothstep(-2.0, 4.0, edge) * (1.0 - smoothstep(8.0, 46.0, d - 8.0)) * (1.0 - run * 0.4);
#endif

        // Hulls, the pier and the horizon line stay crisp.
        col = mix(col, beach(seat), max(max(solid, afloat), 1.0 - smoothstep(0.0, 3.0, p.y - HORIZON)));
    }

    // The palm swings from its crown, each frond in its own time, with a flutter at the tips.
    vec2 r = p - vec2(2194.0, -428.0);
    float far = length(r) / 1300.0, frond = atan(r.y, -r.x);
    float trunk = smoothstep(2230.0, 2330.0, p.x) * smoothstep(-330.0, -200.0, p.y) * (1.0 - smoothstep(60.0, 180.0, p.y));
    float gust = (0.55 + 0.9 * noise(vec2(t * 0.16, 8.0))) * (1.0 - trunk);
    float swing = (0.0085 * sin(t * 0.72 + frond * 1.4) + 0.005 * sin(t * 1.31 + 1.3 - frond * 3.0)) * gust * smoothstep(0.12, 1.0, far);
    vec2 leaf = p + vec2(-r.y, r.x) * swing;
    leaf += vec2(noise(vec2(p.x / 60.0 - t * 1.6, p.y / 150.0 + t * 0.4)) - 0.5, (noise(vec2(p.x / 90.0 + t, p.y / 110.0)) - 0.5) * 0.5) * 11.0 * gust * smoothstep(0.2, 0.9, far);
    if (p.y < 610.0) {
        vec3 m = map(leaf);
        if (m.r > 0.0) {
            // Soft edges are added as light and shade over the moving sky, so no outline of old sky comes along.
            vec3 photo = palm(leaf);
            col = clamp(mix(col + (photo - beach(leaf)) * m.r, photo, m.b), 0.0, 1.0);
        }
    }
    colour = vec4(col, 1.0);
}`;

async function loadImage(src: string, signal: AbortSignal) {
    const image = new Image();
    image.src = src;
    await image.decode();
    signal.throwIfAborted();
    return image;
}

export interface LivingBeachScene {
    destroy: () => void;
}

/** Fills the canvas's own box. Returns null when the browser has no WebGL2. */
export async function createLivingBeachScene(
    canvas: HTMLCanvasElement,
    { look, still, signal }: { look: BeachLook; still: boolean; signal: AbortSignal },
): Promise<LivingBeachScene | null> {
    const context = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!context) return null;
    const gl: WebGL2RenderingContext = context;

    const images = await Promise.all(
        ["beach", "palm", "map"].map((name) => loadImage(`${BEACH_ASSETS[look]}/${name}.webp`, signal)),
    );

    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, fragment(look)],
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
    gl.useProgram(program);

    const textures = images.map((image, unit) => {
        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return texture;
    });
    ["uBeach", "uPalm", "uMap"].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
    const sizeAt = gl.getUniformLocation(program, "uSize");
    const timeAt = gl.getUniformLocation(program, "uTime");
    const vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);

    let quality = 1;
    let clock = STILL_AT;

    const render = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
        const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
        const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.uniform2f(sizeAt, width, height);
        gl.uniform1f(timeAt, clock);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let frame = 0;
    let last = 0;
    let isVisible = true;
    let isDestroyed = false;
    let slowFrames = 0;

    const tick = (now: number) => {
        const elapsed = last ? now - last : 16;
        last = now;
        // A background tab or a pause must not make the sea skip ahead.
        clock += Math.min(elapsed, 100) / 1000;
        if (elapsed > 26 && elapsed < 100) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 40 && quality > 0.7) {
            quality -= 0.2;
            slowFrames = 0;
        }
        render();
        frame = requestAnimationFrame(tick);
    };
    const update = () => {
        cancelAnimationFrame(frame);
        last = 0;
        if (isDestroyed) return;
        if (still) render();
        else if (isVisible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const sizes = new ResizeObserver(() => still && update());
    const visibility = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        update();
    });
    sizes.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", update);
    update();

    return {
        destroy: () => {
            isDestroyed = true;
            cancelAnimationFrame(frame);
            sizes.disconnect();
            visibility.disconnect();
            document.removeEventListener("visibilitychange", update);
            textures.forEach((texture) => gl.deleteTexture(texture));
            gl.deleteProgram(program);
            gl.deleteVertexArray(vertexArray);
        },
    };
}
