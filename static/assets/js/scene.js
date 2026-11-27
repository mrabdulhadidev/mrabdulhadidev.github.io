/* Three.js scene: a connected "core" with one satellite per ecosystem layer, plus a drifting particle field.
   Loaded only when WebGL is available. Three.js itself is copied into /assets/vendor/ by the GitHub build. */
import * as THREE from '/assets/vendor/three.module.min.js';

export function start(canvas, S, opts) {
  var reduce = opts.reduce, mobile = opts.mobile;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  var ION = new THREE.Color(0x00d9ff), EMBER = new THREE.Color(0xffb454);
  var root = new THREE.Group(); scene.add(root);

  // core
  var core = new THREE.Group(); root.add(core);
  var shell = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.5, 1)),
    new THREE.LineBasicMaterial({ color: ION, transparent: true, opacity: 0.32 }));
  var inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0),
    new THREE.MeshBasicMaterial({ color: ION, wireframe: true, transparent: true, opacity: 0.5 }));
  var heart = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshBasicMaterial({ color: EMBER }));
  core.add(shell, inner, heart);

  // satellites (one per layer)
  var N = Math.max(3, S.n || 6), sats = [], rings = [];
  var satGeo = new THREE.SphereGeometry(0.1, 14, 14);
  for (var i = 0; i < N; i++) {
    var m = new THREE.Mesh(satGeo, new THREE.MeshBasicMaterial({ color: ION }));
    var tilt = (i / N) * Math.PI * 0.9 - 0.4;
    var s = { mesh: m, a: (i / N) * Math.PI * 2, r: 2.5 + (i % 3) * 0.35, sp: 0.18 + (i % 4) * 0.045, tilt: tilt, k: 1 };
    sats.push(s); root.add(m);
    var pts = []; for (var j = 0; j <= 64; j++) { var t = (j / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t), 0, Math.sin(t))); }
    var ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6b8fb8, transparent: true, opacity: 0.1 }));
    ring.rotation.z = tilt; rings.push({ line: ring, r: s.r }); root.add(ring);
  }
  var linkGeo = new THREE.BufferGeometry();
  var linkPos = new Float32Array(N * 6); linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  var links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: ION, transparent: true, opacity: 0.16 }));
  root.add(links);

  // particles
  var P = mobile ? 450 : 1100, pp = new Float32Array(P * 3);
  for (var p = 0; p < P; p++) {
    var rad = 4 + Math.random() * 11, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pp[p * 3] = rad * Math.sin(ph) * Math.cos(th); pp[p * 3 + 1] = rad * Math.sin(ph) * Math.sin(th) * 0.7; pp[p * 3 + 2] = rad * Math.cos(ph) - 2;
  }
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  var dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x8fdfff, size: mobile ? 0.034 : 0.026, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  var W = 0, H = 0;
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    if (mobile && w === W && Math.abs(h - H) < 140) return; // ignore mobile address-bar jitter
    W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', function () { resize(); if (reduce) draw(0); });

  var px = 0, py = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) { tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });

  var last = performance.now(), time = 0, running = true, v = new THREE.Vector3(), AXIS_Z = new THREE.Vector3(0, 0, 1);
  function draw(dt) {
    time += dt; px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    root.position.set(S.x + px * 0.35, S.y - py * 0.25, S.z);
    root.scale.setScalar(S.s);
    core.rotation.y += dt * 0.22; core.rotation.x = Math.sin(time * 0.3) * 0.2 + py * 0.25;
    inner.rotation.y -= dt * 0.5; inner.rotation.z += dt * 0.3;
    var pulse = 1 + Math.sin(time * 2) * 0.12; heart.scale.setScalar(pulse);
    var spread = 1 + S.spread * 0.65;
    for (var i = 0; i < sats.length; i++) {
      var s = sats[i];
      s.a += dt * s.sp;
      var r = s.r * spread;
      v.set(Math.cos(s.a) * r, 0, Math.sin(s.a) * r).applyAxisAngle(AXIS_Z, s.tilt);
      s.mesh.position.copy(v);
      var on = (S.lit && S.lit.indexOf(i) > -1) || S.focus === i;
      var target = on ? 2.4 : 1; s.k += (target - s.k) * 0.12; s.mesh.scale.setScalar(s.k);
      s.mesh.material.color.copy(S.focus === i ? EMBER : ION);
      rings[i].line.scale.setScalar(r);
      linkPos[i * 6] = 0; linkPos[i * 6 + 1] = 0; linkPos[i * 6 + 2] = 0;
      linkPos[i * 6 + 3] = v.x; linkPos[i * 6 + 4] = v.y; linkPos[i * 6 + 5] = v.z;
    }
    linkGeo.attributes.position.needsUpdate = true;
    dust.rotation.y += dt * 0.02; dust.rotation.x = py * 0.05;
    camera.position.x = px * 0.4; camera.position.y = -py * 0.25; camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) draw(dt);
    requestAnimationFrame(loop);
  }
  if (reduce) { draw(0); } else { requestAnimationFrame(loop); }
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); running = false; document.documentElement.classList.add('no-webgl'); });
  return { stop: function () { running = false; } };
}
