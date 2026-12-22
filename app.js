// ===== SHUBHAM RAY PORTFOLIO INTERACTIONS =====
(() => {
  // 1. FadeIn observer (matching viewport once + delay + duration)
  const fades = document.querySelectorAll('.fade-in');
  const fadeIO = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const delay = Number(el.dataset.delay || 0);
      const dur = Number(el.dataset.duration || 700);
      el.style.setProperty('--fade-dur', (dur / 1000) + 's');
      setTimeout(() => el.classList.add('is-visible'), delay);
      fadeIO.unobserve(el);
    }
  }, { rootMargin: '50px', threshold: 0 });
  fades.forEach(el => fadeIO.observe(el));

  // Trigger hero elements immediately if already in viewport
  requestAnimationFrame(() => {
    document.querySelectorAll('#hero .fade-in').forEach(el => {
      const delay = Number(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('is-visible'), delay);
    });
  });

  // 2. Magnet hover effect for Contact buttons
  document.querySelectorAll('.magnet-wrap').forEach(wrap => {
    const strength = Number(wrap.dataset.magnetStrength || 5);
    const pad = Number(wrap.dataset.magnetPadding || 60);
    window.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const withinX = Math.abs(e.clientX - cx) < r.width / 2 + pad;
      const withinY = Math.abs(e.clientY - cy) < r.height / 2 + pad;
      if (withinX && withinY) {
        wrap.classList.add('is-active');
        const ox = (e.clientX - cx) / strength;
        const oy = (e.clientY - cy) / strength;
        wrap.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
      } else {
        wrap.classList.remove('is-active');
        wrap.style.transform = 'translate3d(0, 0, 0)';
      }
    }, { passive: true });
  });

  // 3. Dual-row scroll-linked Marquee Section (21 custom CS & dev visual cards — zero broken external links!)
  const MARQUEE_CARDS = [
    {
      label: 'C Language', tag: 'systems.c',
      a: 'rgba(56, 189, 248, 0.34)', b: 'rgba(30, 64, 175, 0.28)',
      html: `<div class="m-code-card">
        <div class="m-code-dots"><i></i><i></i><i></i><span>main.c</span></div>
        <div><span style="color:#60a5fa">#include</span> <span style="color:#34d399">&lt;stdio.h&gt;</span></div>
        <div><span style="color:#c084fc">struct</span> <span style="color:#67e8f9">Node</span> { <span style="color:#c084fc">int</span> val; <span style="color:#c084fc">struct</span> Node *next; };</div>
        <div><span style="color:#fbbf24">printf</span>(<span style="color:#f472b6">"Hello, World!\\n"</span>);</div>
      </div>`
    },
    {
      label: 'Java OOP', tag: 'Engine.java',
      a: 'rgba(249, 115, 22, 0.34)', b: 'rgba(234, 179, 8, 0.22)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <rect x="108" y="10" width="104" height="36" rx="10" fill="rgba(249,115,22,0.18)" stroke="#fb923c" stroke-width="1.8"/>
        <text x="160" y="33" fill="#ffedd5" font-size="13" font-family="ui-monospace, monospace" text-anchor="middle" font-weight="700">class Student</text>
        <path d="M160 46 L160 66 M80 66 L240 66 M80 66 L80 86 M240 66 L240 86" stroke="#fdba74" stroke-width="1.8"/>
        <rect x="24" y="86" width="112" height="44" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(253,186,116,0.55)" stroke-width="1.5"/>
        <text x="80" y="106" fill="#fef3c7" font-size="11" font-family="ui-monospace, monospace" text-anchor="middle">Encapsulation</text>
        <text x="80" y="121" fill="rgba(255,237,213,0.65)" font-size="10" font-family="ui-monospace, monospace" text-anchor="middle">private data</text>
        <rect x="184" y="86" width="112" height="44" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(253,186,116,0.55)" stroke-width="1.5"/>
        <text x="240" y="106" fill="#fef3c7" font-size="11" font-family="ui-monospace, monospace" text-anchor="middle">Polymorphism</text>
        <text x="240" y="121" fill="rgba(255,237,213,0.65)" font-size="10" font-family="ui-monospace, monospace" text-anchor="middle">@Override</text>
      </svg>`
    },
    {
      label: 'JavaScript', tag: 'ES2025',
      a: 'rgba(250, 204, 21, 0.34)', b: 'rgba(168, 85, 247, 0.24)',
      html: `<div class="m-code-card">
        <div class="m-code-dots"><i></i><i></i><i></i><span>app.js</span></div>
        <div><span style="color:#c084fc">const</span> <span style="color:#facc15">build</span> = <span style="color:#c084fc">async</span> (idea) =&gt; {</div>
        <div>&nbsp;&nbsp;<span style="color:#c084fc">const</span> ui = <span style="color:#c084fc">await</span> <span style="color:#67e8f9">design</span>(idea);</div>
        <div>&nbsp;&nbsp;<span style="color:#c084fc">return</span> <span style="color:#34d399">ship</span>(ui); <span style="color:#94a3b8">// live</span></div>
        <div>};</div>
      </div>`
    },
    {
      label: 'DSA', tag: 'trees & graphs',
      a: 'rgba(168, 85, 247, 0.38)', b: 'rgba(56, 189, 248, 0.26)',
      html: `<svg viewBox="0 0 320 155" fill="none">
        <line x1="160" y1="26" x2="96" y2="76" stroke="#c084fc" stroke-width="2.2" stroke-opacity="0.8"/>
        <line x1="160" y1="26" x2="224" y2="76" stroke="#38bdf8" stroke-width="2.2" stroke-opacity="0.8"/>
        <line x1="96" y1="76" x2="54" y2="128" stroke="#c084fc" stroke-width="2" stroke-opacity="0.65"/>
        <line x1="96" y1="76" x2="132" y2="128" stroke="#c084fc" stroke-width="2" stroke-opacity="0.65"/>
        <line x1="224" y1="76" x2="188" y2="128" stroke="#38bdf8" stroke-width="2" stroke-opacity="0.65"/>
        <line x1="224" y1="76" x2="266" y2="128" stroke="#34d399" stroke-width="2.4"/>
        <circle cx="160" cy="26" r="18" fill="#1e1b4b" stroke="#e879f9" stroke-width="2.2"/>
        <text x="160" y="31" fill="#fff" font-size="12" font-family="ui-monospace,monospace" text-anchor="middle">42</text>
        <circle cx="96" cy="76" r="16" fill="#1e1b4b" stroke="#c084fc" stroke-width="2"/>
        <text x="96" y="81" fill="#fff" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">21</text>
        <circle cx="224" cy="76" r="16" fill="#0c2a3a" stroke="#38bdf8" stroke-width="2"/>
        <text x="224" y="81" fill="#fff" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">68</text>
        <circle cx="54" cy="128" r="14" fill="#161925" stroke="#a855f7" stroke-width="1.8"/>
        <text x="54" y="133" fill="#e9d5ff" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">12</text>
        <circle cx="132" cy="128" r="14" fill="#161925" stroke="#a855f7" stroke-width="1.8"/>
        <text x="132" y="133" fill="#e9d5ff" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">30</text>
        <circle cx="188" cy="128" r="14" fill="#161925" stroke="#38bdf8" stroke-width="1.8"/>
        <text x="188" y="133" fill="#bae6fd" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">55</text>
        <circle cx="266" cy="128" r="15" fill="#064e3b" stroke="#34d399" stroke-width="2.2"/>
        <text x="266" y="133" fill="#d1fae5" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">89</text>
      </svg>`
    },
    {
      label: 'HTML5', tag: 'semantic DOM',
      a: 'rgba(244, 63, 94, 0.30)', b: 'rgba(249, 115, 22, 0.25)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <rect x="44" y="12" width="232" height="32" rx="9" fill="rgba(251,113,133,0.16)" stroke="#fb7185" stroke-width="1.6"/>
        <text x="62" y="33" fill="#ffe4e6" font-size="12" font-family="ui-monospace,monospace">&lt;header&gt; Navbar &lt;/header&gt;</text>
        <rect x="44" y="54" width="146" height="50" rx="9" fill="rgba(249,115,22,0.16)" stroke="#fb923c" stroke-width="1.6"/>
        <text x="62" y="84" fill="#ffedd5" font-size="12" font-family="ui-monospace,monospace">&lt;main&gt; Hero</text>
        <rect x="200" y="54" width="76" height="50" rx="9" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
        <text x="238" y="84" fill="#e2e8f0" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">&lt;aside&gt;</text>
        <rect x="44" y="114" width="232" height="26" rx="8" fill="rgba(255,255,255,0.05)" stroke="rgba(251,113,133,0.45)" stroke-width="1.4"/>
        <text x="160" y="131" fill="rgba(255,228,230,0.8)" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">&lt;footer&gt; Connect &lt;/footer&gt;</text>
      </svg>`
    },
    {
      label: 'CSS3', tag: 'grid & motion',
      a: 'rgba(14, 165, 233, 0.36)', b: 'rgba(236, 72, 153, 0.28)',
      html: `<div class="m-code-card">
        <div class="m-code-dots"><i></i><i></i><i></i><span>styles.css</span></div>
        <div><span style="color:#67e8f9">.hero-glass</span> {</div>
        <div>&nbsp;&nbsp;<span style="color:#c084fc">display</span>: grid;</div>
        <div>&nbsp;&nbsp;<span style="color:#c084fc">backdrop-filter</span>: blur(<span style="color:#fb7185">16px</span>);</div>
        <div>&nbsp;&nbsp;<span style="color:#c084fc">background</span>: <span style="color:#fbbf24">linear-gradient</span>(...);</div>
        <div>}</div>
      </div>`
    },
    {
      label: 'Problem Solving', tag: 'shortest path',
      a: 'rgba(52, 211, 153, 0.30)', b: 'rgba(56, 189, 248, 0.24)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <g stroke="rgba(215,226,234,0.16)" stroke-width="1">
          <rect x="64" y="15" width="38" height="38" rx="6"/><rect x="108" y="15" width="38" height="38" rx="6"/>
          <rect x="152" y="15" width="38" height="38" rx="6"/><rect x="196" y="15" width="38" height="38" rx="6"/>
          <rect x="64" y="59" width="38" height="38" rx="6"/><rect x="108" y="59" width="38" height="38" rx="6"/>
          <rect x="152" y="59" width="38" height="38" rx="6" fill="rgba(255,255,255,0.08)"/>
          <rect x="196" y="59" width="38" height="38" rx="6"/>
          <rect x="64" y="103" width="38" height="38" rx="6"/><rect x="108" y="103" width="38" height="38" rx="6"/>
          <rect x="152" y="103" width="38" height="38" rx="6"/><rect x="196" y="103" width="38" height="38" rx="6"/>
        </g>
        <path d="M83 34 L127 34 L127 78 L127 122 L171 122 L215 122 L215 78" stroke="#34d399" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="83" cy="34" r="8" fill="#38bdf8"/>
        <circle cx="215" cy="78" r="9" fill="#34d399"/>
      </svg>`
    },
    {
      label: 'Logical Thinking', tag: 'flowcharts',
      a: 'rgba(139, 92, 246, 0.34)', b: 'rgba(244, 114, 182, 0.24)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <polygon points="160,14 218,52 160,90 102,52" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2"/>
        <text x="160" y="56" fill="#fff" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">valid?</text>
        <path d="M102 52 L56 52 L56 102" stroke="#34d399" stroke-width="2"/>
        <path d="M218 52 L264 52 L264 102" stroke="#fb7185" stroke-width="2"/>
        <rect x="16" y="102" width="80" height="34" rx="9" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="1.8"/>
        <text x="56" y="123" fill="#d1fae5" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">COMMIT</text>
        <rect x="224" y="102" width="80" height="34" rx="9" fill="rgba(251,113,133,0.18)" stroke="#fb7185" stroke-width="1.8"/>
        <text x="264" y="123" fill="#ffe4e6" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">RETRY</text>
      </svg>`
    },
    {
      label: 'Git & GitHub', tag: 'main branch',
      a: 'rgba(52, 211, 153, 0.34)', b: 'rgba(16, 185, 129, 0.2)',
      html: `<div class="m-heatmap">
        ${Array.from({ length: 40 }, (_, k) => {
          const lv = [0,1,2,3,1,0,2,3,2,1, 1,2,3,2,1,3,1,0,2,3, 0,3,2,1,3,2,3,2,1,2, 2,1,3,3,2,1,3,3,2,1][k];
          return `<span class="${lv ? 'l' + lv : ''}"></span>`;
        }).join('')}
      </div>
      <div class="m-sub-caption">Consistent Daily Commits</div>`
    },
    {
      label: 'Web UI', tag: 'components',
      a: 'rgba(236, 72, 153, 0.30)', b: 'rgba(99, 102, 241, 0.30)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <rect x="26" y="14" width="268" height="122" rx="14" fill="rgba(12,14,22,0.85)" stroke="rgba(255,255,255,0.18)" stroke-width="1.6"/>
        <rect x="42" y="30" width="90" height="12" rx="6" fill="rgba(215,226,234,0.75)"/>
        <rect x="220" y="28" width="58" height="18" rx="9" fill="url(#uiGrad)"/>
        <rect x="42" y="56" width="112" height="62" rx="10" fill="rgba(99,102,241,0.18)" stroke="rgba(129,140,248,0.5)" stroke-width="1.3"/>
        <rect x="166" y="56" width="112" height="28" rx="8" fill="rgba(255,255,255,0.06)"/>
        <rect x="166" y="90" width="112" height="28" rx="8" fill="rgba(236,72,153,0.18)"/>
        <defs><linearGradient id="uiGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b600a8"/><stop offset="1" stop-color="#be4c00"/></linearGradient></defs>
      </svg>`
    },
    {
      label: 'SRM University AP', tag: 'B.Tech CSE',
      a: 'rgba(56, 189, 248, 0.28)', b: 'rgba(187, 204, 215, 0.2)',
      html: `<div class="m-big-chip">🎓 SRM AP</div>
      <div class="m-sub-caption">Computer Science &middot; Class of 2030</div>`
    },
    {
      label: 'Algorithms', tag: 'Big-O growth',
      a: 'rgba(59, 130, 246, 0.34)', b: 'rgba(244, 63, 94, 0.25)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <path d="M40 128 L290 128 M40 128 L40 16" stroke="rgba(215,226,234,0.35)" stroke-width="1.5"/>
        <path d="M40 124 Q110 122 284 114" stroke="#34d399" stroke-width="2.5"/>
        <path d="M40 126 Q130 100 284 46" stroke="#38bdf8" stroke-width="2.6"/>
        <path d="M40 128 Q145 124 218 18" stroke="#fb7185" stroke-width="2.8"/>
        <text x="242" y="106" fill="#34d399" font-size="10" font-family="ui-monospace,monospace">O(log n)</text>
        <text x="232" y="42" fill="#38bdf8" font-size="10" font-family="ui-monospace,monospace">O(n log n)</text>
        <text x="195" y="24" fill="#fb7185" font-size="10" font-family="ui-monospace,monospace">O(n²)</text>
      </svg>`
    },
    {
      label: 'Recursion', tag: 'call stack',
      a: 'rgba(192, 132, 252, 0.34)', b: 'rgba(99, 102, 241, 0.28)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <rect x="44" y="14" width="232" height="122" rx="18" stroke="rgba(192,132,252,0.55)" stroke-width="1.6"/>
        <rect x="68" y="28" width="184" height="94" rx="14" stroke="rgba(167,139,250,0.65)" stroke-width="1.6"/>
        <rect x="92" y="42" width="136" height="66" rx="11" stroke="rgba(129,140,248,0.8)" stroke-width="1.8"/>
        <rect x="116" y="56" width="88" height="38" rx="9" fill="rgba(192,132,252,0.22)" stroke="#e879f9" stroke-width="2"/>
        <text x="160" y="79" fill="#fff" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">base()</text>
      </svg>`
    },
    {
      label: 'Linked Lists', tag: 'pointers',
      a: 'rgba(45, 212, 191, 0.30)', b: 'rgba(56, 189, 248, 0.24)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <rect x="16" y="52" width="66" height="44" rx="9" fill="rgba(45,212,191,0.16)" stroke="#2dd4bf" stroke-width="1.8"/>
        <line x1="58" y1="52" x2="58" y2="96" stroke="#2dd4bf" stroke-width="1.3"/>
        <text x="37" y="79" fill="#ccfbf1" font-size="12" font-family="ui-monospace,monospace" text-anchor="middle">10</text>
        <path d="M82 74 L112 74 M104 68 L113 74 L104 80" stroke="#67e8f9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="116" y="52" width="66" height="44" rx="9" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8"/>
        <line x1="158" y1="52" x2="158" y2="96" stroke="#38bdf8" stroke-width="1.3"/>
        <text x="137" y="79" fill="#e0f2fe" font-size="12" font-family="ui-monospace,monospace" text-anchor="middle">24</text>
        <path d="M182 74 L212 74 M204 68 L213 74 L204 80" stroke="#67e8f9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="216" y="52" width="66" height="44" rx="9" fill="rgba(168,85,247,0.16)" stroke="#c084fc" stroke-width="1.8"/>
        <text x="249" y="79" fill="#f3e8ff" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">NULL</text>
        <text x="49" y="38" fill="#5eead4" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">HEAD</text>
      </svg>`
    },
    {
      label: 'Sorting', tag: 'quick & merge',
      a: 'rgba(244, 114, 182, 0.30)', b: 'rgba(59, 130, 246, 0.28)',
      html: `<div class="m-bar-stage">
        <i class="done" style="height:24%"></i>
        <i class="done" style="height:36%"></i>
        <i style="height:54%"></i>
        <i class="pivot" style="height:76%"></i>
        <i style="height:46%"></i>
        <i style="height:88%"></i>
        <i style="height:64%"></i>
        <i class="done" style="height:98%"></i>
      </div>`
    },
    {
      label: 'Binary Search', tag: 'O(log n)',
      a: 'rgba(56, 189, 248, 0.34)', b: 'rgba(250, 204, 21, 0.22)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        ${[3, 7, 14, 21, 32, 48, 63].map((n, i) => {
          const x = 22 + i * 40;
          const mid = i === 3;
          return `<rect x="${x}" y="54" width="34" height="42" rx="8" fill="${mid ? 'rgba(250,204,21,0.28)' : 'rgba(255,255,255,0.06)'}" stroke="${mid ? '#facc15' : 'rgba(187,204,215,0.3)'}" stroke-width="${mid ? 2.2 : 1.3}"/>
                  <text x="${x + 17}" y="79" fill="${mid ? '#fef08a' : '#e2e8f0'}" font-size="11" font-family="ui-monospace,monospace" text-anchor="middle">${n}</text>`;
        }).join('')}
        <text x="159" y="38" fill="#facc15" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle">MID</text>
        <text x="39" y="116" fill="#38bdf8" font-size="9" font-family="ui-monospace,monospace" text-anchor="middle">L</text>
        <text x="279" y="116" fill="#38bdf8" font-size="9" font-family="ui-monospace,monospace" text-anchor="middle">R</text>
      </svg>`
    },
    {
      label: 'Course Reg CLI', tag: 'project 01',
      a: 'rgba(16, 185, 129, 0.30)', b: 'rgba(182, 0, 168, 0.24)',
      html: `<div class="m-code-card">
        <div class="m-code-dots"><i></i><i></i><i></i><span>./course_reg</span></div>
        <div style="color:#34d399">$ ./course_reg --enroll CS201</div>
        <div>Seat check: <span style="color:#67e8f9">55/60 available</span></div>
        <div style="color:#34d399">&#10003; Enrolled successfully (4 cr)</div>
      </div>`
    },
    {
      label: 'WebGL', tag: 'GLSL shaders',
      a: 'rgba(99, 102, 241, 0.36)', b: 'rgba(34, 211, 238, 0.26)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <ellipse cx="160" cy="75" rx="58" ry="58" stroke="#67e8f9" stroke-width="1.6" stroke-opacity="0.8"/>
        <ellipse cx="160" cy="75" rx="58" ry="24" stroke="#818cf8" stroke-width="1.5"/>
        <ellipse cx="160" cy="75" rx="28" ry="58" stroke="#c084fc" stroke-width="1.5"/>
        <ellipse cx="160" cy="75" rx="58" ry="42" stroke="rgba(103,232,249,0.4)" stroke-width="1.2"/>
        <circle cx="160" cy="75" r="5" fill="#fff"/>
      </svg>`
    },
    {
      label: 'Soft-Body Mesh', tag: '72×72 wave',
      a: 'rgba(232, 121, 249, 0.32)', b: 'rgba(56, 189, 248, 0.28)',
      html: `<svg viewBox="0 0 320 150" fill="none">
        <path d="M24 102 Q90 36 160 80 T296 58" stroke="#38bdf8" stroke-width="2"/>
        <path d="M24 118 Q90 52 160 96 T296 74" stroke="#a855f7" stroke-width="2"/>
        <path d="M24 86 Q90 20 160 64 T296 42" stroke="#f472b6" stroke-width="2"/>
        <path d="M24 70 Q90 4 160 48 T296 26" stroke="rgba(187,204,215,0.45)" stroke-width="1.4"/>
      </svg>`
    },
    {
      label: 'Clean Code', tag: 'readable & fast',
      a: 'rgba(52, 211, 153, 0.26)', b: 'rgba(148, 163, 184, 0.22)',
      html: `<div class="m-code-card">
        <div class="m-code-dots"><i></i><i></i><i></i><span>review.ts</span></div>
        <div style="color:#34d399">&#10003; Clear naming &amp; types</div>
        <div style="color:#34d399">&#10003; Zero duplication</div>
        <div style="color:#34d399">&#10003; Handles edge cases</div>
      </div>`
    },
    {
      label: 'SWE Intern 2030', tag: 'open to work',
      a: 'rgba(182, 0, 168, 0.34)', b: 'rgba(190, 76, 0, 0.28)',
      html: `<div class="m-big-chip" style="border-color:rgba(244,114,182,0.5)">🚀 OPEN TO INTERN</div>
      <div class="m-sub-caption">Shubham Ray &middot; Software Engineering</div>`
    },
  ];

  const row1 = document.getElementById('marqueeRow1');
  const row2 = document.getElementById('marqueeRow2');
  const marqueeSec = document.getElementById('marquee');

  function fillRow(container, cards) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let rep = 0; rep < 3; rep++) {
      cards.forEach(c => {
        const tile = document.createElement('div');
        tile.className = 'marquee-tile';
        tile.style.setProperty('--glow-a', c.a);
        tile.style.setProperty('--glow-b', c.b);
        tile.innerHTML = `
          <div class="marquee-art">${c.html}</div>
          <span class="marquee-tile-label">${c.label}</span>
          <span class="marquee-tile-tag">${c.tag}</span>
        `;
        frag.appendChild(tile);
      });
    }
    container.appendChild(frag);
  }
  fillRow(row1, MARQUEE_CARDS.slice(0, 11));
  fillRow(row2, MARQUEE_CARDS.slice(11));

  // 4. Character-by-character scroll-driven About paragraph reveal
  const animP = document.getElementById('aboutAnimatedText');
  const chars = [];
  if (animP && animP.dataset.text) {
    const words = animP.dataset.text.split(' ');
    words.forEach((word, wi) => {
      const wSpan = document.createElement('span');
      wSpan.style.display = 'inline-block';
      for (const c of word) {
        const wrap = document.createElement('span');
        wrap.className = 'ch';
        const ghost = document.createElement('span');
        ghost.className = 'ch-ghost';
        ghost.textContent = c;
        const real = document.createElement('span');
        real.className = 'ch-real';
        real.textContent = c;
        wrap.appendChild(ghost);
        wrap.appendChild(real);
        wSpan.appendChild(wrap);
        chars.push(real);
      }
      animP.appendChild(wSpan);
      if (wi < words.length - 1) animP.appendChild(document.createTextNode(' '));
    });
  }

  // 5. Sticky-stacking project cards scale calculation
  const slots = Array.from(document.querySelectorAll('.card-slot'));
  const totalCards = slots.length;

  let ticking = false;
  function updateScrollEffects() {
    ticking = false;
    const vh = window.innerHeight;
    const sy = window.scrollY;

    // Marquee scroll offset: (scrollY - sectionTop + vh) * 0.3
    if (marqueeSec && row1 && row2) {
      const top = marqueeSec.getBoundingClientRect().top + sy;
      const offset = (sy - top + vh) * 0.3;
      row1.style.transform = `translate3d(${offset - 800}px, 0, 0)`;
      row2.style.transform = `translate3d(${-(offset - 200)}px, 0, 0)`;
    }

    // Character-by-character reveal ['start 0.8', 'end 0.2']
    if (animP && chars.length) {
      const r = animP.getBoundingClientRect();
      const start = vh * 0.85;
      const end = vh * 0.28;
      const progress = Math.max(0, Math.min(1, (start - r.top) / (start - end + r.height)));
      const n = chars.length;
      for (let i = 0; i < n; i++) {
        const s = i / n;
        const e = (i + 1) / n;
        const t = Math.max(0, Math.min(1, (progress - s) / (e - s)));
        chars[i].style.opacity = (0.2 + t * 0.8).toFixed(3);
      }
    }

    // Sticky card scale down as user scrolls past
    slots.forEach((slot, i) => {
      const card = slot.querySelector('.project-card');
      if (!card) return;
      const targetScale = 1 - (totalCards - 1 - i) * 0.03;
      const r = slot.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (-r.top) / (vh * 0.85)));
      const scale = 1 - (1 - targetScale) * progress;
      card.style.transform = `scale(${scale.toFixed(4)})`;
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });
  updateScrollEffects();

  // 6. Interactive DSA Sorting Visualizer inside Project 02
  const dsaBars = document.getElementById('dsaBars');
  const dsaStatus = document.getElementById('dsaStatus');
  const dsaOps = document.getElementById('dsaOps');
  const dsaShuffle = document.getElementById('dsaShuffle');
  const dsaSort = document.getElementById('dsaSort');
  const dsaRunBtn = document.getElementById('dsaRunBtn');

  let arr = [];
  let sorting = false;

  function renderBars(active = [], sorted = false) {
    if (!dsaBars) return;
    dsaBars.innerHTML = '';
    arr.forEach((val, idx) => {
      const b = document.createElement('div');
      b.className = 'dsa-bar';
      if (sorted) b.classList.add('is-sorted');
      else if (active.includes(idx)) b.classList.add('is-comparing');
      b.style.height = val + '%';
      dsaBars.appendChild(b);
    });
  }

  function shuffleArr() {
    if (sorting) return;
    arr = Array.from({ length: 16 }, () => 18 + Math.floor(Math.random() * 80));
    if (dsaStatus) dsaStatus.textContent = 'Ready';
    if (dsaOps) dsaOps.textContent = '0 swaps';
    renderBars();
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function runSort() {
    if (sorting) return;
    sorting = true;
    let swaps = 0;
    if (dsaStatus) dsaStatus.textContent = 'Sorting...';
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        renderBars([j, j + 1]);
        await sleep(34);
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          if (dsaOps) dsaOps.textContent = `${swaps} swaps`;
          renderBars([j, j + 1]);
          await sleep(28);
        }
      }
    }
    renderBars([], true);
    if (dsaStatus) dsaStatus.textContent = 'Sorted!';
    sorting = false;
  }

  shuffleArr();
  if (dsaShuffle) dsaShuffle.addEventListener('click', shuffleArr);
  if (dsaSort) dsaSort.addEventListener('click', runSort);
  if (dsaRunBtn) dsaRunBtn.addEventListener('click', () => { shuffleArr(); setTimeout(runSort, 150); });

  // 7. Interactive College Course Registration System Modal
  const crsModal = document.getElementById('crsModal');
  const crsTable = document.getElementById('crsTable');
  const crsCredits = document.getElementById('crsCredits');
  const crsCount = document.getElementById('crsCount');
  const crsLog = document.getElementById('crsLog');
  const crsClose = document.getElementById('crsClose');

  const courses = [
    { code: 'CS101', title: 'Programming in C', credits: 4, seats: 60, enrolled: 48, mine: false },
    { code: 'CS201', title: 'Data Structures & Algorithms', credits: 4, seats: 60, enrolled: 55, mine: true },
    { code: 'CS204', title: 'Object-Oriented Java', credits: 4, seats: 50, enrolled: 42, mine: false },
    { code: 'CS210', title: 'Web Technologies (HTML/CSS/JS)', credits: 3, seats: 55, enrolled: 47, mine: false },
    { code: 'MA102', title: 'Discrete Mathematics', credits: 4, seats: 60, enrolled: 51, mine: false },
  ];

  function renderCrs() {
    if (!crsTable) return;
    crsTable.innerHTML = '';
    let totCredits = 0, totCount = 0;
    courses.forEach(c => {
      if (c.mine) { totCredits += c.credits; totCount++; }
      const row = document.createElement('div');
      row.className = 'crs-item';
      row.innerHTML = `
        <div class="crs-item-main">
          <strong>${c.code} &mdash; ${c.title}</strong>
          <span>${c.credits} credits &middot; ${c.enrolled}/${c.seats} seats filled</span>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = c.mine ? 'Drop' : 'Register';
      if (c.mine) btn.className = 'enrolled';
      btn.addEventListener('click', () => {
        if (c.mine) {
          c.mine = false;
          c.enrolled--;
          crsLog.textContent = `Dropped ${c.code} ${c.title}. Seat freed.`;
        } else if (totCredits + c.credits > 20) {
          crsLog.textContent = `Error: Credit limit (20) exceeded! Drop a course first.`;
          return;
        } else if (c.enrolled >= c.seats) {
          crsLog.textContent = `Error: No seats available in ${c.code}.`;
          return;
        } else {
          c.mine = true;
          c.enrolled++;
          crsLog.textContent = `✓ Registered: ${c.code} ${c.title} (${c.credits} credits).`;
        }
        renderCrs();
      });
      row.appendChild(btn);
      crsTable.appendChild(row);
    });
    if (crsCredits) crsCredits.innerHTML = `Total Credits: <strong>${totCredits}</strong> / 20`;
    if (crsCount) crsCount.innerHTML = `Courses Registered: <strong>${totCount}</strong>`;
  }

  function openCrs() {
    if (!crsModal) return;
    renderCrs();
    crsModal.hidden = false;
  }
  function closeCrs() {
    if (crsModal) crsModal.hidden = true;
  }
  const openBtn = document.getElementById('openCrsDemo');
  if (openBtn) openBtn.addEventListener('click', openCrs);
  document.querySelectorAll('[data-open-crs]').forEach(el => el.addEventListener('click', openCrs));
  if (crsClose) crsClose.addEventListener('click', closeCrs);
  if (crsModal) crsModal.addEventListener('click', e => { if (e.target === crsModal) closeCrs(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeCrs(); });

  // 8. Copy-to-clipboard + toast
  const toast = document.getElementById('toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast('Copied: ' + val);
      } catch {
        showToast(val);
      }
    });
  });

  // 9. Contact form -> opens prefilled email to rayshubham120@gmail.com
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const msg = document.getElementById('senderMsg').value.trim();
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Shubham,\n\n${msg}\n\nBest regards,\n${name}\n(${email})`);
      window.location.href = `mailto:rayshubham120@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening email client...');
    });
  }
})();
