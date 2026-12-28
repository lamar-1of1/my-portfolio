/**
 * WebGL scene behind the home page hero: Pride of Barbados flowers swaying in
 * front of the Bathsheba coast. Every bloom has its own spring, so the breeze
 * and the cursor move them independently. Units are CSS pixels, y pointing down.
 */

const ASSETS = {
    spray: "/assets/hero/pride-of-barbados.webp",
    spraySoft: "/assets/hero/pride-of-barbados-soft.webp",
    foliage: "/assets/hero/foliage-soft.webp",
};

/** Where the coast photo sits when cropped. Must match the hero image's object-position. */
export const COAST_FOCUS = { x: 0.63, y: 0.75 };

/** Below this width there are fewer, shorter plants. */
const NARROW_WIDTH = 768;

// Flower artwork, measured in pixels of pride-of-barbados.webp (1580 x 1486).
const SPRAY_BASE = [1433, 1440]; // where the stem is cut
const SPRAY_HEIGHT = 1.65; // stem base to top bloom, in thousands of those pixels
const HEADS = [
    // x, y, radius of each bloom
    [640, 270, 170],
    [420, 440, 130],
    [780, 440, 150],
    [1040, 340, 170],
    [1140, 560, 160],
    [1070, 820, 150],
    [260, 810, 190],
    [670, 960, 140],
    [280, 570, 80],
];
const HEAD_COUNT = HEADS.length;

type Kind = "spray" | "spraySoft" | "foliage";

type PlantSpec = {
    kind: Kind;
    /** Horizontal position of the stem, 0 to 1 across the hero. */
    x: number;
    /** Height of the top bloom, 0 to 1 up the hero. */
    top: number;
    scale: number;
    lean?: number;
    flip?: boolean;
    /** Colour multiplier. */
    tint?: [number, number, number];
    /** How far it shifts with the cursor; nearer plants shift more. */
    depth: number;
    /** Left out on narrow screens. */
    wideOnly?: boolean;
};

// Painted back to front. The middle stays low so the rock is never hidden.
const BACK: PlantSpec[] = [
    { kind: "spraySoft", x: 0.14, top: 0.63, scale: 0.34, lean: 10, depth: 5, tint: [0.92, 0.92, 0.95], wideOnly: true },
    { kind: "spraySoft", x: 0.41, top: 0.38, scale: 0.3, lean: -6, flip: true, depth: 5, tint: [0.92, 0.92, 0.95], wideOnly: true },
    { kind: "spraySoft", x: 0.77, top: 0.43, scale: 0.3, lean: 6, depth: 5, tint: [0.92, 0.92, 0.95], wideOnly: true },
    { kind: "spraySoft", x: 0.91, top: 0.6, scale: 0.34, lean: -10, flip: true, depth: 5, tint: [0.92, 0.92, 0.95], wideOnly: true },
    { kind: "foliage", x: 0.03, top: 0.55, scale: 0.5, depth: 7, tint: [0.8, 0.86, 0.8] },
    { kind: "foliage", x: 0.25, top: 0.42, scale: 0.46, flip: true, depth: 7, tint: [0.8, 0.86, 0.8] },
    { kind: "foliage", x: 0.47, top: 0.26, scale: 0.42, depth: 7, tint: [0.8, 0.86, 0.8] },
    { kind: "foliage", x: 0.68, top: 0.26, scale: 0.42, flip: true, depth: 7, tint: [0.8, 0.86, 0.8] },
    { kind: "foliage", x: 0.86, top: 0.42, scale: 0.46, depth: 7, tint: [0.8, 0.86, 0.8], wideOnly: true },
    { kind: "foliage", x: 1.0, top: 0.53, scale: 0.5, flip: true, depth: 7, tint: [0.8, 0.86, 0.8] },
];

const MIDDLE: PlantSpec[] = [
    { kind: "spray", x: 0.33, top: 0.43, scale: 0.42, lean: 8, depth: 10, wideOnly: true },
    { kind: "spray", x: 0.72, top: 0.37, scale: 0.4, lean: -9, flip: true, depth: 10, wideOnly: true },
    { kind: "spray", x: 0.2, top: 0.55, scale: 0.46, lean: 5, flip: true, depth: 12 },
    { kind: "spray", x: 0.85, top: 0.53, scale: 0.46, lean: -4, depth: 12 },
    { kind: "spray", x: 0.52, top: 0.31, scale: 0.4, lean: 4, depth: 13 },
    { kind: "spray", x: 0.05, top: 0.69, scale: 0.5, lean: -3, depth: 15 },
    { kind: "spray", x: 0.98, top: 0.66, scale: 0.5, lean: 3, flip: true, depth: 15 },
];

const FRONT: PlantSpec[] = [
    { kind: "foliage", x: 0.12, top: 0.25, scale: 0.6, depth: 20, tint: [0.55, 0.66, 0.6] },
    { kind: "foliage", x: 0.42, top: 0.17, scale: 0.6, flip: true, depth: 20, tint: [0.55, 0.66, 0.6] },
    { kind: "foliage", x: 0.68, top: 0.17, scale: 0.6, depth: 20, tint: [0.55, 0.66, 0.6] },
    { kind: "foliage", x: 0.93, top: 0.25, scale: 0.6, flip: true, depth: 20, tint: [0.55, 0.66, 0.6] },
    { kind: "spraySoft", x: 0.38, top: 0.21, scale: 0.62, lean: 9, depth: 26, tint: [0.85, 0.8, 0.85], wideOnly: true },
    { kind: "spraySoft", x: 0.64, top: 0.19, scale: 0.62, lean: -7, flip: true, depth: 26, tint: [0.85, 0.8, 0.85] },
];

const COAST_VERTEX = `#version 300 es
in vec2 uv;
out vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = vec4(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
}`;

const COAST_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uMap;
uniform vec4 uCrop; // offset, size of the visible part of the photo
uniform float uTime;
out vec4 color;
void main() {
    vec2 p = uCrop.xy + vUv * uCrop.zw;
    // Ripple the sea only: below the horizon, off the sand, clear of the rock.
    float below = p.y - 0.622;
    float shore = 0.68 + max(0.0, p.x - 0.1) * 0.58;
    float sea = smoothstep(0.0, 0.03, below) * smoothstep(0.0, 0.05, shore - p.y);
    float rock = smoothstep(0.39, 0.42, p.x) * (1.0 - smoothstep(0.75, 0.78, p.x)) * (1.0 - smoothstep(0.69, 0.72, p.y));
    sea *= 1.0 - rock;
    float far = 1.0 / (max(below, 0.0) + 0.05);
    float size = 0.0006 + max(below, 0.0) * 0.011;
    vec2 ripple = vec2(
        sin(far * 5.0 + uTime * 0.9 + p.x * 17.0) + 0.6 * sin(far * 8.0 - uTime * 1.3 + p.x * 31.0),
        sin(far * 7.0 + uTime * 1.2 + p.x * 9.0)
    ) * size * sea;
    color = vec4(texture(uMap, p + ripple).rgb, 1.0);
}`;

const PLANT_VERTEX = `#version 300 es
in vec2 uv;
uniform vec4 uRect;      // artwork bounds in local units
uniform vec2 uFrame;     // cos, sin that stand the artwork upright
uniform vec4 uPlace;     // base x, base y, scale, flip
uniform vec2 uBend;      // lean, bend
uniform vec2 uView;
uniform vec3 uHeads[${HEAD_COUNT}];
uniform vec2 uOffsets[${HEAD_COUNT}];
out vec2 vUv;
void main() {
    vUv = uv;
    vec2 p = mix(uRect.xy, uRect.zw, uv);
    p = vec2(p.x * uFrame.x - p.y * uFrame.y, p.x * uFrame.y + p.y * uFrame.x);

    vec2 push = vec2(0.0);
    float total = 0.0;
    for (int i = 0; i < ${HEAD_COUNT}; i++) {
        float d = length(p - uHeads[i].xy) / (uHeads[i].z * 1.3);
        float w = 1.0 / (1.0 + d * d * d * d);
        push += uOffsets[i] * w;
        total += w;
    }
    push /= max(1.0, total);

    p.x *= uPlace.w;
    float h = clamp(-p.y / ${SPRAY_HEIGHT.toFixed(2)}, 0.0, 1.2);
    float a = uBend.x + uBend.y * h * sqrt(h);
    p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
    vec2 px = uPlace.xy + (p + push) * uPlace.z;
    gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`;

const PLANT_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uMap;
uniform vec3 uTint;
out vec4 color;
void main() {
    vec4 c = texture(uMap, vUv);
    color = vec4(c.rgb * uTint, c.a);
}`;

const PETAL_VERTEX = `#version 300 es
in vec2 uv;
in vec4 aPlace; // x, y, size, rotation
in vec3 aLook;  // tumble, hue, opacity
uniform vec2 uView;
out vec2 vP;
out vec2 vLook;
void main() {
    vP = uv * 2.0 - 1.0;
    vLook = aLook.yz;
    vec2 p = vP * vec2(aLook.x * 0.72, 1.0) * aPlace.z;
    float c = cos(aPlace.w), s = sin(aPlace.w);
    vec2 px = aPlace.xy + vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`;

const PETAL_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vP;
in vec2 vLook;
out vec4 color;
void main() {
    float t = vP.y * 0.5 + 0.5; // 0 at the stalk, 1 at the frilled edge
    float w = 0.1 + 0.82 * smoothstep(0.0, 0.75, t) * (1.0 - 0.45 * smoothstep(0.8, 1.0, t));
    float frill = 0.05 * sin(vP.x * 19.0) + 0.03 * sin(vP.x * 37.0);
    float a = smoothstep(0.0, 0.12, w - abs(vP.x)) * smoothstep(0.0, 0.1, 0.92 + frill - 0.25 * vP.x * vP.x - vP.y);
    vec3 red = mix(vec3(0.80, 0.10, 0.05), vec3(0.96, 0.32, 0.10), vLook.x);
    vec3 c = mix(red, vec3(1.0, 0.76, 0.12), smoothstep(0.62, 1.0, t + abs(vP.x) * 0.25) * vLook.x);
    c *= 0.86 + 0.2 * t - 0.12 * smoothstep(0.08, 0.0, abs(vP.x));
    a *= vLook.y;
    color = vec4(c * a, a);
}`;

type Plant = {
    spec: PlantSpec;
    phase: number;
    x: number;
    y: number;
    scale: number;
    bend: number;
    bendVelocity: number;
    /** x, y per bloom, as a fraction of the plant's scale. */
    offsets: Float32Array;
    velocities: Float32Array;
    /** Bloom positions on screen, for the cursor and falling petals. */
    screen: Float32Array;
};

type Petal = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    rotation: number;
    spin: number;
    tumble: number;
    hue: number;
    age: number;
    life: number;
};

const MAX_PETALS = 48;
const GRID = 34;
const UPRIGHT = Math.PI / 4; // the stem runs at 45 degrees in the photo
const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

const toLocal = (x: number, y: number) => [
    (x - SPRAY_BASE[0]) / 1000,
    (y - SPRAY_BASE[1]) / 1000,
];

const uprightHeads = HEADS.map(([x, y, radius]) => {
    const [lx, ly] = toLocal(x, y);
    const c = Math.cos(UPRIGHT);
    const s = Math.sin(UPRIGHT);
    return [lx * c - ly * s, lx * s + ly * c, radius / 1000];
});
const headUniform = new Float32Array(uprightHeads.flat());

const softScale = 1580 / 620; // the soft version is smaller, with 120px of padding
const RECTS: Record<Kind, number[]> = {
    spray: [...toLocal(0, 0), ...toLocal(1580, 1486)],
    spraySoft: [
        ...toLocal(-120 * softScale, -120 * softScale),
        ...toLocal(740 * softScale, 703 * softScale),
    ],
    foliage: [-1.2, -2.42, 1.2, -0.02], // the leaves start a third of the way down
};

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
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    // Every program reads its grid position from attribute 0.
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

function createTexture(gl: WebGL2RenderingContext, image: HTMLImageElement) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
}

export type BathshebaScene = { destroy: () => void };

export async function createBathshebaScene(
    canvas: HTMLCanvasElement,
    coastImage: HTMLImageElement,
    { still, signal }: { still: boolean; signal: AbortSignal },
): Promise<BathshebaScene | null> {
    const [spray, spraySoft, foliage] = await Promise.all([
        loadImage(ASSETS.spray),
        loadImage(ASSETS.spraySoft),
        loadImage(ASSETS.foliage),
    ]);
    if (signal.aborted) return null;

    const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
    });
    if (!gl) return null;

    const coastProgram = createProgram(gl, COAST_VERTEX, COAST_FRAGMENT);
    const plantProgram = createProgram(gl, PLANT_VERTEX, PLANT_FRAGMENT);
    const petalProgram = createProgram(gl, PETAL_VERTEX, PETAL_FRAGMENT);
    const coastTexture = createTexture(gl, coastImage);
    const textures: Record<Kind, WebGLTexture> = {
        spray: createTexture(gl, spray),
        spraySoft: createTexture(gl, spraySoft),
        foliage: createTexture(gl, foliage),
    };

    // One grid, bent into shape by the plant shader.
    const points: number[] = [];
    const indices: number[] = [];
    for (let row = 0; row <= GRID; row++) {
        for (let column = 0; column <= GRID; column++) {
            points.push(column / GRID, row / GRID);
            if (row < GRID && column < GRID) {
                const i = row * (GRID + 1) + column;
                indices.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1);
            }
        }
    }
    const gridArray = gl.createVertexArray();
    gl.bindVertexArray(gridArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const quadArray = gl.createVertexArray();
    gl.bindVertexArray(quadArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const petalData = new Float32Array(MAX_PETALS * 7);
    const petalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, petalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, petalData.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, size, offset] of [["aPlace", 4, 0], ["aLook", 3, 16]] as const) {
        const location = gl.getAttribLocation(petalProgram.program, name);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 28, offset);
        gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let width = 0;
    let height = 0;
    let back: Plant[] = [];
    let middle: Plant[] = [];
    let front: Plant[] = [];
    let plants: Plant[] = [];
    let petals: Petal[] = [];
    let time = 0;
    let nextPetal = 2.5;
    let lastBurst = 0;

    // Cursor, plus a smoothed copy that drives the parallax.
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, seen: 0, active: false };
    const drift = { x: 0, y: 0 };

    const place = (specs: PlantSpec[]) =>
        specs
            .filter((spec) => !spec.wideOnly || width >= NARROW_WIDTH)
            .map((spec): Plant => {
                const unit = Math.min(height, width * 1.05);
                const reach = spec.top * height * (width < NARROW_WIDTH ? 0.7 : 1);
                // Always long enough for the cut end to stay below the hero.
                const scale = Math.max(spec.scale * unit, (reach + 40) / SPRAY_HEIGHT);
                return {
                    spec,
                    phase: spec.x * 9 + spec.top * 5,
                    x: spec.x * width,
                    y: height - reach + SPRAY_HEIGHT * scale,
                    scale,
                    bend: 0,
                    bendVelocity: 0,
                    offsets: new Float32Array(HEAD_COUNT * 2),
                    velocities: new Float32Array(HEAD_COUNT * 2),
                    screen: new Float32Array(HEAD_COUNT * 2),
                };
            });

    /** Share of full sharpness. Falls on devices that can't draw the scene smoothly. */
    let quality = 1;

    const resize = () => {
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const density = Math.min(window.devicePixelRatio || 1, box.width < 768 ? 2 : 1.75);
        const detail = Math.max(density * quality, Math.min(density, 0.75));
        canvas.width = Math.round(box.width * detail);
        canvas.height = Math.round(box.height * detail);
        gl.viewport(0, 0, canvas.width, canvas.height);
        // Mobile browser bars change the height while scrolling; keep the plants' motion then.
        const same = Math.abs(box.width - width) < 1 && plants.length > 0;
        const previous = plants;
        width = box.width;
        height = box.height;
        back = place(BACK);
        middle = place(MIDDLE);
        front = place(FRONT);
        plants = [...back, ...middle, ...front];
        if (same) {
            plants.forEach((plant, i) => {
                plant.bend = previous[i].bend;
                plant.offsets = previous[i].offsets;
                plant.velocities = previous[i].velocities;
            });
        } else {
            petals = [];
        }
    };

    /** 0 to 1 as each plant rises into view on load. */
    const growth = (plant: Plant) => {
        if (still) return 1;
        const t = clamp((time - 0.1 - Math.abs(plant.spec.x - 0.5) * 0.5) / 1.5, 0, 1);
        return 1 - Math.pow(1 - t, 4);
    };

    const baseOf = (plant: Plant) => ({
        x: plant.x - drift.x * plant.spec.depth,
        y: plant.y - drift.y * plant.spec.depth * 0.4 + (1 - growth(plant)) * height * 0.45,
    });

    const leanOf = (plant: Plant) => ((plant.spec.lean ?? 0) * Math.PI) / 180;

    const dropPetal = (x: number, y: number, vx: number, vy: number) => {
        if (petals.length >= MAX_PETALS) return;
        petals.push({
            x,
            y,
            vx,
            vy,
            size: (0.009 + Math.random() * 0.008) * Math.min(height, 1000) + 2,
            rotation: Math.random() * 6.28,
            spin: (Math.random() - 0.5) * 3,
            tumble: Math.random() * 6.28,
            hue: 0.35 + Math.random() * 0.65,
            age: 0,
            life: 5 + Math.random() * 3,
        });
    };

    const step = (dt: number) => {
        time += dt;
        const gust = 0.75 + 0.45 * Math.sin(time * 0.33) + 0.2 * Math.sin(time * 0.81 + 2);

        pointer.seen += dt;
        if (pointer.seen > 0.05) {
            const fade = Math.exp(-dt * 10);
            pointer.vx *= fade;
            pointer.vy *= fade;
        }
        const targetX = pointer.active ? (pointer.x / width - 0.5) * 2 : 0;
        const targetY = pointer.active ? (pointer.y / height - 0.5) * 2 : 0;
        const follow = 1 - Math.exp(-dt * 2.5);
        drift.x += (clamp(targetX, -1, 1) - drift.x) * follow;
        drift.y += (clamp(targetY, -1, 1) - drift.y) * follow;

        const radius = clamp(width * 0.13, 95, 190);
        const speed = Math.hypot(pointer.vx, pointer.vy);

        for (const plant of plants) {
            const { phase, scale, offsets, velocities, screen, spec } = plant;
            const flip = spec.flip ? -1 : 1;
            const base = baseOf(plant);
            const wind =
                gust *
                (0.022 +
                    0.026 * Math.sin(time * 0.95 - spec.x * 4 + phase * 0.3) +
                    0.011 * Math.sin(time * 2.1 + phase));
            let bendForce = (wind - plant.bend) * 26 - plant.bendVelocity * 4.2;

            if (spec.kind !== "foliage") {
                const lean = leanOf(plant);
                for (let i = 0; i < HEAD_COUNT; i++) {
                    const [hx, hy] = uprightHeads[i];
                    const h = clamp(-hy / SPRAY_HEIGHT, 0, 1.2);
                    const a = lean + plant.bend * h * Math.sqrt(h);
                    const fx = hx * flip;
                    const ix = i * 2;
                    const iy = ix + 1;
                    const sx = base.x + (fx * Math.cos(a) - hy * Math.sin(a) + offsets[ix]) * scale;
                    const sy = base.y + (fx * Math.sin(a) + hy * Math.cos(a) + offsets[iy]) * scale;
                    screen[ix] = sx;
                    screen[iy] = sy;

                    const p = phase + i * 1.7;
                    const restX = gust * (0.012 * Math.sin(time * 1.7 + p) + 0.006 * Math.sin(time * 3.4 + p * 2.3));
                    const restY = gust * 0.009 * Math.sin(time * 1.35 + p * 1.6);
                    let forceX = (restX - offsets[ix]) * 46 - velocities[ix] * 4.4;
                    let forceY = (restY - offsets[iy]) * 46 - velocities[iy] * 4.4;

                    if (pointer.active) {
                        const dx = sx - pointer.x;
                        const dy = sy - pointer.y;
                        const distance = Math.hypot(dx, dy) || 1;
                        if (distance < radius) {
                            const near = 1 - distance / radius;
                            const touch = near * near * (3 - 2 * near);
                            // Lean away from the cursor, and get carried along by a swipe.
                            forceX += touch * ((dx / distance) * 7.5 + clamp(pointer.vx, -1800, 1800) * 0.0042);
                            forceY += touch * ((dy / distance) * 5.5 + clamp(pointer.vy, -1800, 1800) * 0.0034);
                            bendForce += touch * ((dx / distance) * 0.35 + clamp(pointer.vx, -1800, 1800) * 0.0006);

                            if (spec.kind === "spray" && touch > 0.35 && speed > 700 && time - lastBurst > 0.09) {
                                lastBurst = time;
                                dropPetal(sx, sy, pointer.vx * 0.12 + (Math.random() - 0.5) * 60, pointer.vy * 0.08 - 40);
                            }
                        }
                    }

                    velocities[ix] += forceX * dt;
                    velocities[iy] += forceY * dt;
                    offsets[ix] = clamp(offsets[ix] + velocities[ix] * dt, -0.17, 0.17);
                    offsets[iy] = clamp(offsets[iy] + velocities[iy] * dt, -0.14, 0.14);
                }
            }

            plant.bendVelocity += bendForce * dt;
            plant.bend = clamp(plant.bend + plant.bendVelocity * dt, -0.3, 0.3);
        }

        if (time > nextPetal && middle.length) {
            nextPetal = time + 0.9 + Math.random() * 1.6;
            const plant = middle[Math.floor(Math.random() * middle.length)];
            const i = Math.floor(Math.random() * (HEAD_COUNT - 1)) * 2;
            dropPetal(plant.screen[i], plant.screen[i + 1], 14, 0);
        }

        petals = petals.filter((petal) => petal.age < petal.life && petal.y < height + 30);
        for (const petal of petals) {
            petal.age += dt;
            petal.tumble += dt * (2.2 + petal.hue);
            const flutter = Math.sin(petal.tumble);
            petal.vx += (24 * gust + flutter * 26 - petal.vx) * dt * 1.5;
            petal.vy += (34 + Math.abs(flutter) * 18 - petal.vy) * dt * 1.7;
            petal.x += petal.vx * dt;
            petal.y += petal.vy * dt;
            petal.rotation += (petal.spin + flutter * 0.8) * dt;
        }
    };

    const drawPlants = (list: Plant[]) => {
        for (const plant of list) {
            const { spec } = plant;
            const base = baseOf(plant);
            const upright = spec.kind === "foliage" ? 0 : UPRIGHT;
            gl.bindTexture(gl.TEXTURE_2D, textures[spec.kind]);
            gl.uniform4fv(plantProgram.uniform("uRect"), RECTS[spec.kind]);
            gl.uniform2f(plantProgram.uniform("uFrame"), Math.cos(upright), Math.sin(upright));
            gl.uniform4f(plantProgram.uniform("uPlace"), base.x, base.y, plant.scale, spec.flip ? -1 : 1);
            gl.uniform2f(plantProgram.uniform("uBend"), leanOf(plant), plant.bend + (1 - growth(plant)) * (spec.flip ? 0.35 : -0.35));
            gl.uniform2fv(plantProgram.uniform("uOffsets"), plant.offsets);
            gl.uniform3fv(plantProgram.uniform("uTint"), spec.tint ?? [1, 1, 1]);
            gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }
    };

    const bindPlants = () => {
        gl.useProgram(plantProgram.program);
        gl.bindVertexArray(gridArray);
        gl.uniform2f(plantProgram.uniform("uView"), width, height);
        gl.uniform3fv(plantProgram.uniform("uHeads"), headUniform);
    };

    const draw = () => {
        if (!width) return;

        // Same crop as object-cover, zoomed a touch so the parallax never shows an edge.
        const ratio = coastImage.naturalWidth / coastImage.naturalHeight;
        const coastWidth = Math.max(width, height * ratio) * 1.015;
        const coastHeight = coastWidth / ratio;
        const cropW = width / coastWidth;
        const cropH = height / coastHeight;
        const cropX = clamp((1 - cropW) * COAST_FOCUS.x + (drift.x * 3) / coastWidth, 0, 1 - cropW);
        const cropY = clamp((1 - cropH) * COAST_FOCUS.y + (drift.y * 2) / coastHeight, 0, 1 - cropH);
        gl.useProgram(coastProgram.program);
        gl.bindVertexArray(quadArray);
        gl.bindTexture(gl.TEXTURE_2D, coastTexture);
        gl.uniform4f(coastProgram.uniform("uCrop"), cropX, cropY, cropW, cropH);
        gl.uniform1f(coastProgram.uniform("uTime"), time);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        bindPlants();
        drawPlants(back);
        drawPlants(middle);

        if (petals.length) {
            petals.forEach((petal, i) => {
                const fade = Math.min(1, petal.age * 5) * Math.min(1, (petal.life - petal.age) * 1.2);
                petalData.set(
                    [petal.x, petal.y, petal.size, petal.rotation, 0.3 + 0.7 * Math.abs(Math.cos(petal.tumble)), petal.hue, fade],
                    i * 7,
                );
            });
            gl.useProgram(petalProgram.program);
            gl.bindVertexArray(quadArray);
            gl.uniform2f(petalProgram.uniform("uView"), width, height);
            gl.bindBuffer(gl.ARRAY_BUFFER, petalBuffer);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, petalData);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, petals.length);
            bindPlants();
        }

        drawPlants(front);
    };

    let frame = 0;
    let last = 0;
    let onScreen = true;
    let lost = false;

    let slowFrames = 0;
    let countedFrames = 0;

    /** Every 45 frames: if most ran below about 45fps, draw fewer pixels. */
    const adjustQuality = (frameTime: number) => {
        if (time < 1.5 || quality <= 0.5) return;
        countedFrames += 1;
        if (frameTime > 22) slowFrames += 1;
        if (countedFrames < 45) return;
        if (slowFrames > 27) {
            quality *= 0.8;
            resize();
        }
        countedFrames = 0;
        slowFrames = 0;
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        adjustQuality(now - last);
        const elapsed = Math.min((now - last) / 1000, 0.05);
        last = now;
        // Two half steps keep the springs steady when frames run long.
        step(elapsed / 2);
        step(elapsed / 2);
        draw();
    };

    const update = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (still || lost || !onScreen || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        const inside = x >= 0 && y >= 0 && x <= box.width && y <= box.height;
        if (inside && pointer.active) {
            const dt = clamp(pointer.seen, 0.008, 0.1);
            pointer.vx += ((x - pointer.x) / dt - pointer.vx) * 0.5;
            pointer.vy += ((y - pointer.y) / dt - pointer.vy) * 0.5;
        }
        pointer.x = x;
        pointer.y = y;
        pointer.seen = 0;
        pointer.active = inside;
    };
    const onPointerEnd = (event: PointerEvent) => {
        if (event.type === "pointerup" && event.pointerType === "mouse") return;
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
    };
    const onLost = (event: Event) => {
        event.preventDefault();
        lost = true;
        canvas.style.opacity = "0"; // the plain photo underneath takes over
        update();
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
    const options = { passive: true, signal: listening.signal };
    if (!still) {
        window.addEventListener("pointermove", onPointerMove, options);
        window.addEventListener("pointerdown", onPointerMove, options);
        window.addEventListener("pointerup", onPointerEnd, options);
        window.addEventListener("pointercancel", onPointerEnd, options);
        document.documentElement.addEventListener("pointerleave", onPointerEnd, options);
        document.addEventListener("visibilitychange", update, options);
    }
    canvas.addEventListener("webglcontextlost", onLost, { signal: listening.signal });

    resize();
    draw();
    update();

    return {
        destroy() {
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            visibility.disconnect();
            listening.abort();
            for (const texture of [coastTexture, ...Object.values(textures)]) gl.deleteTexture(texture);
            for (const { program } of [coastProgram, plantProgram, petalProgram]) gl.deleteProgram(program);
        },
    };
}
