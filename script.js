/* script.js — scene, shaders, timeline and UI. Needs THREE (r128, loaded in index.html) and buildBouquet (bouquet.js).
   Timeline (seconds after pressing the button):
   0–3.5 stars · 1.5–6.5 particles gather into the funnel · 6.5–15 roses/ribbon/leaves bloom
   2–17 camera glides closer · 15.2 name · 17.4 message · 19.5 replay button */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), app = $('.app'), cv = $('#gl'), txt = $('.text');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); }
  catch (e) { app.classList.add('nogl'); return; }

  // adaptive quality: fewer particles + lower pixel ratio on phones / weak devices
  const mobile = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || innerWidth < 700;
  const low = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
  const K = mobile ? (low ? 0.42 : 0.6) : 1;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.75 : 2));
  renderer.setClearColor(0x000000, 1);

  const VS = `
    attribute vec3 aA, aC; attribute vec4 aS; attribute vec2 aZ;
    uniform float uF, uB, uT, uPx, uSt, uS; varying vec3 vC; varying float vA;
    float hs(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    void main(){
      vec3 p; float a; float tw = .75 + .25 * sin(uT * 2.2 + aS.x * 60.); float m = aZ.y;
      if (uS > .5) { p = position; a = uSt * tw; }
      else {
        float fd = hs(aS.xyz);
        float e1 = smoothstep(0., 1., clamp(uF * 1.5 - fd * .5, 0., 1.));
        float e2 = smoothstep(0., 1., clamp(uB * 1.6 - aS.w * .6, 0., 1.));
        float sw = step(.5, m) * step(m, 1.5);
        vec3 p0 = (aS.xyz - .5) * vec3(16., 12., 16.);
        p = mix(p0, aA, e1); p = mix(p, position, e2);
        float g = (1. - e1) * 5. * aS.x + (1. - e2) * 3.5 * aS.z * sw; float c = cos(g), s = sin(g);
        p.xz = mat2(c, -s, s, c) * p.xz;
        p.xz *= 1. + .35 * sin(3.14159 * e2) * sw;
        a = m < .5 ? min(1., e1 * 3.) : (m < 1.5 ? min(1., e2 * 4.) : mix(.3, 1., e2) * min(1., e1 * 3.));
        a *= tw;
      }
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1.4, aZ.x * uPx / -mv.z * (.85 + .3 * tw));
      vC = aC; vA = a;
    }`;
  const FS = `
    varying vec3 vC; varying float vA;
    void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
      float a = 1. - smoothstep(.1, .5, d); gl_FragColor = vec4(vC * (.7 + 1.1 * a), a * vA); }`;

  const FOV = 38, TF = Math.tan(FOV * Math.PI / 360);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  const U = { uF: { value: 0 }, uB: { value: 0 }, uT: { value: 0 }, uPx: { value: 1 }, uSt: { value: 0 } };

  const points = (d, star) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(d.B, 3));
    g.setAttribute('aA', new THREE.BufferAttribute(d.A, 3));
    g.setAttribute('aC', new THREE.BufferAttribute(d.C, 3));
    g.setAttribute('aS', new THREE.BufferAttribute(d.S, 4));
    g.setAttribute('aZ', new THREE.BufferAttribute(d.Z, 2));
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uS: { value: star ? 1 : 0 } }, U), vertexShader: VS, fragmentShader: FS,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
    });
    const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
  };

  const D = buildBouquet(K), rig = new THREE.Group();
  rig.add(points(D.main, 0));
  const orbits = D.rings.map((r, i) => {
    const g = new THREE.Group(), p = points(r, 0);
    g.rotation.set(i ? 0.5 : -0.38, 0, i ? -0.3 : 0.22); g.position.y = 0.9; g.add(p); rig.add(g); return p;
  });
  scene.add(rig, points(D.stars, 1));

  let W = 1, H = 1, txtH = 0;
  const resize = () => {
    W = app.clientWidth; H = app.clientHeight; txtH = txt.offsetHeight + 6;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    U.uPx.value = renderer.domElement.height / (2 * TF);
  };
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 250));
  if (document.fonts) document.fonts.ready.then(resize);
  resize();

  let t = 0, ts = 0, run = false, last = performance.now(), flags = {};
  const show = (c, at) => { if (t > at && !flags[c]) { flags[c] = 1; app.classList.add(c); } };

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; ts += dt; if (run) t += dt;
    U.uT.value = ts;
    U.uSt.value = Math.max(0.22 * seg(ts, 0, 3), seg(t, 0, 3.5));
    U.uF.value = seg(t, 1.5, 6.5); U.uB.value = seg(t, 6.5, 15);
    // the bouquet is fitted into the area above the text block, so nothing ever overlaps
    const regH = H - ease(seg(t, 15, 16.8)) * txtH;
    let d = Math.max(8.3 * H / regH / (2 * TF), 6.4 / (2 * TF * cam.aspect));
    d *= 1 + 0.5 * (1 - ease(seg(t, 2, 17)));
    cam.position.set(0, 0, d);
    rig.position.y = (1 - regH / H) * d * TF - 0.2 + Math.sin(ts * 0.9) * 0.06;
    rig.rotation.y = 0.3 * Math.sin(ts * 0.38) + (1 - ease(seg(t, 1.5, 10))) * 2.6;
    orbits.forEach((o, i) => { o.rotation.y += dt * (i ? -0.55 : 0.7); });
    show('show-name', 15.2); show('show-msg', 17.4); show('show-re', 19.5);
    renderer.render(scene, cam);
  }

  const reset = () => { t = 0; flags = {}; app.classList.remove('show-name', 'show-msg', 'show-re'); };
  $('#start').addEventListener('click', () => { reset(); run = true; app.classList.add('started'); });
  $('#replay').addEventListener('click', () => { reset(); run = true; });
  requestAnimationFrame(tick);
})();
