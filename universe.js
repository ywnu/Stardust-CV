// Real 3D meshes from cv.blend. Native WebGL; no framework or external library.
const TAU = Math.PI * 2, incline = .38, depth = Math.sqrt(1 - incline * incline);
const orbit = (a, r, h = 0) => [Math.cos(a) * r, -Math.sin(a) * r * incline - h * depth, Math.sin(a) * r * depth - h * incline];
let seed = 42;
function rand() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
const dust = Array.from({ length: 100 }, () => ({ a: rand() * TAU, r: 1.47 + rand() * .30, h: (rand() - .5) * .20, phase: rand() * TAU }));
let angle = .22, speed = paused ? 0 : TAU / 24, last = 0;
function advance(t) { const dt = last ? Math.min((t - last) / 1000, .05) : 0; last = t; const target = paused ? 0 : TAU / (selected >= 0 ? 180 : 24); speed += (target - speed) * (1 - Math.exp(-dt * 4)); if (paused)
    speed = 0; angle -= speed * dt; }
function starPosition(i) { return orbit(angle + i * TAU / 5, 1.68 + .08 * Math.sin(i * 2.7), .17 * Math.sin(angle * 2 + i * 1.7)); }
function dimensions(canvas) { const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2); if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
} const half = Math.max(2.03, w / h * 1.22); return { w, h, dpr, half, yhalf: half * h / w }; }
function positionLabel(button, p, d, i) { const front = p[2] > 0, covered = !front && Math.hypot(p[0], p[1]) < 1.04; button.style.left = `${(p[0] / d.half + 1) * 50}%`; button.style.top = `${(1 - p[1] / d.yhalf) * 50}%`; button.style.visibility = covered ? 'hidden' : 'visible'; button.style.opacity = front ? '1' : '.82'; button.style.zIndex = String(front ? 5 : 1); }
function record(canvas, renderer) { canvas.dataset.angle = angle.toFixed(5); canvas.dataset.speed = speed.toFixed(5); canvas.dataset.renderer = renderer; }
function startWebGL(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl)
        throw Error('WebGL unavailable');
    const vert = `precision highp float;attribute vec3 pos;attribute vec3 norm;uniform mat3 rotation;uniform vec3 offset;uniform float scale;uniform vec2 view;uniform float pointSize;varying vec3 normal;varying vec3 local;void main(){vec3 p=rotation*(pos*scale)+offset;gl_Position=vec4(p.x/view.x,p.y/view.y,-p.z/8.0,1.);gl_PointSize=pointSize;normal=rotation*norm;local=pos;}`;
    const frag = `precision highp float;varying vec3 normal;varying vec3 local;uniform int kind;uniform vec3 tint;uniform float phase;float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}void main(){if(kind==3){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(tint,a);return;}vec3 n=normalize(normal);vec3 L=normalize(vec3(-.6,.75,1.));vec3 V=vec3(0.,0.,1.);float d=max(dot(n,L),0.);float fill=max(dot(n,normalize(vec3(.9,.1,.5))),0.);float sp=pow(max(dot(n,normalize(L+V)),0.),29.);float rim=pow(1.-max(n.z,0.),3.);vec3 c=tint*(.42+.58*d+.18*fill)+vec3(.24,.21,.27)*sp;if(kind==0){vec3 cell=local*138.;float v=hash(floor(cell));float grain=smoothstep(.91,.995,v);float flicker=.55+.45*sin(v*100.+phase*3.);float flake=grain*flicker*(.4+.6*d);c=tint*(.78+.38*d+.24*fill)+vec3(.46,.40,.52)*sp+vec3(.05,.04,.08)*rim+vec3(.58,.52,.70)*flake;float sheen=pow(max(dot(n,normalize(vec3(.8,-.45,.7))),0.),14.);c+=vec3(.10,.085,.13)*sheen;}if(kind==2)c=tint*(.74+.32*d+.20*fill)+vec3(.30,.24,.36)*sp+vec3(.05,.04,.07)*rim;gl_FragColor=vec4(c,1.);}`;
    function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s)); return s; }
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vert));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u = {};
    ['rotation', 'offset', 'scale', 'view', 'pointSize', 'kind', 'tint', 'phase'].forEach(k => u[k] = gl.getUniformLocation(program, k));
    const p = gl.getAttribLocation(program, 'pos'), n = gl.getAttribLocation(program, 'norm');
    gl.enableVertexAttribArray(p);
    gl.enableVertexAttribArray(n);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const normalize = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
    const sub = (a, b) => a.map((x, i) => x - b[i]);
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const mid = (a, b) => normalize(a.map((x, i) => (x + b[i]) / 2));
    function dataMesh(key) { const { vertices, triangles } = sourceMeshes[key], data = []; const shape = v => { let o = [...v]; if (key === 'ring') {
        const radius = 1.4;
        const r = Math.hypot(o[0], o[1]) || 1;
        const delta = r - radius;
        o[0] = (radius + delta * 1.9) * o[0] / r;
        o[1] = (radius + delta * 1.9) * o[1] / r;
        o[2] *= 1.9;
    } if (key === 'star') {
        const r = Math.hypot(o[0], o[1]);
        if (r > .72) {
            o[0] *= .84;
            o[1] *= .84;
        }
        else if (r > .0001) {
            o[0] *= 1.18;
            o[1] *= 1.18;
        }
        o[2] *= 1.55;
    } return o; }; function tri(a, b, c) { const aa = shape(a), bb = shape(b), cc = shape(c); const face = normalize(cross(sub(bb, aa), sub(cc, aa))); for (const v of [aa, bb, cc]) {
        let normal = face;
        if (key === 'planet')
            normal = normalize(v);
        if (key === 'ring') {
            const r = Math.hypot(v[0], v[1]);
            normal = normalize([v[0] * (r - 1.4) / r, v[1] * (r - 1.4) / r, v[2] * .8]);
        }
        if (key === 'star') {
            normal = normalize([v[0] * .6, v[1] * .6, v[2] * 1.4]);
        }
        data.push(...v, ...normal);
    } } function smooth(a, b, c, k) { if (!k) {
        tri(a, b, c);
        return;
    } const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); smooth(a, ab, ca, k - 1); smooth(ab, b, bc, k - 1); smooth(ca, bc, c, k - 1); smooth(ab, bc, ca, k - 1); } for (const t of triangles) {
        const [a, b, c] = t.map(i => vertices[i]);
        if (key === 'planet')
            smooth(normalize(a), normalize(b), normalize(c), 2);
        else
            tri(a, b, c);
    } const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return { buffer, count: data.length / 6 }; }
    const sphere = dataMesh('planet'), ring = dataMesh('ring'), star = dataMesh('star'), dustBuffer = gl.createBuffer();
    const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], ringRot = [1, 0, 0, 0, -incline, depth, 0, -depth, -incline];
    const multiply = (a, b) => Array.from({ length: 9 }, (_, i) => { const r = i % 3, c = Math.floor(i / 3); return a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]; });
    const rotY = a => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
    const rotZ = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
    function draw(m, rotation, offset, scale, tint, kind, point = 1, mode = gl.TRIANGLES) { gl.bindBuffer(gl.ARRAY_BUFFER, m.buffer); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(n, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix3fv(u.rotation, false, rotation); gl.uniform3fv(u.offset, offset); gl.uniform1f(u.scale, scale); gl.uniform3fv(u.tint, tint); gl.uniform1i(u.kind, kind); gl.uniform1f(u.pointSize, point); gl.uniform1f(u.phase, angle); gl.drawArrays(mode, 0, m.count); }
    function frame(t) {
        advance(t);
        const d = dimensions(canvas);
        if (d.w && d.h) {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniform2f(u.view, d.half, d.yhalf);
            draw(sphere, multiply(ringRot, rotZ(angle)), [0, 0, 0], 1, [.82, .74, .91], 0);
            draw(ring, ringRot, [0, 0, 0], 1, [.56, .47, .69], 1);
            for (let i = 0; i < stars.length; i++) {
                const pos = starPosition(i);
                const s = .128 * (1 + .14 * pos[2]);
                draw(star, multiply(rotY(.6 * Math.sin(angle + i)), rotZ(.24 * Math.sin(angle + i))), pos, selected === i ? s * 1.18 : s, [.92, .86, .99], 2);
                positionLabel(stars[i], pos, d, i);
            }
            const points = [];
            dust.forEach(v => points.push(...orbit(v.a + angle, v.r, v.h), 0, 0, 1));
            gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.DYNAMIC_DRAW);
            gl.depthMask(false);
            const px = Math.max(2, .030 * canvas.width / d.half);
            draw({ buffer: dustBuffer, count: dust.length }, I, [0, 0, 0], 1, [.84, .70, 1], 3, px * 2.35, gl.POINTS);
            draw({ buffer: dustBuffer, count: dust.length }, I, [0, 0, 0], 1, [1, .96, 1], 3, px * .95, gl.POINTS);
            gl.depthMask(true);
            record(canvas, 'webgl');
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}
// Graceful Canvas approximation when WebGL is unsupported; the same orbit and controls remain.
function startCanvas(canvas) { const c = canvas.getContext('2d'); if (!c) {
    byId('stage').hidden = true;
    return;
} let surface = []; for (let i = 0; i < 2200; i++) {
    let z = rand() * 2 - 1, a = rand() * TAU, r = Math.sqrt(1 - z * z);
    surface.push([r * Math.cos(a), z, r * Math.sin(a), rand()]);
} function frame(t) { advance(t); const d = dimensions(canvas); if (d.w && d.h) {
    const s = d.w / (2 * d.half), cx = d.w / 2, cy = d.h / 2;
    c.setTransform(d.dpr, 0, 0, d.dpr, 0, 0);
    c.clearRect(0, 0, d.w, d.h);
    const at = p => [cx + p[0] * s, cy - p[1] * s];
    function arc(start, end) { c.beginPath(); for (let j = 0; j <= 120; j++) {
        let a = start + (end - start) * j / 120;
        let [x, y] = at(orbit(a, 1.4));
        j ? c.lineTo(x, y) : c.moveTo(x, y);
    } c.lineWidth = Math.max(3, .07 * s); const metal = c.createLinearGradient(0, cy - s * .5, 0, cy + s * .5); metal.addColorStop(0, '#cbb9da'); metal.addColorStop(.5, '#7d688f'); metal.addColorStop(1, '#b39fc5'); c.strokeStyle = metal; c.stroke(); }
    function spark(v) { const p = orbit(v.a + angle, v.r, v.h), [x, y] = at(p); c.beginPath(); c.arc(x, y, Math.max(.8, .012 * s), 0, TAU); c.fillStyle = 'rgba(243,224,255,.9)'; c.shadowBlur = 5; c.shadowColor = '#d7bcf8'; c.fill(); c.shadowBlur = 0; }
    arc(Math.PI, TAU);
    dust.filter(v => Math.sin(v.a + angle) < 0).forEach(spark);
    let g = c.createRadialGradient(cx - s * .34, cy - s * .44, s * .04, cx, cy, s * 1.05);
    g.addColorStop(0, '#fff4ff');
    g.addColorStop(.28, '#ead8fb');
    g.addColorStop(.62, '#c9afe3');
    g.addColorStop(1, '#8b73a6');
    c.beginPath();
    c.arc(cx, cy, s, 0, TAU);
    c.fillStyle = g;
    c.fill();
    for (const [x, y, z, v] of surface) {
        let xx = x * Math.cos(angle) - z * Math.sin(angle), zz = x * Math.sin(angle) + z * Math.cos(angle);
        if (zz < 0)
            continue;
        c.globalAlpha = (.10 + .36 * v) * zz;
        c.fillStyle = '#fff7ff';
        c.fillRect(cx + xx * s, cy - y * s, Math.max(.55, s * .0036), Math.max(.55, s * .0036));
    }
    c.globalAlpha = 1;
    arc(0, Math.PI);
    dust.filter(v => Math.sin(v.a + angle) >= 0).forEach(spark);
    function drawSoftSparkle(x, y, r, active) { const outer = [[-.02, -1], [.36, -.33], [1, .02], [.34, .30], [.02, 1], [-.30, .34], [-1, -.02], [-.34, -.30]]; c.save(); c.translate(x, y); c.scale(active ? 1.1 : 1, active ? 1.1 : 1); c.beginPath(); outer.forEach((p, idx) => { const q = outer[(idx + 1) % outer.length]; const cx1 = (p[0] * .6 + q[0] * .4) * r, cy1 = (p[1] * .6 + q[1] * .4) * r; const mx = (p[0] + q[0]) * 0.5 * r, my = (p[1] + q[1]) * 0.5 * r; if (!idx)
        c.moveTo(p[0] * r, p[1] * r); c.quadraticCurveTo(cx1, cy1, mx, my); }); c.closePath(); const sg = c.createRadialGradient(-r * .22, -r * .28, r * .08, 0, 0, r * 1.02); sg.addColorStop(0, '#fff8ff'); sg.addColorStop(.45, '#ead8fb'); sg.addColorStop(.82, '#cdb7e8'); sg.addColorStop(1, '#b89fd6'); c.fillStyle = sg; c.shadowBlur = r * .55; c.shadowColor = 'rgba(236,212,255,.45)'; c.fill(); c.shadowBlur = 0; c.restore(); }
    stars.forEach((button, i) => { const p = starPosition(i); positionLabel(button, p, d, i); if (button.style.visibility === 'hidden')
        return; let [x, y] = at(p), r = s * .122 * (1 + .14 * p[2]); drawSoftSparkle(x, y, r, selected === i); });
    record(canvas, 'canvas');
} requestAnimationFrame(frame); } requestAnimationFrame(frame); }
let canvas = byId('space');
try {
    startWebGL(canvas);
}
catch (e) {
    console.info('Using Canvas fallback:', e.message);
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    startCanvas(replacement);
}
