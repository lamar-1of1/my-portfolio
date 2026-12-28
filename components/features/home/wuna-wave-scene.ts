/*
 * The wave from the top of Wuna's home page (its components/home/wave-light.ts), as a ribbon on this site's paper:
 * the same colours, gliding along it at the same pace, the same slow swells and film grain, and the same lean towards
 * the pointer or a finger. Here the orange is on top, both edges are clean, and where the ribbon does not run off the
 * screen its ends are rounded.
 */
const COLOURS = {
    violet: ["#5a3cc4", "#6846cc", "#453dc8", "#4043cc", "#5a44c8", "#8f48ae"],
    blue: ["#8a6cf0", "#4a7fe8", "#2a8be0", "#16b4cf", "#18a8d2", "#6f7af0"],
    pink: ["#ea558c", "#d0449a", "#e8627c", "#e27a6e", "#d4488e", "#c2489e"],
    orange: ["#f98f5c", "#fd9e54", "#ff7040", "#f46a60", "#f45f66", "#fb8a5a"],
};
const shade = (hex: string) =>
    `vec3(${[1, 3, 5].map((at) => (Number.parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(4)).join(", ")})`;
const along = (wave: keyof typeof COLOURS) => `along(${COLOURS[wave].map(shade).join(", ")}, `;

/** The ribbon is drawn 402 units tall and 1440 wide. A narrow screen shows the middle of it. */
const HEIGHT = 402;
const WIDTH = 1440;

const VERTEX = "attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }";
const FRAGMENT = `
precision highp float;
uniform vec2 size;    // In pixels.
uniform float wide;   // How much of the ribbon's width shows.
uniform float time;
uniform float ends;   // 1 where the ribbon has ends to show, 0 where it runs off the screen.
uniform vec2 pull[2]; // Where the pointer moves the water, and by how much. The second trails after the first.

float filmGrain(vec2 pixel, float time) {
    vec3 seed = fract(vec3(floor(pixel), floor(time * 12.)) * vec3(.1031, .1030, .0973));
    seed += dot(seed, seed.yzx + 33.33);
    return fract((seed.x + seed.y) * seed.z) - .5;
}
vec3 along(vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, vec3 f, float x) {
    x = fract(x) * 6.;
    vec3 mixed = mix(mix(a, b, smoothstep(0., 1., x)), c, smoothstep(1., 2., x));
    mixed = mix(mix(mixed, d, smoothstep(2., 3., x)), e, smoothstep(3., 4., x));
    return mix(mix(mixed, f, smoothstep(4., 5., x)), a, smoothstep(5., 6., x));
}
float turn(float x, float every, float shift, float speed) { return sin(6.28318 * (x / every - shift) + time * speed); }
float hump(float x, float middle, float half_) { float off = (x - middle) / half_; return exp(-off * off); }

void main() {
    float y = (1. - gl_FragCoord.y / size.y) * ${HEIGHT}.;
    float x = .5 + (gl_FragCoord.x / size.x - .5) * wide;
    float unit = ${HEIGHT}. / size.y;
    float moved = pull[0].y * hump(x, pull[0].x, .13) + pull[1].y * .5 * hump(x, pull[1].x, .22);

    // The top of each wave. The ones further down move less with the pointer.
    float rest = 150. - 90. * hump(x, .5, .25);
    float orangeTop = rest + 12. * turn(x, .75, -.02, -.31) + 5. * turn(x, .37, .1, .43) + moved;
    float pinkTop = rest + 60. + 10. * turn(x, .71, -.13, .24) + 4. * turn(x, .39, .2, -.38) + moved * .68;
    float blueTop = rest + 118. + 10. * turn(x, .86, .30, -.19) + 4. * turn(x, .43, .3, .31) + moved * .42;
    float violetTop = rest + 154. + 8. * turn(x, .74, .15, .21) + 3. * turn(x, .41, .1, -.28) + moved * .2;
    float foot = violetTop + 40.;

    vec3 orange = ${along("orange")}x * .95 - .01 - time * .013);
    vec3 pink = ${along("pink")}x * .95 + .01 - time * .011);
    vec3 blue = ${along("blue")}x * .95 + .02 - time * .012);
    vec3 violet = ${along("violet")}x * .95 - time * .010);

    // One over the next, each with a pale line where it begins.
    float line = (y - orangeTop - 3.) / 5.;
    vec3 colour = mix(orange, vec3(1., .88, .74), exp(-line * line) * .55);
    colour = mix(colour, pink, smoothstep(-13., 18., y - pinkTop) * .98);
    line = (y - pinkTop) / 10.;
    colour = mix(colour, vec3(1., .76, .74), exp(-line * line) * .26);
    colour = mix(colour, blue, smoothstep(-5., 9., y - blueTop) * .98);
    line = (y - blueTop - 1.) / 6.5;
    colour = mix(colour, vec3(.86, .86, 1.), exp(-line * line) * .44);
    colour = mix(colour, violet, smoothstep(-34., 36., y - violetTop));

    float grain = filmGrain(gl_FragCoord.xy, time);
    float cover = smoothstep(0., 1.5 * unit, y - orangeTop) * smoothstep(0., 1.5 * unit, foot - y);
    // The corners at either end, as softly squared as the rest of the site's.
    float fromEnd = min(gl_FragCoord.x, size.x - gl_FragCoord.x) * unit;
    vec2 corner = max(1. - vec2(fromEnd, min(y - orangeTop, foot - y)) / 72., 0.);
    float round_ = pow(pow(corner.x, 2.5) + pow(corner.y, 2.5), .4);
    cover *= mix(1., smoothstep(0., 1.5 * unit / 72., 1. - round_), ends);
    gl_FragColor = vec4(clamp(colour + grain * .15, 0., 1.) * cover, cover);
}`;

const settle = (from: number, to: number, pace: number, step: number) => to + (from - to) * Math.exp(-pace * step);

function build(gl: WebGLRenderingContext) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Something that floats on the ribbon, and how far along the canvas it is, from 0 to 1. */
export interface Rider {
    element: HTMLElement | SVGElement;
    at: number;
}

const turn = (x: number, every: number, shift: number, speed: number, time: number) =>
    Math.sin(6.28318 * (x / every - shift) + time * speed);
const hump = (x: number, middle: number, half: number) => Math.exp(-(((x - middle) / half) ** 2));

/**
 * Draws the ribbon on the canvas, or holds it `still`, and keeps the riders in the middle of it. They start halfway
 * down the canvas. Returns what stops it, or null where WebGL isn't available.
 */
export function startWunaWave(canvas: HTMLCanvasElement, still: boolean, riders: Rider[] = []) {
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    const program = gl && build(gl);
    if (!gl || !program) return null;

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const [size, wide, seconds, ends, pull] = ["size", "wide", "time", "ends", "pull"].map(uniform);
    const buffer = gl.createBuffer();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

    let frame = 0;
    let last = 0;
    let time = 3;
    let shown = 1;
    let tall = 0;
    let isSeen = false;
    // Where the pointer is along the ribbon, and the water it moves: a near swell, and a wider one that trails it.
    const pointer = { x: 0.5, y: 0, isOn: false, until: 0 };
    const swell = { x: 0.5, by: 0, speed: 0 };
    const trail = { x: 0.5, by: 0 };

    // The middle of the ribbon, worked out as it is in the shader.
    const middleAt = (x: number) => {
        const moved = swell.by * hump(x, swell.x, 0.13) + trail.by * 0.5 * hump(x, trail.x, 0.22);
        const top = 12 * turn(x, 0.75, -0.02, -0.31, time) + 5 * turn(x, 0.37, 0.1, 0.43, time) + moved;
        const foot = 194 + 8 * turn(x, 0.74, 0.15, 0.21, time) + 3 * turn(x, 0.41, 0.1, -0.28, time) + moved * 0.2;
        return 150 - 90 * hump(x, 0.5, 0.25) + (top + foot) / 2;
    };
    const draw = () => {
        for (const { element, at } of riders) {
            const down = (middleAt(0.5 + (at - 0.5) * shown) / HEIGHT - 0.5) * tall;
            element.style.transform = `translateY(${down.toFixed(2)}px)`;
        }
        gl.uniform1f(seconds, time);
        gl.uniform2fv(pull, [swell.x, swell.by, trail.x, trail.by]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const measure = () => {
        const pixels = Math.min(2, window.devicePixelRatio || 1);
        const { clientWidth, clientHeight } = canvas;
        if (!clientWidth || !clientHeight) return;
        canvas.width = Math.round(clientWidth * pixels);
        canvas.height = Math.round(clientHeight * pixels);
        tall = clientHeight;
        shown = Math.min(1, ((clientWidth / clientHeight) * HEIGHT) / WIDTH);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(size, canvas.width, canvas.height);
        gl.uniform1f(wide, shown);
        gl.uniform1f(ends, canvas.getBoundingClientRect().left > 1 ? 1 : 0);
        draw();
    };

    const leave = () => {
        pointer.isOn = false;
        pointer.until = 0;
    };
    const tick = (now: number) => {
        const step = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
        last = now;
        time += step;
        if (pointer.until && now > pointer.until) leave();
        // Up when the pointer is in the ribbon and down when it is under it, never so far that it leaves the canvas.
        const want = pointer.isOn ? Math.max(-12, Math.min(30, (pointer.y - 0.5) * 80)) : 0;
        swell.speed += ((want - swell.by) * 16 - swell.speed * 6.4) * step;
        swell.by += swell.speed * step;
        swell.x = settle(swell.x, pointer.x, 3.4, step);
        trail.by = settle(trail.by, swell.by, 1.8, step);
        trail.x = settle(trail.x, swell.x, 1.6, step);
        draw();
        frame = isSeen ? requestAnimationFrame(tick) : 0;
    };

    const point = (clientX: number, clientY: number) => {
        const box = canvas.getBoundingClientRect();
        const y = (clientY - box.top) / box.height;
        if (y < -0.4 || y > 1.4) {
            leave();
            return;
        }
        pointer.x = 0.5 + ((clientX - box.left) / box.width - 0.5) * shown;
        pointer.y = y;
        // Where nothing is moving yet, the swell starts under the pointer instead of crossing the page to it.
        if (!pointer.isOn && Math.abs(swell.by) < 1) swell.x = trail.x = pointer.x;
        pointer.isOn = true;
    };

    const resize = new ResizeObserver(measure);
    resize.observe(canvas);
    measure();

    // It only moves while it is on the screen.
    const watch = new IntersectionObserver((entries) => {
        isSeen = entries[entries.length - 1].isIntersecting;
        if (!isSeen || frame) return;
        last = 0;
        frame = requestAnimationFrame(tick);
    });
    const listening = new AbortController();
    if (!still) {
        watch.observe(canvas);
        const passive = { passive: true, signal: listening.signal };
        const onMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            pointer.until = 0;
            point(event.clientX, event.clientY);
        };
        // Touches have their own events, as a pointer's stop as soon as the page starts to scroll.
        const onTouch = ({ touches: [finger] }: TouchEvent) => {
            pointer.until = 0;
            point(finger.clientX, finger.clientY);
        };
        const onLift = (event: TouchEvent) => {
            if (!event.touches.length) pointer.until = performance.now() + 450;
        };
        window.addEventListener("pointermove", onMove, passive);
        window.addEventListener("touchstart", onTouch, passive);
        window.addEventListener("touchmove", onTouch, passive);
        window.addEventListener("touchend", onLift, passive);
        window.addEventListener("touchcancel", onLift, passive);
    }

    return () => {
        isSeen = false;
        cancelAnimationFrame(frame);
        resize.disconnect();
        watch.disconnect();
        listening.abort();
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
    };
}
