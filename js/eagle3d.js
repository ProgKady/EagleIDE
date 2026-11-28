/* Kadysoft — procedural 3D eagle (Three.js). No external model files needed. */
(function () {
  const T = window.THREE; if (!T) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);

  /* ---- a single feather: curved strip, 3 verts across, vertex-coloured, points along -Z ---- */
  function featherGeo(len, wid, o) {
    const seg = 8, pos = [], col = [], idx = [];
    const cB = new T.Color(o.base), cT = new T.Color(o.tip), cE = new T.Color(o.edge || o.base);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      let w = t < .32 ? .3 + .7 * Math.sin(t / .32 * Math.PI / 2) : Math.cos((t - .32) / .68 * Math.PI / 2 * .96);
      w = Math.max(w, .02) * wid;
      const z = -len * t, y = (o.curl || 0) * len * t * t + (o.droop || 0) * len * t;
      const ridge = .02 * len * (1 - t);
      const base = cB.clone().lerp(cT, Math.pow(t, 1.4));
      const edge = base.clone().lerp(cE, .75);
      pos.push(-w / 2, y, z, 0, y + ridge, z, w / 2, y, z);
      col.push(edge.r, edge.g, edge.b, base.r * .82, base.g * .82, base.b * .82, edge.r, edge.g, edge.b);
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < 2; j++) {
      const a = i * 3 + j, b = a + 1, c = a + 3, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  function build() {
    const eagle = new T.Group();
    const mFeather = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide, roughness: .55, metalness: .18 });
    const mBody = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .6, metalness: .12 });
    const mWhite = new T.MeshStandardMaterial({ color: 0xf3eee6, flatShading: true, roughness: .5, metalness: .05 });
    const mBeak = new T.MeshStandardMaterial({ color: 0xf5b82e, emissive: 0x6a4300, emissiveIntensity: .45, flatShading: true, roughness: .35, metalness: .25 });
    const mEye = new T.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa400, emissiveIntensity: .9, roughness: .2 });
    const mDark = new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .2 });
    const mClaw = new T.MeshStandardMaterial({ color: 0x1c1712, flatShading: true, roughness: .3, metalness: .3 });

    const F = (g, parent, x, y, z, yaw, pitch, roll) => { const m = new T.Mesh(g, mFeather); m.position.set(x, y, z); m.rotation.set(pitch || 0, -yaw, roll || 0, "YXZ"); parent.add(m); return m; };

    /* body (lathe along Z) with brown→white vertex colours */
    const prof = [[0, -1.7], [.1, -1.62], [.28, -1.3], [.46, -.8], [.6, -.2], [.62, .3], [.56, .75], [.44, 1.05], [.3, 1.2], [0, 1.26]].map(p => new T.Vector2(p[0], p[1]));
    const bg = new T.LatheGeometry(prof, 14); bg.rotateX(Math.PI / 2); bg.scale(1, .88, 1);
    const bp = bg.attributes.position, bc = [], cBr = new T.Color(0x5b3a21), cDk = new T.Color(0x3a2415), cWh = new T.Color(0xf3eee6);
    for (let i = 0; i < bp.count; i++) { const z = bp.getZ(i), y = bp.getY(i); let c = cBr.clone().lerp(cDk, clamp(-y * 1.2 + .2, 0, 1)); if (z > .75) c.lerp(cWh, clamp((z - .75) / .35, 0, 1)); if (z < -1.25) c.lerp(cWh, clamp((-1.25 - z) / .3, 0, 1)); bc.push(c.r, c.g, c.b); }
    bg.setAttribute("color", new T.Float32BufferAttribute(bc, 3)); bg.computeVertexNormals();
    const body = new T.Mesh(bg, mBody); eagle.add(body);

    /* head */
    const head = new T.Group(); head.position.set(0, .34, 1.12); head.scale.setScalar(1.22); eagle.add(head);
    const hm = new T.Mesh(new T.IcosahedronGeometry(.42, 1), mWhite); hm.scale.set(.88, .95, 1.18); hm.position.set(0, 0, .12); head.add(hm);
    const beak = new T.Mesh(new T.ConeGeometry(.17, .62, 6), mBeak); beak.rotation.x = Math.PI / 2; beak.scale.set(.95, 1, 1.3); beak.position.set(0, -.05, .66); head.add(beak);
    const hook = new T.Mesh(new T.ConeGeometry(.095, .3, 5), mBeak); hook.rotation.x = 2.2; hook.position.set(0, -.2, .94); head.add(hook);
    const jaw = new T.Mesh(new T.ConeGeometry(.12, .42, 5), mBeak); jaw.rotation.x = Math.PI / 2 + .12; jaw.scale.set(.9, 1, .7); jaw.position.set(0, -.17, .58); head.add(jaw);
    [-1, 1].forEach(s => {
      const e = new T.Mesh(new T.SphereGeometry(.075, 12, 10), mEye); e.position.set(s * .27, .1, .42); head.add(e);
      const p = new T.Mesh(new T.SphereGeometry(.042, 10, 8), mDark); p.position.set(s * .315, .1, .455); head.add(p);
      const br = new T.Mesh(new T.BoxGeometry(.2, .05, .34), new T.MeshStandardMaterial({ color: 0xd9d2c4, flatShading: true, roughness: .6 })); br.position.set(s * .27, .19, .38); br.rotation.set(.18, s * .22, -s * .42); head.add(br);
    });
    /* hackle (neck feathers) */
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const c = new T.Mesh(new T.ConeGeometry(.1, .42, 4), mWhite); c.position.set(Math.sin(a) * .42, .25 + Math.cos(a) * .3 * .6, .85); c.rotation.set(-1.9, 0, 0); c.lookAt(c.position.x * 2, c.position.y * 1.4 - .15, -.4); c.rotateX(Math.PI / 2); eagle.add(c); }
    /* shoulder blobs */
    [-1, 1].forEach(s => { const sh = new T.Mesh(new T.IcosahedronGeometry(.4, 1), mBody); sh.geometry = sh.geometry.clone(); const cc = []; for (let i = 0; i < sh.geometry.attributes.position.count; i++) cc.push(.34, .22, .13); sh.geometry.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); sh.scale.set(1.1, .7, 1.5); sh.position.set(s * .45, .22, .25); eagle.add(sh); });

    /* wings */
    const featherSets = { sec: { base: 0x5a3a22, tip: 0x2a1a10, edge: 0x7b5431 }, cov: { base: 0x7a5232, tip: 0x4b2f1b, edge: 0x9a6c40 }, cov2: { base: 0x8d6339, tip: 0x5f3d22, edge: 0xb08050 }, pri: { base: 0x43291a, tip: 0x150c07, edge: 0x5e3b22 } };
    const wings = [];
    function wing(side) {
      const root = new T.Group(); root.position.set(side * .42, .24, .28); if (side < 0) root.scale.x = -1; eagle.add(root);
      const hand = new T.Group(); hand.position.set(1.78, .04, .26); root.add(hand);
      const n1 = 9;
      for (let i = 0; i < n1; i++) { const t = i / (n1 - 1), x = .05 + t * 1.65, z = x * .14, len = 1.62 - .3 * t, ang = .02 + .12 * t;
        F(featherGeo(len, .4, { ...featherSets.sec, droop: -.05 }), root, x, 0, z, ang, 0, 0);
        F(featherGeo(.82 - .1 * t, .34, { ...featherSets.cov, droop: -.03 }), root, x, .035, z + .38, ang * .8, 0, 0);
        F(featherGeo(.46, .3, { ...featherSets.cov2, droop: -.02 }), root, x, .07, z + .74, ang * .6, 0, 0); }
      const lens = [1.7, 1.92, 2.08, 2.14, 2.06, 1.9, 1.7, 1.46, 1.16];
      for (let i = 0; i < 9; i++) { const t = i / 8, ang = .06 + t * 1.0 + (i > 5 ? .08 : 0), x = i * .07, z = -.0 + t * .1;
        F(featherGeo(lens[i], .36, { ...featherSets.pri, curl: .1 + t * .14 }), hand, x, 0, z, ang, 0, 0);
        F(featherGeo(lens[i] * .46, .32, { ...featherSets.cov, curl: .05 }), hand, x, .035, z + .3, ang * .9, 0, 0);
        if (i < 7) F(featherGeo(.4, .26, { ...featherSets.cov2 }), hand, x, .07, z + .62, ang * .8, 0, 0); }
      wings.push({ root, hand, side }); return root;
    }
    wing(1); wing(-1);

    /* tail */
    const tail = new T.Group(); tail.position.set(0, 0, -1.5); eagle.add(tail);
    const tailMat = { base: 0xf1ece3, tip: 0xc9c1b4, edge: 0xffffff };
    for (let i = 0; i < 9; i++) { const t = i / 8 - .5; F(featherGeo(1.7 - Math.abs(t) * .5, .44, { ...tailMat, droop: -.04 }), tail, t * .3, 0, 0, t * 1.05, 0, 0); }
    for (let i = 0; i < 7; i++) { const t = i / 6 - .5; F(featherGeo(.8, .38, { base: 0xe8e1d6, tip: 0xbdb5a8, edge: 0xffffff }), tail, t * .28, .04, .2, t * .95, 0, 0); }

    /* legs & talons */
    [-1, 1].forEach(s => {
      const leg = new T.Group(); leg.position.set(s * .26, -.38, -.35); leg.rotation.set(.9, 0, 0); eagle.add(leg);
      const th = new T.Mesh(new T.CylinderGeometry(.11, .07, .5, 7), mWhite); th.position.y = -.2; leg.add(th);
      const ft = new T.Mesh(new T.CylinderGeometry(.06, .05, .22, 6), mBeak); ft.position.y = -.5; leg.add(ft);
      for (let k = -1; k <= 1; k++) { const toe = new T.Mesh(new T.ConeGeometry(.04, .24, 5), mBeak); toe.position.set(k * .07, -.62, .1); toe.rotation.set(2.0, 0, -k * .25); leg.add(toe);
        const cl = new T.Mesh(new T.ConeGeometry(.03, .16, 4), mClaw); cl.position.set(k * .09, -.73, .22); cl.rotation.set(2.6, 0, -k * .25); leg.add(cl); }
    });
    return { eagle, head, tail, wings, body };
  }

  function glowTex() { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.25, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); }

  window.KadyEagle = function (canvas, anchor) {
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { canvas.style.display = "none"; return; }
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, 0, 16);
    renderer.setClearColor(0, 0);
    /* lights: warm key + brand-coloured rims */
    scene.add(new T.HemisphereLight(0xbcd4ff, 0x2a2233, .55));
    const key = new T.DirectionalLight(0xfff1dc, 1.1); key.position.set(3, 6, 8); scene.add(key);
    const rimB = new T.PointLight(0x3b9cff, 1.6, 40); rimB.position.set(7, 2, -4); scene.add(rimB);
    const rimV = new T.PointLight(0xa78bfa, 1.4, 40); rimV.position.set(-7, 3, -3); scene.add(rimV);
    const rimT = new T.PointLight(0x2dd4bf, 1.0, 40); rimT.position.set(0, -6, 3); scene.add(rimT);

    const stage = new T.Group(); scene.add(stage);
    const E = build(); const pivot = new T.Group(); pivot.add(E.eagle); stage.add(pivot);
    /* glow + rings + particles */
    const gt = glowTex();
    const mkGlow = (c, s, o) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: gt, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); sp.scale.set(s, s, 1); sp.position.z = -2.5; stage.add(sp); return sp; };
    const gl1 = mkGlow(0x3b9cff, 11, .55), gl2 = mkGlow(0xa78bfa, 7, .4); gl2.position.set(1.5, -.5, -2.6);
    const rings = new T.Group(); stage.add(rings);
    [[4.3, 0x3b9cff, .5], [5.0, 0xa78bfa, .35], [5.8, 0x2dd4bf, .25]].forEach(([r, c, o], i) => { const m = new T.Mesh(new T.TorusGeometry(r, .012, 6, 160), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o })); m.rotation.x = 1.25 + i * .12; m.rotation.y = i * .5; m.position.z = -1.2; rings.add(m); });
    const N = 160, pp = new Float32Array(N * 3), pd = []; for (let i = 0; i < N; i++) { const r = 3.5 + Math.random() * 3.5, a = Math.random() * 6.28, h = (Math.random() - .5) * 5; pd.push({ r, a, h, s: .1 + Math.random() * .25 }); }
    const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pp, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ size: .06, color: 0x9fd0ff, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })); stage.add(pts);

    let W = 0, H = 0, ppu = 1, mx = 0, my = 0, tmx = 0, tmy = 0, vis = true, t0 = performance.now(), last = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function resize() { W = innerWidth; H = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); ppu = H / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z); }
    resize(); addEventListener("resize", resize);
    addEventListener("pointermove", e => { tmx = e.clientX / W * 2 - 1; tmy = e.clientY / H * 2 - 1; }, { passive: true });
    document.addEventListener("visibilitychange", () => { vis = !document.hidden; });

    function frame(now) {
      requestAnimationFrame(frame); if (!vis) return; if (now - last < 15) return; last = now;
      const t = (now - t0) / 1000, dt = .016;
      mx += (tmx - mx) * .06; my += (tmy - my) * .06;
      /* wings: majestic soar + flap */
      const ph = t * 1.7;
      E.wings.forEach(w => {
        const f = Math.sin(ph); w.root.rotation.z = .1 + .3 * f; w.hand.rotation.z = .12 + .28 * Math.sin(ph - .9); w.hand.rotation.y = -.06 * Math.sin(ph - .5); w.root.rotation.y = .03 * f;
      });
      E.tail.rotation.x = .08 + .1 * Math.sin(ph - 1.2); E.tail.rotation.y = mx * -.25;
      E.head.rotation.y = mx * .55; E.head.rotation.x = my * .3 - .05;
      pivot.position.y = Math.sin(ph + 1.2) * .22; pivot.rotation.set(.42 + my * .1 + Math.sin(ph) * .03, -.55 + mx * .5 + Math.sin(t * .35) * .18, -mx * .22 + Math.sin(t * .6) * .04);
      rings.rotation.z = t * .12; rings.rotation.y = t * .07;
      const pa = pg.attributes.position.array; pd.forEach((p, i) => { p.a += p.s * dt; pa[i * 3] = Math.cos(p.a) * p.r; pa[i * 3 + 1] = p.h + Math.sin(t * .6 + i) * .2; pa[i * 3 + 2] = Math.sin(p.a) * p.r * .5 - 1; }); pg.attributes.position.needsUpdate = true;

      /* placement: sit on the hero anchor, then glide to a screen edge as the page scrolls */
      const sy = scrollY, r = anchor && anchor.getBoundingClientRect();
      let cx = W * .72, cy = H * .5, sz = Math.min(W * .5, 620);
      if (r && r.width) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; sz = Math.max(r.width, r.height) * 1.12; }
      const k = sm(clamp(sy / (H * .75), 0, 1));
      const side = Math.sin(sy / 1100), ex = W * (.5 + side * .36), ey = H * (.62 + Math.cos(sy / 800) * .1), es = Math.min(W * .26, 300);
      const px = lerp(cx, ex, k), py = lerp(cy, ey, k), ps = lerp(sz, es, k);
      stage.position.set((px - W / 2) / ppu, -(py - H / 2) / ppu, 0);
      const sc = ps / (8.6 * ppu); stage.scale.setScalar(sc);
      canvas.style.opacity = lerp(1, .55, k);
      pivot.rotation.y += k * (side > 0 ? .5 : -.5);
      renderer.render(scene, cam);
    }
    requestAnimationFrame(frame);
    if (reduce) { /* single calm frame */ }
  };
})();
