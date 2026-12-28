/**
 * WebGL scene behind the home page hero: a brush-stroke painting of Pebbles
 * Beach that moves gently. The water shimmers between two paintings of the same
 * sea, clouds drift, palms sway, boats bob and birds cross now and then.
 *
 * Positions are in painting units: the artwork is 1400 x 921, y pointing down.
 */

const ASSETS = {
    land: "/assets/hero/pebbles-land.webp",
    sea: "/assets/hero/pebbles-sea.webp",
    clouds: "/assets/hero/pebbles-clouds.webp",
    map: "/assets/hero/pebbles-map.png", // red: open water, green: wash along the sand
    palm: "/assets/hero/pebbles-palm.webp",
    boat: "/assets/hero/pebbles-boat.webp",
    wing: "/assets/hero/pebbles-wing.webp",
    bird: "/assets/hero/pebbles-bird.webp",
};
type AssetName = keyof typeof ASSETS;

const ART = { width: 1400, height: 921 };

/** Which part of the painting stays visible when cropped. Must match the still image's object-position. */
export const PAINTING_FOCUS = { x: 0.39, y: 1 };

/** Below this width there is a single, taller palm. */
const NARROW_WIDTH = 768;

const MAX_RIPPLES = 6;
const RIPPLE_LIFE = 2.6;
const GRID = 32;

const PAINTING_VERTEX = `#version 300 es
in vec2 uv;
out vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = vec4(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
}`;

const PAINTING_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uLand;
uniform sampler2D uSea;
uniform sampler2D uClouds;
uniform sampler2D uMap;
uniform vec4 uView; // offset and size of the visible part, in painting units
uniform float uTime;
uniform vec3 uRipples[${MAX_RIPPLES}]; // x, y, age (negative when unused)
out vec4 color;

const vec2 ART = vec2(${ART.width}.0, ${ART.height}.0);

float hash(vec2 p) {
    p = fract(p * vec2(127.13, 311.71));
    p += dot(p, p + 34.53);
    return fract(p.x * p.y);
}
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
    vec2 p = uView.xy + vUv * uView.zw;
    vec4 area = texture(uMap, p / ART);
    float sea = area.r;
    float wash = area.g;

    // Waves are small at the horizon and grow towards the sand.
    float near = clamp((p.y - 533.0) / 240.0, 0.0, 1.0);
    float size = 0.5 + near * 4.0;
    float row = 30.0 * log(1.0 + max(p.y - 530.0, 0.0) * 0.06);
    vec2 wave = vec2(
        sin(row * 0.42 - uTime * 0.85 + p.x * 0.017) + 0.6 * sin(row * 0.8 + uTime * 0.6 + p.x * 0.041),
        0.75 * sin(row * 0.55 - uTime * 1.1 + p.x * 0.012)
    ) * size * sea;

    float ring = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
        vec3 r = uRipples[i];
        if (r.z < 0.0) continue;
        vec2 d = (p - r.xy) * vec2(1.0, 2.6); // rings lie flat on the water
        float distance = length(d);
        float life = r.z / ${RIPPLE_LIFE.toFixed(1)};
        float reach = (12.0 + 58.0 * sqrt(life)) * (0.45 + 0.75 * near);
        float crest = exp(-pow((distance - reach) / (2.5 + 4.0 * near), 2.0)) + 0.55 * exp(-pow((distance - reach * 0.55) / (2.0 + 3.0 * near), 2.0));
        float strength = (1.0 - life) * min(1.0, r.z * 6.0) * sea;
        wave += normalize(d + 0.001) * crest * strength * 9.0 * vec2(1.0, 0.4);
        ring += crest * strength;
    }

    // The wash slides up the sand and back.
    float slide = sin(uTime * 0.7 + p.x * 0.006) + 0.35 * sin(uTime * 1.15 + p.x * 0.019);
    wave += vec2(1.6, 5.5) * slide * wash * (0.4 + 0.6 * near);

    vec4 paint = texture(uLand, (p + wave) / ART);

    // Fade between two paintings of the sea so strokes come and go like glints.
    vec2 seaAt = (p + wave * 1.25 - vec2(0.0, 530.0)) / vec2(1100.0, 270.0);
    vec4 other = texture(uSea, seaAt);
    float drift = noise(vec2(p.x * 0.013 - uTime * 0.11, row * 0.34 - uTime * 0.42)) * 0.65
        + noise(vec2(p.x * 0.035 + uTime * 0.16, row * 0.8 - uTime * 0.5)) * 0.35;
    float turn = smoothstep(0.38, 0.62, drift) * sea * (1.0 - wash);
    paint = mix(paint, other, turn);

    // Broken cream rings, like dry brush on paper.
    float dry = smoothstep(0.35, 0.65, noise(p * vec2(0.11, 0.4)));
    paint.rgb = mix(paint.rgb, vec3(1.0, 0.98, 0.92) * paint.a, clamp(ring * 1.3 * dry, 0.0, 0.9));

    if (p.y < 500.0) {
        vec2 q = p;
        q.x += sin(uTime * 0.045) * 16.0;
        q += 1.6 * vec2(sin(uTime * 0.3 + p.y * 0.021), cos(uTime * 0.24 + p.x * 0.017));
        vec4 cloud = texture(uClouds, q / vec2(ART.x, 500.0)) * smoothstep(0.0, 6.0, 494.0 - p.y);
        paint = cloud + paint * (1.0 - cloud.a);
    }
    color = paint;
}`;

const SPRITE_VERTEX = `#version 300 es
in vec2 uv;
uniform vec4 uView;
uniform vec2 uAt;       // where the pivot sits in the painting
uniform vec2 uSize;     // drawn size; negative width flips it
uniform vec2 uPivot;    // pivot inside the artwork, 0 to 1
uniform vec2 uTurn;     // rotation, skew
uniform vec4 uSway;     // bend at the top, frond swing, time, phase
uniform vec2 uCrown;    // centre of the palm crown, 0 to 1
out vec2 vUv;
void main() {
    vUv = uv;
    vec2 p = uv;
    if (uSway.y > 0.0) {
        // Each frond swings about the crown on its own beat; tips move most.
        vec2 d = p - uCrown;
        float r = length(d);
        float around = atan(d.y, d.x);
        float trunk = smoothstep(0.35, 0.0, abs(around - 1.75)) * smoothstep(0.1, 0.35, r);
        float a = uSway.y * r * (sin(uSway.z * 1.25 + uSway.w + around * 2.0) + 0.45 * sin(uSway.z * 2.7 + around * 5.0 + uSway.w)) * (1.0 - trunk);
        p = uCrown + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a));
    }
    vec2 local = (p - uPivot) * uSize;
    float up = clamp((uPivot.y - p.y) / uPivot.y, 0.0, 1.0);
    float a = uTurn.x + uSway.x * up * up;
    local = vec2(local.x * cos(a) - local.y * sin(a), local.x * sin(a) + local.y * cos(a));
    local.x += local.y * uTurn.y;
    vec2 at = (uAt + local - uView.xy) / uView.zw;
    gl_Position = vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
}`;

const SPRITE_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uImage;
uniform vec4 uTint; // colour and strength of a flat tint; alpha below zero draws a shadow
out vec4 color;
void main() {
    vec4 c = texture(uImage, vUv);
    if (uTint.a < 0.0) color = vec4(uTint.rgb, 1.0) * c.a * -uTint.a;
    else color = vec4(mix(c.rgb, uTint.rgb * c.a, uTint.a), c.a);
}`;

type Palm = {
    x: number;
    y: number;
    size: number;
    flip: boolean;
    phase: number;
    /** Hazier when further away. */
    haze: number;
    bend: number;
    velocity: number;
};

type Sprite = {
    image: AssetName;
    x: number;
    y: number;
    width: number;
    height: number;
    pivot: readonly [number, number];
    turn?: number;
    skew?: number;
    sway?: [number, number, number, number];
    tint?: [number, number, number, number];
};

const PALM_PIVOT = [560 / 1500, 1480 / 1500] as const;
const PALM_CROWN = [800 / 1500, 520 / 1500] as const;

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

async function loadImage(src: string) {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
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
    // Mirroring hides the edge when clouds or waves slide past it.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
}

export type PebblesScene = { destroy: () => void };

export async function createPebblesScene(
    canvas: HTMLCanvasElement,
    { still, signal }: { still: boolean; signal: AbortSignal },
): Promise<PebblesScene | null> {
    const names = Object.keys(ASSETS) as AssetName[];
    const images = await Promise.all(names.map((name) => loadImage(ASSETS[name])));
    if (signal.aborted) return null;

    // The canvas is see-through where the paint stops, so the page shows as paper.
    const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
    });
    if (!gl) return null;

    const painting = createProgram(gl, PAINTING_VERTEX, PAINTING_FRAGMENT);
    const sprites = createProgram(gl, SPRITE_VERTEX, SPRITE_FRAGMENT);
    const textures = Object.fromEntries(
        names.map((name, i) => [name, createTexture(gl, images[i])]),
    ) as Record<AssetName, WebGLTexture>;

    // One grid for everything; the palms need it to bend.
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
    const vertexArray = gl.createVertexArray();
    const pointBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let width = 0;
    const view = { x: 0, y: 0, width: 0, height: 0 };
    let palms: Palm[] = [];
    let time = 0;
    let ripples: { x: number; y: number; age: number }[] = [];
    const rippleData = new Float32Array(MAX_RIPPLES * 3);
    const pointer = { x: 0, y: 0, push: 0, active: false };
    const lastRipple = { x: 0, y: 0, time: -1 };

    const resize = () => {
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const density = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(box.width * density);
        canvas.height = Math.round(box.height * density);
        gl.viewport(0, 0, canvas.width, canvas.height);
        width = box.width;

        // Same crop as object-cover on the still image.
        const scale = Math.max(box.width / ART.width, box.height / ART.height);
        view.width = box.width / scale;
        view.height = box.height / scale;
        view.x = (ART.width - view.width) * PAINTING_FOCUS.x;
        view.y = (ART.height - view.height) * PAINTING_FOCUS.y;

        const right = view.x + view.width;
        const palm = { bend: 0, velocity: 0 };
        palms =
            width < NARROW_WIDTH
                ? [{ ...palm, x: right - 36, y: 800, size: 790, flip: false, phase: 0, haze: 0 }]
                : [
                      { ...palm, x: Math.min(1296, right - 104), y: 716, size: 700, flip: false, phase: 2.2, haze: 0.16 },
                      { ...palm, x: Math.min(1262, right - 138), y: 786, size: 590, flip: true, phase: 0, haze: 0 },
                  ];
    };

    const step = (dt: number) => {
        time += dt;
        const gust = 0.7 + 0.4 * Math.sin(time * 0.31) + 0.2 * Math.sin(time * 0.77 + 1);
        pointer.push *= Math.exp(-dt * 3);
        for (const palm of palms) {
            const wind = gust * (0.016 + 0.022 * Math.sin(time * 0.8 + palm.phase));
            const crownX = palm.x + (palm.flip ? -1 : 1) * palm.size * 0.16;
            const near = pointer.active ? Math.max(0, 1 - Math.hypot(pointer.x - crownX, pointer.y - (palm.y - palm.size * 0.64)) / 260) : 0;
            palm.velocity += ((wind - palm.bend) * 14 - palm.velocity * 3 + near * pointer.push) * dt;
            palm.bend = clamp(palm.bend + palm.velocity * dt, -0.14, 0.14);
        }
        ripples.forEach((ripple) => (ripple.age += dt));
        ripples = ripples.filter((ripple) => ripple.age < RIPPLE_LIFE);
    };

    const drawSprite = (sprite: Sprite) => {
        gl.bindTexture(gl.TEXTURE_2D, textures[sprite.image]);
        gl.uniform2f(sprites.uniform("uAt"), sprite.x, sprite.y);
        gl.uniform2f(sprites.uniform("uSize"), sprite.width, sprite.height);
        gl.uniform2f(sprites.uniform("uPivot"), sprite.pivot[0], sprite.pivot[1]);
        gl.uniform2f(sprites.uniform("uTurn"), sprite.turn ?? 0, sprite.skew ?? 0);
        gl.uniform4fv(sprites.uniform("uSway"), sprite.sway ?? [0, 0, 0, 0]);
        gl.uniform4fv(sprites.uniform("uTint"), sprite.tint ?? [0, 0, 0, 0]);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    const drawBoat = (x: number, y: number, size: number, phase: number, flip: boolean, haze: number) => {
        const lift = Math.sin(time * 0.9 + phase) * size * 0.012;
        drawSprite({
            image: "boat",
            x: x + Math.sin(time * 0.05 + phase) * 14,
            y: y + lift,
            width: flip ? -size : size,
            height: size,
            pivot: [0.5, 430 / 560],
            turn: Math.sin(time * 0.7 + phase) * 0.035,
            tint: [0.72, 0.85, 0.93, haze],
        });
    };

    const BIRD_LOOP = 26; // seconds between flocks
    const drawBirds = () => {
        const flown = (time + 20) % BIRD_LOOP;
        for (const [behind, above, size] of [[0, 0, 30], [46, -20, 24], [78, 16, 22]]) {
            const x = view.x - 60 + flown * 62 - behind;
            if (x > view.x + view.width + 60) continue;
            const y = Math.max(view.y, 0) + view.height * 0.4 + above - flown * 3 + Math.sin(time * 0.8 + behind) * 7;
            // Flap for a while, then glide.
            const effort = clamp(Math.sin(time * 0.9 + behind) * 2 + 0.7, 0.12, 1);
            const beat = Math.sin(time * 8.5 + behind) * 0.62 * effort - 0.22;
            const wing = { image: "wing", x, y: y - size * 0.04, height: size * 0.52, pivot: [0.04, 0.52] } as const;
            drawSprite({ ...wing, width: -size * 1.15, turn: 0.18 - beat });
            drawSprite({ image: "bird", x, y, width: size * 1.15, height: size * 0.46, pivot: [0.5, 0.5], turn: -0.08 });
            drawSprite({ ...wing, width: size * 1.15, turn: beat - 0.18 });
        }
    };

    const draw = () => {
        if (!width) return;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(painting.program);
        (["land", "sea", "clouds", "map"] as const).forEach((name, unit) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, textures[name]);
            gl.uniform1i(painting.uniform(`u${name[0].toUpperCase()}${name.slice(1)}`), unit);
        });
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform4f(painting.uniform("uView"), view.x, view.y, view.width, view.height);
        gl.uniform1f(painting.uniform("uTime"), time);
        rippleData.fill(-1);
        ripples.forEach((ripple, i) => rippleData.set([ripple.x, ripple.y, ripple.age], i * 3));
        gl.uniform3fv(painting.uniform("uRipples"), rippleData);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

        gl.useProgram(sprites.program);
        gl.uniform4f(sprites.uniform("uView"), view.x, view.y, view.width, view.height);
        gl.uniform2f(sprites.uniform("uCrown"), PALM_CROWN[0], PALM_CROWN[1]);
        drawBoat(150, 551, 58, 1.7, true, 0.3);
        drawBoat(428, 574, 112, 0, false, 0.06);
        drawBirds();

        for (const palm of palms) {
            const base = {
                image: "palm",
                x: palm.x,
                y: palm.y,
                width: palm.flip ? -palm.size : palm.size,
                pivot: PALM_PIVOT,
                sway: [palm.flip ? -palm.bend : palm.bend, 0.16, time, palm.phase] as [number, number, number, number],
            } as const;
            // Its shadow, lying across the sand. This blend keeps it off the bare paper.
            gl.blendFunc(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            drawSprite({ ...base, y: palm.y - 3, height: -palm.size * 0.13, skew: 1.5, tint: [0.56, 0.5, 0.72, -0.42] });
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            drawSprite({ ...base, height: palm.size, tint: [0.7, 0.86, 0.9, palm.haze] });
        }
    };

    let frame = 0;
    let last = 0;
    let onScreen = true;
    let lost = false;

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        step(Math.min((now - last) / 1000, 0.05));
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

    const onPointerMove = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        const x = view.x + ((event.clientX - box.left) / box.width) * view.width;
        const y = view.y + ((event.clientY - box.top) / box.height) * view.height;
        if (pointer.active) pointer.push = clamp(pointer.push + (x - pointer.x) * 0.02, -1.4, 1.4);
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;

        // Leave rings on the water; the shader hides them anywhere else.
        const moved = Math.hypot(x - lastRipple.x, y - lastRipple.y);
        if (y > 538 && y < 790 && moved > 26 && time - lastRipple.time > 0.22) {
            Object.assign(lastRipple, { x, y, time });
            ripples = [...ripples.slice(-(MAX_RIPPLES - 1)), { x, y, age: 0 }];
        }
    };
    const onPointerEnd = () => {
        pointer.active = false;
    };
    const onLost = (event: Event) => {
        event.preventDefault();
        lost = true;
        canvas.style.opacity = "0";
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
            for (const texture of Object.values(textures)) gl.deleteTexture(texture);
            for (const { program } of [painting, sprites]) gl.deleteProgram(program);
            gl.deleteBuffer(pointBuffer);
            gl.deleteBuffer(indexBuffer);
            gl.deleteVertexArray(vertexArray);
        },
    };
}
