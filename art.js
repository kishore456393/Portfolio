// Parametric trefoil knot. Each slice is a thin, bevelled plate along a closed path.
(() => {
  'use strict';
  const { PI, sin, cos, hypot } = Math;
  const tau = 2 * PI;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const unit = (a) => scale(a, 1 / hypot(...a));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const turn = ([x, y, z], a, b, c) => {
    [y, z] = [y * cos(a) - z * sin(a), z * cos(a) + y * sin(a)];
    [x, z] = [x * cos(b) + z * sin(b), z * cos(b) - x * sin(b)];
    return [x * cos(c) - y * sin(c), x * sin(c) + y * cos(c), z];
  };
  const trefoil = (t) => [
    0.5 * (sin(t) + 2 * sin(2 * t)),
    0.5 * (cos(t) - 2 * cos(2 * t)),
    -0.59 * sin(3 * t),
  ];
  const knot = {
    path: trefoil,
    n: 220,
    w: 0.332,
    h: 0.315,
    radius: 0.115,
    twist: 0.5,
    phase: 0,
    tilt: [0.26, -0.135, 0.72],
    color: 0.1835,
    width: 0.59,
    accent: 0.05,
  };
  function createMesh({ path, n, w, h, radius, twist, phase, tilt, color, width, accent }) {
    const vertices = [],
      indices = [];
    const high = [-10, -10, -10],
      low = [10, 10, 10];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * tau;
      const center = path(t);
      const track = add(path(t + 0.001), path(t - 0.001), -1);
      // Orient a local frame around the tangent, then twist each plate around that line.
      const T = unit(track);
      const H = unit(cross(T, [0, 0, 1]));
      const V = cross(T, H);
      const phi = twist * t + phase;
      const A = add(scale(H, cos(phi)), V, sin(phi));
      const B = cross(T, A);
      const halfDepth = ((((hypot(...track) / 0.002) * tau) / n) * width) / 2;
      const bevel = halfDepth * 0.3;
      // Store the position around the loop and an enamel flag in one attribute.
      const offset = (i / n - color + 1) % 1;
      const material = offset + (offset < accent ? 2 : 0);
      const local = (x, y, z) => add(add(scale(A, x), B, y), T, z);
      const addVertex = (p, normal, light) => {
        const xyz = turn(p, ...tilt);
        for (let d = 0; d < 3; d++) {
          high[d] = Math.max(high[d], xyz[d]);
          low[d] = Math.min(low[d], xyz[d]);
        }
        vertices.push(...xyz, ...turn(normal, ...tilt), light, material);
      };
      const steps = 5;
      const stride = 4 * (steps + 1);
      const start = vertices.length / 8;
      // Connect closed rounded outlines. The recessed surface is shaded by its neighbours.
      let layer = 0;
      for (const [z, inset, nz, edge, shade] of [
        [-halfDepth, 0.07, -1, 0, 0.09],
        [-halfDepth, bevel, -1, 0, 0.45],
        [-halfDepth + bevel * 0.29, bevel * 0.29, -0.707, 0.707, 0.87],
        [-halfDepth + bevel, 0, 0, 1, 1],
        [halfDepth - bevel, 0, 0, 1, 1],
        [halfDepth - bevel * 0.29, bevel * 0.29, 0.707, 0.707, 0.87],
        [halfDepth, bevel, 1, 0, 0.45],
        [halfDepth, 0.07, 1, 0, 0.09],
      ]) {
        for (let j = 0; j < stride; j++) {
          const quadrant = Math.floor(j / (steps + 1));
          const angle = (quadrant + (j % (steps + 1)) / steps) * PI * 0.5;
          const x = cos(angle),
            y = sin(angle);
          const rad = Math.max(radius - inset, 0.002);
          const u = (quadrant === 1 || quadrant === 2 ? -1 : 1) * (w - inset - rad) + rad * x;
          const v = (quadrant >= 2 ? -1 : 1) * (h - inset - rad) + rad * y;
          const p = add(center, local(u, v, z));
          const nrm = local(x * edge, y * edge, nz);
          const ao = 0.5 + 0.5 * Math.min(1, Math.max(0.05, (hypot(...p) - 0.4) * 1.2));
          addVertex(p, nrm, shade * ao);
          if (layer > 0) {
            const a = start + (layer - 1) * stride + j;
            const b = start + (layer - 1) * stride + ((j + 1) % stride);
            indices.push(a, b, b + stride, a, b + stride, a + stride);
          }
        }
        layer++;
      }
      for (let j = 2; j < stride; j++) {
        const end = start + stride * (layer - 1);
        indices.push(start, start + j, start + j - 1, end, end + j - 1, end + j);
      }
    }
    const midpoint = scale(add(high, low), 0.5);
    const span = add(high, low, -1);
    const zoom = 1.66 / Math.max(span[0] / 1.2, span[1]);
    for (let i = 0; i < vertices.length; i += 8) {
      for (let d = 0; d < 3; d++) vertices[i + d] = (vertices[i + d] - midpoint[d]) * zoom;
    }
    return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
  }

  const vs = `#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 surface;
  uniform vec3 angles;
  uniform float aspect;
  uniform float zoom;
  uniform float sweep;
  out vec3 vNormal;
  out vec2 vSurface;
  out vec3 vPosition;
  mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
  vec3 rotate(vec3 p){
    p.yz=rot(angles.x)*p.yz;
    p.xz=rot(-angles.y)*p.xz;
    p.xy=rot(angles.z)*p.xy;
    return p;
  }
  void main(){
    vec3 pos=rotate(position);
    vPosition=pos;
    vNormal=rotate(normal);
    // The travelling reflection follows the path, including the back of the object.
    float distanceAlong=abs(fract(surface.y-sweep+.5)-.5);
    float glint=1.-smoothstep(.0,.045,distanceAlong);
    vSurface=vec2(surface.x*(1.+glint*.54),step(1.5,surface.y));
    gl_Position=vec4(pos.x/aspect*zoom,pos.y*zoom,-pos.z*.38,1.);
  }`;
  const fs = `#version 300 es
  precision highp float;
  uniform float night;
  in vec3 vNormal;
  in vec3 vPosition;
  in vec2 vSurface;
  out vec4 outColor;
  float softbox(vec3 n,vec3 halfV,float size){
    return pow(max(dot(n,normalize(halfV)),0.),size);
  }
  float grain(vec2 p){
    return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
  }
  void main(){
    vec3 n=normalize(vNormal);
    vec3 p=vPosition;
    float ao=vSurface.x*(.91+.11*p.z);
    float lum=.48*dot(n,normalize(vec3(-.55,.85,.48)))+.5;
    float spec=softbox(n,vec3(-.5,.8,1.2),14.)*.39+
               softbox(n,vec3(.78,.54,.5),22.)*.32+
               softbox(n,vec3(.7,-.5,1.2),28.)*.15+
               softbox(n,vec3(-.65,.2,.28),32.)*.27;
    float rim=pow(1.-max(n.z,0.),3.)*.19;
    float value=.038+ao*(.31*lum+1.27*spec+rim)*(.91+.14*p.y);
    vec3 carbon=vec3(value*.97,value*.985,value);
    // A brighter key and a cool edge light separate the plates on charcoal.
    float silver=.045+ao*(.14+.56*lum+1.62*spec+1.55*rim)*(.94+.1*p.y);
    carbon=mix(carbon,vec3(.97,.99,1.035)*silver,night);
    vec3 enamel=vec3(1.,.278,.035)*(.28+ao*(.5+.68*lum))+ao*vec3(.6,.36,.31)*(spec+rim);
    enamel+=night*vec3(.16,.024,.01)*(.4+ao);
    vec3 rgb=mix(carbon,enamel,vSurface.y);
    rgb+=(grain(gl_FragCoord.xy)-.5)*.047;
    outColor=vec4(rgb,1.);
  }`;
  function setup(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: false });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const angleLocation = gl.getUniformLocation(program, 'angles');
    const aspectLocation = gl.getUniformLocation(program, 'aspect');
    const zoomLocation = gl.getUniformLocation(program, 'zoom');
    const lightLocation = gl.getUniformLocation(program, 'night');
    const sweepLocation = gl.getUniformLocation(program, 'sweep');
    const vb = gl.createBuffer(),
      ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    [3, 3, 2].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, i * 12);
    });
    let count = 0;
    return {
      setMesh(design) {
        const { vertices, indices } = createMesh(design);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
        count = indices.length;
      },
      render(x, y, zoom, z, sweep) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform3f(angleLocation, x, y, z);
        gl.uniform1f(lightLocation, document.documentElement.dataset.theme === 'dark' ? 1 : 0);
        gl.uniform1f(sweepLocation, sweep);
        gl.uniform1f(zoomLocation, zoom);
        gl.uniform1f(aspectLocation, canvas.width / canvas.height);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      },
    };
  }
  const canvas = document.querySelector('.object canvas');
  const poster = canvas.previousElementSibling;
  const label = document.querySelector('.art-label');
  const hint = label.querySelector('span');
  const reset = document.querySelector('.reset');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let art,
    active = false,
    rendered = false;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    baseX = 0,
    baseY = 0;
  // Driven by elapsed time, so the motion stays consistent across display refresh rates.
  const root = document.documentElement;
  const stage = canvas.closest('.art');
  let inView = false;
  let last = 0;
  let elapsed = 0;
  let drag,
    frame,
    slowFrames = 0;
  let idle = true;
  let scrollTurn = 0;
  document.addEventListener('sculptureturn', ({ detail }) => {
    scrollTurn = idle ? detail : 0;
    if (idle) requestDraw();
  });
  const details = document.querySelector('dialog');
  const canDraw = () => active && inView && !document.hidden && !details.open;
  const canPlay = () => idle && !drag && !root.dataset.paused && !baseX && !baseY;

  function draw(time) {
    frame = 0;
    if (!canDraw()) return;
    const delta = last ? Math.max(0, time - last) : 33;
    const moving = hypot(targetX - x, targetY - y) > 0.0008;
    // Keep interactive drags at native frame rate, and limit the idle cycle to 30 fps.
    if (!moving && canPlay() && delta < 32) {
      requestDraw();
      return;
    }
    if (last && canPlay() && !moving) {
      slowFrames = delta > 85 ? slowFrames + 1 : 0;
      if (slowFrames >= 5) {
        // Software renderers can still rotate on demand. Let CSS handle resting motion.
        idle = false;
        scrollTurn = 0;
        stage.classList.add('low-power');
      }
    }
    last = time;
    const scale = 1 - Math.exp(-Math.min(130, delta) * 0.016);
    x = moving ? x + (targetX - x) * scale : targetX;
    y = moving ? y + (targetY - y) * scale : targetY;
    if (canPlay()) elapsed += Math.min(delta, 70) / 1000;
    const pitch = x + scrollTurn * 0.48 + 0.135 * sin(elapsed * 0.81);
    const yaw = y - scrollTurn * 1.25 + 0.215 * sin(elapsed * 0.58);
    const roll = scrollTurn * 0.68 + 0.095 * sin(elapsed * 0.68);
    const sweep = (0.025 + elapsed * 0.085) % 1;
    const zoom = 1 - 0.13 * Math.min(1, hypot(x, y));
    art.render(pitch, yaw, zoom, roll, sweep);
    rendered = true;
    poster.hidden = true;
    if (moving || canPlay()) requestDraw();
    else last = 0;
  }

  function requestDraw() {
    if (!frame && canDraw()) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    if (rendered || canPlay()) requestDraw();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }).observe(stage);
  } else inView = true;
  document.addEventListener('motionchange', refresh);
  document.addEventListener('themechange', refresh);
  document.addEventListener('visibilitychange', refresh);
  details.addEventListener('toggle', refresh);
  details.addEventListener('close', refresh);
  function resize() {
    if (!active) return;
    const width = Math.max(
      360,
      Math.min(1400, Math.round(canvas.clientWidth * Math.max(1.5, devicePixelRatio)))
    );
    if (width !== canvas.width) {
      canvas.width = width;
      canvas.height = Math.round(width * 0.8);
      if (rendered) requestDraw();
    }
  }
  function displayControls() {
    const changed = hypot(baseX, baseY) > 0.001;
    label.hidden = changed || reduce.matches;
    hint.textContent = active ? 'Drag to rotate' : 'Motion';
    stage.classList.toggle('is-turned', changed);
    reset.hidden = !active || !changed;
  }
  function restore() {
    elapsed = last = slowFrames = 0;
    x = y = targetX = targetY = baseX = baseY = 0;
    drag = null;
    rendered = false;
    poster.hidden = false;
    active = false;
    canvas.hidden = true;
    displayControls();
  }
  function init() {
    restore();
    if (reduce.matches) return;
    try {
      if (!art) {
        art = setup(canvas);
        if (!art) return;
        art.setMesh(knot);
      }
      active = true;
      canvas.hidden = false;
      canvas.tabIndex = 0;
      resize();
      displayControls();
      refresh();
    } catch {
      restore();
    }
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    restore();
    art = null;
  });
  canvas.addEventListener('webglcontextrestored', init);
  reduce.addEventListener('change', init);
  addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, ax: x, ay: y };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!e.isPrimary || (!drag && root.dataset.paused)) return;
    const rect = canvas.getBoundingClientRect();
    if (drag) {
      const rate = 5 / rect.width;
      baseX = targetX = drag.ax + (e.clientY - drag.y) * rate;
      baseY = targetY = drag.ay + (e.clientX - drag.x) * rate;
      displayControls();
    } else if (e.pointerType === 'mouse') {
      targetY = baseY + ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
      targetX = baseX + ((e.clientY - rect.top) / rect.height - 0.5) * 0.38;
    }
    requestDraw();
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
    requestDraw();
  });
  canvas.addEventListener('pointerleave', () => {
    targetX = baseX;
    targetY = baseY;
    requestDraw();
  });
  function reorient(dx, dy) {
    if (!dx && !dy) elapsed = 0;
    baseX = targetX = dx;
    baseY = targetY = dy;
    displayControls();
    requestDraw();
  }
  reset.addEventListener('click', () => {
    reorient(0, 0);
    canvas.focus({ preventScroll: true });
  });
  canvas.addEventListener('keydown', (e) => {
    const step = 0.28;
    switch (e.key) {
      case 'ArrowLeft':
        reorient(baseX, baseY - step);
        break;
      case 'ArrowRight':
        reorient(baseX, baseY + step);
        break;
      case 'ArrowUp':
        reorient(baseX - step, baseY);
        break;
      case 'ArrowDown':
        reorient(baseX + step, baseY);
        break;
      case 'Enter':
        reorient(0, 0);
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  // Show the pre-rendered frame while the browser lays out the page.
  if (window.requestIdleCallback) window.requestIdleCallback(init, { timeout: 800 });
  else requestAnimationFrame(init);
})();
