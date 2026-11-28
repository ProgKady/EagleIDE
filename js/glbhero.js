/* Kadysoft — GLB model hero. KadyGLB(canvas, anchor, opts)
   opts: { url, size, rot:[x,y,z], flap:{L:"name",...}|true, onError(), companion:true } */
(function () {
  const T = window.THREE; if (!T || !window.GLTFLoader) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
  function glowTex() { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.25, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); }

  window.KadyGLB = function (canvas, anchor, o) {
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { o.onError && o.onError(); return; }
    renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, 0, 16);
    scene.add(new T.HemisphereLight(0xcfe0ff, 0x30283a, .7));
    const key = new T.DirectionalLight(0xfff3e0, 1.5); key.position.set(3, 6, 8); scene.add(key);
    const rimB = new T.PointLight(0x3b9cff, 2.2, 40); rimB.position.set(7, 2, -4); scene.add(rimB);
    const rimV = new T.PointLight(0xa78bfa, 2, 40); rimV.position.set(-7, 3, -3); scene.add(rimV);
    const rimT = new T.PointLight(0x2dd4bf, 1.4, 40); rimT.position.set(0, -6, 3); scene.add(rimT);
    const stage = new T.Group(); scene.add(stage); const pivot = new T.Group(); stage.add(pivot);
    const gt = glowTex();
    const mkGlow = (c, s, op, x, y) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: gt, color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); sp.scale.set(s, s, 1); sp.position.set(x || 0, y || 0, -3); stage.add(sp); };
    mkGlow(0x3b9cff, 11, .5); mkGlow(0xa78bfa, 7, .38, 1.5, -.5);
    const rings = new T.Group(); stage.add(rings);
    [[4.3, 0x3b9cff, .45], [5.0, 0xa78bfa, .3], [5.8, 0x2dd4bf, .22]].forEach(([r, c, op], i) => { const m = new T.Mesh(new T.TorusGeometry(r, .012, 6, 160), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op })); m.rotation.set(1.25 + i * .12, i * .5, 0); m.position.z = -1.5; rings.add(m); });
    const N = 140, pd = [], pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (let i = 0; i < N; i++) pd.push({ r: 3.5 + Math.random() * 3.5, a: Math.random() * 6.28, h: (Math.random() - .5) * 5, s: .1 + Math.random() * .25 });
    stage.add(new T.Points(pg, new T.PointsMaterial({ size: .06, color: 0x9fd0ff, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })));

    let mixer = null, parts = [], loaded = false;
    const done = g => {
      const obj = g.scene; obj.traverse(m => { if (m.isMesh) { m.frustumCulled = false; if (m.material) m.material.side = m.material.side; } });
      const box = new T.Box3().setFromObject(obj), size = box.getSize(new T.Vector3()), ctr = box.getCenter(new T.Vector3());
      const k = (o.size || 7.5) / Math.max(size.x, size.y, size.z);
      const wrap = new T.Group(); obj.position.sub(ctr); wrap.add(obj); wrap.scale.setScalar(k); if (o.rot) wrap.rotation.set(...o.rot);
      pivot.add(wrap);
      if (g.animations && g.animations.length) { mixer = new T.AnimationMixer(obj); mixer.clipAction(g.animations[0]).play(); }
      if (o.flap) o.flap.forEach(f => { const n = obj.getObjectByName(f.name); if (n) parts.push({ n, base: n.rotation.clone(), f }); });
      loaded = true; canvas.dataset.ready = 1;
    };
    const bad = () => { o.onError && o.onError(); }, ld = new window.GLTFLoader(), emb = window.KADY_MODELS && window.KADY_MODELS[o.key];
    const fromEmb = () => { const bin = atob(emb), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ld.parse(u.buffer, "", done, bad); };
    /* on a web server: always load the .glb file (so replacing it just works). Opened as a local file: use the embedded copy. */
    if (/^https?:/.test(location.protocol)) ld.load(o.url, done, undefined, () => emb ? fromEmb() : bad());
    else if (emb) fromEmb(); else ld.load(o.url, done, undefined, bad);

    let W, H, ppu, mx = 0, my = 0, tmx = 0, tmy = 0, vis = true, last = 0; const t0 = performance.now(), clock = new T.Clock();
    function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); ppu = H / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z); }
    resize(); addEventListener("resize", resize);
    addEventListener("pointermove", e => { tmx = e.clientX / W * 2 - 1; tmy = e.clientY / H * 2 - 1; }, { passive: true });
    document.addEventListener("visibilitychange", () => { vis = !document.hidden; });
    const rot0 = o.yaw == null ? -.5 : o.yaw;
    function frame(now) {
      requestAnimationFrame(frame); if (!vis || now - last < 15) return; last = now;
      const t = (now - t0) / 1000, dt = Math.min(clock.getDelta(), .05);
      mx += (tmx - mx) * .06; my += (tmy - my) * .06;
      if (mixer) mixer.update(dt);
      const ph = t * 1.7; parts.forEach(p => { const s = p.f.amp * Math.sin(ph + (p.f.lag || 0)) * (p.f.sign || 1); p.n.rotation[p.f.axis || "z"] = p.base[p.f.axis || "z"] + s; });
      pivot.position.y = Math.sin(ph + 1.2) * .2;
      pivot.rotation.set((o.tilt || 0) + my * .12, rot0 + mx * .5 + Math.sin(t * .35) * .15, -mx * .15);
      rings.rotation.z = t * .12; rings.rotation.y = t * .07;
      const pa = pg.attributes.position.array; pd.forEach((p, i) => { p.a += p.s * dt; pa[i * 3] = Math.cos(p.a) * p.r; pa[i * 3 + 1] = p.h + Math.sin(t * .6 + i) * .2; pa[i * 3 + 2] = Math.sin(p.a) * p.r * .5 - 1; }); pg.attributes.position.needsUpdate = true;
      const sy = scrollY, r = anchor && anchor.getBoundingClientRect();
      let cx = W * .72, cy = H * .5, sz = Math.min(W * .5, 620);
      if (r && r.width) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; sz = Math.max(r.width, r.height) * (o.fit || 1.12); }
      const kk = sm(clamp(sy / (H * .75), 0, 1)), side = Math.sin(sy / 1100), ex = W * (.5 + side * .36), ey = H * (.62 + Math.cos(sy / 800) * .1), es = Math.min(W * .24, 280);
      stage.position.set((lerp(cx, ex, kk) - W / 2) / ppu, -(lerp(cy, ey, kk) - H / 2) / ppu, 0);
      stage.scale.setScalar(lerp(sz, es, kk) / (8.6 * ppu));
      canvas.style.opacity = loaded ? lerp(1, .6, kk) : 0;
      pivot.rotation.y += kk * (side > 0 ? .5 : -.5);
      renderer.render(scene, cam);
    }
    requestAnimationFrame(frame);
  };
})();
