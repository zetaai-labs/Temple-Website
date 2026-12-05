/* ==================================================
   DHABALESWARA MANDIRA: 3D hero overlay (Three.js)
   A transparent WebGL layer over the real temple photograph:
   - rising diya embers and drifting golden dust
   - camera parallax that follows the pointer and the scroll position
   The single render loop pauses when the hero is off-screen or the tab is hidden,
   and draws one still frame for reduced-motion users.
================================================== */

import * as THREE from "three";

const canvas = document.getElementById("heroCanvas");
const hero = document.getElementById("home");

function webglAvailable() {
  try {
    return !!(window.WebGL2RenderingContext && document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

if (canvas && hero && webglAvailable()) {
  try {
    init();
  } catch (err) {
    console.warn("3D hero overlay disabled:", err);
  }
}

function init() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || document.documentElement.getAttribute("data-motion") === "reduce";
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 900;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const uniforms = {
    uTime: { value: 0 },
    uPixel: { value: renderer.getPixelRatio() },
    uPointer: { value: new THREE.Vector2(0, 0) },
  };


  /* ---------- embers + golden dust ---------- */
  function addPoints(count, spreadX, spreadY, depth, vertexShader, fragmentShader) {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spreadX;
      pos[i * 3 + 1] = Math.random() * spreadY;
      pos[i * 3 + 2] = (Math.random() - 0.5) * depth;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms, vertexShader, fragmentShader,
    }));
    pts.frustumCulled = false;
    scene.add(pts);
  }

  addPoints(lowPower ? 70 : 150, 28, 16, 8,
    /* glsl */ `
      uniform float uTime; uniform float uPixel; attribute float aSeed; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + uTime * (0.35 + aSeed * 0.7), 16.0) - 8.0;   // rise and wrap
        p.x += sin(uTime * 0.7 + aSeed * 30.0) * 0.4;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float life = (p.y + 8.0) / 16.0;
        vA = smoothstep(0.0, 0.15, life) * (1.0 - smoothstep(0.6, 1.0, life));
        vA *= 0.55 + 0.45 * sin(uTime * 7.0 + aSeed * 60.0);
        gl_PointSize = (3.0 + aSeed * 7.0) * uPixel * (12.0 / -mv.z);
      }`,
    /* glsl */ `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(1.0, 0.6, 0.18) * 1.5, smoothstep(0.5, 0.0, d) * vA);
      }`
  );

  addPoints(lowPower ? 60 : 120, 30, 18, 10,
    /* glsl */ `
      uniform float uTime; uniform float uPixel; uniform vec2 uPointer; attribute float aSeed; varying float vA;
      void main(){
        vec3 p = position - vec3(0.0, 9.0, 0.0);
        p.x += sin(uTime * 0.15 + aSeed * 12.0) * 1.2 + uPointer.x * (0.6 + aSeed);
        p.y += cos(uTime * 0.12 + aSeed * 9.0) * 0.8 - uPointer.y * (0.4 + aSeed * 0.6);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vA = 0.25 + 0.75 * (0.5 + 0.5 * sin(uTime * (0.8 + aSeed * 2.0) + aSeed * 40.0));
        gl_PointSize = (1.2 + aSeed * 2.2) * uPixel * (12.0 / -mv.z);
      }`,
    /* glsl */ `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.55), smoothstep(0.5, 0.1, d) * vA * 0.8);
      }`
  );

  /* ---------- input ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollRatio = 0;
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  window.addEventListener("scroll", () => {
    scrollRatio = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight));
  }, { passive: true });

  /* ---------- render loop ---------- */
  const clock = new THREE.Clock();
  let elapsed = 0;
  let running = false;
  let rafId = 0;
  let heroVisible = true;

  function renderFrame(dt) {
    elapsed += dt;
    uniforms.uTime.value = elapsed;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    uniforms.uPointer.value.set(pointer.x, pointer.y);
    // share the pointer with CSS so the photo moves in parallax with the particles
    hero.style.setProperty("--px", pointer.x.toFixed(3));
    hero.style.setProperty("--py", pointer.y.toFixed(3));
    camera.position.x = pointer.x * 0.8;
    camera.position.y = -pointer.y * 0.5 - scrollRatio * 3;
    camera.lookAt(0, -scrollRatio * 3, 0);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!running) renderFrame(0);
  }

  function loop() {
    rafId = requestAnimationFrame(loop);
    renderFrame(Math.min(clock.getDelta(), 0.05)); // clamp so returning to a tab does not jump
  }
  function start() {
    if (running || reduceMotion) return;
    running = true;
    clock.getDelta();
    rafId = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }
  function updateRunState() {
    if (heroVisible && !document.hidden) start();
    else stop();
  }

  new IntersectionObserver((entries) => {
    heroVisible = entries[0].isIntersecting;
    updateRunState();
  }).observe(hero);
  document.addEventListener("visibilitychange", updateRunState);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  resize();
  renderFrame(reduceMotion ? 6 : 0); // still frame with petals mid-air for reduced motion
  document.documentElement.classList.add("webgl-ready");
  updateRunState();
}
