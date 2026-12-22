// ===== LIVING 3D MALE PORTRAIT ENGINE =====
// Pixel-aligned Pixar-style 3D CGI head on a 72x72 soft-body wave physics sheet.
// Uses real rendered frames (rest, closed, half, left, right, down) with a custom
// GLSL shader for pixel-exact single-eye winks, real converging cross-eyes,
// 3D studio rim lighting, hair-color cycling, heart-eyes, and elastic expressions.
(() => {
  const BASE = 'assets/portrait/';
  const FILES = {
    rest: 'rest.png',
    closed: 'closed.png',
    half: 'half.png',
    left: 'left.png',
    right: 'right.png',
    down: 'down.png',
    masks: 'masks.png',
  };

  // Measured pixel-exact UV landmarks for our 768x768 transparent portrait
  const LANDMARKS = {
    eyeL: [0.417, 0.430],
    eyeR: [0.587, 0.428],
    browL: [0.415, 0.378],
    browR: [0.585, 0.378],
    nose: [0.500, 0.525],
    mouth: [0.500, 0.595],
    cheekL: [0.380, 0.540],
    cheekR: [0.625, 0.540],
    chin: [0.500, 0.670],
  };

  const HAIR_COLORS = [
    [0.00, 0.00, 0.00, 0.00],      // Natural Dark
    [0.08, 0.72, 0.98, 0.92],      // Cyber Cyan
    [0.64, 0.24, 0.99, 0.92],      // Electric Violet
    [0.92, 0.94, 0.98, 0.90],      // Platinum Silver
    [0.96, 0.56, 0.48, 0.90],      // Rose Gold
  ];
  const HAIR_NAMES = ['Natural', 'Cyber Cyan', 'Electric Violet', 'Platinum', 'Rose Gold'];

  const SHIRT_COLORS = [
    [0.00, 0.00, 0.00, 0.00],      // Matte Charcoal
    [0.14, 0.44, 0.96, 0.92],      // Deep Cobalt
    [0.08, 0.72, 0.50, 0.92],      // Emerald Tech
    [0.82, 0.16, 0.34, 0.92],      // Crimson
    [0.58, 0.66, 0.76, 0.88],      // Slate Ice
  ];
  const SHIRT_NAMES = ['Charcoal', 'Deep Cobalt', 'Emerald Tech', 'Crimson', 'Slate Ice'];

  const OVER = 1.7, N = 72, M = N + 1, SPAN = OVER / N, ORIGIN = 0.5 - OVER / 2;
  const WOBBLE = 2.3 * 2 * Math.PI;
  const REACH = 0.085 / SPAN;
  const C = REACH * WOBBLE;
  const GAMMA = 2 * 0.14 * WOBBLE;
  const NU = 0.2 * C;

  const wrap = document.getElementById('magnetWrap');
  const inner = document.getElementById('magnetInner');
  const fallback = document.getElementById('faceFallback');
  const canvas = document.getElementById('faceGl');
  const fly = document.getElementById('faceFly');
  const hand = document.getElementById('faceHand');
  const hint = document.getElementById('portraitHint');
  const hintLabel = document.getElementById('hintLabel');

  if (!wrap || !canvas || !fallback) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hintDismissed = false;
  function flashHint(text) {
    if (!hint || !hintLabel) return;
    hintLabel.textContent = text;
    hint.classList.remove('hidden');
  }
  function hideHint() {
    if (!hint || hintDismissed) return;
    hintDismissed = true;
    setTimeout(() => hint.classList.add('hidden'), 1400);
  }

  // ---- Graceful DOM/CSS 3D fallback if WebGL or local file:// CORS blocks textures ----
  function startDomFallback() {
    let awake = false;
    let lookKey = 'rest';
    let blinkTimer = 0;
    let nextBlink = performance.now() + 2600;
    const setFrame = k => {
      if (lookKey === k) return;
      lookKey = k;
      fallback.src = BASE + FILES[k];
    };
    setFrame('closed');
    let px = 0, py = 0, tx = 0, ty = 0;

    function wake() {
      if (awake) return;
      awake = true;
      setFrame('half');
      setTimeout(() => setFrame('rest'), 120);
      hideHint();
    }

    addEventListener('pointermove', e => {
      wake();
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5);
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5);
      tx = Math.max(-1, Math.min(1, nx));
      ty = Math.max(-1, Math.min(1, ny));
      if (blinkTimer <= 0) {
        if (Math.abs(tx) > 0.28 && Math.abs(tx) > Math.abs(ty) * 0.85) setFrame(tx < 0 ? 'left' : 'right');
        else if (ty > 0.34) setFrame('down');
        else setFrame('rest');
      }
    });
    addEventListener('scroll', () => {
      wake();
      if (blinkTimer <= 0) setFrame('down');
    }, { passive: true });
    wrap.addEventListener('pointerdown', () => {
      wake();
      inner.style.transition = 'transform 0.14s ease';
      inner.style.transform = 'scale(0.96, 1.04)';
      setFrame('closed');
      setTimeout(() => {
        inner.style.transition = 'transform 0.45s cubic-bezier(.34,1.56,.64,1)';
        inner.style.transform = '';
        setFrame('rest');
      }, 220);
    });

    const tick = now => {
      requestAnimationFrame(tick);
      px += (tx - px) * 0.08;
      py += (ty - py) * 0.08;
      wrap.style.transform = `translate(-50%, -50%) perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 6}deg)`;
      if (awake && now > nextBlink && blinkTimer <= 0) {
        blinkTimer = now + 170;
        setFrame('half');
        setTimeout(() => setFrame('closed'), 55);
        setTimeout(() => setFrame('half'), 120);
        setTimeout(() => { setFrame('rest'); blinkTimer = 0; }, 175);
        nextBlink = now + 2600 + Math.random() * 2800;
      }
    };
    requestAnimationFrame(tick);
  }

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) {
    startDomFallback();
    return;
  }

  // ---- Shaders ----
  const VS = `
    attribute vec2 a, d;
    attribute float s;
    varying vec2 vUv;
    varying float vS;
    uniform vec2 lean;
    uniform float overS;
    void main() {
      vUv = a;
      vS = s;
      vec2 p = a + d + lean;
      gl_Position = vec4(vec2(p.x - 0.5, 0.5 - p.y) * 2.0 / overS, 0.0, 1.0);
    }
  `;

  const FS = `
    precision highp float;
    varying vec2 vUv;
    varying float vS;
    uniform sampler2D faceA, faceB, texClosed, texLeft, texRight, texRest, texMasks;
    uniform float fade, time;
    uniform float winkL, winkR, crossEye, heartEyes, blush, sickAmt, angryAmt;
    uniform float cryAmt, shockAmt, puffAmt, laughAmt, kissAmt, eyeUpShift;
    uniform vec4 hairTint, shirtTint;
    uniform vec2 cursorDir;

    float sdHeart(vec2 p) {
      p.x = abs(p.x);
      if (p.y + p.x > 1.0)
        return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - 0.35355;
      return sqrt(min(
        dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)),
        dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0))
      )) * sign(p.x - p.y);
    }

    vec2 deformUv(vec2 uv) {
      // Micro vertical iris tracking when looking UP
      if (eyeUpShift > 0.001) {
        vec2 eL = (uv - vec2(0.417, 0.430)) / vec2(0.050, 0.026);
        vec2 eR = (uv - vec2(0.587, 0.428)) / vec2(0.050, 0.026);
        float mE = exp(-dot(eL, eL) * 1.6) + exp(-dot(eR, eR) * 1.6);
        uv.y += eyeUpShift * 0.009 * mE;
      }
      // Cheek puff inflation
      if (puffAmt > 0.001) {
        vec2 cL = uv - vec2(0.382, 0.545);
        vec2 cR = uv - vec2(0.622, 0.545);
        float wL = exp(-dot(cL, cL) / 0.0072);
        float wR = exp(-dot(cR, cR) / 0.0072);
        uv -= cL * wL * puffAmt * 0.24;
        uv -= cR * wR * puffAmt * 0.24;
        // Pinch lips slightly
        vec2 m = uv - vec2(0.500, 0.595);
        float wm = exp(-dot(m, m) / 0.0028);
        uv += vec2(m.x * 0.16, m.y * 0.28) * wm * puffAmt;
      }
      // Angry furrowed brow warp
      if (angryAmt > 0.001) {
        vec2 bL = uv - vec2(0.435, 0.378);
        vec2 bR = uv - vec2(0.565, 0.378);
        float wBL = exp(-dot(bL, bL) / 0.0042);
        float wBR = exp(-dot(bR, bR) / 0.0042);
        uv.y -= (wBL + wBR) * angryAmt * 0.018;
        uv.x += (wBL * -0.010 + wBR * 0.010) * angryAmt;
        // Slight frown curve
        vec2 m = uv - vec2(0.500, 0.602);
        float wm = exp(-dot(m, m) / 0.0038);
        uv.y -= (0.015 - abs(m.x) * 0.24) * wm * angryAmt;
      }
      // Shocked surprise open gasp & brow raise
      if (shockAmt > 0.001) {
        vec2 bL = uv - vec2(0.415, 0.375);
        vec2 bR = uv - vec2(0.585, 0.375);
        float wb = exp(-dot(bL, bL) / 0.0048) + exp(-dot(bR, bR) / 0.0048);
        uv.y += wb * shockAmt * 0.020;
        vec2 m = (uv - vec2(0.500, 0.596)) / vec2(0.055, 0.030);
        float wm = exp(-dot(m, m) * 0.85);
        uv.y -= m.y * wm * shockAmt * 0.018;
      }
      // Laugh cheek lift & wider grin
      if (laughAmt > 0.001) {
        vec2 m = (uv - vec2(0.500, 0.595)) / vec2(0.088, 0.038);
        float wm = exp(-dot(m, m) * 0.85);
        uv.x -= m.x * wm * laughAmt * 0.018;
        uv.y += abs(m.x) * wm * laughAmt * 0.010;
      }
      // Kissy lips pucker
      if (kissAmt > 0.001) {
        vec2 m = uv - vec2(0.500, 0.595);
        float wm = exp(-dot(m, m) / 0.0032);
        uv.x += m.x * wm * kissAmt * 0.28;
        uv.y += m.y * wm * kissAmt * 0.14;
      }
      return uv;
    }

    void main() {
      if (vUv.x < 0.0 || vUv.y < 0.0 || vUv.x > 1.0 || vUv.y > 1.0) {
        gl_FragColor = vec4(0.0);
        return;
      }
      vec2 uv = deformUv(vUv);
      vec4 c = mix(texture2D(faceA, uv), texture2D(faceB, uv), fade);

      // Pixel-aligned single-eye winks using the real closed.png eyelids!
      if (winkL > 0.001) {
        vec2 dL = (vUv - vec2(0.417, 0.430)) / vec2(0.072, 0.044);
        float mL = smoothstep(1.18, 0.58, dot(dL, dL));
        c = mix(c, texture2D(texClosed, uv), mL * winkL);
      }
      if (winkR > 0.001) {
        vec2 dR = (vUv - vec2(0.587, 0.428)) / vec2(0.072, 0.044);
        float mR = smoothstep(1.18, 0.58, dot(dR, dR));
        c = mix(c, texture2D(texClosed, uv), mR * winkR);
      }

      // Real 3D converging cross-eye! Left eye looks right, Right eye looks left.
      if (crossEye > 0.001) {
        vec2 dL = (vUv - vec2(0.417, 0.430)) / vec2(0.068, 0.040);
        float mL = smoothstep(1.1, 0.52, dot(dL, dL));
        vec2 dR = (vUv - vec2(0.587, 0.428)) / vec2(0.068, 0.040);
        float mR = smoothstep(1.1, 0.52, dot(dR, dR));
        c = mix(c, texture2D(texRight, uv), mL * crossEye);
        c = mix(c, texture2D(texLeft, uv), mR * crossEye);
      }

      if (c.a < 0.004) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec3 col = c.rgb / max(c.a, 0.001);

      // High-precision strand-detailed hair & knit-detailed t-shirt recoloring
      vec3 maskSample = texture2D(texMasks, uv).rgb;
      float detailHp = maskSample.b; // high-pass luminance detail centered at 0.5
      float dBoost = 0.70 + detailHp * 0.62;
      float lum = dot(col, vec3(0.299, 0.587, 0.114));

      if (hairTint.a > 0.001) {
        float hMask = maskSample.r * hairTint.a;
        // Preserve deep dark root shadows & individual strand separation
        float shade = pow(min(1.0, lum * 2.95), 1.28) * dBoost;
        // Realistic glossy specular sheen on bright hair curl ridges
        float spec = pow(max(0.0, lum - 0.13) * 3.8, 2.1) * 0.42;
        vec3 specTint = mix(hairTint.rgb, vec3(1.0), 0.72);
        vec3 dyedHair = hairTint.rgb * shade + specTint * spec;
        col = mix(col, min(dyedHair, vec3(1.0)), clamp(hMask, 0.0, 0.94));
      }

      if (shirtTint.a > 0.001) {
        float sMask = maskSample.g * shirtTint.a;
        // Preserve ribbed collar stitching, shoulder folds & neck cast shadow
        float sShade = pow(min(1.0, lum * 3.45), 1.15) * (0.76 + detailHp * 0.48);
        // Subtle matte cotton grazing sheen following cursor studio light
        float fabricRim = pow(max(0.0, lum - 0.09) * 2.8, 1.8) * 0.12;
        vec3 dyedShirt = shirtTint.rgb * sShade + vec3(fabricRim);
        col = mix(col, min(dyedShirt, vec3(1.0)), clamp(sMask, 0.0, 0.94));
      }

      // Glossy 3D heart-eyes when hovering Contact Me!
      if (heartEyes > 0.001) {
        float pulse = 1.0 + sin(time * 9.0) * 0.09;
        vec2 hL = (vUv - vec2(0.420, 0.426)) / (0.036 * pulse);
        vec2 hR = (vUv - vec2(0.584, 0.425)) / (0.036 * pulse);
        hL.y = -hL.y + 0.42;
        hR.y = -hR.y + 0.42;
        float d1 = sdHeart(hL);
        float d2 = sdHeart(hR);
        float hm = max(smoothstep(0.09, -0.05, d1), smoothstep(0.09, -0.05, d2));
        float glow = max(exp(-max(d1, 0.0) * 6.5), exp(-max(d2, 0.0) * 6.5));
        // Crisp glossy highlight dot on upper left lobe
        float spec = max(
          smoothstep(0.28, 0.05, length(hL - vec2(-0.22, 0.72))),
          smoothstep(0.28, 0.05, length(hR - vec2(-0.22, 0.72)))
        );
        vec3 hCol = mix(vec3(0.95, 0.12, 0.46), vec3(1.0, 0.56, 0.74), spec);
        col = mix(col, hCol, hm * heartEyes * 0.95);
        col += vec3(0.98, 0.25, 0.55) * glow * heartEyes * 0.22;
      }

      // Warm rosy cheek blush (kiss, puff, heart-eyes, laugh)
      float blushTotal = max(blush, heartEyes * 0.65);
      if (blushTotal > 0.001) {
        float bL = exp(-dot(vUv - vec2(0.382, 0.532), vUv - vec2(0.382, 0.532)) / 0.0046);
        float bR = exp(-dot(vUv - vec2(0.620, 0.530), vUv - vec2(0.620, 0.530)) / 0.0046);
        col = mix(col, col * vec3(1.12, 0.80, 0.80) + vec3(0.22, 0.02, 0.05), (bL + bR) * blushTotal * 0.55);
      }

      // Subtle angry flush
      if (angryAmt > 0.001) {
        float topFace = smoothstep(0.55, 0.26, vUv.y);
        col = mix(col, col * vec3(1.14, 0.84, 0.78), topFace * angryAmt * 0.45);
      }

      // Nausea green tint when shaken too fast
      if (sickAmt > 0.001) {
        col = mix(col, col * vec3(0.76, 1.12, 0.72), sickAmt * 0.62);
      }

      // Glossy teardrop shimmer when crying after 8 pulls
      if (cryAmt > 0.001) {
        float dropY = fract(time * 0.85) * 0.14;
        float tL = smoothstep(0.015, 0.004, length((vUv - vec2(0.415, 0.460 + dropY)) * vec2(1.4, 0.9)));
        float tR = smoothstep(0.015, 0.004, length((vUv - vec2(0.585, 0.458 + fract(time * 0.85 + 0.45) * 0.14)) * vec2(1.4, 0.9)));
        col = mix(col, vec3(0.76, 0.92, 1.0), (tL + tR) * cryAmt * 0.85);
      }

      // Dynamic 3D studio rim light subtly tracking pointer angle
      float edgeGlow = smoothstep(0.32, 0.88, c.a) * (1.0 - smoothstep(0.88, 1.0, c.a));
      vec2 radial = normalize(vUv - vec2(0.5, 0.46) + vec2(0.0001));
      float dirHit = max(0.0, dot(radial, normalize(cursorDir + vec2(0.0001, -0.5))));
      col += vec3(0.73, 0.80, 0.85) * edgeGlow * dirHit * 0.28;

      // Apply soft-body wave curvature shading
      col *= vS;

      gl_FragColor = vec4(col * c.a, c.a);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('LivingPortrait shader:', gl.getShaderInfoLog(s));
    }
    return s;
  }

  const pr = gl.createProgram();
  gl.attachShader(pr, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  gl.useProgram(pr);

  const U = {};
  for (const n of [
    'overS', 'lean', 'fade', 'time', 'winkL', 'winkR', 'crossEye',
    'heartEyes', 'blush', 'sickAmt', 'angryAmt', 'cryAmt', 'shockAmt',
    'puffAmt', 'laughAmt', 'kissAmt', 'eyeUpShift', 'hairTint', 'shirtTint', 'cursorDir',
    'faceA', 'faceB', 'texClosed', 'texLeft', 'texRight', 'texRest', 'texMasks'
  ]) {
    U[n] = gl.getUniformLocation(pr, n);
  }
  gl.uniform1f(U.overS, OVER);
  gl.uniform1i(U.faceA, 0);
  gl.uniform1i(U.faceB, 1);
  gl.uniform1i(U.texClosed, 2);
  gl.uniform1i(U.texLeft, 3);
  gl.uniform1i(U.texRight, 4);
  gl.uniform1i(U.texRest, 5);
  gl.uniform1i(U.texMasks, 6);

  // ---- Soft-body 72x72 sheet ----
  const count = M * M;
  const ux = new Float32Array(count), uy = new Float32Array(count);
  const vx = new Float32Array(count), vy = new Float32Array(count);
  const rest = new Float32Array(count * 2);
  const dyn = new Float32Array(count * 3);
  const sx = new Float32Array(count), sy = new Float32Array(count);
  const restX = new Float32Array(count), restY = new Float32Array(count);

  for (let j = 0, k = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      rest[k] = ORIGIN + i * SPAN;
      rest[k + 1] = ORIGIN + j * SPAN;
      restX[j * M + i] = rest[k];
      restY[j * M + i] = rest[k + 1];
      k += 2;
    }
  }
  const idx = new Uint16Array(N * N * 6);
  for (let j = 0, k = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * M + i, b = a + 1, c = a + M, d = c + 1;
      idx[k++] = a; idx[k++] = c; idx[k++] = b;
      idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
  const aa = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(aa);
  gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);

  const dynBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const ad = gl.getAttribLocation(pr, 'd');
  const as = gl.getAttribLocation(pr, 's');
  gl.enableVertexAttribArray(ad);
  gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(as);
  gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // ---- Grab & anti-fold untangle ----
  let brush = null;
  function takeHold(u, v, radius = 0.22) {
    const list = [];
    for (let k = 0; k < count; k++) {
      const dx = rest[k * 2] + ux[k] - u;
      const dy = rest[k * 2 + 1] + uy[k] - v;
      const w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      if (w > 0.02) list.push([k, w, ux[k], uy[k]]);
    }
    brush = { u, v, list, px: 0, py: 0 };
  }

  const GAP = SPAN * 0.34;
  const lineA = new Float32Array(M), lineB = new Float32Array(M), lineP = new Float32Array(M);
  function order(start, stride, field, base) {
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      lineP[i] = base[k] + field[k];
    }
    lineA[0] = lineP[0];
    for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
    lineB[N] = lineP[N];
    for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      field[k] = (lineA[i] + lineB[i]) / 2 - base[k];
    }
  }
  function untangle() {
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
      for (let i = 0; i < M; i++) order(i, M, sy, restY);
    }
  }

  const H = 1 / 240;
  let simLeft = 0;
  function step(dt) {
    const c2 = C * C, wo2 = WOBBLE * WOBBLE;
    for (let j = 1; j < N; j++) {
      for (let i = 1; i < N; i++) {
        const k = j * M + i, l = k - 1, r = k + 1, t = k - M, b = k + M;
        const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k];
        const ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
        const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k];
        const lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
        vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
        vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
      }
    }
    if (brush) {
      for (const [k, w, u0, v0] of brush.list) {
        const K = 3000 * w, D = 90 * w;
        vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
        vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
      }
    }
    for (let k = 0; k < count; k++) {
      ux[k] += vx[k] * dt;
      uy[k] += vy[k] * dt;
    }
  }

  function poke(u, v, dx, dy, radius = 0.09) {
    for (let k = 0; k < count; k++) {
      const ax = rest[k * 2] - u, ay = rest[k * 2 + 1] - v;
      const w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
      vx[k] += dx * w;
      vy[k] += dy * w;
    }
  }

  // ---- Texture loader ----
  const tex = {};
  let alphaMap = null;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  function upload(name, img) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    tex[name] = t;
  }
  function loadImg(name) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = BASE + FILES[name];
    });
  }
  function buildHitMap(img) {
    const a = document.createElement('canvas');
    a.width = a.height = 128;
    const ac = a.getContext('2d', { willReadFrequently: true });
    ac.drawImage(img, 0, 0, 128, 128);
    alphaMap = ac.getImageData(0, 0, 128, 128).data;
  }

  // ---- Zones tuned to exact measured UV coordinates ----
  function zoneAt(u, v) {
    if (v > 0.72) return 'shirt';
    const a = (u - 0.502) / 0.215, b = (v - 0.455) / 0.30;
    if (a * a + b * b > 1 || v < 0.30) return 'hair';
    if (v < 0.388) return 'brow';
    if (Math.abs(v - 0.430) < 0.044 && u > 0.35 && u < 0.48) return 'eyeL';
    if (Math.abs(v - 0.428) < 0.044 && u > 0.52 && u < 0.65) return 'eyeR';
    if (Math.abs(u - 0.500) < 0.056 && v < 0.56) return 'nose';
    if (v >= 0.56 && v < 0.645 && Math.abs(u - 0.500) < 0.095) return 'mouth';
    return v >= 0.645 ? 'chin' : 'cheek';
  }

  // ---- State ----
  let ready = false, tStart = 0, last = performance.now();
  let pu = 0.5, pv = 0.46, onHead = false, zone = null, zoneSince = 0;
  let lastInput = -1e9, awake = false, pressed = false, downAt = 0, downU = 0, downV = 0;
  let lastX = 0, lastY = 0, speed = 0, shake = 0;
  let mood = null, moodUntil = 0, pulls = [], lookAt = null;
  let act = null, actI = 0, actT = 0, rotation = [], nextIdle = 30000;
  let faceA = 'closed', faceB = 'closed', fadeT = 0, fadeMs = 1;
  let nextBlink = 0, blinkStep = -1, blinkT = 0;
  let leanX = 0, leanY = 0, lvX = 0, lvY = 0, wantLean = [0, 0];
  let hairI = 0, shirtI = 0;
  let lastScroll = scrollY, scrollUntil = 0;
  let flyPos = [1.4, 0], handHeld = false, handGrip = false;
  let handFrom = [1.4, 0.9], handTo = [1.4, 0.9];
  let flyFrom = [1.4, 0], flyTo = [1.4, 0];
  let moveT = 0, moveMs = 1;
  let wantEyes = null, visible = true;

  // Smooth shader expression weights
  const E = {
    winkL: 0, winkR: 0, crossEye: 0, heartEyes: 0, blush: 0,
    sickAmt: 0, angryAmt: 0, cryAmt: 0, shockAmt: 0, puffAmt: 0,
    laughAmt: 0, kissAmt: 0, eyeUpShift: 0,
    hr: 0, hg: 0, hb: 0, ha: 0,
    sr: 0, sg: 0, sb: 0, sa: 0,
  };

  function show(name, ms, now) {
    if (!tex[name] || name === faceB) return;
    faceA = (now - fadeT) / fadeMs > 0.5 ? faceB : faceA;
    faceB = name;
    fadeT = now;
    fadeMs = Math.min(70, Math.max(1, ms));
  }

  const place = (el, u, v) => {
    el.style.left = ((u - 0.5) * 100 + 50) + '%';
    el.style.top = ((v - 0.5) * 100 + 50) + '%';
  };
  const moveHand = (u, v, ms) => now => { handFrom = handTo; handTo = [u, v]; moveT = now; moveMs = ms; };
  const moveFly = (u, v, ms) => now => { flyFrom = flyTo; flyTo = [u, v]; moveT = now; moveMs = ms; };

  function flyAct() {
    flyTo = [1.35, 0.04];
    fly.style.opacity = 1;
    lookAt = () => flyPos;
    const hop = (u, v, ms) => ({ f: 'rest', ms, call: moveFly(u, v, ms * 0.9) });
    return [
      hop(0.92, 0.22, 620), hop(0.10, 0.32, 680), hop(0.90, 0.62, 620),
      hop(0.18, 0.60, 580), hop(LANDMARKS.nose[0], LANDMARKS.nose[1], 520),
      { f: 'rest', ms: 900, m: 'cross', jolt: [0.5, 0.52, 0, 0.32, 0.06] },
      { f: 'rest', ms: 340, m: 'puff', call: moveFly(0.5, 0.30, 260) },
      { f: 'rest', ms: 460, call: moveFly(LANDMARKS.nose[0], LANDMARKS.nose[1], 320) },
      { f: 'rest', ms: 560, m: 'cross', jolt: [0.5, 0.52, 0, 0.32, 0.06] },
      { f: 'rest', ms: 620, m: 'puff', call: moveFly(1.5, -0.35, 600), jolt: [0.5, 0.58, 0, -0.7, 0.2] },
      { f: 'rest', ms: 600, m: 'winkL' },
    ];
  }

  function tugAct() {
    handTo = [1.3, 0.86];
    hand.style.opacity = 1;
    hand.classList.remove('shut');
    const g = (u, v, ms, m, grip) => ({
      f: 'rest', ms, m,
      call: now => { moveHand(u, v, ms * 0.8)(now); handGrip = grip; }
    });
    return [
      g(LANDMARKS.cheekR[0], LANDMARKS.cheekR[1], 760, null, false),
      g(LANDMARKS.cheekR[0], LANDMARKS.cheekR[1], 240, 'shock', 'on'),
      g(0.92, 0.48, 580, 'shock', 'pull'),
      g(0.84, 0.54, 240, 'angry', 'pull'),
      g(0.95, 0.46, 240, 'shock', 'pull'),
      g(0.86, 0.50, 260, 'angry', 'pull'),
      g(1.4, 0.22, 950, 'laugh', 'off'),
      { f: 'rest', ms: 620, m: 'angry' },
    ];
  }

  const ACTS = {
    shifty: [
      { f: 'left', ms: 540 }, { f: 'right', ms: 600 },
      { f: 'left', ms: 420 }, { f: 'rest', ms: 260 },
    ],
    sneeze: [
      { f: 'half', ms: 340, m: 'puff' },
      { f: 'closed', ms: 460, m: 'angry' },
      { f: 'closed', ms: 280, jolt: [0.5, 0.58, 0, 1.55, 0.34], lean: [0, 0.032] },
      { f: 'half', ms: 520, m: 'shock' },
      { f: 'rest', ms: 550, m: 'laugh' },
    ],
    doze: [
      { f: 'half', ms: 700, lean: [0.008, 0.008] },
      { f: 'closed', ms: 600, lean: [0.015, 0.018] },
      { f: 'half', ms: 340 },
      { f: 'closed', ms: 2600, lean: [0.025, 0.028] },
      { f: 'rest', ms: 650, m: 'shock', jolt: [0.5, 0.5, 0, -0.9, 0.3] },
    ],
    hair: [
      { f: 'rest', ms: 900, call: () => { hairI = 1; } },
      { f: 'rest', ms: 900, call: () => { hairI = 2; } },
      { f: 'rest', ms: 900, call: () => { hairI = 3; } },
      { f: 'rest', ms: 400, call: () => { hairI = 0; } },
    ],
    love: [{ f: 'rest', ms: 1200, m: 'hearts' }, { f: 'rest', ms: 620, m: 'winkR' }],
    cross: [{ f: 'rest', ms: 900, m: 'cross' }, { f: 'rest', ms: 700, m: 'puff' }, { f: 'rest', ms: 650, m: 'laugh' }],
    fly: 'fly',
    tug: 'tug',
  };
  const ROTATION = ['shifty', 'fly', 'sneeze', 'hair', 'tug', 'cross', 'doze', 'love'];

  function endAct() {
    act = null;
    fly.style.opacity = 0;
    hand.style.opacity = 0;
    lookAt = null;
    wantEyes = null;
    wantLean = [0, 0];
    if (handHeld) {
      handHeld = false;
      brush = null;
      handGrip = false;
      hand.classList.remove('shut');
    }
  }
  function advance(now) {
    actI++;
    if (!act || actI >= act.length) { endAct(); return; }
    const s = act[actI];
    actT = now;
    wantEyes = s.f || null;
    wantLean = s.lean || [0, 0];
    if (s.jolt) poke(...s.jolt);
    if (s.call) s.call(now);
  }
  function startAct(name, now) {
    endAct();
    const a = ACTS[name];
    act = a === 'fly' ? flyAct() : a === 'tug' ? tugAct() : a;
    actI = -1;
    advance(now);
  }

  // ---- Input ----
  const toUv = (x, y) => {
    const r = canvas.getBoundingClientRect();
    return [((x - r.left) / r.width - 0.5) * OVER + 0.5, ((y - r.top) / r.height - 0.5) * OVER + 0.5];
  };
  const solid = (u, v) => alphaMap && u >= 0 && v >= 0 && u < 1 && v < 1 && alphaMap[((v * 128 | 0) * 128 + (u * 128 | 0)) * 4 + 3] > 40;

  function wake(now) {
    lastInput = now;
    if (!awake) {
      awake = true;
      nextBlink = now + 1800;
      show('half', 90, now);
      setTimeout(() => awake && show('rest', 100, performance.now()), 120);
      hideHint();
    }
    nextIdle = 30000 + Math.random() * 15000;
  }

  addEventListener('pointermove', e => {
    const now = performance.now();
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    [pu, pv] = toUv(e.clientX, e.clientY);
    speed += Math.hypot(dx, dy) * 0.004;
    wake(now);
    if (act && !pressed) endAct();
    onHead = solid(pu, pv);
    const z = onHead ? zoneAt(pu, pv) : null;
    if (z !== zone) { zone = z; zoneSince = now; }
    wrap.style.cursor = pressed ? 'grabbing' : onHead ? 'grab' : '';
    if (onHead && !pressed) poke(pu, pv, dx * 0.00038, dy * 0.00038, 0.07);
    if (pressed && brush) {
      let px = pu - brush.u, py = pv - brush.v;
      const L = Math.hypot(px, py), lim = 0.24;
      if (L > 0) {
        const k = lim * (1 - Math.exp(-L / lim)) / L;
        px *= k; py *= k;
      }
      brush.px = px; brush.py = py;
    }
  });

  wrap.addEventListener('pointerdown', e => {
    const now = performance.now();
    const [u, v] = toUv(e.clientX, e.clientY);
    if (!solid(u, v)) return;
    wake(now);
    endAct();
    pressed = true;
    downAt = now; downU = u; downV = v;
    takeHold(u, v);
    mood = null;
    wrap.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  function release() {
    if (!pressed) return;
    const now = performance.now();
    const L = Math.hypot(brush.px, brush.py);
    const z = zoneAt(downU, downV);
    const held = now - downAt;
    pressed = false;
    brush = null;
    wrap.style.cursor = onHead ? 'grab' : '';
    pulls = pulls.filter(t => now - t < 14000);

    if (L < 0.03 && held < 380) {
      if (z === 'hair') {
        hairI = (hairI + 1) % HAIR_COLORS.length;
        // Gently coordinate tee when cycling hair so the whole look feels cohesive
        shirtI = hairI;
        flashHint('Hair: ' + HAIR_NAMES[hairI] + ' · Tee: ' + SHIRT_NAMES[shirtI]);
        setTimeout(() => hint && hint.classList.add('hidden'), 1800);
        poke(downU, downV, 0, -0.55, 0.14);
      } else if (z === 'shirt') {
        shirtI = (shirtI + 1) % SHIRT_COLORS.length;
        flashHint('Tee: ' + SHIRT_NAMES[shirtI]);
        setTimeout(() => hint && hint.classList.add('hidden'), 1600);
        poke(downU, downV, 0, 0.42, 0.16);
      } else if (z === 'nose') {
        startAct('sneeze', now);
      } else if (z === 'brow') {
        mood = 'angry'; moodUntil = now + 1300;
        poke(downU, downV, 0, 0.55, 0.08);
      } else if (z === 'eyeL' || z === 'eyeR') {
        mood = 'ouch'; moodUntil = now + 700;
        poke(downU, downV, 0, 0.45, 0.06);
      } else if (z === 'mouth') {
        mood = 'kiss'; moodUntil = now + 1200;
        poke(downU, downV, 0, -0.35, 0.07);
      } else if (z === 'cheek') {
        mood = 'puff'; moodUntil = now + 1200;
        poke(downU, downV, 0, 0.4, 0.11);
      } else {
        mood = 'laugh'; moodUntil = now + 1250;
        poke(downU, downV, 0, -0.5, 0.12);
      }
      return;
    }

    pulls.push(now);
    const n = pulls.length;
    if (n >= 8) mood = 'cry';
    else if (n >= 5) mood = 'angry';
    else if (L > 0.18) mood = 'shock';
    else mood = 'laugh';
    moodUntil = now + (n >= 5 ? 2500 : 850 + L * 2200);
  }
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('pointerleave', () => { zone = null; });

  // Contact Me button hover -> Heart Eyes! Leave -> Happy Laugh/Grin
  document.querySelectorAll('.contact-btn').forEach(b => {
    b.addEventListener('pointerenter', () => { mood = 'hearts'; moodUntil = performance.now() + 1e7; });
    b.addEventListener('pointerleave', () => { mood = 'laugh'; moodUntil = performance.now() + 750; });
  });

  addEventListener('scroll', () => {
    const n = performance.now();
    if (Math.abs(scrollY - lastScroll) > 2) {
      scrollUntil = n + 520;
      lastScroll = scrollY;
    }
    wake(n);
  }, { passive: true });

  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
  new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const b = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(b.width * dpr));
    canvas.height = Math.max(1, Math.round(b.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }).observe(canvas);

  // ---- Render Loop ----
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (!ready || !visible) return;
    const f = r => 1 - Math.exp(-dt * r);

    speed *= Math.exp(-dt * 6);
    shake += ((speed > 1.5 ? 1 : 0) - shake) * f(speed > 1.5 ? 1.2 : 0.9);

    // Idle acts after 30–45s inactivity
    if (act) {
      if (now - actT > act[actI].ms) advance(now);
    } else if (!reduced && !pressed && tStart && now - Math.max(lastInput, tStart) > nextIdle) {
      if (!rotation.length) rotation = [...ROTATION];
      startAct(rotation.shift(), now);
      lastInput = now;
      nextIdle = 30000 + Math.random() * 15000;
      if (!awake) wake(now);
    }

    // Props
    const mk = Math.min(1, (now - moveT) / moveMs);
    const me = mk * mk * (3 - 2 * mk);
    flyPos = [
      flyFrom[0] + (flyTo[0] - flyFrom[0]) * me + Math.sin(now * 0.02) * 0.012 * (mk >= 1 ? 0.15 : 1),
      flyFrom[1] + (flyTo[1] - flyFrom[1]) * me + Math.cos(now * 0.027) * 0.012 * (mk >= 1 ? 0.15 : 1),
    ];
    place(fly, flyPos[0], flyPos[1]);
    const hp = [
      handFrom[0] + (handTo[0] - handFrom[0]) * me,
      handFrom[1] + (handTo[1] - handFrom[1]) * me,
    ];
    place(hand, hp[0], hp[1]);
    if (handGrip === 'on' && !handHeld) {
      takeHold(hp[0], hp[1], 0.22);
      handHeld = true;
      hand.classList.add('shut');
      handGrip = 'pull';
    }
    if (handHeld && brush) {
      brush.px = hp[0] - brush.u;
      brush.py = hp[1] - brush.v;
    }
    if (handGrip === 'off' && handHeld) {
      handHeld = false;
      brush = null;
      hand.classList.remove('shut');
      handGrip = false;
    }

    // Decide active mood/reaction
    let activeMood = null;
    const pull = brush ? Math.hypot(brush.px, brush.py) : 0;
    if (act && act[actI]) activeMood = act[actI].m || null;
    else if (pressed) activeMood = pull > 0.16 ? 'angry' : pull > 0.03 ? 'shock' : null;
    else if (mood && now < moodUntil) activeMood = mood;
    else if (shake > 0.55) {
      activeMood = shake > 0.88 ? 'sick' : 'wind';
      if (activeMood === 'wind') poke(0.5, 0.26, Math.sin(now * 0.04) * 0.28, 0, 0.22);
    } else if (zone && now - zoneSince > 80) {
      if (zone === 'eyeL') activeMood = 'winkL';
      else if (zone === 'eyeR') activeMood = 'winkR';
      else if (zone === 'nose') activeMood = 'cross';
      else if (zone === 'mouth') activeMood = 'kiss';
    }

    // Base frame selection (real 3D gaze & blink frames!)
    let wantEyeUp = 0;
    if (!awake) {
      show('closed', 140, now);
    } else if (activeMood === 'ouch') {
      show('closed', 35, now);
    } else if (wantEyes) {
      show(wantEyes, 60, now);
    } else if (blinkStep >= 0) {
      const s = (now - blinkT) / 62 | 0;
      if (s !== blinkStep) {
        blinkStep = s;
        if (s === 0) show('half', 20, now);
        else if (s === 1) show('closed', 20, now);
        else if (s === 2) show('half', 20, now);
        else blinkStep = -1;
      }
    } else {
      let tx, ty;
      if (lookAt) {
        const p = lookAt();
        tx = p[0] - 0.5; ty = p[1] - 0.43;
      } else if (now < scrollUntil) {
        tx = 0; ty = 0.8;
      } else {
        tx = pu - 0.5; ty = pv - 0.43;
      }
      if (ty < -0.14) wantEyeUp = Math.min(1, (-ty - 0.14) * 2.4);
      if (Math.hypot(tx, ty) < 0.15) show('rest', 60, now);
      else if (Math.abs(tx) > Math.abs(ty) * 0.82) show(tx < 0 ? 'left' : 'right', 60, now);
      else if (ty > 0.18) show('down', 60, now);
      else show('rest', 60, now);

      if (now > nextBlink && !activeMood) {
        blinkStep = 0; blinkT = now;
        show('half', 20, now);
        nextBlink = now + 2200 + Math.random() * 3400;
      }
    }

    // Smooth expression weight transitions
    const sF = f(14);
    E.winkL += ((activeMood === 'winkL' ? 1 : 0) - E.winkL) * sF;
    E.winkR += ((activeMood === 'winkR' ? 1 : 0) - E.winkR) * sF;
    E.crossEye += ((activeMood === 'cross' ? 1 : 0) - E.crossEye) * sF;
    E.heartEyes += ((activeMood === 'hearts' ? 1 : 0) - E.heartEyes) * sF;
    E.angryAmt += ((activeMood === 'angry' ? 1 : 0) - E.angryAmt) * sF;
    E.shockAmt += ((activeMood === 'shock' ? 1 : 0) - E.shockAmt) * sF;
    E.puffAmt += ((activeMood === 'puff' ? 1 : 0) - E.puffAmt) * sF;
    E.laughAmt += ((activeMood === 'laugh' ? 1 : 0) - E.laughAmt) * sF;
    E.kissAmt += ((activeMood === 'kiss' ? 1 : 0) - E.kissAmt) * sF;
    E.cryAmt += ((activeMood === 'cry' ? 1 : 0) - E.cryAmt) * sF;
    E.sickAmt += ((activeMood === 'sick' ? 1 : 0) - E.sickAmt) * f(6);
    const wantBlush = (activeMood === 'kiss' || activeMood === 'puff' || activeMood === 'laugh') ? 0.65 : 0;
    E.blush += (wantBlush - E.blush) * f(8);
    E.eyeUpShift += (wantEyeUp - E.eyeUpShift) * f(12);

    const hc = HAIR_COLORS[hairI];
    E.hr += (hc[0] - E.hr) * f(7);
    E.hg += (hc[1] - E.hg) * f(7);
    E.hb += (hc[2] - E.hb) * f(7);
    E.ha += (hc[3] - E.ha) * f(7);

    const sc = SHIRT_COLORS[shirtI];
    E.sr += (sc[0] - E.sr) * f(7);
    E.sg += (sc[1] - E.sg) * f(7);
    E.sb += (sc[2] - E.sb) * f(7);
    E.sa += (sc[3] - E.sa) * f(7);

    // Subtle 3D head parallax & breathing lean
    const txL = (pressed || handHeld ? (brush ? brush.px * 0.16 : 0) : awake ? (pu - 0.5) * 0.016 : 0) + wantLean[0] + Math.sin(now * 0.0009) * 0.0018;
    const tyL = (pressed || handHeld ? (brush ? brush.py * 0.16 : 0) : awake ? (pv - 0.45) * 0.011 : 0) + wantLean[1] + Math.sin(now * 0.0013) * 0.0026;
    lvX += ((txL - leanX) * 70 - lvX * 8) * dt;
    lvY += ((tyL - leanY) * 70 - lvY * 8) * dt;
    leanX += lvX * dt;
    leanY += lvY * dt;

    // Gentle CSS 3D perspective tilt on wrap so the portrait feels truly sculptural!
    const tiltY = awake ? Math.max(-8, Math.min(8, (pu - 0.5) * 14)) : 0;
    const tiltX = awake ? Math.max(-6, Math.min(6, -(pv - 0.45) * 9)) : 0;
    wrap.style.transform = `translate(-50%, -50%) perspective(950px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;

    // Soft-body wave simulation (fixed 1/240s step)
    simLeft += dt;
    let steps = 0;
    while (simLeft >= H && steps < 9) {
      step(H);
      simLeft -= H;
      steps++;
    }
    if (steps === 9) simLeft = 0;

    for (let j = 0; j < M; j++) {
      for (let i = 0; i < M; i++) {
        const k = j * M + i;
        const edge = i === 0 || j === 0 || i === N || j === N;
        sx[k] = edge ? ux[k] : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
        sy[k] = edge ? uy[k] : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
      }
    }
    untangle();

    for (let k = 0, o = 0; k < count; k++) {
      dyn[o++] = sx[k];
      dyn[o++] = sy[k];
      const r = k % M, c = k / M | 0;
      let sh = 1;
      if (r > 0 && r < N && c > 0 && c < N) {
        sh = Math.max(0.86, Math.min(1.16, 1 - ((sx[k + 1] - sx[k - 1]) + (sy[k + M] - sy[k - M])) * 1.8));
      }
      dyn[o++] = sh;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[faceA] || tex.rest);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[faceB] || tex.rest);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.closed || tex.rest);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tex.left || tex.rest);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex.right || tex.rest);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.rest);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tex.masks || tex.rest);

    gl.uniform1f(U.fade, Math.min(1, (now - fadeT) / fadeMs));
    gl.uniform1f(U.time, now * 0.001);
    gl.uniform2f(U.lean, leanX, leanY);
    gl.uniform2f(U.cursorDir, (pu - 0.5) * 2.0, (pv - 0.45) * 2.0);
    gl.uniform1f(U.winkL, E.winkL);
    gl.uniform1f(U.winkR, E.winkR);
    gl.uniform1f(U.crossEye, E.crossEye);
    gl.uniform1f(U.heartEyes, E.heartEyes);
    gl.uniform1f(U.blush, E.blush);
    gl.uniform1f(U.sickAmt, E.sickAmt);
    gl.uniform1f(U.angryAmt, E.angryAmt);
    gl.uniform1f(U.cryAmt, E.cryAmt);
    gl.uniform1f(U.shockAmt, E.shockAmt);
    gl.uniform1f(U.puffAmt, E.puffAmt);
    gl.uniform1f(U.laughAmt, E.laughAmt);
    gl.uniform1f(U.kissAmt, E.kissAmt);
    gl.uniform1f(U.eyeUpShift, E.eyeUpShift);
    gl.uniform4f(U.hairTint, E.hr, E.hg, E.hb, E.ha);
    gl.uniform4f(U.shirtTint, E.sr, E.sg, E.sb, E.sa);

    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  // ---- Boot ----
  (async () => {
    try {
      const base = await loadImg('rest');
      if (!base) { startDomFallback(); return; }
      upload('rest', base);
      buildHitMap(base);
      const closed = await loadImg('closed');
      if (closed) upload('closed', closed);
      const half = await loadImg('half');
      if (half) upload('half', half);

      fallback.style.visibility = 'hidden';
      faceA = faceB = tex.closed ? 'closed' : 'rest';
      ready = true;
      tStart = performance.now();
      requestAnimationFrame(frame);

      await Promise.all(['left', 'right', 'down', 'masks'].map(async n => {
        const img = await loadImg(n);
        if (img) upload(n, img);
      }));
    } catch (err) {
      console.warn('WebGL portrait falling back to DOM mode:', err);
      fallback.style.visibility = 'visible';
      startDomFallback();
    }
  })();
})();
