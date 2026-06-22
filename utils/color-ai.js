/**
 * PixelDrop — Color AI Engine
 * Red neuronal feedforward desde cero: sin APIs, sin librerías externas.
 * Arquitectura: 4 → 16 → 12  |  Activación: ReLU + Softmax
 * Entrenamiento: SGD estocástico con 800 épocas, caché en localStorage.
 */

const ColorAI = (() => {
  'use strict';

  // ── Categorías y psicología del color ────────────────────────────────────

  const CATEGORIES = [
    'Red', 'Orange', 'Yellow', 'Green', 'Cyan', 'Blue',
    'Violet', 'Pink', 'Brown', 'Gray', 'White', 'Black'
  ];

  const PROFILES = {
    Red:    { mood: 'Passionate', tags: ['energy', 'love', 'urgency'] },
    Orange: { mood: 'Creative',   tags: ['warmth', 'enthusiasm', 'playful'] },
    Yellow: { mood: 'Optimistic', tags: ['happiness', 'clarity', 'attention'] },
    Green:  { mood: 'Balanced',   tags: ['nature', 'calm', 'growth'] },
    Cyan:   { mood: 'Refreshing', tags: ['clarity', 'clean', 'focus'] },
    Blue:   { mood: 'Calm',       tags: ['trust', 'depth', 'stability'] },
    Violet: { mood: 'Mysterious', tags: ['luxury', 'creativity', 'wisdom'] },
    Pink:   { mood: 'Playful',    tags: ['romance', 'softness', 'care'] },
    Brown:  { mood: 'Grounded',   tags: ['earthly', 'comfort', 'reliable'] },
    Gray:   { mood: 'Neutral',    tags: ['balance', 'sophisticated', 'calm'] },
    White:  { mood: 'Pure',       tags: ['clean', 'minimal', 'open'] },
    Black:  { mood: 'Powerful',   tags: ['elegance', 'mystery', 'authority'] },
  };

  // ── Dataset de entrenamiento [H°, S%, L%, clase] ─────────────────────────
  // Usamos HSL para que la red aprenda el espacio perceptual del color.

  const DATASET = [
    // Red (0)
    [0,100,50,0],[5,90,45,0],[355,85,40,0],[10,80,55,0],[2,95,42,0],
    [358,100,35,0],[8,75,48,0],[3,92,52,0],[7,88,38,0],[1,78,44,0],
    // Orange (1)
    [20,100,50,1],[25,95,55,1],[30,90,48,1],[15,100,45,1],[28,85,52,1],
    [22,100,47,1],[18,92,50,1],[26,98,53,1],[23,87,46,1],
    // Yellow (2)
    [60,100,50,2],[55,95,52,2],[65,90,55,2],[58,100,48,2],[62,95,45,2],
    [50,100,50,2],[57,88,53,2],[63,92,51,2],[59,97,47,2],
    // Green (3)
    [120,100,35,3],[130,80,40,3],[110,90,38,3],[140,70,35,3],[125,85,33,3],
    [115,95,42,3],[135,75,37,3],[120,60,45,3],[128,88,36,3],[118,82,40,3],
    // Cyan (4)
    [180,100,40,4],[175,90,45,4],[185,85,42,4],[170,95,38,4],
    [178,100,35,4],[182,88,43,4],[177,92,41,4],
    // Blue (5)
    [240,100,50,5],[210,90,45,5],[220,85,52,5],[230,95,48,5],[235,100,40,5],
    [215,80,55,5],[225,90,42,5],[245,85,45,5],[238,92,47,5],[212,88,50,5],
    // Violet (6)
    [270,100,40,6],[280,90,45,6],[260,85,38,6],[290,80,42,6],
    [275,95,35,6],[265,100,50,6],[285,75,40,6],[272,88,43,6],
    // Pink (7)
    [320,90,65,7],[330,85,68,7],[310,80,62,7],[340,95,60,7],
    [325,100,55,7],[315,88,63,7],[335,90,70,7],[322,82,67,7],
    // Brown (8)
    [25,50,30,8],[20,45,25,8],[30,55,28,8],[15,40,32,8],
    [28,60,22,8],[22,50,28,8],[18,55,35,8],[24,48,27,8],
    // Gray (9)
    [0,0,50,9],[0,5,45,9],[0,3,55,9],[200,5,50,9],
    [0,8,40,9],[0,2,60,9],[0,0,35,9],[0,0,65,9],[0,4,52,9],
    // White (10)
    [0,0,95,10],[0,5,90,10],[200,10,92,10],[0,0,100,10],[0,3,97,10],
    // Black (11)
    [0,0,5,11],[0,5,8,11],[0,0,0,11],[0,3,12,11],[0,0,15,11],
  ];

  // ── Arquitectura de la red ───────────────────────────────────────────────

  const N_IN  = 4;   // [sin(H), cos(H), S/100, L/100]
  const N_H   = 16;  // neuronas ocultas
  const N_OUT = 12;  // una por categoría
  const LR    = 0.07;
  const EPOCHS = 800;
  const CACHE_KEY = 'pixeldrop-ai-v2';

  let W1, b1, W2, b2;

  // ── Utilidades matemáticas ───────────────────────────────────────────────

  function relu(x)  { return x > 0 ? x : 0; }
  function reluG(x) { return x > 0 ? 1 : 0; }

  function softmax(z) {
    const m = Math.max(...z);
    const e = z.map(v => Math.exp(v - m));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map(v => v / s);
  }

  // Matriz × vector: resultado[i] = sum_j(M[i][j] * v[j]) + bias[i]
  function mv(M, v, bias) {
    return M.map((row, i) => row.reduce((s, w, j) => s + w * v[j], 0) + bias[i]);
  }

  // ── Inicialización de pesos (He) ─────────────────────────────────────────

  function initWeights() {
    const scale1 = Math.sqrt(2 / N_IN);
    const scale2 = Math.sqrt(2 / N_H);
    W1 = Array.from({ length: N_H },  () => Array.from({ length: N_IN  }, () => (Math.random() * 2 - 1) * scale1));
    b1 = Array(N_H).fill(0);
    W2 = Array.from({ length: N_OUT }, () => Array.from({ length: N_H  }, () => (Math.random() * 2 - 1) * scale2));
    b2 = Array(N_OUT).fill(0);
  }

  // ── Codificación de entrada ──────────────────────────────────────────────

  function encode(h, s, l) {
    const hRad = (h * Math.PI) / 180;
    return [Math.sin(hRad), Math.cos(hRad), s / 100, l / 100];
  }

  // ── Paso hacia adelante ──────────────────────────────────────────────────

  function forward(x) {
    const z1 = mv(W1, x, b1);
    const a1 = z1.map(relu);
    const z2 = mv(W2, a1, b2);
    const a2 = softmax(z2);
    return { a1, z1, a2 };
  }

  // ── Entrenamiento con backpropagation ────────────────────────────────────

  function trainNet() {
    // Preprocesar dataset
    const samples = DATASET.map(([h, s, l, cls]) => ({
      x: encode(h, s, l),
      y: cls,
    }));

    for (let epoch = 0; epoch < EPOCHS; epoch++) {
      // Mezclar aleatoriamente (SGD estocástico)
      samples.sort(() => Math.random() - 0.5);

      for (const { x, y } of samples) {
        const { a1, z1, a2 } = forward(x);

        // Gradiente de la pérdida softmax + cross-entropy respecto a z2
        const dz2 = a2.map((p, i) => p - (i === y ? 1 : 0));

        // Gradientes de W2 y b2
        const dW2 = W2.map((_, i) => a1.map(a => dz2[i] * a));
        const db2 = dz2;

        // Propagar hacia la capa oculta
        const da1 = a1.map((_, j) => W2.reduce((s, row, i) => s + dz2[i] * row[j], 0));
        const dz1 = da1.map((v, i) => v * reluG(z1[i]));

        // Gradientes de W1 y b1
        const dW1 = W1.map((_, i) => x.map(xi => dz1[i] * xi));
        const db1 = dz1;

        // Actualizar pesos
        W1.forEach((row, i) => row.forEach((_, j) => { W1[i][j] -= LR * dW1[i][j]; }));
        b1.forEach((_, i) => { b1[i] -= LR * db1[i]; });
        W2.forEach((row, i) => row.forEach((_, j) => { W2[i][j] -= LR * dW2[i][j]; }));
        b2.forEach((_, i) => { b2[i] -= LR * db2[i]; });
      }
    }
  }

  // ── Caché de pesos en localStorage ──────────────────────────────────────

  function saveWeights() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ W1, b1, W2, b2 }));
    } catch (_) {}
  }

  function loadWeights() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed.W1 || parsed.W1.length !== N_H) return false;
      ({ W1, b1, W2, b2 } = parsed);
      return true;
    } catch (_) {
      return false;
    }
  }

  // ── Inicialización asíncrona (no bloquea el hilo principal) ─────────────

  let ready = false;
  const readyCallbacks = [];

  function ensureReady(cb) {
    if (ready) { cb(); return; }
    readyCallbacks.push(cb);
  }

  function markReady() {
    ready = true;
    readyCallbacks.forEach(cb => cb());
    readyCallbacks.length = 0;
  }

  // Inicializar en el siguiente tick para no bloquear el render inicial
  setTimeout(() => {
    if (!loadWeights()) {
      initWeights();
      trainNet();
      saveWeights();
    }
    markReady();
  }, 0);

  // ── Conversión HSL → RGB ─────────────────────────────────────────────────

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
      const val = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return Math.round(val * 255).toString(16).padStart(2, '0').toUpperCase();
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }

  // ── Generación de armonías de color ─────────────────────────────────────

  function harmonies(r, g, b) {
    const hsl = (typeof ColorConverter !== 'undefined')
      ? ColorConverter.rgbaToHsl(r, g, b)
      : (() => {
          const rn = r/255, gn = g/255, bn = b/255;
          const max = Math.max(rn,gn,bn), min = Math.min(rn,gn,bn);
          const l = (max+min)/2, d = max-min;
          const s = d === 0 ? 0 : (l > 0.5 ? d/(2-max-min) : d/(max+min));
          let h = 0;
          if (d) switch(max) {
            case rn: h=((gn-bn)/d+(gn<bn?6:0))/6; break;
            case gn: h=((bn-rn)/d+2)/6; break;
            case bn: h=((rn-gn)/d+4)/6; break;
          }
          return { h: Math.round(h*360), s: Math.round(s*100), l: Math.round(l*100) };
        })();

    const { h, s, l } = hsl;
    const ro = deg => ((deg % 360) + 360) % 360;

    return {
      complementary: [hslToHex(ro(h+180), s, l)],
      analogous:     [hslToHex(ro(h-30),  s, l), hslToHex(ro(h+30),  s, l)],
      triadic:       [hslToHex(ro(h+120), s, l), hslToHex(ro(h+240), s, l)],
      split:         [hslToHex(ro(h+150), s, l), hslToHex(ro(h+210), s, l)],
    };
  }

  // ── API pública ──────────────────────────────────────────────────────────

  function classify(r, g, b) {
    const hsl = (typeof ColorConverter !== 'undefined')
      ? ColorConverter.rgbaToHsl(r, g, b)
      : (() => {
          const rn=r/255,gn=g/255,bn=b/255;
          const max=Math.max(rn,gn,bn),min=Math.min(rn,gn,bn);
          const l=(max+min)/2,d=max-min;
          const s=d===0?0:(l>0.5?d/(2-max-min):d/(max+min));
          let h=0;
          if(d) switch(max){
            case rn:h=((gn-bn)/d+(gn<bn?6:0))/6;break;
            case gn:h=((bn-rn)/d+2)/6;break;
            case bn:h=((rn-gn)/d+4)/6;break;
          }
          return{h:Math.round(h*360),s:Math.round(s*100),l:Math.round(l*100)};
        })();

    const x = encode(hsl.h, hsl.s, hsl.l);
    const { a2 } = forward(x);
    const idx  = a2.indexOf(Math.max(...a2));
    const name = CATEGORIES[idx];
    const conf = Math.round(a2[idx] * 100);
    const prof = PROFILES[name];

    return { name, confidence: conf, mood: prof.mood, tags: prof.tags };
  }

  function analyze(r, g, b) {
    return {
      classification: classify(r, g, b),
      harmonies: harmonies(r, g, b),
    };
  }

  // Permite esperar a que la red esté lista
  function whenReady(cb) { ensureReady(cb); }

  return { analyze, classify, whenReady };
})();
