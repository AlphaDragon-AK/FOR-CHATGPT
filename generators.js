// --- HELPER FUNCTIONS ---
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeOptions(correct, wrongArray) {
  const correctStr = String(correct);
  const uniqueWrongs = [...new Set(wrongArray.map(String))].filter(
    (item) => item !== correctStr,
  );

  let offset = 1;
  while (uniqueWrongs.length < 3) {
    const candidate = !isNaN(Number(correct))
      ? String(Number(correct) + offset * 3)
      : `${correctStr} (${offset})`;
    if (candidate !== correctStr && !uniqueWrongs.includes(candidate)) {
      uniqueWrongs.push(candidate);
    }
    offset++;
  }

  const finalOptions = [correctStr, ...uniqueWrongs.slice(0, 3)];
  return finalOptions.sort(() => Math.random() - 0.5);
}

// --- 1. LINEAR ALGEBRA (6 Fair A/L Sub-Types: Two-Sided, Brackets, Cross-Multiply, Sign-Flip, Inverse Fraction) ---
function genLinearAlgebra() {
  const type = randInt(1, 6);
  const x = randInt(2, 10);

  if (type === 1) {
    // Type 1: (a + k)x + b = kx + c
    const k = randInt(2, 5);
    const a = randInt(2, 6);
    const b = randInt(1, 12);
    const c = a * x + b;

    return {
      topic: "Linear Algebra",
      question: `${a + k}x + ${b} = ${k}x + ${c} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(x, [x + 1, x - 1, x + 2, a + k]),
      answer: String(x),
      steps: `Step 1: x පද වම් පසට ගන්න: (${a + k} - ${k})x = ${c} - ${b}\nStep 2: ${a}x = ${c - b}  ⇒  x = ${x}.`,
    };
  } else if (type === 2) {
    // Type 2: a(x + b) = c
    const a = randInt(2, 6);
    const b = randInt(1, 8);
    const c = a * (x + b);

    return {
      topic: "Linear Algebra",
      question: `${a}(x + ${b}) = ${c} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(x, [x + b, x - 1, x + 2, c - b]),
      answer: String(x),
      steps: `Step 1: දෙපසම ${a} න් බෙදන්න: x + ${b} = ${c / a}\nStep 2: x = ${c / a} - ${b} = ${x}.`,
    };
  } else if (type === 3) {
    // Type 3: (x + b) / a = c
    const a = randInt(2, 5);
    const b = randInt(1, 9);
    const c = randInt(3, 8);
    const ans = a * c - b;

    return {
      topic: "Linear Algebra",
      question: `(x + ${b}) / ${a} = ${c} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(ans, [ans + b, a * c + b, ans - 2, c + b]),
      answer: String(ans),
      steps: `Step 1: හරස් ගුණිතයෙන්: x + ${b} = ${c} × ${a} = ${a * c}\nStep 2: x = ${a * c} - ${b} = ${ans}.`,
    };
  } else if (type === 4) {
    // Type 4: හරයන් 2ක් සහිත හරස් ගුණිත භාගික සමීකරණ: (2x - q) / a = (x + s) / b
    const a = randInt(3, 5);
    const b = randInt(2, a - 1); // a > b (එවිට 2b - a > 0 හෝ වෙනස් අගයක් වේ)
    const p = randInt(2, 3);
    const r = 1;
    const q = randInt(1, 5);
    // (px - q) / a = (x + s) / b  =>  b(px - q) = a(x + s)  =>  (bp - a)x = as + bq
    // bp ≠ a වීම තහවුරු කරයි
    const adjA = b * p === a ? a + 1 : a;
    const lhsVal = b * (p * x - q);
    // adjA * (x + s) = lhsVal  =>  s = (lhsVal / adjA) - x (s පූර්ණ සංඛ්‍යාවක් වීමට p*x - q ගුණාකාරයක් කරමු)
    const kMult = randInt(2, 6);
    const s = b * kMult - x;
    const cleanQ = p * x - adjA * kMult; // px - cleanQ = adjA * kMult => LHS = b * kMult, RHS = (x + s)/b = kMult!
    const qStr = cleanQ >= 0 ? `- ${cleanQ}` : `+ ${Math.abs(cleanQ)}`;
    const sStr = s >= 0 ? `+ ${s}` : `- ${Math.abs(s)}`;

    return {
      topic: "Linear Algebra",
      question: `(${p}x ${qStr}) / ${adjA} = (x ${sStr}) / ${b} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(x, [x + 1, x - 1, x + 2, kMult]),
      answer: String(x),
      steps: `Step 1: හරස් ගුණිතයෙන්: ${b}(${p}x ${qStr}) = ${adjA}(x ${sStr})\nStep 2: සුළු කර x පද වම් පසට ගත් විට x = ${x}.`,
    };
  } else if (type === 5) {
    // Type 5: වරහන් 2ක් සහ සෘණ ලකුණු මාරු වීමේ Trap එක: a(x - b) - c(x - d) = k
    const c = randInt(2, 3);
    const a = c + randInt(1, 2); // a > c
    const b = randInt(1, 4);
    const d = randInt(2, 6);
    const k = a * (x - b) - c * (x - d);
    // Trap: -c(-d) වෙනුවට -cd දැමූ විට ලැබෙන වැරදි x අගය
    const signTrap = Math.round((k + a * b + c * d) / (a - c));

    return {
      topic: "Linear Algebra",
      question: `${a}(x - ${b}) - ${c}(x - ${d}) = ${k} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(x, [signTrap, x + 1, x - 1, x + 2]),
      answer: String(x),
      steps: `Step 1: වරහන් ඉවත් කරන්න: ${a}x - ${a * b} - ${c}x + ${c * d} = ${k}\nStep 2: ${a - c}x + (${c * d - a * b}) = ${k}  ⇒  x = ${x}.`,
    };
  } else {
    // Type 6: ප්‍රතිලෝම භාගික සමීකරණ (N / (x + a) = k) හෝ ආදේශ සමීකරණ (ax - by = c, y = m)
    if (randInt(0, 1) === 0) {
      const a = randInt(1, 5);
      const k = randInt(2, 5);
      const N = k * (x + a);

      return {
        topic: "Linear Algebra",
        question: `${N} / (x + ${a}) = ${k} නම්, x හි අගය කුමක්ද?`,
        options: makeOptions(x, [x + a, x - 1, x + 2, N / k]),
        answer: String(x),
        steps: `Step 1: හරස් ගුණිතයෙන්: ${k}(x + ${a}) = ${N}  ⇒  x + ${a} = ${N / k}\nStep 2: x = ${N / k} - ${a} = ${x}.`,
      };
    } else {
      const a = randInt(2, 5);
      const b = randInt(2, 4);
      const y = randInt(2, 6);
      const c = a * x - b * y;

      return {
        topic: "Linear Algebra",
        question: `${a}x - ${b}y = ${c} සමීකරණයේ y = ${y} විට x හි අගය කුමක්ද?`,
        options: makeOptions(x, [
          x + 1,
          x - 1,
          Math.round((c - b * y) / a),
          x + 2,
        ]),
        answer: String(x),
        steps: `Step 1: y = ${y} ආදේශ කරන්න: ${a}x - ${b}(${y}) = ${c}\nStep 2: ${a}x = ${c + b * y}  ⇒  x = ${x}.`,
      };
    }
  }
}

// --- 2. INDICES & SURDS (Sub-Types 4ක් + No m===n Duplicates) ---
function genIndicesSurds() {
  const type = randInt(1, 4);

  if (type === 1) {
    // Type 1: දර්ශක සමීකරණ (Bases 2, 3, 5)
    const bases = Array.of(2, 3, 5);
    const base = bases[randInt(0, bases.length - 1)];
    const a = randInt(2, 4);
    const x = randInt(1, 3);
    const b = randInt(1, 4);
    const c =
      base === 5
        ? randInt(2, 4)
        : base === 3
          ? randInt(3, 5)
          : Math.min(9, a * x + b);
    const finalX = base === 2 ? Math.floor((c - b) / a) || 1 : 1;
    const finalB = c - a * finalX;
    const rhs = Math.pow(base, c);

    return {
      topic: "Indices & Surds",
      question: `${base}^(${a}x ${finalB >= 0 ? "+ " + finalB : "- " + Math.abs(finalB)}) = ${rhs} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(finalX, [
        finalX + 1,
        finalX + 2,
        c,
        a + Math.abs(finalB),
      ]),
      answer: String(finalX),
      steps: `Step 1: ${rhs} = ${base}^${c}\nStep 2: ${a}x ${finalB >= 0 ? "+ " + finalB : "- " + Math.abs(finalB)} = ${c}  ⇒  x = ${finalX}`,
    };
  } else if (type === 2) {
    // Type 2: කරණි එකතු කිරීම (√2 හෝ √3 පාදයෙන්, m !== n)
    const surd = randInt(1, 2) === 1 ? 2 : 3;
    const m = randInt(2, 6);
    let n = randInt(2, 6);
    if (m === n) n = m === 6 ? 2 : m + 1;
    const ans = `${m + n}√${surd}`;

    return {
      topic: "Indices & Surds",
      question: `√${m * m * surd} + √${n * n * surd} හි සරලතම අගය කුමක්ද?`,
      options: makeOptions(ans, [
        `${m * n}√${surd}`,
        `${m + n + 1}√${surd}`,
        `${Math.abs(m - n) + 1}√${surd}`,
      ]),
      answer: ans,
      steps: `Step 1: √${m * m * surd} = ${m}√${surd} සහ √${n * n * surd} = ${n}√${surd}\nStep 2: එකතුව = ${ans}`,
    };
  } else if (type === 3) {
    // Type 3: දර්ශක නීති සුළු කිරීම (a^m × a^n) / a^k
    const base = randInt(2, 5);
    const m = randInt(4, 8);
    const n = randInt(2, 5);
    const k = m + n - randInt(2, 3);
    const pow = m + n - k;
    const ans = Math.pow(base, pow);

    return {
      topic: "Indices & Surds",
      question: `(${base}^${m} × ${base}^${n}) / ${base}^${k} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        ans * base,
        Math.pow(base, pow - 1),
        base * pow,
      ]),
      answer: String(ans),
      steps: `Step 1: ${base}^(${m} + ${n} - ${k}) = ${base}^${pow}\nStep 2: ${base}^${pow} = ${ans}`,
    };
  } else {
    // Type 4: 100% Procedural භාගික දර්ශක (base^(n/d))
    const r = randInt(2, 5); // මූල සංඛ්‍යාව (2, 3, 4, 5)
    const d = r === 5 ? 2 : randInt(2, 3); // හරය (5^3 = 125 නිසා d=2 තබයි)
    const n = d === 2 ? 3 : randInt(2, 4); // ලවය (n ≠ d වන ලෙස)
    const base = Math.pow(r, d); // උදා: 2^3 = 8, 3^2 = 9, 4^3 = 64
    const ans = Math.pow(r, n); // උදා: (2^3)^(2/3) = 2^2 = 4

    return {
      topic: "Indices & Surds",
      question: `${base}^(${n}/${d}) හි අගය කුමක්ද?`,
      options: makeOptions(ans, [r * n, Math.pow(r, n - 1), base / d, ans + r]),
      answer: String(ans),
      steps: `Step 1: ${base} = ${r}^${d} ලෙස ලියන්න.\nStep 2: (${r}^${d})^(${n}/${d}) = ${r}^${n} = ${ans}`,
    };
  }
}

// --- 3. QUADRATIC EQUATIONS (7 A/L Sub-Types — Part 1: Types 1 to 3) ---
function genQuadraticEq() {
  const type = randInt(1, 7);

  if (type === 1) {
    // Type 1: සම්මත x² + bx + c = 0
    let r1 = randInt(-6, 6);
    if (r1 === 0) r1 = -2;
    let r2 = randInt(-6, 6);
    if (r2 === 0 || r2 === r1) r2 = r1 > 0 ? -3 : 4;

    const b = -(r1 + r2);
    const c = r1 * r2;
    const bStr = b === 0 ? "" : b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
    const cStr = c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    const ans = `x = ${r1}, ${r2}`;

    return {
      topic: "Quadratic Equations",
      question: `x² ${bStr} ${cStr} = 0 සමීකරණයේ මූල මොනවාද?`,
      options: makeOptions(ans, [
        r1 + r2 === 0 ? `x = ${r1}, ${r1}` : `x = ${-r1}, ${-r2}`,
        `x = ${r1}, ${-r2}`,
        `x = ${-r1}, ${r2}`,
        `x = ${r1 + 1}, ${r2 - 1}`,
      ]),

      answer: ans,
      steps: `Step 1: (x ${r1 >= 0 ? "- " + r1 : "+ " + Math.abs(r1)})(x ${r2 >= 0 ? "- " + r2 : "+ " + Math.abs(r2)}) = 0\nStep 2: x = ${r1}, ${r2}`,
    };
  } else if (type === 2) {
    // Type 2: දෙපැත්තේම පද සහිත සමීකරණ
    if (randInt(0, 1) === 0) {
      const r1 = randInt(1, 5);
      let r2 = randInt(2, 6);
      if (r1 === r2) r2 += 1;

      const p = randInt(2, 5);
      const q = r1 + r2 + 1 - p;
      const c = p * q - r1 * r2;
      const qStr = q >= 0 ? `- ${q}` : `+ ${Math.abs(q)}`;
      const ans = `x = ${r1}, ${r2}`;

      return {
        topic: "Quadratic Equations",
        question: `(x - ${p})(x ${qStr}) + x = ${c} සමීකරණයේ මූල මොනවාද?`,
        options: makeOptions(ans, [
          `x = ${p}, ${q}`,
          `x = ${-r1}, ${-r2}`,
          `x = ${r1}, ${-r2}`,
          `x = ${r1 + 1}, ${r2 + 1}`,
        ]),
        answer: ans,
        steps: `Step 1: ප්‍රසාරණය කර සම්මත ආකාරයට සකසන්න: x² - ${r1 + r2}x + ${r1 * r2} = 0\nStep 2: (x - ${r1})(x - ${r2}) = 0  ⇒  x = ${r1}, ${r2}.`,
      };
    } else {
      const r1 = randInt(-5, -1);
      const r2 = randInt(1, 4);
      const p = -(r1 + r2);
      const q = randInt(2, 9);
      const r = q - r1 * r2;
      const pStr = p === 0 ? "" : `${p}x + `;
      const ans = `x = ${r1}, ${r2}`;

      return {
        topic: "Quadratic Equations",
        question: `${pStr}${q} = -x² + ${r} සමීකරණයේ මූල මොනවාද?`,
        options: makeOptions(ans, [
          r1 + r2 === 0 ? `x = ${r1}, ${r1}` : `x = ${-r1}, ${-r2}`,

          `x = ${r1}, ${-r2}`,
          `x = ${-r1}, ${r2}`,
          `x = 0, ${-p}`,
        ]),
        answer: ans,
        steps: `Step 1: සියලු පද වම් පසට ගන්න: x² + ${p}x + (${q - r}) = 0\nStep 2: සාධක කැඩූ විට x = ${r1}, ${r2}.`,
      };
    }
  } else if (type === 3) {
    // Type 3: වර්ග පූර්ණ ආකාරය: (x - h)² = k²
    const h = randInt(1, 6);
    const k = randInt(2, 6);
    const r1 = h + k;
    const r2 = h - k;
    const ans = `x = ${r1}, ${r2}`;

    return {
      topic: "Quadratic Equations",
      question: `(x - ${h})² = ${k * k} සමීකරණයේ මූල මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${r1}, ${-r1}`,
        `x = ${r1}, ${h}`,
        `x = ${k}, ${-k}`,
        `x = ${r2}, ${r2 === 0 ? -1 : -r2}`,
      ]),
      answer: ans,
      steps: `Step 1: දෙපසම වර්ගමූලය ගන්න: x - ${h} = ±${k}\nStep 2: x = ${h} + ${k} = ${r1} හෝ x = ${h} - ${k} = ${r2}.`,
    };
  } else if (type === 4) {
    // Type 4: ප්‍රතිලෝම වර්ගජ සමීකරණ: x + (k / x) = m
    const r1 = randInt(1, 5);
    let r2 = randInt(2, 6);
    if (r1 === r2) r2 += 1;
    const m = r1 + r2;
    const k = r1 * r2;
    const ans = `x = ${r1}, ${r2}`;

    return {
      topic: "Quadratic Equations",
      question: `x + (${k} / x) = ${m} සමීකරණයේ මූල මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${-r1}, ${-r2}`,
        `x = ${k}, ${m}`,
        `x = 1, ${k}`,
        `x = ${r1}, ${-r2}`,
      ]),
      answer: ans,
      steps: `Step 1: දෙපසම x න් ගුණ කරන්න (x ≠ 0): x² - ${m}x + ${k} = 0\nStep 2: (x - ${r1})(x - ${r2}) = 0  ⇒  x = ${r1}, ${r2}.`,
    };
  } else if (type === 5) {
    // Type 5: Golden Ratio (x = 1 + 1/x) සහ කරණි මූල සමීකරණ
    const cases = [
      {
        q: "x = 1 + (1 / x) සමීකරණයේ ධන මූලය (Positive Root) කුමක්ද?",
        ans: "(1 + √5) / 2",
        wrongs: ["(1 - √5) / 2", "(-1 + √5) / 2", "(1 + √3) / 2"],
        step: "x² - x - 1 = 0  ⇒  x = (1 ± √5) / 2. ධන මූලය = (1 + √5) / 2.",
      },
      {
        q: "x + (1 / x) = 4 සමීකරණයේ විශාලම මූලය කුමක්ද?",
        ans: "2 + √3",
        wrongs: ["2 - √3", "4 + √3", "2 + √5"],
        step: "x² - 4x + 1 = 0  ⇒  x = 2 ± √3. විශාලම මූලය = 2 + √3.",
      },
      {
        q: "x - (1 / x) = 2 සමීකරණයේ ධන මූලය කුමක්ද?",
        ans: "1 + √2",
        wrongs: ["1 - √2", "2 + √2", "-1 + √2"],
        step: "x² - 2x - 1 = 0  ⇒  x = 1 ± √2. ධන මූලය = 1 + √2.",
      },
    ];
    const sc = cases[randInt(0, cases.length - 1)];

    return {
      topic: "Quadratic Equations",
      question: sc.q,
      options: makeOptions(sc.ans, sc.wrongs),
      answer: sc.ans,
      steps: `Step 1: දෙපසම x න් ගුණ කර සම්මත වර්ගජ සමීකරණය සාදන්න.\nStep 2: ${sc.step}`,
    };
  } else if (type === 6) {
    // Type 6: x(x + a) = bx (Constraint-Filtered Options: x < 0 නම් සියලු options ≤ 0, x > 0 නම් ≥ 0!)
    const a = randInt(2, 6);
    let b = randInt(1, 5);
    if (a === b) b += 1;
    const r2 = b - a;

    if (r2 < 0) {
      return {
        topic: "Quadratic Equations",
        question: `x(x + ${a}) = ${b}x සමීකරණයේ x < 0 තෘප්ත කරන මූලය කුමක්ද?`,
        options: makeOptions(r2, [0, r2 - 1, r2 - 2, -(a + b)]),
        answer: String(r2),
        steps: `Step 1: x² + (${a - b})x = 0  ⇒  මූල = 0 සහ ${r2}.\nStep 2: x < 0 තෘප්ත කරන මූලය = ${r2}.`,
      };
    } else {
      return {
        topic: "Quadratic Equations",
        question: `x(x + ${a}) = ${b}x සමීකරණයේ x > 0 තෘප්ත කරන මූලය කුමක්ද?`,
        options: makeOptions(r2, [0, r2 + 1, r2 + 2, a + b]),
        answer: String(r2),
        steps: `Step 1: x² - ${r2}x = 0  ⇒  මූල = 0 සහ ${r2}.\nStep 2: x > 0 තෘප්ත කරන මූලය = ${r2}.`,
      };
    }
  } else {
    // Type 7: බහු-සාධක සමීකරණ — සැමවිටම "ප්‍රභින්න මූල (Distinct Roots)" අසන Procedural Vieta-Trap Engine!
    const sub = randInt(1, 5);

    if (sub === 1) {
      // Sub 1: ඒකජ සාධක 3 සිට 5 දක්වා (සමාන සාධකයක්ද අහඹු ලෙස ඇතුළත් විය හැක!)
      const count = randInt(3, 5);
      const pool = Array.of(-4, -3, -2, -1, 1, 2, 3, 4, 5);
      const shuffled = pool.sort(() => Math.random() - 0.5);
      const distinctRoots = shuffled.slice(0, count);

      const dupIdx = randInt(0, distinctRoots.length - 1);
      const eqStr =
        distinctRoots
          .map((r, idx) => {
            const term = `(x ${r > 0 ? "- " + r : "+ " + Math.abs(r)})`;
            return idx === dupIdx ? `${term}²` : term;
          })
          .join("") + " = 0";

      const askMode = randInt(1, 3);
      if (askMode === 1) {
        const sum = distinctRoots.reduce((acc, v) => acc + v, 0);
        const dupTrap = sum + distinctRoots[dupIdx];
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල (Distinct Roots) එකතුව කුමක්ද?`,
          options: makeOptions(sum, [-sum, dupTrap, -dupTrap, sum + 2]),
          answer: String(sum),
          steps: `Step 1: ප්‍රභින්න මූල = {${distinctRoots.join(", ")}}.\nStep 2: එකතුව = ${sum}.`,
        };
      } else if (askMode === 2) {
        const prod = distinctRoots.reduce((acc, v) => acc * v, 1);
        const dupTrap = prod * distinctRoots[dupIdx];
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල (Distinct Roots) ගුණිතය කුමක්ද?`,
          options: makeOptions(prod, [-prod, dupTrap, -dupTrap, prod + 4]),
          answer: String(prod),
          steps: `Step 1: ප්‍රභින්න මූල = {${distinctRoots.join(", ")}}.\nStep 2: ගුණිතය = ${prod}.`,
        };
      } else {
        const evenRoots = distinctRoots.filter((r) => Math.abs(r) % 2 === 0);
        const evenSum = evenRoots.reduce((acc, v) => acc + v, 0);
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න ඉරට්ටේ (Even) මූලවල එකතුව කුමක්ද?`,
          options: makeOptions(evenSum, [
            evenSum + 2,
            evenSum - 2,
            -evenSum + 4,
            evenSum + 4,
          ]),
          answer: String(evenSum),
          steps: `Step 1: ප්‍රභින්න මූල: ${distinctRoots.join(", ")}\nStep 2: ඉරට්ටේ මූල (${evenRoots.join(", ") || "නැත"}) එකතුව = ${evenSum}.`,
        };
      }
    } else if (sub === 2) {
      // Sub 2: (x² + kx)(x + a)(x + b) = 0 — ප්‍රභින්න මූල
      const k = randInt(1, 3);
      const a = randInt(2, 5);
      let b = randInt(2, 6);
      if (a === b) b += 1;
      const fakeProd = -k * -a * -b;
      const realSum = -k - a - b;

      if (randInt(0, 1) === 0) {
        return {
          topic: "Quadratic Equations",
          question: `(x² + ${k}x)(x + ${a})(x + ${b}) = 0 සමීකරණයේ ප්‍රභින්න මූලවල ගුණිතය කුමක්ද?`,
          options: makeOptions(0, [fakeProd, -fakeProd, realSum]),
          answer: "0",
          steps: `Step 1: ප්‍රභින්න මූල = {0, -${k}, -${a}, -${b}}.\nStep 2: ගුණිතය = 0.`,
        };
      } else {
        return {
          topic: "Quadratic Equations",
          question: `(x² + ${k}x)(x + ${a})(x + ${b}) = 0 සමීකරණයේ ප්‍රභින්න මූලවල එකතුව කුමක්ද?`,
          options: makeOptions(realSum, [-realSum, -(a + b), a + b]),
          answer: String(realSum),
          steps: `Step 1: ප්‍රභින්න මූල = {0, -${k}, -${a}, -${b}}.\nStep 2: එකතුව = ${realSum}.`,
        };
      }
    } else if (sub === 3) {
      // Sub 3: (x² - s1*x + p1)(x² + s2*x + p2) = 0 (වෙනස් මූල 4ක් සහිත වර්ගජ 2ක් + 4-Trap Vieta System!)
      const r1 = randInt(1, 3),
        r2 = randInt(4, 6);
      const r3 = randInt(-5, -3),
        r4 = randInt(-2, -1);
      const s1 = r1 + r2,
        p1 = r1 * r2;
      const s2 = -(r3 + r4),
        p2 = r3 * r4;
      const eqStr = `(x² - ${s1}x + ${p1})(x² + ${s2}x + ${p2}) = 0`;

      if (randInt(0, 1) === 0) {
        const ans = s1 - s2;
        const multTrap = s1 * -s2 === ans ? ans + 3 : s1 * -s2;
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල එකතුව කුමක්ද?`,
          options: makeOptions(ans, [-ans, multTrap, -multTrap]),
          answer: String(ans),
          steps: `Step 1: ප්‍රභින්න මූල = {${r1}, ${r2}, ${r3}, ${r4}}.\nStep 2: එකතුව = ${s1} + (${-s2}) = ${ans}.`,
        };
      } else {
        const ans = p1 * p2;
        const addTrap = p1 + p2 === ans ? ans + 4 : p1 + p2;
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල ගුණිතය කුමක්ද?`,
          options: makeOptions(ans, [-ans, addTrap, -addTrap]),
          answer: String(ans),
          steps: `Step 1: ප්‍රභින්න මූල = {${r1}, ${r2}, ${r3}, ${r4}}.\nStep 2: ගුණිතය = ${p1} × ${p2} = ${ans}.`,
        };
      }
    } else if (sub === 4) {
      // Sub 4: පූර්ණ වර්ග වර්ගජ 2ක ගුණිතය: (x² + 2ax + a²)(x² - 2bx + b²) = 0
      const a = randInt(1, 4);
      let b = randInt(1, 5);
      if (a === b) b += 1;
      const vietaSumTrap = -2 * a + 2 * b;
      const distinctSum = -a + b;
      const distinctProd = -a * b;

      const eqStr = `(x² + ${2 * a}x + ${a * a})(x² - ${2 * b}x + ${b * b}) = 0`;
      if (randInt(0, 1) === 0) {
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල (Distinct Roots) එකතුව කුමක්ද?`,
          options: makeOptions(distinctSum, [
            vietaSumTrap,
            -vietaSumTrap,
            -distinctSum,
          ]),
          answer: String(distinctSum),
          steps: `Step 1: (x + ${a})²(x - ${b})² = 0 බැවින් ප්‍රභින්න මූල = {-${a}, ${b}} පමණි!\nStep 2: එකතුව = -${a} + ${b} = ${distinctSum}.`,
        };
      } else {
        const vietaProdTrap = a * a * b * b;
        return {
          topic: "Quadratic Equations",
          question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල (Distinct Roots) ගුණිතය කුමක්ද?`,
          options: makeOptions(distinctProd, [
            vietaProdTrap,
            -distinctProd,
            a + b,
          ]),
          answer: String(distinctProd),
          steps: `Step 1: (x + ${a})²(x - ${b})² = 0 බැවින් ප්‍රභින්න මූල = {-${a}, ${b}}.\nStep 2: ගුණිතය = (-${a})(${b}) = ${distinctProd}.`,
        };
      }
    } else {
      // Sub 5: එක් සාධකයක් ප්‍රභින්න මූල 2ක් + අනෙක පූර්ණ වර්ගයක්: (x² - s1*x + p1)(x² + 2kx + k²) = 0
      const r1 = randInt(1, 3),
        r2 = randInt(4, 6);
      const s1 = r1 + r2,
        p1 = r1 * r2;
      const k = randInt(1, 4);
      const distinctSum = r1 + r2 - k;
      const vietaSumTrap = s1 - 2 * k;
      const eqStr = `(x² - ${s1}x + ${p1})(x² + ${2 * k}x + ${k * k}) = 0`;

      return {
        topic: "Quadratic Equations",
        question: `${eqStr} සමීකරණයේ ප්‍රභින්න මූලවල (Distinct Roots) එකතුව කුමක්ද?`,
        options: makeOptions(distinctSum, [
          vietaSumTrap,
          -distinctSum,
          r1 + r2 + k,
        ]),
        answer: String(distinctSum),
        steps: `Step 1: (x - ${r1})(x - ${r2})(x + ${k})² = 0 බැවින් ප්‍රභින්න මූල = {${r1}, ${r2}, -${k}}.\nStep 2: එකතුව = ${r1} + ${r2} + (-${k}) = ${distinctSum}.`,
      };
    }
  }
}
// --- 4. MODULUS & INEQUALITIES ---
function genModulus() {
  const type = randInt(1, 3);

  if (type === 1) {
    const k = randInt(2, 9);
    const ans = `x < -${k} හෝ x > ${k}`;
    return {
      topic: "Modulus & Inequalities",
      question: `|x| > ${k} අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
      options: makeOptions(ans, [
        `-${k} < x < ${k}`,
        `x > ${k}`,
        `x ≤ -${k} හෝ x ≥ ${k}`,
        `-${k} ≤ x ≤ ${k}`,
      ]),
      answer: ans,
      steps: `Step 1: |x| > a නම් x < -a හෝ x > a වේ.\nStep 2: එබැවින් |x| > ${k}  ⇒  x < -${k} හෝ x > ${k}.`,
    };
  } else if (type === 2) {
    const p = randInt(1, 4);
    const q = p + randInt(2, 6); // p < q
    const mid = (p + q) / 2;
    const midStr = Number.isInteger(mid) ? String(mid) : `${p + q}/2`;
    const ans = `x > ${midStr}`;
    return {
      topic: "Modulus & Inequalities",
      question: `|x - ${p}| > |x - ${q}| අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
      options: makeOptions(ans, [
        `x < ${midStr}`,
        `x > ${p + q}`,
        `x < -${midStr}`,
        `${p} < x < ${q}`,
      ]),
      answer: ans,
      steps: `Step 1: දෙපසම වර්ග කරන්න: (x - ${p})² > (x - ${q})²\nStep 2: x² - ${2 * p}x + ${p * p} > x² - ${2 * q}x + ${q * q}\nStep 3: ${2 * (q - p)}x > ${q * q - p * p}  ⇒  x > ${midStr}`,
    };
  } else {
    const a = randInt(2, 5);
    const b = randInt(1, 9);
    const c = randInt(2, 12);
    return {
      topic: "Modulus & Inequalities",
      question: `y = |${a}x - ${b}| + ${c} ශ්‍රිතයේ අවම (Minimum) අගය කුමක්ද?`,
      options: makeOptions(c, [0, b, c + b, -c]),
      answer: String(c),
      steps: `Step 1: ඕනෑම තාත්වික x සඳහා |${a}x - ${b}| ≥ 0 වේ.\nStep 2: අවම අගය ලැබෙන්නේ |${a}x - ${b}| = 0 විටය.\nStep 3: එබැවින් y හි අවම අගය = 0 + ${c} = ${c}.`,
    };
  }
}

// --- 5. LINEAR & RATIONAL INEQUALITIES (6 Sub-Types + Interval Notation + x² > k²) ---
function genLinearInequalities() {
  const type = randInt(1, 6);

  if (type === 1) {
    // Type 1: ax + b > c (කුඩාම පූර්ණ සංඛ්‍යාව)
    const a = randInt(2, 5);
    const b = randInt(1, 8);
    const xMin = randInt(2, 7);
    const c = a * (xMin - 1) + b + 1;

    return {
      topic: "Linear Inequalities",
      question: `${a}x + ${b} > ${c} අසමානතාව තෘප්ත කරන කුඩාම පූර්ණ සංඛ්‍යාව (Smallest Integer) කුමක්ද?`,
      options: makeOptions(xMin, [xMin - 1, xMin + 1, xMin + 2, xMin - 2]),
      answer: String(xMin),
      steps: `Step 1: ${a}x > ${c - b}  ⇒  x > ${((c - b) / a).toFixed(2)}\nStep 2: මීට වඩා විශාල කුඩාම පූර්ණ සංඛ්‍යාව = ${xMin}.`,
    };
  } else if (type === 2) {
    // Type 2: සෘණ සංගුණකයකින් බෙදීම (b - ax > c => විශාලම පූර්ණ සංඛ්‍යාව)
    const a = randInt(2, 5);
    const xMax = randInt(2, 6);
    const b = randInt(15, 28);
    const c = b - a * (xMax + 1) + 1;

    return {
      topic: "Linear Inequalities",
      question: `${b} - ${a}x > ${c} අසමානතාව තෘප්ත කරන විශාලම පූර්ණ සංඛ්‍යාව (Largest Integer) කුමක්ද?`,
      options: makeOptions(xMax, [xMax + 1, xMax - 1, xMax + 2, -xMax]),
      answer: String(xMax),
      steps: `Step 1: -${a}x > ${c - b}\nStep 2: සෘණ ${a} න් බෙදීමේදී අසමානතා ලකුණ මාරු වේ: x < ${((b - c) / a).toFixed(2)}\nStep 3: මීට වඩා කුඩා විශාලම පූර්ණ සංඛ්‍යාව = ${xMax}.`,
    };
  } else if (type === 3) {
    // Type 3: භාගික අසමානතා (x - a) / ((x - b)(x - c)) ≥ 0  හෝ  (x - a) / (x - b) ≤ 0
    if (randInt(0, 1) === 0) {
      const a = randInt(1, 3);
      const b = a + randInt(1, 2);
      const c = b + randInt(1, 3);
      const ans = `[${a}, ${b}) ∪ (${c}, ∞)`;

      return {
        topic: "Linear Inequalities",
        question: `(x - ${a}) / ((x - ${b})(x - ${c})) ≥ 0 අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
        options: makeOptions(ans, [
          `[${a}, ${b}] ∪ [${c}, ∞)`,
          `[${a}, ${b}) ∩ (${c}, ∞)`,
          `(${a}, ${b}) ∪ (${c}, ∞]`,
          `(-∞, ${a}] ∪ (${b}, ${c})`,
        ]),
        answer: ans,
        steps: `Step 1: හරය ශූන්‍ය විය නොහැකි බැවින් x ≠ ${b}, ${c} (විවෘත වරහන්).\nStep 2: ලවය x = ${a} දී 0 වන බැවින් ${a} ඇතුළත් වේ ([${a}).\nStep 3: ලකුණු සටහන අනුව ප්‍රාන්තරය = [${a}, ${b}) ∪ (${c}, ∞).`,
      };
    } else {
      const a = randInt(-3, 2);
      const b = a + randInt(2, 5);
      const aStr = a >= 0 ? `- ${a}` : `+ ${Math.abs(a)}`;
      const ans = `[${a}, ${b})`;

      return {
        topic: "Linear Inequalities",
        question: `(x ${aStr}) / (x - ${b}) ≤ 0 අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
        options: makeOptions(ans, [
          `[${a}, ${b}]`,
          `(${a}, ${b}]`,
          `(-∞, ${a}] ∪ (${b}, ∞)`,
          `(-∞, ${a}] ∩ (${b}, ∞)`,
        ]),
        answer: ans,
        steps: `Step 1: x ≠ ${b} බැවින් ${b} ට විවෘත වරහනක් ( ) යෙදේ.\nStep 2: x = ${a} විට අගය 0 වන බැවින් [${a} ඇතුළත් වේ.\nStep 3: විසඳුම් ප්‍රාන්තරය = [${a}, ${b}).`,
      };
    }
  } else if (type === 4) {
    // Type 4: කුලක, අසමානතා සහ x² > k² ප්‍රාන්තර අංකනයට (Interval Notation) හැරවීම
    const sub = randInt(1, 3);
    if (sub === 1) {
      const k = randInt(2, 8);
      const ans = `(-∞, ${k}) ∪ (${k}, ∞)`;

      return {
        topic: "Linear Inequalities",
        question: `x ∈ ℝ - {${k}} යන්න ප්‍රාන්තර අංකනයෙන් (Interval Notation) නිවැරදිව දැක්වෙන්නේ කෙසේද?`,
        options: makeOptions(ans, [
          `(-∞, ${k}) ∩ (${k}, ∞)`,
          `(-∞, ${k}] ∪ [${k}, ∞)`,
          `[-∞, ${k}) ∪ (${k}, ∞]`,
          `(${k}, ∞)`,
        ]),
        answer: ans,
        steps: `Step 1: ${k} හැර අනෙක් සියලුම තාත්වික සංඛ්‍යා (-∞ සිට ${k} දක්වා සහ ${k} සිට ∞ දක්වා කුලක දෙකේ මේලය ∪) වේ.\nStep 2: පිළිතුර = (-∞, ${k}) ∪ (${k}, ∞).`,
      };
    } else if (sub === 2) {
      const a = randInt(1, 4);
      const b = a + randInt(2, 4);
      const ans = `(-∞, ${a}) ∪ [${b}, ∞)`;

      return {
        topic: "Linear Inequalities",
        question: `x < ${a} හෝ x ≥ ${b} යන්න ප්‍රාන්තර අංකනයෙන් නිවැරදිව ලියූ විට කුමක්ද?`,
        options: makeOptions(ans, [
          `(-∞, ${a}) ∩ [${b}, ∞)`,
          `(-∞, ${a}] ∪ (${b}, ∞)`,
          `(-∞, ${a}) ∪ [${b}, ∞]`,
          `[${a}, ${b})`,
        ]),
        answer: ans,
        steps: `Step 1: x < ${a} යනු (-∞, ${a}) වන අතර x ≥ ${b} යනු [${b}, ∞) වේ.\nStep 2: "හෝ" යන්න මේලය (∪) මගින් දැක්වේ: (-∞, ${a}) ∪ [${b}, ∞).`,
      };
    } else {
      const k = randInt(2, 7);
      if (randInt(0, 1) === 0) {
        const ans = `(-∞, -${k}) ∪ (${k}, ∞)`;
        return {
          topic: "Linear Inequalities",
          question: `x² > ${k * k} අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
          options: makeOptions(ans, [
            `(${k}, ∞)`,
            `(-∞, -${k}] ∪ [${k}, ∞)`,
            `(-∞, -${k}) ∩ (${k}, ∞)`,
            `(-${k}, ${k})`,
          ]),
          answer: ans,
          steps: `Step 1: x² - ${k * k} > 0  ⇒  (x + ${k})(x - ${k}) > 0\nStep 2: x < -${k} හෝ x > ${k}  ⇒  (-∞, -${k}) ∪ (${k}, ∞).`,
        };
      } else {
        const ans = `[-${k}, ${k}]`;
        return {
          topic: "Linear Inequalities",
          question: `x² ≤ ${k * k} අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
          options: makeOptions(ans, [
            `(-${k}, ${k})`,
            `(-∞, ${k}]`,
            `(-∞, -${k}] ∪ [${k}, ∞)`,
            `[0, ${k}]`,
          ]),
          answer: ans,
          steps: `Step 1: x² - ${k * k} ≤ 0  ⇒  (x + ${k})(x - ${k}) ≤ 0\nStep 2: -${k} ≤ x ≤ ${k}  ⇒  [-${k}, ${k}].`,
        };
      }
    }
  } else if (type === 5) {
    // Type 5: දෙපැත්තේම x පද සහ වරහන්: a(x - b) ≥ cx + d
    const c = randInt(2, 4);
    const a = c + randInt(2, 3);
    const b = randInt(1, 4);
    const xMin = randInt(3, 8);
    const d = (a - c) * xMin - a * b;
    const dStr = d >= 0 ? `+ ${d}` : `- ${Math.abs(d)}`;

    return {
      topic: "Linear Inequalities",
      question: `${a}(x - ${b}) ≥ ${c}x ${dStr} අසමානතාව තෘප්ත කරන කුඩාම x අගය කුමක්ද?`,
      options: makeOptions(xMin, [xMin + 1, xMin - 1, xMin + 2, a * b]),
      answer: String(xMin),
      steps: `Step 1: ${a}x - ${a * b} ≥ ${c}x ${dStr}\nStep 2: ${a - c}x ≥ ${a * b + d}  ⇒  x ≥ ${xMin}\nStep 3: කුඩාම x අගය = ${xMin}.`,
    };
  } else {
    // Type 6: සාධක කැඩෙන වර්ගජ අසමානතා (Interval Notation වලින්: ≤, ≥, <, >)
    const a = randInt(1, 4);
    const b = a + randInt(2, 5);
    const mode = randInt(1, 3);

    if (mode === 1) {
      const ans = `[${a}, ${b}]`;
      return {
        topic: "Linear Inequalities",
        question: `(x - ${a})(x - ${b}) ≤ 0 අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
        options: makeOptions(ans, [
          `(${a}, ${b})`,
          `(-∞, ${a}] ∪ [${b}, ∞)`,
          `(-∞, ${a}] ∩ [${b}, ∞)`,
          `[${a}, ${b})`,
        ]),
        answer: ans,
        steps: `Step 1: ≤ 0 බැවින් මූල අතර ප්‍රාන්තරය (සංවෘත වරහන් සමඟ) ගැනේ: [${a}, ${b}].`,
      };
    } else if (mode === 2) {
      const ans = `(-∞, ${a}] ∪ [${b}, ∞)`;
      return {
        topic: "Linear Inequalities",
        question: `(x - ${a})(x - ${b}) ≥ 0 අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
        options: makeOptions(ans, [
          `(-∞, ${a}] ∩ [${b}, ∞)`,
          `(-∞, ${a}) ∪ (${b}, ∞)`,
          `[${a}, ${b}]`,
          `(-∞, ${a}] ∪ [${b}, ∞]`,
        ]),
        answer: ans,
        steps: `Step 1: ≥ 0 බැවින් මූල වලින් පිටත ප්‍රාන්තර දෙකේ මේලය ගැනේ: (-∞, ${a}] ∪ [${b}, ∞).`,
      };
    } else {
      const ans = `(${a}, ${b})`;
      return {
        topic: "Linear Inequalities",
        question: `(x - ${a})(x - ${b}) < 0 අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද?`,
        options: makeOptions(ans, [
          `[${a}, ${b}]`,
          `(-∞, ${a}) ∪ (${b}, ∞)`,
          `(-∞, ${a}) ∩ (${b}, ∞)`,
          `[${a}, ${b})`,
        ]),
        answer: ans,
        steps: `Step 1: < 0 (සමාන ලකුණ නැත) බැවින් විවෘත වරහන් යෙදේ: (${a}, ${b}).`,
      };
    }
  }
}

// --- 6. LOGARITHMS (5 Fair A/L Sub-Types — Zero Pattern Cheats!) ---
function genLogarithms() {
  const type = randInt(1, 5);

  if (type === 1) {
    // Type 1: එකම පාදයේ ලඝුගණක නීති: log_a(M) + log_a(N) - log_a(P) = log_a(a^k) = k
    const base = [2, 3, 5][randInt(0, 2)];
    const k = randInt(2, 4);
    const targetVal = Math.pow(base, k);
    const P = randInt(2, 5);
    const totalProd = targetVal * P; // M * N = targetVal * P
    const M = base * P;
    const N = totalProd / M;

    return {
      topic: "Logarithms",
      question: `log_${base}(${M}) + log_${base}(${N}) - log_${base}(${P}) හි අගය කුමක්ද?`,
      options: makeOptions(k, [k + 1, k - 1, base, targetVal]),
      answer: String(k),
      steps: `Step 1: ලඝුගණක නීති අනුව = log_${base}((${M} × ${N}) / ${P})\nStep 2: = log_${base}(${targetVal}) = log_${base}(${base}^${k}) = ${k}.`,
    };
  } else if (type === 2) {
    // Type 2: log₁₀(2) = a, log₁₀(3) = b ඇසුරෙන් ප්‍රකාශ කිරීම
    const cases = [
      {
        num: 6,
        ans: "a + b",
        wrongs: ["ab", "2a + b", "a + 2b"],
        steps: "6 = 2 × 3  ⇒  log₁₀(6) = log₁₀(2) + log₁₀(3) = a + b",
      },
      {
        num: 12,
        ans: "2a + b",
        wrongs: ["a + 2b", "2ab", "a + b"],
        steps: "12 = 2² × 3  ⇒  log₁₀(12) = 2log₁₀(2) + log₁₀(3) = 2a + b",
      },
      {
        num: 18,
        ans: "a + 2b",
        wrongs: ["2a + b", "3ab", "a + b"],
        steps: "18 = 2 × 3²  ⇒  log₁₀(18) = log₁₀(2) + 2log₁₀(3) = a + 2b",
      },
      {
        num: 24,
        ans: "3a + b",
        wrongs: ["a + 3b", "2a + 2b", "3ab"],
        steps: "24 = 2³ × 3  ⇒  log₁₀(24) = 3log₁₀(2) + log₁₀(3) = 3a + b",
      },
      {
        num: 36,
        ans: "2a + 2b",
        wrongs: ["3a + b", "a + 3b", "4ab"],
        steps: "36 = 2² × 3²  ⇒  log₁₀(36) = 2log₁₀(2) + 2log₁₀(3) = 2a + 2b",
      },
      {
        num: 72,
        ans: "3a + 2b",
        wrongs: ["2a + 3b", "3a + b", "6ab"],
        steps: "72 = 2³ × 3²  ⇒  log₁₀(72) = 3log₁₀(2) + 2log₁₀(3) = 3a + 2b",
      },
    ];
    const sc = cases[randInt(0, cases.length - 1)];

    return {
      topic: "Logarithms",
      question: `log₁₀(2) = a සහ log₁₀(3) = b නම්, log₁₀(${sc.num}) හි අගය a හා b ඇසුරෙන් කුමක්ද?`,
      options: makeOptions(sc.ans, sc.wrongs),
      answer: sc.ans,
      steps: `Step 1: ${sc.num} ප්‍රථමක සාධක වලට වෙන් කරන්න.\nStep 2: ${sc.steps}.`,
    };
  } else if (type === 3) {
    // Type 3: සරල ලඝුගණක සමීකරණ විසඳීම: log_b(px + q) = n
    const b = [2, 3, 5][randInt(0, 2)];
    const n = randInt(2, 3);
    const rhs = Math.pow(b, n); // b^n
    const p = randInt(2, 4);
    const x = randInt(2, 6);
    const q = rhs - p * x; // px + q = rhs වන පරිදි q තෝරයි!
    const qStr = q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`;

    return {
      topic: "Logarithms",
      question: `log_${b}(${p}x ${qStr}) = ${n} නම්, x හි අගය කුමක්ද?`,
      options: makeOptions(x, [x + 1, x - 1, rhs, x + 2]),
      answer: String(x),
      steps: `Step 1: ඝාතීය ආකාරයට ලියන්න: ${p}x ${qStr} = ${b}^${n} = ${rhs}\nStep 2: ${p}x = ${rhs - q}  ⇒  x = ${x}.`,
    };
  } else if (type === 4) {
    // Type 4: සැබෑ ඉලක්කම් සහිත Chain Rule: log_a(b) × log_b(c) × log_c(a^k) = k
    const chains = [
      { a: 2, b: 5, c: 7, k: 3, val: 8 },
      { a: 2, b: 3, c: 5, k: 4, val: 16 },
      { a: 3, b: 2, c: 7, k: 3, val: 27 },
      { a: 5, b: 3, c: 2, k: 2, val: 25 },
      { a: 3, b: 5, c: 11, k: 2, val: 9 },
    ];
    const ch = chains[randInt(0, chains.length - 1)];

    return {
      topic: "Logarithms",
      question: `log_${ch.a}(${ch.b}) × log_${ch.b}(${ch.c}) × log_${ch.c}(${ch.val}) හි අගය කුමක්ද?`,
      options: makeOptions(ch.k, [ch.k + 1, 1, ch.a, ch.val]),
      answer: String(ch.k),
      steps: `Step 1: පාද මාරු කිරීමේ දාම නීතිය අනුව: log_${ch.a}(${ch.b}) × log_${ch.b}(${ch.c}) × log_${ch.c}(${ch.val}) = log_${ch.a}(${ch.val})\nStep 2: ${ch.val} = ${ch.a}^${ch.k} බැවින් අගය = ${ch.k}.`,
    };
  } else {
    // Type 5: විවිධ පාද සහිත පාද මාරු අනුපාත: log_p(b^k) / log_p(b) = k
    const base = [2, 3, 4, 5][randInt(0, 3)];
    const k = randInt(2, 4);
    const val = Math.pow(base, k);
    const wrapper = ["ln", "log₅", "log₇", "log₁₀"][randInt(0, 3)];

    return {
      topic: "Logarithms",
      question: `${wrapper}(${val}) / ${wrapper}(${base}) හි අගය කුමක්ද?`,
      options: makeOptions(k, [k + 1, val / base, k - 1, base]),
      answer: String(k),
      steps: `Step 1: පාද මාරු කිරීමේ නීතිය අනුව ${wrapper}(${val}) / ${wrapper}(${base}) = log_${base}(${val})\nStep 2: ${val} = ${base}^${k} බැවින් පිළිතුර = ${k}.`,
    };
  }
}

// --- 7. QUADRATIC ROOTS (α, β — Sub-Types 4ක්!) ---
function genQuadraticRoots() {
  const type = randInt(1, 4);
  const a = randInt(2, 4);
  const sum = randInt(3, 7); // α + β
  const prod = randInt(2, 6); // αβ
  const b = -a * sum;
  const c = a * prod;
  const eqStr = `${a}x² - ${Math.abs(b)}x + ${c} = 0`;

  if (type === 1) {
    // Type 1: α² + β²
    const ans = sum * sum - 2 * prod;
    return {
      topic: "Quadratic Roots",
      question: `${eqStr} සමීකරණයේ මූල α, β නම්, α² + β² හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        sum * sum + 2 * prod,
        sum * sum,
        b * b - 2 * c,
        ans + 4,
      ]),
      answer: String(ans),
      steps: `Step 1: α + β = ${sum} සහ αβ = ${prod}\nStep 2: α² + β² = (α + β)² - 2αβ = ${sum}² - 2(${prod}) = ${ans}`,
    };
  } else if (type === 2) {
    // Type 2: 1/α + 1/β = (α + β) / αβ (GCD වලින් ලඝු කරයි)
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
    const g = gcd(sum, prod);
    const num = sum / g;
    const den = prod / g;
    const ans = den === 1 ? String(num) : `${num} / ${den}`;

    return {
      topic: "Quadratic Roots",
      question: `${eqStr} සමීකරණයේ මූල α, β නම්, (1/α) + (1/β) හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        `${prod} / ${sum}`,
        `${num + 1} / ${den === 1 ? 2 : den}`,
        String(sum + prod),
        `${num} / ${den + 1}`,
      ]),
      answer: ans,
      steps: `Step 1: α + β = ${sum} සහ αβ = ${prod}\nStep 2: (1/α) + (1/β) = (α + β) / αβ = ${sum} / ${prod} = ${ans}`,
    };
  } else if (type === 3) {
    // Type 3: α²β + αβ² = αβ(α + β)
    const ans = prod * sum;
    return {
      topic: "Quadratic Roots",
      question: `${eqStr} සමීකරණයේ මූල α, β නම්, α²β + αβ² හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        sum + prod,
        ans + sum,
        ans - prod,
        sum * sum * prod,
      ]),
      answer: String(ans),
      steps: `Step 1: α + β = ${sum} සහ αβ = ${prod}\nStep 2: α²β + αβ² = αβ(α + β) = ${prod} × ${sum} = ${ans}`,
    };
  } else {
    // Type 4: (α + k)(β + k) = αβ + k(α + β) + k²
    const k = randInt(1, 3);
    const ans = prod + k * sum + k * k;
    return {
      topic: "Quadratic Roots",
      question: `${eqStr} සමීකරණයේ මූල α, β නම්, (α + ${k})(β + ${k}) හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        prod + k * k,
        prod + k * sum,
        ans + k,
        ans - 2,
      ]),
      answer: String(ans),
      steps: `Step 1: α + β = ${sum} සහ αβ = ${prod}\nStep 2: (α + ${k})(β + ${k}) = αβ + ${k}(α + β) + ${k}² = ${prod} + ${k * sum} + ${k * k} = ${ans}`,
    };
  }
}

// --- 8. DISCRIMINANT & QUADRATIC FUNCTIONS (6 Fair A/L Sub-Types) ---
function genDiscriminant() {
  const type = randInt(1, 6);

  if (type === 1) {
    // Type 1: දෙපැත්තේම ලොකු පද තිබුණත්, අඩු වූ පසු සරල ශුද්ධ අගයන් (bNet <= 16) ලැබෙන ලෙස
    const pairs = [
      { m: 2, n: 3 }, // k = 4, bNet = 12, cNet = 9
      { m: 3, n: 2 }, // k = 9, bNet = 12, cNet = 4
      { m: 2, n: 4 }, // k = 4, bNet = 16, cNet = 16
      { m: 4, n: 2 }, // k = 16, bNet = 16, cNet = 4
    ];
    const sel = pairs[randInt(0, pairs.length - 1)];
    const k = sel.m * sel.m;
    const bNet = 2 * sel.m * sel.n;
    const cNet = sel.n * sel.n;

    const d = randInt(2, 6);
    const e = randInt(10, 30);
    const f = randInt(5, 20);

    const subType = randInt(1, 2);
    if (subType === 1) {
      return {
        topic: "Discriminant (Δ)",
        question: `kx² + ${bNet + e}x + ${cNet + f} = ${e}x + ${f} සමීකරණයට සමාන තාත්වික මූල පවතී නම්, k හි ධන අගය කුමක්ද?`,
        options: makeOptions(k, [cNet, sel.m * sel.n, k + 2, bNet / 2]),
        answer: String(k),
        steps: `Step 1: දෙපසින් ${e}x සහ ${f} අඩු කළ විට: kx² + ${bNet}x + ${cNet} = 0\nStep 2: Δ = (${bNet})² - 4(k)(${cNet}) = 0  ⇒  ${bNet * bNet} = ${4 * cNet}k\nStep 3: k = ${k}`,
      };
    } else {
      return {
        topic: "Discriminant (Δ)",
        question: `(k + ${d})x² + ${bNet + e}x + ${cNet + f} = ${d}x² + ${e}x + ${f} සමීකරණයට සමාන තාත්වික මූල පවතී නම්, k හි ධන අගය කුමක්ද?`,
        options: makeOptions(k, [
          k + d,
          cNet,
          sel.m * sel.n,
          Math.abs(k - d) || 1,
        ]),
        answer: String(k),
        steps: `Step 1: දෙපසින් ${d}x², ${e}x සහ ${f} අඩු කළ විට: kx² + ${bNet}x + ${cNet} = 0\nStep 2: Δ = (${bNet})² - 4(k)(${cNet}) = 0  ⇒  k = ${k}`,
      };
    }
  } else if (type === 2) {
    // Type 2: හැරුම් ලක්ෂ්‍යයේ x-ඛණ්ඩාංකය (-b / 2a)
    const a = randInt(1, 4);
    const xTurn = randInt(-6, 6) || 3;
    const bCoeff = -2 * a * xTurn;
    const cCoeff = randInt(1, 12);
    const aStr = a === 1 ? "" : a;
    const bStr = bCoeff >= 0 ? `+ ${bCoeff}x` : `- ${Math.abs(bCoeff)}x`;

    return {
      topic: "Discriminant (Δ)",
      question: `y = ${aStr}x² ${bStr} + ${cCoeff} ශ්‍රිතයේ හැරුම් ලක්ෂ්‍යයේ x-ඛණ්ඩාංකය කුමක්ද?`,
      options: makeOptions(xTurn, [-xTurn, xTurn + 2, xTurn - 2, bCoeff]),
      answer: String(xTurn),
      steps: `Step 1: x = -b / (2a) = -(${bCoeff}) / (2 × ${a}) = ${xTurn}.`,
    };
  } else if (type === 3) {
    // Type 3: වර්ගජ ශ්‍රිතයක අවම (ymin) හෝ උපරිම (ymax) අගය
    const h = randInt(1, 5);
    const k = randInt(2, 10);
    const isMin = randInt(0, 1) === 0;

    if (isMin) {
      const c = h * h + k;
      return {
        topic: "Discriminant (Δ)",
        question: `y = x² - ${2 * h}x + ${c} ශ්‍රිතයේ අවම (Minimum) අගය කුමක්ද?`,
        options: makeOptions(k, [h, c, k + 2, -k]),
        answer: String(k),
        steps: `Step 1: වර්ග පූර්ණයෙන්: y = (x - ${h})² + ${k}\nStep 2: (x - ${h})² ≥ 0 බැවින් අවම අගය = ${k}.`,
      };
    } else {
      const c = k - h * h;
      return {
        topic: "Discriminant (Δ)",
        question: `y = ${c} + ${2 * h}x - x² ශ්‍රිතයේ උපරිම (Maximum) අගය කුමක්ද?`,
        options: makeOptions(k, [h, Math.abs(c) + 1, k - 2, k + 3]),
        answer: String(k),
        steps: `Step 1: වර්ග පූර්ණයෙන්: y = ${k} - (x - ${h})²\nStep 2: උපරිම අගය = ${k}.`,
      };
    }
  } else if (type === 4) {
    // Type 4: තාත්වික හා ප්‍රභින්න මූල (Δ > 0) සඳහා k හි ප්‍රාන්තරය
    const halfB = randInt(2, 6);
    const e = randInt(1, 4);
    const bNet = 2 * halfB;
    const limit = halfB * halfB;

    return {
      topic: "Discriminant (Δ)",
      question: `x² + ${bNet + e}x + k = ${e}x සමීකරණයට තාත්වික හා ප්‍රභින්න මූල පැවතීමට k හි ප්‍රාන්තරය කුමක්ද?`,
      options: makeOptions(`k < ${limit}`, [
        `k > ${limit}`,
        `k ≤ ${limit}`,
        `k < -${limit}`,
      ]),
      answer: `k < ${limit}`,
      steps: `Step 1: සම්මත ආකාරය: x² + ${bNet}x + k = 0\nStep 2: තාත්වික හා ප්‍රභින්න මූල සඳහා Δ > 0  ⇒  (${bNet})² - 4(1)(k) > 0\nStep 3: 4k < ${bNet * bNet}  ⇒  k < ${limit}.`,
    };
  } else if (type === 5) {
    // Type 5: සියලුම x ∈ ℝ සඳහා ශ්‍රිතය ධන වීම (a > 0 සහ Δ < 0)
    const halfB = randInt(2, 5);
    const bNet = 2 * halfB;
    const limit = halfB * halfB;

    return {
      topic: "Discriminant (Δ)",
      question: `සියලුම තාත්වික x සඳහා x² + ${bNet}x + k > 0 වීමට k හි ප්‍රාන්තරය කුමක්ද?`,
      options: makeOptions(`k > ${limit}`, [
        `k < ${limit}`,
        `k ≥ ${limit}`,
        `k > -${limit}`,
      ]),
      answer: `k > ${limit}`,
      steps: `Step 1: x² සංගුණකය > 0 බැවින්, ශ්‍රිතය සැමවිටම ධන වීමට Δ < 0 විය යුතුය.\nStep 2: (${bNet})² - 4(1)(k) < 0  ⇒  4k > ${bNet * bNet}  ⇒  k > ${limit}.`,
    };
  } else {
    // Type 6: දෙපැත්තේම පද ඇති සමීකරණයක විවේචකය (Δ) ගණනය කිරීම
    const a = randInt(2, 4);
    const bNet = randInt(3, 7);
    const cNet = randInt(1, 5);
    const e = randInt(1, 3);
    const delta = bNet * bNet - 4 * a * cNet;

    return {
      topic: "Discriminant (Δ)",
      question: `${a}x² + ${bNet + e}x + ${cNet} = ${e}x සමීකරණයේ විවේචකයේ (Δ) අගය කුමක්ද?`,
      options: makeOptions(delta, [
        delta + 8,
        -delta,
        bNet * bNet + 4 * a * cNet,
        delta - 4,
      ]),
      answer: String(delta),
      steps: `Step 1: සම්මත ආකාරය: ${a}x² + ${bNet}x + ${cNet} = 0\nStep 2: Δ = b² - 4ac = (${bNet})² - 4(${a})(${cNet}) = ${bNet * bNet} - ${4 * a * cNet} = ${delta}.`,
    };
  }
}

// --- 9. POLYNOMIAL REMAINDER & FACTOR (6 Fair A/L Sub-Types + Synthetic Quotient + Quadratic Remainder) ---
function genPolynomial() {
  const type = randInt(1, 6);

  if (type === 1) {
    // Type 1: P(x) ශ්‍රිතය (x ± k) න් බෙදූ විට ශේෂය සෙවීම (-3 <= k <= 3)
    const a = randInt(1, 3);
    const b = randInt(1, 6);
    const c = randInt(1, 7);
    const d = randInt(1, 8);
    const k = Array.of(-2, -1, 1, 2)[randInt(0, 3)]; // -k ආදේශ කරයි
    const val = -k;
    const ans = a * Math.pow(val, 3) - b * Math.pow(val, 2) + c * val - d;
    const fakeAns = a * Math.pow(k, 3) - b * Math.pow(k, 2) + c * k - d; // +k දැමූ විට එන trap එක!
    const divStr = k > 0 ? `(x + ${k})` : `(x - ${Math.abs(k)})`;
    const aStr = a === 1 ? "" : a;

    return {
      topic: "Polynomial Remainder",
      question: `P(x) = ${aStr}x³ - ${b}x² + ${c}x - ${d} ශ්‍රිතය ${divStr} න් බෙදූ විට ශේෂය කුමක්ද?`,
      options: makeOptions(ans, [fakeAns, -ans, ans + 4, ans - 4]),
      answer: String(ans),
      steps: `Step 1: ශේෂ ප්‍රමේයය අනුව ශේෂය = P(${val}).\nStep 2: P(${val}) = ${a}(${val})³ - ${b}(${val})² + ${c}(${val}) - ${d} = ${ans}.`,
    };
  } else if (type === 2) {
    // Type 2: එක් සාධකයක් දී k සෙවීම (P(±1) = 0 හෝ P(±2) = 0)
    const a = randInt(1, 3);
    const b = randInt(2, 8);
    const c = randInt(1, 7);
    const k = b - a - c;
    const aStr = a === 1 ? "" : a;

    return {
      topic: "Polynomial Remainder",
      question: `P(x) = ${aStr}x³ + kx² - ${b}x + ${c} ශ්‍රිතයේ (x - 1) සාධකයක් වේ නම්, k හි අගය කුමක්ද?`,
      options: makeOptions(k, [-k, k + 2, k - 2, a + b + c]),
      answer: String(k),
      steps: `Step 1: සාධක ප්‍රමේයය අනුව P(1) = 0 වේ.\nStep 2: ${a}(1) + k(1) - ${b}(1) + ${c} = 0  ⇒  k = ${k}.`,
    };
  } else if (type === 3) {
    // Type 3: වෙනස් සාධක 2කින් බෙදූ විට "සමාන ශේෂ" ලැබීම (P(1) = P(-1) හෝ P(1) = P(-2))
    if (randInt(0, 1) === 0) {
      // P(x) = x³ + kx² - bx + c ශ්‍රිතය (x - 1) සහ (x + 1) න් බෙදූ විට සමාන ශේෂ: 1 + k - b + c = -1 + k + b + c => b = 1 (පොදුවේ ax³ + kx² - bx + c => 2a = 2b)
      // වඩා සාධාරණ: P(x) = x³ + kx² + bx + c ශ්‍රිතය (x - 1) සහ (x + 2) න් බෙදූ විට සමාන ශේෂ:
      // 1 + k + b + c = -8 + 4k - 2b + c  =>  3k = 9 + 3b  =>  k = 3 + b!
      const b = randInt(1, 5);
      const c = randInt(1, 8);
      const k = 3 + b;

      return {
        topic: "Polynomial Remainder",
        question: `P(x) = x³ + kx² + ${b}x + ${c} ශ්‍රිතය (x - 1) න් සහ (x + 2) න් බෙදූ විට සමාන ශේෂ ලැබේ නම්, k හි අගය කුමක්ද?`,
        options: makeOptions(k, [-k, b - 3, 3 - b, k + 2]),
        answer: String(k),
        steps: `Step 1: සමාන ශේෂ බැවින් P(1) = P(-2).\nStep 2: 1 + k + ${b} + ${c} = -8 + 4k - ${2 * b} + ${c}\nStep 3: 3k = ${9 + 3 * b}  ⇒  k = ${k}.`,
      };
    } else {
      // P(x) = 2x³ + kx² - bx + c ශ්‍රිතය (x - 2) සහ (x + 1) න් බෙදූ විට සමාන ශේෂ:
      // 16 + 4k - 2b + c = -2 + k + b + c  =>  3k = 3b - 18  =>  k = b - 6
      const b = randInt(4, 10);
      const c = randInt(1, 7);
      const k = b - 6;

      return {
        topic: "Polynomial Remainder",
        question: `P(x) = 2x³ + kx² - ${b}x + ${c} ශ්‍රිතය (x - 2) න් සහ (x + 1) න් බෙදූ විට සමාන ශේෂ ලැබේ නම්, k හි අගය කුමක්ද?`,
        options: makeOptions(k, [-k, b + 6, 6 - b, k + 3]),
        answer: String(k),
        steps: `Step 1: සමාන ශේෂ බැවින් P(2) = P(-1).\nStep 2: 16 + 4k - ${2 * b} + ${c} = -2 + k + ${b} + ${c}\nStep 3: 3k = ${3 * b - 18}  ⇒  k = ${k}.`,
      };
    }
  } else if (type === 4) {
    // Type 4: සාධක 2ක් දී p සහ q සෙවීම (-4 < k < 4 සීමාව තුළ: (x - 1) සහ (x + 1) හෝ (x - 1) සහ (x + 2))
    const p = randInt(-3, 4) || 2;
    const q = randInt(-4, 4) || -3;
    // P(x) = x³ + px² + qx + c ශ්‍රිතයට (x - 1) සහ (x + 1) සාධක වේ නම්:
    // P(1) = 0 => 1 + p + q + c = 0
    // P(-1) = 0 => -1 + p - q + c = 0  =>  2 + 2q = 0 => q = -1, p + c = 0!
    // වඩා සුපිරි: (x - 1) සහ (x + 2) සාධක වන විට:
    // P(1) = 0 => 1 + p + q + c = 0
    // P(-2) = 0 => -8 + 4p - 2q + c = 0  =>  අඩු කළ විට: 9 - 3p + 3q = 0 => p - q = 3!
    const finalQ = randInt(-3, 3) || 1;
    const finalP = finalQ + 3;
    const c = -(1 + finalP + finalQ);
    const cStr = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    const ans = `p = ${finalP}, q = ${finalQ}`;

    return {
      topic: "Polynomial Remainder",
      question: `P(x) = x³ + px² + qx ${cStr} ශ්‍රිතයේ (x - 1) සහ (x + 2) සාධක වේ නම්, p සහ q හි අගයන් මොනවාද?`,
      options: makeOptions(ans, [
        `p = ${finalQ}, q = ${finalP}`,
        `p = ${-finalP}, q = ${-finalQ}`,
        `p = ${finalP + 1}, q = ${finalQ - 1}`,
        `p = ${finalP - 1}, q = ${finalQ + 1}`,
      ]),
      answer: ans,
      steps: `Step 1: P(1) = 0 ⇒ p + q = ${-1 - c} සහ P(-2) = 0 ⇒ 4p - 2q = ${8 - c}.\nStep 2: සමගාමී සමීකරණ විසඳූ විට p = ${finalP}, q = ${finalQ}.`,
    };
  } else if (type === 5) {
    // Type 5: වර්ගජ සාධකයකින් (x - a)(x - b) බෙදූ විට ලැබෙන ශේෂය (Ax + B) සෙවීම!
    const a = randInt(1, 2);
    const b = a + randInt(1, 2); // b - a = 1 හෝ 2
    const A = randInt(2, 5);
    const B = randInt(-3, 5) || 2;
    const remA = A * a + B;
    const remB = A * b + B;
    const ans = B >= 0 ? `${A}x + ${B}` : `${A}x - ${Math.abs(B)}`;
    const wrongSign = B >= 0 ? `${A}x - ${B}` : `${A}x + ${Math.abs(B)}`;

    return {
      topic: "Polynomial Remainder",
      question: `P(x) බහුපදය (x - ${a}) න් බෙදූ විට ශේෂය ${remA} ක්ද, (x - ${b}) න් බෙදූ විට ශේෂය ${remB} ක්ද වේ නම්, P(x) ශ්‍රිතය (x - ${a})(x - ${b}) න් බෙදූ විට ලැබෙන ශේෂය කුමක්ද?`,
      options: makeOptions(ans, [
        wrongSign,
        `${B}x + ${A}`,
        `${A + 1}x + ${B}`,
        `${remA}x + ${remB}`,
      ]),
      answer: ans,
      steps: `Step 1: ශේෂය R(x) = Ax + B ලෙස ගනිමු.\nStep 2: R(${a}) = ${A}(${a}) + B = ${remA} සහ R(${b}) = ${A}(${b}) + B = ${remB}.\nStep 3: විසඳූ විට A = ${A}, B = ${B}  ⇒  ශේෂය = ${ans}.`,
    };
  } else {
    // Type 6: Synthetic Division වලින් ලබ්ධිය (Quotient) සෙවීම (+k vs -k Trap!)
    const A = randInt(1, 2);
    const q1 = randInt(2, 5);
    const q0 = randInt(1, 5);
    const k = Array.of(-2, -1, 1, 2)[randInt(0, 3)]; // භාජකය (x + k)
    const rem = randInt(1, 5);

    // (Ax² + q1*x + q0)(x + k) + rem = Ax³ + (A*k + q1)x² + (q1*k + q0)x + (q0*k + rem)
    const c2 = A * k + q1;
    const c1 = q1 * k + q0;
    const c0 = q0 * k + rem;

    const fmtTerm = (coef, varStr) =>
      coef >= 0 ? `+ ${coef}${varStr}` : `- ${Math.abs(coef)}${varStr}`;

    const aStr = A === 1 ? "" : A;
    const polyStr = `${aStr}x³ ${fmtTerm(c2, "x²")} ${fmtTerm(c1, "x")} ${fmtTerm(c0, "")}`;
    const divStr = k > 0 ? `(x + ${k})` : `(x - ${Math.abs(k)})`;

    // නිවැරදි ලබ්ධිය: Ax² + q1*x + q0
    const ans = `${aStr}x² + ${q1}x + ${q0}`;

    // Trap: +k වෙනුවට -k දාලා Synthetic Division කළොත් එන වැරදි ලබ්ධිය!
    const fakeQ1 = c2 + A * k;
    const fakeQ0 = c1 + fakeQ1 * k;
    const fakeAns = `${aStr}x² ${fmtTerm(fakeQ1, "x")} ${fmtTerm(fakeQ0, "")}`;

    return {
      topic: "Polynomial Remainder",
      question: `(${polyStr}) ශ්‍රිතය ${divStr} න් බෙදූ විට ලැබෙන ලබ්ධිය (Quotient) කුමක්ද?`,
      options: makeOptions(ans, [
        fakeAns,
        `${aStr}x² - ${q1}x + ${q0}`,
        `${aStr}x² + ${q1 + 1}x + ${q0}`,
        `${aStr}x² + ${q1}x - ${q0}`,
      ]),
      answer: ans,
      steps: `Step 1: Synthetic Division සඳහා x = ${-k} භාවිතා කරන්න.\nStep 2: සංගුණක: ${A}, (${c2} + (${-k})(${A})) = ${q1}, (${c1} + (${-k})(${q1})) = ${q0}.\nStep 3: ලබ්ධිය = ${ans} (ශේෂය = ${rem}).`,
    };
  }
}

// --- 10. DOMAIN & RANGE (7 Sub-Types: √(-x+k), 1/(-x²+k²), 1/(x²+bx+c) ඇතුළුව) ---
function genDomainRange() {
  const type = randInt(1, 7);
  const k = randInt(2, 9);
  const h = randInt(1, 6);

  if (type === 1) {
    return {
      topic: "Domain & Range",
      question: `f(x) = √(x - ${k}) ශ්‍රිතයේ වසම (Domain) කුමක්ද?`,
      options: makeOptions(`x ≥ ${k}`, [`x > ${k}`, `x ≤ ${k}`, `x ≠ ${k}`]),
      answer: `x ≥ ${k}`,
      steps: `Step 1: x - ${k} ≥ 0  ⇒  x ≥ ${k}.`,
    };
  } else if (type === 2) {
    const expr = randInt(0, 1) === 0 ? `-x + ${k}` : `${k} - x`;
    return {
      topic: "Domain & Range",
      question: `f(x) = √(${expr}) ශ්‍රිතයේ වසම (Domain) කුමක්ද?`,
      options: makeOptions(`x ≤ ${k}`, [`x ≥ ${k}`, `x < ${k}`, `x ≠ ${k}`]),
      answer: `x ≤ ${k}`,
      steps: `Step 1: ${expr} ≥ 0  ⇒  x ≤ ${k}.`,
    };
  } else if (type === 3) {
    return {
      topic: "Domain & Range",
      question: `f(x) = 1 / √(x - ${k}) ශ්‍රිතයේ වසම (Domain) කුමක්ද?`,
      options: makeOptions(`x > ${k}`, [`x ≥ ${k}`, `x ≠ ${k}`, `x < ${k}`]),
      answer: `x > ${k}`,
      steps: `Step 1: හරය > 0 විය යුතු බැවින් x - ${k} > 0  ⇒  x > ${k}.`,
    };
  } else if (type === 4) {
    return {
      topic: "Domain & Range",
      question: `f(x) = (x - ${h})² + ${k} ශ්‍රිතයේ පරාසය (Range) කුමක්ද?`,
      options: makeOptions(`y ≥ ${k}`, [`y ≤ ${k}`, `y > ${k}`, `y ≥ ${h}`]),
      answer: `y ≥ ${k}`,
      steps: `Step 1: (x - ${h})² ≥ 0 බැවින් y ≥ ${k}.`,
    };
  } else if (type === 5) {
    return {
      topic: "Domain & Range",
      question: `f(x) = ${k} - (x - ${h})² ශ්‍රිතයේ පරාසය (Range) කුමක්ද?`,
      options: makeOptions(`y ≤ ${k}`, [`y ≥ ${k}`, `y < ${k}`, `y ≤ ${h}`]),
      answer: `y ≤ ${k}`,
      steps: `Step 1: -(x - ${h})² ≤ 0 බැවින් y ≤ ${k}.`,
    };
  } else if (type === 6) {
    const denom = randInt(0, 1) === 0 ? `-x² + ${k * k}` : `${k * k} - x²`;
    return {
      topic: "Domain & Range",
      question: `f(x) = 1 / (${denom}) ශ්‍රිතයේ වසම (Domain) කුමක්ද?`,
      options: makeOptions(`x ≠ ±${k}`, [`x ≠ ${k}`, `x > ${k}`, `x ≥ ${k}`]),
      answer: `x ≠ ±${k}`,
      steps: `Step 1: හරය ශූන්‍ය නොවිය යුතුය: ${denom} ≠ 0  ⇒  x² ≠ ${k * k}  ⇒  x ≠ ±${k}.`,
    };
  } else {
    // Type 7: 1 / (x² + bx + c) සාධක කැඩෙන වර්ගජ හරය
    const r1 = randInt(1, 4);
    let r2 = randInt(2, 6);
    if (r1 === r2) r2 += 1;
    const b = -(r1 + r2);
    const c = r1 * r2;
    const ans = `x ≠ ${r1}, ${r2}`;

    return {
      topic: "Domain & Range",
      question: `f(x) = 1 / (x² - ${Math.abs(b)}x + ${c}) ශ්‍රිතයේ වසම (Domain) කුමක්ද?`,
      options: makeOptions(ans, [
        `x ≠ -${r1}, -${r2}`,
        `x ≥ ${r1}`,
        `x ≠ ${r1}`,
        `x ≠ ±${r2}`,
      ]),
      answer: ans,
      steps: `Step 1: හරය ශූන්‍ය නොවිය යුතුය: x² - ${Math.abs(b)}x + ${c} ≠ 0\nStep 2: (x - ${r1})(x - ${r2}) ≠ 0  ⇒  x ≠ ${r1}, ${r2}.`,
    };
  }
}

// --- 11. SEQUENCES & PATTERNS (8 Sub-Types + Procedural Recurring Decimals) ---
function genSequences() {
  const type = randInt(1, 8);

  if (type === 1) {
    // Type 1: වර්ගජ රටාව (an² + c)
    const a = randInt(1, 3);
    const c = randInt(1, 9);
    const seq = [1, 2, 3, 4].map((n) => a * n * n + c);
    const ans = a * 25 + c;

    return {
      topic: "Sequences & Patterns",
      question: `${seq.join(", ")}, ... අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [
        ans + 2,
        ans - 2,
        seq[3] + (seq[3] - seq[2]),
        ans + 4,
      ]),
      answer: String(ans),
      steps: `Step 1: පළමු අන්තරයන් = ${seq[1] - seq[0]}, ${seq[2] - seq[1]}, ${seq[3] - seq[2]}\nStep 2: දෙවන අන්තරය නියතව +${2 * a} බැවින් ඊළඟ අන්තරය = ${seq[3] - seq[2] + 2 * a}\nStep 3: ඊළඟ පදය = ${seq[3]} + ${seq[3] - seq[2] + 2 * a} = ${ans}.`,
    };
  } else if (type === 2) {
    // Type 2: ඉරට්ටේ සංඛ්‍යා වර්ග රටාව (2n² + c)
    const c = randInt(2, 10);
    const seq = [1, 2, 3, 4].map((n) => 2 * n * n + c);
    const ans = 2 * 25 + c;

    return {
      topic: "Sequences & Patterns",
      question: `${seq.join(", ")}, ... අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [ans + 4, ans - 4, seq[3] + 14, ans + 2]),
      answer: String(ans),
      steps: `Step 1: අන්තරයන් = 6, 10, 14 (දෙවන අන්තරය +4)\nStep 2: ඊළඟ අන්තරය = 14 + 4 = 18\nStep 3: ${seq[3]} + 18 = ${ans}.`,
    };
  } else if (type === 3) {
    // Type 3: ත්‍රිකෝණ සංඛ්‍යා රටාව (n(n+1)/2 + c)
    const c = randInt(0, 8);
    const seq = [1, 2, 3, 4, 5].map((n) => (n * (n + 1)) / 2 + c);
    const ans = (6 * 7) / 2 + c;

    return {
      topic: "Sequences & Patterns",
      question: `${seq.join(", ")}, ... අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [ans + 1, ans - 1, seq[4] + 5, ans + 6]),
      answer: String(ans),
      steps: `Step 1: අන්තරයන් = 2, 3, 4, 5\nStep 2: ඊළඟ අන්තරය = 6  ⇒  ${seq[4]} + 6 = ${ans}.`,
    };
  } else if (type === 4) {
    // Type 4: ෆිබොනාච්චි රටාව (Fibonacci-style: T_n = T_{n-1} + T_{n-2})
    const a = randInt(1, 4);
    const b = randInt(2, 5);
    const s3 = a + b;
    const s4 = b + s3;
    const s5 = s3 + s4;
    const ans = s4 + s5;

    return {
      topic: "Sequences & Patterns",
      question: `${a}, ${b}, ${s3}, ${s4}, ${s5}, ... අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [ans + 2, ans - 2, s5 + s3, ans + 5]),
      answer: String(ans),
      steps: `Step 1: සෑම පදයක්ම ඊට පෙර පද දෙකේ එකතුවට සමාන වේ.\nStep 2: ${s4} + ${s5} = ${ans}.`,
    };
  } else if (type === 5) {
    // Type 5: සමාන්තර ශ්‍රේඪියක n වන පදය (AP: T_n = a + (n - 1)d)
    const a = randInt(2, 12);
    const d = randInt(3, 8);
    const n = randInt(8, 15);
    const ans = a + (n - 1) * d;

    return {
      topic: "Sequences & Patterns",
      question: `${a}, ${a + d}, ${a + 2 * d}, ... සමාන්තර ශ්‍රේඪියේ ${n} වන පදය කුමක්ද?`,
      options: makeOptions(ans, [ans + d, ans - d, a + n * d, ans + 2]),
      answer: String(ans),
      steps: `Step 1: Tₙ = a + (n - 1)d\nStep 2: T_${n} = ${a} + (${n} - 1)(${d}) = ${a} + ${(n - 1) * d} = ${ans}.`,
    };
  } else if (type === 6) {
    // Type 6: ගුණෝත්තර ශ්‍රේඪියක ඊළඟ පදය (GP)
    const a = randInt(2, 5);
    const r = randInt(2, 3);
    const seq = [0, 1, 2, 3].map((k) => a * Math.pow(r, k));
    const ans = a * Math.pow(r, 4);

    return {
      topic: "Sequences & Patterns",
      question: `${seq.join(", ")}, ... ගුණෝත්තර ශ්‍රේඪියේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [
        ans + r,
        seq[3] + (seq[3] - seq[2]),
        ans * r,
        ans - a,
      ]),
      answer: String(ans),
      steps: `Step 1: පොදු අනුපාතය r = ${r}\nStep 2: ඊළඟ පදය = ${seq[3]} × ${r} = ${ans}.`,
    };
  } else if (type === 7) {
    // Type 7: ඝන සංඛ්‍යා රටාව (n³ + c)
    const c = randInt(0, 6);
    const seq = [1, 2, 3, 4].map((n) => n * n * n + c);
    const ans = 125 + c;

    return {
      topic: "Sequences & Patterns",
      question: `${seq.join(", ")}, ... අනුක්‍රමයේ ඊළඟ පදය කුමක්ද?`,
      options: makeOptions(ans, [ans + 5, 64 + c, ans - 4, ans + 10]),
      answer: String(ans),
      steps: `Step 1: පදයන් n³ + ${c} රටාවට අනුව පිහිටයි (1³+${c}, 2³+${c}, 3³+${c}, 4³+${c}).\nStep 2: 5³ + ${c} = 125 + ${c} = ${ans}.`,
    };
  } else {
    // Type 8: සමාවර්ත දශම (1.6666..., 2.161616...) සරලම භාග බවට පත් කිරීම
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
    const k = randInt(0, 3);

    if (randInt(0, 1) === 0) {
      // Sub-case A: තනි ඉලක්කමක් පුනරාවර්තනය වන දශම (1.6666..., 2.9999... = 3 ඇතුළුව!)
      const d = Array.of(1, 2, 3, 4, 5, 6, 7, 8, 9)[randInt(0, 8)];
      const rawNum = k * 9 + d;
      const g = gcd(rawNum, 9);
      const num = rawNum / g;
      const den = 9 / g;
      const decStr = `${k}.${d}${d}${d}${d}...`;
      const ans = den === 1 ? String(num) : `${num} / ${den}`;

      return {
        topic: "Sequences & Patterns",
        question: `${decStr} සමාවර්ත දශමය සරලම භාගයක් හෝ පූර්ණ සංඛ්‍යාවක් ලෙස ලියූ විට කුමක්ද?`,
        options: makeOptions(ans, [
          `${num + 1} / ${den === 1 ? 3 : den}`,
          `${num} / ${den + 1}`,
          `${k * 10 + d} / 10`,
          String(k + 1),
        ]),
        answer: ans,
        steps: `Step 1: ${decStr} = ${k} + 0.${d}${d}${d}... = ${k} + (${d} / 9)\nStep 2: = ${rawNum} / 9 = ${ans}.`,
      };
    } else {
      // Sub-case B: ඉලක්කම් 2ක් පුනරාවර්තනය වන දශම (උදා: 2.161616..., 0.272727...)
      const pairs = Array.of(12, 18, 27, 36, 45, 54, 63, 72, 81);
      const ab = pairs[randInt(0, pairs.length - 1)];
      const rawNum = k * 99 + ab;
      const g = gcd(rawNum, 99);
      const num = rawNum / g;
      const den = 99 / g;
      const decStr = `${k}.${ab}${ab}${ab}...`;
      const ans = `${num} / ${den}`;

      return {
        topic: "Sequences & Patterns",
        question: `${decStr} සමාවර්ත දශමය සරලම භාගයක් ලෙස ලියූ විට කුමක්ද?`,
        options: makeOptions(ans, [
          `${num + 2} / ${den}`,
          `${num} / ${den + 2}`,
          `${k * 100 + ab} / 100`,
          `${num + 1} / ${den}`,
        ]),
        answer: ans,
        steps: `Step 1: ${decStr} = ${k} + 0.${ab}${ab}... = ${k} + (${ab} / 99)\nStep 2: = ${rawNum} / 99 = ${ans}.`,
      };
    }
  }
}

// --- 12. SIMULTANEOUS EQUATIONS (6 Sub-Types: Addition, Subtraction, Substitution, Negative Roots, x+y Trick, Word Problems) ---
function genSimultaneous() {
  const type = randInt(1, 6);

  if (type === 1) {
    // Type 1: එකතු කිරීමෙන් විසඳීම (ax + y = k, x - y = r)
    const x = randInt(3, 12);
    const y = randInt(1, x - 1);
    const a = randInt(1, 3);
    const k = a * x + y;
    const r = x - y;
    const ans = `x = ${x}, y = ${y}`;
    const aStr = a === 1 ? "" : a;

    return {
      topic: "Simultaneous Equations",
      question: `${aStr}x + y = ${k} සහ x - y = ${r} නම්, x හා y හි අගයන් මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${x}, y = ${y + 1}`,
        `x = ${x - 1}, y = ${y}`,
        `x = ${y}, y = ${x}`,
        `x = ${x + 1}, y = ${y - 1}`,
      ]),
      answer: ans,
      steps: `Step 1: සමීකරණ 2 එකතු කරන්න: ${a + 1}x = ${k + r}  ⇒  x = ${x}\nStep 2: ${x} - y = ${r}  ⇒  y = ${y}.`,
    };
  } else if (type === 2) {
    // Type 2: අඩු කිරීමෙන් / සංගුණක සමාන කිරීමෙන් විසඳීම (2x + by = p, 2x + dy = q)
    const x = randInt(2, 8);
    const y = randInt(2, 7);
    const a = randInt(2, 4);
    const d = randInt(1, 3);
    const b = d + randInt(2, 4); // b > d
    const p = a * x + b * y;
    const q = a * x + d * y;
    const ans = `x = ${x}, y = ${y}`;
    const dStr = d === 1 ? "y" : `${d}y`;

    return {
      topic: "Simultaneous Equations",
      question: `${a}x + ${b}y = ${p} සහ ${a}x + ${dStr} = ${q} නම්, x හා y හි අගයන් මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${x}, y = ${y + 1}`,
        `x = ${x + 1}, y = ${y}`,
        `x = ${y}, y = ${x}`,
        `x = ${x - 1}, y = ${y + 1}`,
      ]),
      answer: ans,
      steps: `Step 1: පළමු සමීකරණයෙන් දෙවැන්න අඩු කරන්න: ${b - d}y = ${p - q}  ⇒  y = ${y}\nStep 2: y = ${y} ආදේශ කළ විට x = ${x}.`,
    };
  } else if (type === 3) {
    // Type 3: ආදේශ ක්‍රමය (Substitution: y = mx + c සහ ax + y = k)
    const x = randInt(2, 7);
    const m = randInt(2, 3);
    const c = randInt(-3, 4) || 1;
    const y = m * x + c;
    const a = randInt(2, 4);
    const k = a * x + y;
    const ans = `x = ${x}, y = ${y}`;
    const cStr = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;

    return {
      topic: "Simultaneous Equations",
      question: `y = ${m}x ${cStr} සහ ${a}x + y = ${k} නම්, x හා y හි අගයන් මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${x + 1}, y = ${y - a}`,
        `x = ${y}, y = ${x}`,
        `x = ${x}, y = ${y + 2}`,
        `x = ${x - 1}, y = ${y + m}`,
      ]),
      answer: ans,
      steps: `Step 1: y = ${m}x ${cStr} දෙවන සමීකරණයට ආදේශ කරන්න: ${a}x + (${m}x ${cStr}) = ${k}\nStep 2: ${a + m}x = ${k - c}  ⇒  x = ${x}, y = ${y}.`,
    };
  } else if (type === 4) {
    // Type 4: සෘණ විසඳුම් සහිත සමීකරණ (x + y = s, x - y = d => y < 0)
    const x = randInt(2, 6);
    const y = randInt(-5, -1); // y සෘණ වේ!
    const s = x + y;
    const d = x - y;
    const ans = `x = ${x}, y = ${y}`;

    return {
      topic: "Simultaneous Equations",
      question: `x + y = ${s} සහ x - y = ${d} නම්, x හා y හි අගයන් මොනවාද?`,
      options: makeOptions(ans, [
        `x = ${x}, y = ${-y}`,
        `x = ${-x}, y = ${y}`,
        `x = ${x + 1}, y = ${y - 1}`,
        `x = ${y}, y = ${x}`,
      ]),
      answer: ans,
      steps: `Step 1: සමීකරණ 2 එකතු කළ විට: 2x = ${s + d}  ⇒  x = ${x}\nStep 2: ${x} + y = ${s}  ⇒  y = ${y}.`,
    };
  } else if (type === 5) {
    // Type 5: A/L Symmetric Shortcut (ax + by = P, bx + ay = Q => x + y හෝ x - y සෙවීම!)
    const x = randInt(3, 8);
    const y = randInt(1, x - 1);
    const a = randInt(3, 5);
    const b = randInt(2, a - 1);
    const P = a * x + b * y;
    const Q = b * x + a * y;

    if (randInt(0, 1) === 0) {
      const ans = x + y;
      return {
        topic: "Simultaneous Equations",
        question: `${a}x + ${b}y = ${P} සහ ${b}x + ${a}y = ${Q} නම්, x + y හි අගය කුමක්ද?`,
        options: makeOptions(ans, [x - y, ans + 2, ans - 1, P + Q]),
        answer: String(ans),
        steps: `Step 1: සමීකරණ 2 එකතු කරන්න: ${a + b}(x + y) = ${P + Q}\nStep 2: x + y = ${P + Q} / ${a + b} = ${ans}.`,
      };
    } else {
      const ans = x - y;
      return {
        topic: "Simultaneous Equations",
        question: `${a}x + ${b}y = ${P} සහ ${b}x + ${a}y = ${Q} නම්, x - y හි අගය කුමක්ද?`,
        options: makeOptions(ans, [x + y, -ans, ans + 2, P - Q]),
        answer: String(ans),
        steps: `Step 1: පළමු සමීකරණයෙන් දෙවැන්න අඩු කරන්න: ${a - b}(x - y) = ${P - Q}\nStep 2: x - y = ${P - Q} / ${a - b} = ${ans}.`,
      };
    }
  } else {
    // Type 6: ව්‍යවහාරික ගැටලු (නිමල්/කමල්, පියා/පුතා, පෑන්/පොත්, කුකුළන්/බල්ලන් පාද, බෝතලය & මූඩිය!)
    const sub = randInt(1, 5);

    if (sub === 1) {
      // නිමල් (x) සහ කමල් (y): නිමල් k දුන් විට x - k = 2(y + k)
      const k = randInt(2, 5);
      const y = randInt(3, 8);
      const x = 2 * y + 3 * k;
      const total = x + y;
      const ans = `x = ${x}, y = ${y}`;

      return {
        topic: "Simultaneous Equations",
        question: `නිමල් ළඟ හරක් x ගණනක් සහ කමල් ළඟ හරක් y ගණනක් ඇත. දෙදෙනා ළඟම සිටින මුළු හරක් ගණන ${total} කි. නිමල් කමල්ට හරක් ${k} ක් දුන් විට, නිමල් ළඟ ඉතිරි ගණන කමල් ළඟ දැන් සිටින ගණන මෙන් දෙගුණයකි. x සහ y අගයන් මොනවාද?`,
        options: makeOptions(ans, [
          `x = ${x - k}, y = ${y + k}`,
          `x = ${y}, y = ${x}`,
          `x = ${x + 2}, y = ${y - 2}`,
          `x = ${x - 2}, y = ${y + 2}`,
        ]),
        answer: ans,
        steps: `Step 1: x + y = ${total} සහ x - ${k} = 2(y + ${k})  ⇒  x - 2y = ${3 * k}.\nStep 2: විසඳූ විට x = ${x}, y = ${y}.`,
      };
    } else if (sub === 2) {
      // පියාගේ වයස (x) සහ පුතාගේ වයස (y)
      const k = randInt(8, 15);
      const y = k;
      const x = 3 * k;
      const ans = `x = ${x}, y = ${y}`;

      return {
        topic: "Simultaneous Equations",
        question: `පියාගේ වත්මන් වයස (x) පුතාගේ වත්මන් වයස (y) මෙන් තුන් ගුණයකි. වසර ${k} කට පසු පියාගේ වයස පුතාගේ වයස මෙන් දෙගුණයක් වේ නම්, x සහ y අගයන් මොනවාද?`,
        options: makeOptions(ans, [
          `x = ${x + k}, y = ${y + k}`,
          `x = ${2 * k}, y = ${k}`,
          `x = ${3 * k + 3}, y = ${k + 1}`,
          `x = ${y}, y = ${x}`,
        ]),
        answer: ans,
        steps: `Step 1: x = 3y සහ x + ${k} = 2(y + ${k}).\nStep 2: 3y + ${k} = 2y + ${2 * k}  ⇒  y = ${y}, x = ${x}.`,
      };
    } else if (sub === 3) {
      // පෑනක මිල (x) සහ පොතක මිල (y)
      const x = randInt(20, 50);
      const y = randInt(60, 120);
      const P1 = x + y;
      const P2 = 2 * x + y;
      const ans = `x = ${x}, y = ${y}`;

      return {
        topic: "Simultaneous Equations",
        question: `පෑනක මිල රු. x ක් සහ පොතක මිල රු. y කි. පෑනක් හා පොතක් රු. ${P1} ක් වන අතර පෑන් 2ක් හා පොතක් රු. ${P2} ක් වේ නම්, x සහ y අගයන් මොනවාද?`,
        options: makeOptions(ans, [
          `x = ${y}, y = ${x}`,
          `x = ${x + 10}, y = ${y - 10}`,
          `x = ${x - 5}, y = ${y + 5}`,
          `x = ${P2 - P1 + 10}, y = ${y - 10}`,
        ]),
        answer: ans,
        steps: `Step 1: x + y = ${P1} සහ 2x + y = ${P2}.\nStep 2: අඩු කළ විට x = ${P2} - ${P1} = ${x}, සහ y = ${P1} - ${x} = ${y}.`,
      };
    } else if (sub === 4) {
      // කුකුළන් (x) සහ බල්ලන් (y) ගණන සහ මුළු පාද ගණන: x + y = k, 2x + 4y = legs
      const chickens = randInt(4, 12);
      const dogs = randInt(3, 10);
      const totalHeads = chickens + dogs;
      const totalLegs = 2 * chickens + 4 * dogs;
      const ans = `x = ${chickens}, y = ${dogs}`;

      return {
        topic: "Simultaneous Equations",
        question: `ගොවිපොළක සිටින කුකුළන් (x) සහ බල්ලන් (y) ගේ මුළු සතුන් ගණන ${totalHeads} කි. ඔවුන් සියලු දෙනාගේම පාදවල එකතුව ${totalLegs} ක් නම්, x සහ y අගයන් මොනවාද?`,
        options: makeOptions(ans, [
          `x = ${dogs}, y = ${chickens}`,
          `x = ${chickens + 2}, y = ${dogs - 2}`,
          `x = ${chickens - 2}, y = ${dogs + 2}`,
          `x = ${totalHeads - 2}, y = 2`,
        ]),
        answer: ans,
        steps: `Step 1: x + y = ${totalHeads} සහ 2x + 4y = ${totalLegs}  ⇒  x + 2y = ${totalLegs / 2}.\nStep 2: අඩු කළ විට y = ${dogs} (බල්ලන්) සහ x = ${chickens} (කුකුළන්).`,
      };
    } else {
      // බෝතලය සහ මූඩිය (Cognitive Trap! තනි මිලක් පමණක් අසයි)
      const cap = randInt(5, 25); // මූඩියේ මිල y
      const diff = randInt(80, 150); // බෝතලය මූඩියට වඩා වැඩි ගණන
      const bottle = cap + diff; // බෝතලයේ මිල x
      const total = bottle + cap; // මුළු මිල x + y = 2*cap + diff
      const askCap = randInt(0, 1) === 0;

      if (askCap) {
        return {
          topic: "Simultaneous Equations",
          question: `බෝතලයක සහ මූඩියක මුළු මිල රු. ${total} කි. බෝතලයේ මිල මූඩියේ මිලට වඩා රු. ${diff} කින් වැඩි නම්, මූඩියේ මිල රුපියල් කීයද?`,
          options: makeOptions(cap, [total - diff, cap * 2, bottle, cap + 5]),
          answer: String(cap),
          steps: `Step 1: x + y = ${total} සහ x - y = ${diff}.\nStep 2: අඩු කළ විට 2y = ${total - diff}  ⇒  මූඩියේ මිල y = රු. ${cap} (රු. ${total - diff} නොවේ!).`,
        };
      } else {
        return {
          topic: "Simultaneous Equations",
          question: `බෝතලයක සහ මූඩියක මුළු මිල රු. ${total} කි. බෝතලයේ මිල මූඩියේ මිලට වඩා රු. ${diff} කින් වැඩි නම්, බෝතලයේ මිල රුපියල් කීයද?`,
          options: makeOptions(bottle, [
            diff,
            bottle + cap,
            total - cap * 2,
            bottle - 5,
          ]),
          answer: String(bottle),
          steps: `Step 1: x + y = ${total} සහ x - y = ${diff}.\nStep 2: එකතු කළ විට 2x = ${total + diff}  ⇒  බෝතලයේ මිල x = රු. ${bottle}.`,
        };
      }
    }
  }
}

// --- 13. TRIG EXACT VALUES (+, -, × & PROCEDURAL RADIANS <-> DEGREES) ---
function genTrigExact() {
  const type = randInt(1, 4);

  if (type <= 3) {
    const item1 = trigValues[randInt(0, trigValues.length - 1)];
    let item2 = trigValues[randInt(0, trigValues.length - 1)];
    if (item1.expr === item2.expr) {
      item2 = trigValues[(trigValues.indexOf(item1) + 1) % trigValues.length];
    }

    if (type === 1) {
      const ans = item1.val + item2.val;
      return {
        topic: "Trig Exact Values & Radians",
        question: `${item1.expr} + ${item2.expr} හි අගය කුමක්ද?`,
        options: makeOptions(ans, [ans + 1, ans - 1, item1.val * item2.val, 0]),
        answer: String(ans),
        steps: `Step 1: ${item1.expr} = ${item1.step}\nStep 2: ${item2.expr} = ${item2.step}\nStep 3: ${item1.val} + ${item2.val} = ${ans}`,
      };
    } else if (type === 2) {
      const ans = item1.val - item2.val;
      return {
        topic: "Trig Exact Values & Radians",
        question: `${item1.expr} - ${item2.expr} හි අගය කුමක්ද?`,
        options: makeOptions(ans, [
          -ans,
          ans + 1,
          item1.val + item2.val,
          ans - 2,
        ]),
        answer: String(ans),
        steps: `Step 1: ${item1.expr} = ${item1.step}\nStep 2: ${item2.expr} = ${item2.step}\nStep 3: ${item1.val} - ${item2.val} = ${ans}`,
      };
    } else {
      const ans = item1.val * item2.val;
      return {
        topic: "Trig Exact Values & Radians",
        question: `(${item1.expr}) × (${item2.expr}) හි අගය කුමක්ද?`,
        options: makeOptions(ans, [item1.val + item2.val, ans + 2, ans - 1, 1]),
        answer: String(ans),
        steps: `Step 1: ${item1.expr} = ${item1.step}\nStep 2: ${item2.expr} = ${item2.step}\nStep 3: ${item1.val} × ${item2.val} = ${ans}`,
      };
    }
  } else {
    // Type 4: Procedural Radians <-> Degrees Converter
    const denoms = Array.of(2, 3, 4, 6, 12);
    const d = denoms[randInt(0, denoms.length - 1)];
    let n = randInt(1, 2 * d - 1);

    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    const g = gcd(n, d);
    n = n / g;
    const finalD = d / g;

    const deg = (n * 180) / finalD;
    const radStr =
      finalD === 1
        ? `${n === 1 ? "" : n}π`
        : `${n === 1 ? "" : n}π / ${finalD}`;

    if (randInt(0, 1) === 0) {
      return {
        topic: "Trig Exact Values & Radians",
        question: `${radStr} රේඩියන් අංශක වලින් කීයද?`,
        options: makeOptions(`${deg}°`, [
          `${deg + 30}°`,
          `${Math.abs(deg - 30) || 45}°`,
          `${deg * 2}°`,
        ]),
        answer: `${deg}°`,
        steps: `Step 1: π රේඩියන් = 180° ආදේශ කරන්න.\nStep 2: (${n === 1 ? "" : n + " × "}180°) / ${finalD} = ${deg}°`,
      };
    } else {
      return {
        topic: "Trig Exact Values & Radians",
        question: `${deg}° කෝණය රේඩියන් වලින් කීයද?`,
        options: makeOptions(radStr, [
          `${n + 1}π / ${finalD}`,
          `${n === 1 ? "" : n}π / ${finalD + 1}`,
          `${n + 2}π / ${finalD}`,
        ]),
        answer: radStr,
        steps: `Step 1: රේඩියන් = අංශක × (π / 180°)\nStep 2: ${deg}° × (π / 180°) = ${radStr}`,
      };
    }
  }
} // --- 14. TRIG IDENTITIES (30 A/L Identities from data.js + ASTC Reductions) ---
function genTrigIdentities() {
  const item = trigIdentities[randInt(0, trigIdentities.length - 1)];
  return {
    topic: "Trig Identities",
    question: item.q,
    options: makeOptions(item.ans, item.wrongs),
    answer: item.ans,
    steps: item.steps,
  };
}

// --- 15. TRIG GENERAL SOLUTIONS (4 A/L Sub-Types: Basic, Factored Quadratic, Multiple Angles, Negative Values) ---

function genTrigSolutions() {
  const type = randInt(1, 4);

  if (type === 1) {
    // Type 1: data.js එකේ මූලික සාධාරණ විසඳුම්
    const item = trigSolutions[randInt(0, trigSolutions.length - 1)];
    return {
      topic: "Trig General Solutions",
      question: item.q,
      options: makeOptions(item.ans, item.wrongs),
      answer: item.ans,
      steps: item.steps,
    };
  } else if (type === 2) {
    // Type 2: සාධක කැඩෙන ත්‍රිකෝණමිතික සමීකරණ (සාධාරණ විසඳුම් 2ක් ලැබෙන!)
    const cases = [
      {
        q: "sin²θ + sin θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(-π/2)",
        wrongs: [
          "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/2)",
          "θ = 2nπ  හෝ  θ = 2nπ ± π/2",
          "θ = nπ ± π/2",
        ],
        steps:
          "Step 1: sin θ (sin θ + 1) = 0  ⇒  sin θ = 0 හෝ sin θ = -1.\nStep 2: sin θ = 0 ⇒ θ = nπ, සහ sin θ = -1 = sin(-π/2) ⇒ θ = nπ + (-1)ⁿ(-π/2).",
      },
      {
        q: "sin²θ - sin θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/2)",
        wrongs: [
          "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(-π/2)",
          "θ = 2nπ  හෝ  θ = nπ ± π/2",
          "θ = nπ + π/2",
        ],
        steps:
          "Step 1: sin θ (sin θ - 1) = 0  ⇒  sin θ = 0 හෝ sin θ = 1.\nStep 2: θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/2).",
      },
      {
        q: "cos²θ - cos θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (2n + 1)(π/2)  හෝ  θ = 2nπ",
        wrongs: [
          "θ = nπ  හෝ  θ = 2nπ ± π",
          "θ = (2n + 1)(π/2)  හෝ  θ = (2n + 1)π",
          "θ = nπ ± π/2",
        ],
        steps:
          "Step 1: cos θ (cos θ - 1) = 0  ⇒  cos θ = 0 හෝ cos θ = 1.\nStep 2: cos θ = 0 ⇒ θ = (2n + 1)(π/2), සහ cos θ = 1 ⇒ θ = 2nπ.",
      },
      {
        q: "cos²θ + cos θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (2n + 1)(π/2)  හෝ  θ = (2n + 1)π",
        wrongs: [
          "θ = (2n + 1)(π/2)  හෝ  θ = 2nπ",
          "θ = nπ  හෝ  θ = 2nπ ± π/2",
          "θ = 2nπ ± π/2",
        ],
        steps:
          "Step 1: cos θ (cos θ + 1) = 0  ⇒  cos θ = 0 හෝ cos θ = -1.\nStep 2: cos θ = 0 ⇒ θ = (2n + 1)(π/2), සහ cos θ = -1 ⇒ θ = (2n + 1)π.",
      },
      {
        q: "2sin²θ - sin θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/6)",
        wrongs: [
          "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/3)",
          "θ = 2nπ  හෝ  θ = 2nπ ± π/6",
          "θ = nπ  හෝ  θ = nπ + (-1)ⁿ(-π/6)",
        ],
        steps:
          "Step 1: sin θ (2sin θ - 1) = 0  ⇒  sin θ = 0 හෝ sin θ = 1/2.\nStep 2: θ = nπ  හෝ  θ = nπ + (-1)ⁿ(π/6).",
      },
      {
        q: "2cos²θ - cos θ = 0 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (2n + 1)(π/2)  හෝ  θ = 2nπ ± π/3",
        wrongs: [
          "θ = (2n + 1)(π/2)  හෝ  θ = 2nπ ± π/6",
          "θ = nπ  හෝ  θ = 2nπ ± π/3",
          "θ = (2n + 1)(π/2)  හෝ  θ = nπ ± π/3",
        ],
        steps:
          "Step 1: cos θ (2cos θ - 1) = 0  ⇒  cos θ = 0 හෝ cos θ = 1/2.\nStep 2: θ = (2n + 1)(π/2)  හෝ  θ = 2nπ ± π/3.",
      },
    ];
    const sc = cases[randInt(0, cases.length - 1)];

    return {
      topic: "Trig General Solutions",
      question: sc.q,
      options: makeOptions(sc.ans, sc.wrongs),
      answer: sc.ans,
      steps: sc.steps,
    };
  } else if (type === 3) {
    // Type 3: ගුණාකාර කෝණ (Multiple Angles: sin(2θ), cos(2θ), tan(3θ))
    const cases = [
      {
        q: "sin(2θ) = 1/2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (nπ / 2) + (-1)ⁿ(π / 12)",
        wrongs: [
          "θ = nπ + (-1)ⁿ(π / 6)",
          "θ = (nπ / 2) + (-1)ⁿ(π / 6)",
          "θ = nπ + (-1)ⁿ(π / 12)",
        ],
        steps:
          "Step 1: sin(2θ) = sin(π/6)  ⇒  2θ = nπ + (-1)ⁿ(π/6)\nStep 2: දෙපසම 2 න් බෙදූ විට θ = (nπ / 2) + (-1)ⁿ(π / 12).",
      },
      {
        q: "cos(2θ) = √3 / 2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ ± (π / 12)",
        wrongs: ["θ = 2nπ ± (π / 6)", "θ = 2nπ ± (π / 12)", "θ = nπ ± (π / 6)"],
        steps:
          "Step 1: cos(2θ) = cos(π/6)  ⇒  2θ = 2nπ ± (π/6)\nStep 2: දෙපසම 2 න් බෙදූ විට θ = nπ ± (π / 12).",
      },
      {
        q: "tan(3θ) = 1 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (nπ / 3) + (π / 12)",
        wrongs: [
          "θ = nπ + (π / 4)",
          "θ = (nπ / 3) + (π / 4)",
          "θ = nπ + (π / 12)",
        ],
        steps:
          "Step 1: tan(3θ) = tan(π/4)  ⇒  3θ = nπ + (π/4)\nStep 2: දෙපසම 3 න් බෙදූ විට θ = (nπ / 3) + (π / 12).",
      },
      {
        q: "cos(3θ) = 1/2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = (2nπ / 3) ± (π / 9)",
        wrongs: [
          "θ = 2nπ ± (π / 3)",
          "θ = (2nπ / 3) ± (π / 3)",
          "θ = (nπ / 3) ± (π / 9)",
        ],
        steps:
          "Step 1: cos(3θ) = cos(π/3)  ⇒  3θ = 2nπ ± (π/3)\nStep 2: දෙපසම 3 න් බෙදූ විට θ = (2nπ / 3) ± (π / 9).",
      },
    ];
    const sc = cases[randInt(0, cases.length - 1)];

    return {
      topic: "Trig General Solutions",
      question: sc.q,
      options: makeOptions(sc.ans, sc.wrongs),
      answer: sc.ans,
      steps: sc.steps,
    };
  } else {
    // Type 4: සෘණ අගයන් සහිත සමීකරණ (Negative Values: sin θ = -1/2, cos θ = -√3/2, tan θ = -1)
    const cases = [
      {
        q: "sin θ = -1/2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ + (-1)ⁿ(-π/6)",
        wrongs: [
          "θ = nπ + (-1)ⁿ(π/6)",
          "θ = 2nπ ± (-π/6)",
          "θ = nπ + (-1)ⁿ(-π/3)",
        ],
        steps:
          "Step 1: sin(-π/6) = -1/2 බැවින් ප්‍රධාන කෝණය α = -π/6 වේ.\nStep 2: θ = nπ + (-1)ⁿ(-π/6).",
      },
      {
        q: "cos θ = -√3 / 2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = 2nπ ± (5π / 6)",
        wrongs: [
          "θ = 2nπ ± (π / 6)",
          "θ = 2nπ ± (2π / 3)",
          "θ = nπ ± (5π / 6)",
        ],
        steps:
          "Step 1: cos(5π/6) = -√3/2 බැවින් ප්‍රධාන කෝණය α = 5π/6 වේ.\nStep 2: θ = 2nπ ± (5π / 6).",
      },
      {
        q: "cos θ = -1/2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = 2nπ ± (2π / 3)",
        wrongs: [
          "θ = 2nπ ± (π / 3)",
          "θ = 2nπ ± (5π / 6)",
          "θ = nπ ± (2π / 3)",
        ],
        steps:
          "Step 1: cos(2π/3) = -1/2 බැවින් ප්‍රධාන කෝණය α = 2π/3 වේ.\nStep 2: θ = 2nπ ± (2π / 3).",
      },
      {
        q: "tan θ = -1 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද?",
        ans: "θ = nπ - (π / 4)",
        wrongs: ["θ = nπ + (π / 4)", "θ = 2nπ - (π / 4)", "θ = nπ - (π / 3)"],
        steps:
          "Step 1: tan(-π/4) = -1 බැවින් ප්‍රධාන කෝණය α = -π/4 වේ.\nStep 2: θ = nπ - (π / 4).",
      },
    ];
    const sc = cases[randInt(0, cases.length - 1)];

    return {
      topic: "Trig General Solutions",
      question: sc.q,
      options: makeOptions(sc.ans, sc.wrongs),
      answer: sc.ans,
      steps: sc.steps,
    };
  }
}

function genCoordGeo() {
  const type = randInt(1, 4);

  if (type === 1) {
    // Type 1: Gradient (ධන සහ සෘණ අනුක්‍රමණ)
    const x1 = randInt(1, 5);
    const y1 = randInt(2, 8);
    const m = randInt(2, 5) * (randInt(0, 1) === 0 ? 1 : -1);
    const dx = randInt(2, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;

    return {
      topic: "Coordinate Geometry",
      question: `A(${x1}, ${y1}) සහ B(${x2}, ${y2}) ලක්ෂ්‍ය යා කරන සරල රේඛාවේ අනුක්‍රමණය (Gradient) කුමක්ද?`,
      options: makeOptions(m, [-m, m + 1, m - 1, dx]),
      answer: String(m),
      steps: `Step 1: m = (y₂ - y₁) / (x₂ - x₁)\nStep 2: m = (${y2} - ${y1}) / (${x2} - ${x1}) = ${y2 - y1} / ${dx} = ${m}`,
    };
  } else if (type === 2) {
    // Type 2: Distance (පයිතගරස් ත්‍රිකෝණ 5කින්!)
    const triples = [
      { a: 3, b: 4, c: 5 },
      { a: 6, b: 8, c: 10 },
      { a: 5, b: 12, c: 13 },
      { a: 8, b: 15, c: 17 },
      { a: 9, b: 12, c: 15 },
    ];
    const t = triples[randInt(0, triples.length - 1)];
    const swap = randInt(0, 1) === 0;
    const dx = swap ? t.a : t.b;
    const dy = swap ? t.b : t.a;

    const x1 = randInt(1, 5);
    const y1 = randInt(1, 5);
    const x2 = x1 + dx;
    const y2 = y1 + dy;

    return {
      topic: "Coordinate Geometry",
      question: `A(${x1}, ${y1}) සහ B(${x2}, ${y2}) ලක්ෂ්‍ය දෙක අතර දුර (Distance) කුමක්ද?`,
      options: makeOptions(t.c, [
        dx + dy,
        t.c + 2,
        Math.abs(dy - dx) + 4,
        t.c - 1,
      ]),
      answer: String(t.c),
      steps: `Step 1: d = √[(x₂ - x₁)² + (y₂ - y₁)²]\nStep 2: d = √(${dx}² + ${dy}²) = √(${dx * dx} + ${dy * dy}) = √${t.c * t.c} = ${t.c}`,
    };
  } else if (type === 3) {
    // Type 3: Midpoint (මධ්‍ය ලක්ෂ්‍යය)
    const xm = randInt(2, 8);
    const ym = randInt(2, 8);
    const dx = randInt(1, 4);
    const dy = randInt(1, 4);
    const x1 = xm - dx;
    const y1 = ym - dy;
    const x2 = xm + dx;
    const y2 = ym + dy;
    const ans = `(${xm}, ${ym})`;

    return {
      topic: "Coordinate Geometry",
      question: `A(${x1}, ${y1}) සහ B(${x2}, ${y2}) යා කරන රේඛා ඛණ්ඩයේ මධ්‍ය ලක්ෂ්‍යය (Midpoint) කුමක්ද?`,
      options: makeOptions(ans, [
        `(${ym}, ${xm})`,
        `(${xm + 1}, ${ym})`,
        `(${xm}, ${ym + 1})`,
        `(${x1 + x2}, ${y1 + y2})`,
      ]),
      answer: ans,
      steps: `Step 1: M = ((x₁ + x₂)/2 , (y₁ + y₂)/2)\nStep 2: M = ((${x1} + ${x2})/2 , (${y1} + ${y2})/2) = (${xm}, ${ym})`,
    };
  } else {
    // Type 4: x-අක්ෂය හෝ y-අක්ෂය කපන ලක්ෂ්‍යය (a !== b තහවුරු කරයි)
    const a = randInt(2, 5);
    let b = randInt(2, 5);
    if (a === b) b += 1;

    const xInt = randInt(2, 6);
    const yInt = randInt(2, 6);
    const c = a * xInt * yInt;
    const finalX = c / a;
    const finalY = c / b;
    const askX = randInt(0, 1) === 0;

    if (askX) {
      const ans = `(${finalX}, 0)`;
      return {
        topic: "Coordinate Geometry",
        question: `${a}x + ${b}y = ${c} සරල රේඛාව x-අක්ෂය කපන ලක්ෂ්‍යය කුමක්ද?`,
        options: makeOptions(ans, [
          `(0, ${finalX})`,
          `(0, ${finalY})`,
          `(${finalY}, 0)`,
          `(${finalX}, ${finalY})`,
        ]),
        answer: ans,
        steps: `Step 1: x-අක්ෂය මත y = 0 වේ.\nStep 2: ${a}x + ${b}(0) = ${c}  ⇒  x = ${c} / ${a} = ${finalX}.\nStep 3: ලක්ෂ්‍යය = (${finalX}, 0).`,
      };
    } else {
      const ans = `(0, ${finalY})`;
      return {
        topic: "Coordinate Geometry",
        question: `${a}x + ${b}y = ${c} සරල රේඛාව y-අක්ෂය කපන ලක්ෂ්‍යය කුමක්ද?`,
        options: makeOptions(ans, [
          `(${finalY}, 0)`,
          `(${finalX}, 0)`,
          `(0, ${finalX})`,
          `(${finalX}, ${finalY})`,
        ]),
        answer: ans,
        steps: `Step 1: y-අක්ෂය මත x = 0 වේ.\nStep 2: ${a}(0) + ${b}y = ${c}  ⇒  y = ${c} / ${b} = ${finalY}.\nStep 3: ලක්ෂ්‍යය = (0, ${finalY}).`,
      };
    }
  }
}

function genBodmas() {
  const type = randInt(1, 4);

  if (type === 1) {
    // Type 1: බෙදීම + ගුණ කිරීම + වරහන්: a + (b × c) ÷ d
    const d = randInt(2, 5);
    const c = randInt(2, 6);
    const b = d * randInt(1, 3);
    const a = randInt(3, 15);
    const divVal = (b * c) / d;
    const ans = a + divVal;

    return {
      topic: "BODMAS Simplifications",
      question: `${a} + (${b} × ${c}) ÷ ${d} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        ans + d,
        a + b * c,
        ans - 2,
        Math.abs(a - divVal),
      ]),
      answer: String(ans),
      steps: `Step 1: වරහන ඇතුළත ගුණ කිරීම: ${b} × ${c} = ${b * c}\nStep 2: බෙදීම: ${b * c} ÷ ${d} = ${divVal}\nStep 3: එකතු කිරීම: ${a} + ${divVal} = ${ans}`,
    };
  } else if (type === 2) {
    // Type 2: වර්ගය (Options 4ම පූර්ණ වර්ග සංඛ්‍යා වේ!)
    const a = randInt(2, 5);
    const b = randInt(3, 6);
    const rawBase = a * b - randInt(2, a * b - 4);
    const finalBase = Math.min(13, Math.max(4, rawBase));
    const safeC = a * b - finalBase;
    const ans = finalBase * finalBase;

    return {
      topic: "BODMAS Simplifications",
      question: `(${a} × ${b} - ${safeC})² හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        (finalBase - 1) ** 2,
        (finalBase + 1) ** 2,
        (finalBase + 2) ** 2,
        (finalBase - 2) ** 2,
      ]),
      answer: String(ans),
      steps: `Step 1: වරහන ඇතුළත ගුණ කිරීම: ${a} × ${b} = ${a * b}\nStep 2: අඩු කිරීම: ${a * b} - ${safeC} = ${finalBase}\nStep 3: වර්ගය: (${finalBase})² = ${ans}`,
    };
  } else if (type === 3) {
    // Type 3: වරහන් 2ක ගුණිතය: (a + b × c) × (d - e)
    const a = randInt(2, 6);
    const b = randInt(2, 4);
    const c = randInt(2, 4);
    const d = randInt(6, 12);
    const e = randInt(2, 5);
    const left = a + b * c;
    const right = d - e;
    const ans = left * right;

    return {
      topic: "BODMAS Simplifications",
      question: `(${a} + ${b} × ${c}) × (${d} - ${e}) හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        (a + b) * c * right,
        ans + right,
        ans - left,
        left + right,
      ]),
      answer: String(ans),
      steps: `Step 1: පළමු වරහන: ${a} + (${b} × ${c}) = ${a} + ${b * c} = ${left}\nStep 2: දෙවන වරහන: ${d} - ${e} = ${right}\nStep 3: ගුණිතය: ${left} × ${right} = ${ans}`,
    };
  } else {
    // Type 4: බෙදීම + අඩු කිරීම + වර්ගය: a² - b ÷ c + d
    const a = randInt(5, 12);
    const c = randInt(2, 5);
    const q = randInt(2, 8);
    const b = c * q;
    const d = randInt(2, 10);
    const ans = a * a - q + d;

    return {
      topic: "BODMAS Simplifications",
      question: `${a}² - ${b} ÷ ${c} + ${d} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        a * a - (q + d),
        a * 2 - q + d,
        ans + c,
        ans - 4,
      ]),
      answer: String(ans),
      steps: `Step 1: බලය සහ බෙදීම: ${a}² = ${a * a} සහ ${b} ÷ ${c} = ${q}\nStep 2: වමේ සිට දකුණට සුළු කිරීම: ${a * a} - ${q} + ${d} = ${ans}`,
    };
  }
}

// --- 18. POLYNOMIAL IDENTITIES (5 Sub-Types: Cubic + B & C + Coupled RHS Deduction!) ---
function genPolyIdentities() {
  const type = randInt(1, 5);

  const fmtX = (coef, powerStr) => {
    if (coef === 1) return powerStr;
    if (coef === -1) return `-${powerStr}`;
    return `${coef}${powerStr}`;
  };

  if (type === 1) {
    // Type 1: (px + q)(ax² + bx + c) ≡ Ax³ + Bx² + Cx + D
    const p = randInt(1, 3);
    const q = randInt(-3, 4) || 2;
    const a = randInt(2, 4);
    const b = randInt(-3, 4) || 2;
    const c = randInt(1, 5);

    const B = p * b + q * a;
    const C = p * c + q * b;
    const askB = randInt(1, 100) <= 45;
    const ans = askB ? B : C;
    const targetVar = askB ? "B" : "C";

    const qStr = q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`;
    const bStr = b >= 0 ? `+ ${fmtX(b, "x")}` : `- ${fmtX(Math.abs(b), "x")}`;

    return {
      topic: "Polynomial Identities",
      question: `(${fmtX(p, "x")} ${qStr})(${a}x² ${bStr} + ${c}) ≡ Ax³ + Bx² + Cx + D සර්වසාම්‍යයේ ${targetVar} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        askB ? C : B,
        ans + 3,
        ans - 2,
        p * a + q * c,
      ]),
      answer: String(ans),
      steps: `Step 1: x² සංගුණකය B = (${p})(${b}) + (${q})(${a}) = ${B}\nStep 2: x සංගුණකය C = (${p})(${c}) + (${q})(${b}) = ${C}\nStep 3: එබැවින් ${targetVar} = ${ans}.`,
    };
  } else if (type === 2) {
    // Type 2: ඒකජ සාධක 3ක ගුණිතය: (ax + b)(cx + d)(ex + f)
    const a = randInt(1, 2),
      b = randInt(1, 3);
    const c = randInt(1, 2),
      d = randInt(-2, 3) || -1;
    const e = 1,
      f = randInt(1, 3);

    const q2 = a * c;
    const q1 = a * d + b * c;
    const q0 = b * d;

    const B = q2 * f + q1 * e;
    const C = q1 * f + q0 * e;
    const askB = randInt(1, 100) <= 45;
    const ans = askB ? B : C;
    const targetVar = askB ? "B" : "C";
    const dStr = d >= 0 ? `+ ${d}` : `- ${Math.abs(d)}`;

    return {
      topic: "Polynomial Identities",
      question: `(${fmtX(a, "x")} + ${b})(${fmtX(c, "x")} ${dStr})(x + ${f}) ≡ Ax³ + Bx² + Cx + D සර්වසාම්‍යයේ ${targetVar} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [askB ? C : B, ans + 2, ans - 3, b * d * f]),
      answer: String(ans),
      steps: `Step 1: පළමු වරහන් 2 ගුණ කළ විට: ${fmtX(q2, "x²")} ${q1 >= 0 ? "+ " + q1 : "- " + Math.abs(q1)}x ${q0 >= 0 ? "+ " + q0 : "- " + Math.abs(q0)}\nStep 2: (x + ${f}) න් ගුණ කළ විට B = ${B} සහ C = ${C}\nStep 3: එබැවින් ${targetVar} = ${ans}.`,
    };
  } else if (type === 3) {
    // Type 3: වර්ග සාධකය: m(x + a)(x + k)²
    const m = randInt(2, 3);
    const a = randInt(1, 3);
    const k = randInt(-3, 3) || 2;

    const B = m * (2 * k + a);
    const C = m * (k * k + 2 * a * k);
    const askB = randInt(1, 100) <= 45;
    const ans = askB ? B : C;
    const targetVar = askB ? "B" : "C";
    const kStr = k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`;

    return {
      topic: "Polynomial Identities",
      question: `${m}(x + ${a})(x ${kStr})² ≡ Ax³ + Bx² + Cx + D සර්වසාම්‍යයේ ${targetVar} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [askB ? C : B, ans / m, ans + m * 2, ans - m]),
      answer: String(ans),
      steps: `Step 1: (x ${kStr})² = x² ${2 * k >= 0 ? "+ " + 2 * k : "- " + Math.abs(2 * k)}x + ${k * k}\nStep 2: ${m}(x + ${a}) න් ගුණ කළ විට B = ${B} සහ C = ${C}\nStep 3: එබැවින් ${targetVar} = ${ans}.`,
    };
  } else if (type === 4) {
    // Type 4: B සහ C දෙකම සෙවීමට සිදුවන Anti-Shortcut ප්‍රශ්නය
    const p = randInt(1, 3);
    const q = randInt(1, 4);
    const a = randInt(2, 4);
    const b = randInt(1, 4);
    const c = randInt(2, 5);

    const B = p * b + q * a;
    const C = p * c + q * b;
    const ans = `B = ${B}, C = ${C}`;

    return {
      topic: "Polynomial Identities",
      question: `(${fmtX(p, "x")} + ${q})(${a}x² + ${fmtX(b, "x")} + ${c}) ≡ Ax³ + Bx² + Cx + D සර්වසාම්‍යයේ B සහ C හි අගයන් පිළිවෙළින් මොනවාද?`,
      options: makeOptions(ans, [
        `B = ${B}, C = ${C + 2}`,
        `B = ${B + 2}, C = ${C}`,
        `B = ${C}, C = ${B}`,
        `B = ${B - 1}, C = ${C + 1}`,
      ]),
      answer: ans,
      steps: `Step 1: B = (${p})(${b}) + (${q})(${a}) = ${B}\nStep 2: C = (${p})(${c}) + (${q})(${b}) = ${C}\nStep 3: B = ${B}, C = ${C}`,
    };
  } else {
    // Type 5: Coupled RHS Deduction (උදා: Ax³ + Bx² + (B + C)x + D/B  හෝ  Ax³ + (A + B)x² + Cx + (C + D))
    const p = randInt(1, 2);
    const q = randInt(1, 3);
    const a = randInt(2, 4);
    const b = randInt(1, 4);
    const c = randInt(1, 4);

    const coeffX3 = p * a;
    const coeffX2 = p * b + q * a;
    const coeffX1 = p * c + q * b;
    const coeffX0 = q * c;

    if (randInt(0, 1) === 0) {
      // RHS = Ax³ + Bx² + (B + C)x + D/B  =>  B = coeffX2, C = coeffX1 - B, D = coeffX0 * B
      const B = coeffX2;
      const C = coeffX1 - B;
      const D = coeffX0 * B;
      const ans = `C = ${C}, D = ${D}`;

      return {
        topic: "Polynomial Identities",
        question: `(${fmtX(p, "x")} + ${q})(${a}x² + ${fmtX(b, "x")} + ${c}) ≡ Ax³ + Bx² + (B + C)x + D/B සර්වසාම්‍යයේ C සහ D හි අගයන් පිළිවෙළින් මොනවාද?`,
        options: makeOptions(ans, [
          `C = ${coeffX1}, D = ${coeffX0}`,
          `C = ${C}, D = ${coeffX0}`,
          `C = ${C + 2}, D = ${D}`,
          `C = ${B}, D = ${D}`,
        ]),
        answer: ans,
        steps: `Step 1: ප්‍රසාරණයෙන් B = ${B}, x-සංගුණකය = ${coeffX1}, නියත පදය = ${coeffX0}.\nStep 2: B + C = ${coeffX1}  ⇒  ${B} + C = ${coeffX1}  ⇒  C = ${C}.\nStep 3: D / B = ${coeffX0}  ⇒  D / ${B} = ${coeffX0}  ⇒  D = ${D}.`,
      };
    } else {
      // RHS = Ax³ + (A + B)x² + Cx + (C + D)  =>  A = coeffX3, B = coeffX2 - A, C = coeffX1, D = coeffX0 - C
      const A = coeffX3;
      const B = coeffX2 - A;
      const C = coeffX1;
      const D = coeffX0 - C;
      const ans = `B = ${B}, D = ${D}`;

      return {
        topic: "Polynomial Identities",
        question: `(${fmtX(p, "x")} + ${q})(${a}x² + ${fmtX(b, "x")} + ${c}) ≡ Ax³ + (A + B)x² + Cx + (C + D) සර්වසාම්‍යයේ B සහ D හි අගයන් පිළිවෙළින් මොනවාද?`,
        options: makeOptions(ans, [
          `B = ${coeffX2}, D = ${coeffX0}`,
          `B = ${B}, D = ${coeffX0}`,
          `B = ${coeffX2}, D = ${D}`,
          `B = ${B + 1}, D = ${D - 1}`,
        ]),
        answer: ans,
        steps: `Step 1: ප්‍රසාරණයෙන් A = ${A}, x²-සංගුණකය = ${coeffX2}, C = ${C}, නියත පදය = ${coeffX0}.\nStep 2: A + B = ${coeffX2}  ⇒  ${A} + B = ${coeffX2}  ⇒  B = ${B}.\nStep 3: C + D = ${coeffX0}  ⇒  ${C} + D = ${coeffX0}  ⇒  D = ${D}.`,
      };
    }
  }
}

// --- 19. DIFFERENTIATION (4 Sub-Types: Value + Constant, Tangent Gradient, Expression, a/x) ---
function genDifferentiation() {
  const type = randInt(1, 4);

  if (type === 1) {
    // Type 1: dy/dx අගය (± සංගුණක + නියත පදය c)
    const a = randInt(2, 5);
    const n = randInt(2, 3);
    const b = randInt(-6, 8) || 3;
    const c = randInt(1, 15);
    const k = randInt(1, 3);
    const ans = n * a * Math.pow(k, n - 1) + b;
    const bStr = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;

    return {
      topic: "Differentiation",
      question: `y = ${a}x^${n} ${bStr} + ${c} නම්, x = ${k} දී dy/dx හි අගය කුමක්ද?`,
      options: makeOptions(ans, [
        ans + c,
        ans - b,
        a * Math.pow(k, n) + b,
        ans + 4,
      ]),
      answer: String(ans),
      steps: `Step 1: නියත පදය (${c}) ව්‍යුත්පන්න කළ විට 0 වේ.\nStep 2: dy/dx = ${n * a}x^${n - 1} ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}\nStep 3: x = ${k} ආදේශ කළ විට = ${ans}.`,
    };
  } else if (type === 2) {
    // Type 2: වක්‍රයට x = k දී අඳින ලද ස්පර්ශකයේ අනුක්‍රමණය (Gradient of Tangent)
    const a = randInt(1, 4);
    const b = randInt(-5, 7) || 2;
    const c = randInt(1, 10);
    const k = randInt(1, 4);
    const ans = 2 * a * k + b;
    const aStr = a === 1 ? "" : a;
    const bStr = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;

    return {
      topic: "Differentiation",
      question: `y = ${aStr}x² ${bStr} + ${c} වක්‍රයට x = ${k} ලක්ෂ්‍යයේදී අඳින ලද ස්පර්ශකයේ අනුක්‍රමණය කුමක්ද?`,
      options: makeOptions(ans, [
        a * k * k + b * k + c,
        ans + 2,
        ans - 2,
        2 * a + b,
      ]),
      answer: String(ans),
      steps: `Step 1: ස්පර්ශකයේ අනුක්‍රමණය = dy/dx වේ.\nStep 2: dy/dx = ${2 * a}x ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}\nStep 3: x = ${k} විට අනුක්‍රමණය = ${2 * a}(${k}) ${b >= 0 ? "+ " + b : "- " + Math.abs(b)} = ${ans}.`,
    };
  } else if (type === 3) {
    // Type 3: ව්‍යුත්පන්න ප්‍රකාශනය (dy/dx Expression) කෙළින්ම සෙවීම
    const a = randInt(2, 5);
    const b = randInt(2, 6);
    const c = randInt(1, 12);
    const ans = `${3 * a}x² - ${2 * b}x`;

    return {
      topic: "Differentiation",
      question: `y = ${a}x³ - ${b}x² + ${c} නම්, dy/dx ප්‍රකාශනය කුමක්ද?`,
      options: makeOptions(ans, [
        `${3 * a}x² - ${2 * b}x + ${c}`,
        `${a}x² - ${b}x`,
        `${3 * a}x³ - ${2 * b}x²`,
        `${3 * a}x² + ${2 * b}x`,
      ]),
      answer: ans,
      steps: `Step 1: d/dx(x³) = 3x², d/dx(x²) = 2x, සහ d/dx(${c}) = 0.\nStep 2: dy/dx = ${3 * a}x² - ${2 * b}x.`,
    };
  } else {
    // Type 4: y = a/x + bx (සෘණ බල x⁻¹ ව්‍යුත්පන්නය)
    const k = randInt(1, 3);
    const a = k * k * randInt(1, 3); // a / k² පූර්ණ සංඛ්‍යාවක් වන ලෙස
    const b = randInt(2, 7);
    const ans = -(a / (k * k)) + b;

    return {
      topic: "Differentiation",
      question: `y = (${a} / x) + ${b}x නම්, x = ${k} දී dy/dx හි අගය කුමක්ද?`,
      options: makeOptions(ans, [a / (k * k) + b, -a + b, ans + 2, ans - 2]),
      answer: String(ans),
      steps: `Step 1: y = ${a}x⁻¹ + ${b}x ලෙස ලියන්න.\nStep 2: dy/dx = -${a}x⁻² + ${b} = -(${a} / x²) + ${b}\nStep 3: x = ${k} විට = -(${a} / ${k * k}) + ${b} = ${ans}.`,
    };
  }
}

// --- 20. VECTORS (DOT PRODUCT — 6 A/L Applied Maths Sub-Types) ---
function genVectors() {
  const type = randInt(1, 6);

  if (type === 1) {
    // Type 1: |a + b| = |a - b|
    return {
      topic: "Vectors (Dot Product)",
      question: `ශූන්‍ය නොවන a සහ b දෛශික සඳහා |a + b| = |a - b| නම්, a · b හි අගය කුමක්ද?`,
      options: makeOptions("0", ["1", "-1", "|a||b|"]),
      answer: "0",
      steps: `Step 1: දෙපසම වර්ග කරන්න: |a + b|² = |a - b|²\nStep 2: |a|² + 2(a · b) + |b|² = |a|² - 2(a · b) + |b|²\nStep 3: 4(a · b) = 0  ⇒  a · b = 0.`,
    };
  } else if (type === 2) {
    // Type 2: a · b (ධන සහ සෘණ සංගුණක මිශ්‍රව)
    const p = randInt(2, 6);
    const q = randInt(-4, 5) || 2;
    const r = randInt(1, 5);
    const t = randInt(-3, 5) || 3;
    const dot = p * r + q * t;

    const qStr = q >= 0 ? `+ ${q}j` : `- ${Math.abs(q)}j`;
    const tStr = t >= 0 ? `+ ${t}j` : `- ${Math.abs(t)}j`;

    return {
      topic: "Vectors (Dot Product)",
      question: `a = ${p}i ${qStr} සහ b = ${r}i ${tStr} නම්, a · b (අදිශ ගුණිතය) කුමක්ද?`,
      options: makeOptions(dot, [
        p * r - q * t,
        dot + 2,
        dot - 2,
        p * t + q * r,
      ]),
      answer: String(dot),
      steps: `Step 1: a · b = (${p})(${r}) + (${q})(${t})\nStep 2: = ${p * r} + (${q * t}) = ${dot}`,
    };
  } else if (type === 3) {
    // Type 3: a හා b අතර කෝණය θ (0°, 60°, 90°, 120°, 180°)
    const angles = [
      { cosStr: "1/2", deg: "60°", a: 4, b: 3, dot: 6 },
      { cosStr: "0", deg: "90°", a: 5, b: 4, dot: 0 },
      { cosStr: "1", deg: "0°", a: 3, b: 2, dot: 6 },
      { cosStr: "-1/2", deg: "120°", a: 4, b: 3, dot: -6 },
      { cosStr: "-1", deg: "180°", a: 3, b: 2, dot: -6 },
    ];
    const item = angles[randInt(0, angles.length - 1)];

    return {
      topic: "Vectors (Dot Product)",
      question: `|a| = ${item.a}, |b| = ${item.b} සහ a · b = ${item.dot} නම්, a හා b අතර කෝණය θ කුමක්ද?`,
      options: makeOptions(item.deg, ["30°", "60°", "90°", "120°", "180°"]),
      answer: item.deg,
      steps: `Step 1: cos θ = (a · b) / (|a||b|) = ${item.dot} / (${item.a} × ${item.b}) = ${item.cosStr}\nStep 2: එබැවින් θ = ${item.deg}.`,
    };
  } else if (type === 4) {
    // Type 4: 100% Procedural ඒකක දෛශික (au + bv)·(cu + dv) + m(u·v)
    const angles = [
      { ang: "π/3", uv: 0.5, uvStr: "1/2" },
      { ang: "π/2", uv: 0, uvStr: "0" },
      { ang: "2π/3", uv: -0.5, uvStr: "-1/2" },
    ];
    const sel = angles[randInt(0, angles.length - 1)];

    const a = randInt(1, 3);
    const b = randInt(-3, 3) || 2;
    const c = randInt(1, 3);
    const d = randInt(-3, 3) || -1;

    // uv = ±0.5 විට පූර්ණ සංඛ්‍යාවක් ලැබෙන පරිදි (ad + bc + m) ඉරට්ටේ කරයි
    const crossCoeff = a * d + b * c;
    let m = randInt(-3, 3);
    if (sel.uv !== 0 && Math.abs(crossCoeff + m) % 2 !== 0) {
      m += 1;
    }

    const totalUvCoeff = crossCoeff + m;
    const ans = a * c + totalUvCoeff * sel.uv + b * d;

    const fmtTerm = (coef, sym, isFirst = false) => {
      if (isFirst) return `${coef === 1 ? "" : coef === -1 ? "-" : coef}${sym}`;
      const sign = coef >= 0 ? "+ " : "- ";
      const absC = Math.abs(coef);
      return `${sign}${absC === 1 ? "" : absC}${sym}`;
    };

    const leftExpr = `${fmtTerm(a, "u", true)} ${fmtTerm(b, "v")}`;
    const rightExpr = `${fmtTerm(c, "u", true)} ${fmtTerm(d, "v")}`;
    const extraExpr =
      m === 0
        ? ""
        : m > 0
          ? ` + ${m === 1 ? "" : m}(u · v)`
          : ` - ${Math.abs(m) === 1 ? "" : Math.abs(m)}(u · v)`;

    return {
      topic: "Vectors (Dot Product)",
      question: `u සහ v ඒකක දෛශික අතර කෝණය ${sel.ang} නම්, (${leftExpr}) · (${rightExpr})${extraExpr} හි අගය කුමක්ද?`,
      options: makeOptions(ans, [ans + 2, ans - 2, a * c + b * d, ans + 3]),
      answer: String(ans),
      steps: `Step 1: u² = 1, v² = 1 සහ u · v = cos(${sel.ang}) = ${sel.uvStr}\nStep 2: ප්‍රසාරණය: ${a * c}u² ${totalUvCoeff >= 0 ? "+ " + totalUvCoeff : "- " + Math.abs(totalUvCoeff)}(u · v) ${b * d >= 0 ? "+ " + b * d : "- " + Math.abs(b * d)}v²\nStep 3: = ${a * c} + (${totalUvCoeff})(${sel.uvStr}) + (${b * d}) = ${ans}`,
    };
  } else if (type === 5) {
    // Type 5: දෛශික 3ක් (a, b, c) දී (a + b) · (c - a) සෙවීම
    const ax = randInt(1, 3),
      ay = randInt(1, 3);
    const bx = randInt(1, 3),
      by = randInt(1, 3);
    const cx = randInt(2, 5),
      cy = randInt(2, 5);
    // p = a + b, q = c - a
    const px = ax + bx,
      py = ay + by;
    const qx = cx - ax,
      qy = cy - ay;
    const ans = px * qx + py * qy;

    return {
      topic: "Vectors (Dot Product)",
      question: `a = ${ax}i + ${ay}j, b = ${bx}i + ${by}j සහ c = ${cx}i + ${cy}j නම්, (a + b) · (c - a) හි අගය කුමක්ද?`,
      options: makeOptions(ans, [ans + 3, ans - 2, px * cx + py * cy, ans + 5]),
      answer: String(ans),
      steps: `Step 1: a + b = ${px}i + ${py}j සහ c - a = ${qx}i + ${qy}j\nStep 2: (a + b) · (c - a) = (${px})(${qx}) + (${py})(${qy}) = ${ans}`,
    };
  } else {
    // Type 6: දෛශික 2ක් ලම්බක වීමට k සෙවීම (a · b = 0)
    const k = randInt(2, 6);
    const a1 = randInt(2, 4);
    const b2 = randInt(2, 4);
    // a = a1*i + k*j, b = b1*i - b2*j => a1*b1 - k*b2 = 0 => b1 = (k*b2)/a1
    const b1 = k * b2;
    const finalA1 = b2; // (b2)(k*b2) - k(b2) = 0? නැත: a = a1*i + k*j, b = k*i - a1*j => a1*k - k*a1 = 0!

    return {
      topic: "Vectors (Dot Product)",
      question: `a = ${a1}i + kj සහ b = ${k}i - ${a1}j දෛශික එකිනෙකට ලම්බක නම්, k හි අගය කුමක්ද?`,
      options: makeOptions(k, [-k, a1, k + 2, 0]),
      answer: String(k),
      steps: `Step 1: ලම්බක දෛශික සඳහා a · b = 0 වේ.\nStep 2: (${a1})(k) + (k)(-${a1}) = 0  ⇒  k = ${k}.`,
    };
  }
}

// --- MASTER 20-TOPIC REGISTRY ---
const TOPIC_GENERATORS = {
  "Linear Algebra": genLinearAlgebra,
  "Indices & Surds": genIndicesSurds,
  "Quadratic Equations": genQuadraticEq,
  "Modulus & Inequalities": genModulus,
  "Linear Inequalities": genLinearInequalities,
  Logarithms: genLogarithms,
  "Quadratic Roots": genQuadraticRoots,
  "Discriminant (Δ)": genDiscriminant,
  "Polynomial Remainder": genPolynomial,
  "Domain & Range": genDomainRange,
  "Sequences & Patterns": genSequences,
  "Simultaneous Equations": genSimultaneous,
  "Trig Exact Values & Radians": genTrigExact,
  "Trig Identities": genTrigIdentities,
  "Trig General Solutions": genTrigSolutions,
  "Coordinate Geometry": genCoordGeo,
  "BODMAS Simplifications": genBodmas,
  "Polynomial Identities": genPolyIdentities,
  Differentiation: genDifferentiation,
  "Vectors (Dot Product)": genVectors,
};
// --- SUB-TYPE DIFFICULTY WEIGHTING MAP (1=Very Easy .. 5=Very Hard) ---
const TOPIC_DIFFICULTY_TYPES = {
  "Linear Algebra": [
    { type: 1, diff: 1 },
    { type: 2, diff: 1 },
    { type: 3, diff: 2 },
    { type: 6, diff: 3 },
    { type: 5, diff: 4 },
    { type: 4, diff: 5 },
  ],
  "Indices & Surds": [
    { type: 3, diff: 1 },
    { type: 2, diff: 2 },
    { type: 4, diff: 3 },
    { type: 1, diff: 4 },
  ],
  "Quadratic Equations": [
    { type: 1, diff: 1 },
    { type: 3, diff: 2 },
    { type: 6, diff: 2 },
    { type: 2, diff: 3 },
    { type: 4, diff: 4 },
    { type: 5, diff: 4 },
    { type: 7, diff: 5 },
  ],
  "Modulus & Inequalities": [
    { type: 1, diff: 1 },
    { type: 3, diff: 3 },
    { type: 2, diff: 4 },
  ],
  "Linear Inequalities": [
    { type: 1, diff: 1 },
    { type: 2, diff: 2 },
    { type: 4, diff: 3 },
    { type: 5, diff: 3 },
    { type: 6, diff: 4 },
    { type: 3, diff: 5 },
  ],
  Logarithms: [
    { type: 1, diff: 1 },
    { type: 3, diff: 2 },
    { type: 2, diff: 3 },
    { type: 5, diff: 4 },
    { type: 4, diff: 5 },
  ],
  "Quadratic Roots": [
    { type: 1, diff: 2 },
    { type: 3, diff: 2 },
    { type: 2, diff: 3 },
    { type: 4, diff: 4 },
  ],
  "Discriminant (Δ)": [
    { type: 6, diff: 1 },
    { type: 2, diff: 2 },
    { type: 3, diff: 3 },
    { type: 1, diff: 4 },
    { type: 4, diff: 4 },
    { type: 5, diff: 5 },
  ],
  "Polynomial Remainder": [
    { type: 1, diff: 1 },
    { type: 2, diff: 2 },
    { type: 3, diff: 3 },
    { type: 4, diff: 4 },
    { type: 6, diff: 4 },
    { type: 5, diff: 5 },
  ],
  "Domain & Range": [
    { type: 1, diff: 1 },
    { type: 2, diff: 1 },
    { type: 3, diff: 2 },
    { type: 4, diff: 3 },
    { type: 5, diff: 3 },
    { type: 6, diff: 4 },
    { type: 7, diff: 5 },
  ],
  "Sequences & Patterns": [
    { type: 4, diff: 1 },
    { type: 5, diff: 1 },
    { type: 6, diff: 2 },
    { type: 3, diff: 2 },
    { type: 1, diff: 3 },
    { type: 2, diff: 3 },
    { type: 7, diff: 4 },
    { type: 8, diff: 5 },
  ],
  "Simultaneous Equations": [
    { type: 1, diff: 1 },
    { type: 4, diff: 1 },
    { type: 2, diff: 2 },
    { type: 3, diff: 3 },
    { type: 5, diff: 4 },
    { type: 6, diff: 5 },
  ],
  "Trig Exact Values & Radians": [
    { type: 1, diff: 1 },
    { type: 2, diff: 2 },
    { type: 4, diff: 3 },
    { type: 3, diff: 4 },
  ],
  "Trig Identities": [
    { type: 1, diff: 1 },
    { type: 2, diff: 3 },
    { type: 3, diff: 5 },
  ],
  "Trig General Solutions": [
    { type: 1, diff: 2 },
    { type: 4, diff: 3 },
    { type: 2, diff: 4 },
    { type: 3, diff: 5 },
  ],
  "Coordinate Geometry": [
    { type: 3, diff: 1 },
    { type: 1, diff: 2 },
    { type: 2, diff: 3 },
    { type: 4, diff: 4 },
  ],
  "BODMAS Simplifications": [
    { type: 1, diff: 1 },
    { type: 2, diff: 2 },
    { type: 3, diff: 3 },
    { type: 4, diff: 4 },
  ],
  "Polynomial Identities": [
    { type: 1, diff: 2 },
    { type: 3, diff: 3 },
    { type: 2, diff: 4 },
    { type: 4, diff: 4 },
    { type: 5, diff: 5 },
  ],
  Differentiation: [
    { type: 3, diff: 1 },
    { type: 1, diff: 2 },
    { type: 2, diff: 3 },
    { type: 4, diff: 5 },
  ],
  "Vectors (Dot Product)": [
    { type: 2, diff: 1 },
    { type: 1, diff: 2 },
    { type: 3, diff: 3 },
    { type: 5, diff: 4 },
    { type: 6, diff: 4 },
    { type: 4, diff: 5 },
  ],
};

function pickWeightedDiffLevel(preset) {
  const tables = {
    veryeasy: [{ d: 1, w: 100 }],
    easy: [
      { d: 1, w: 35 },
      { d: 2, w: 65 },
    ],
    medium: [
      { d: 1, w: 10 },
      { d: 2, w: 30 },
      { d: 3, w: 60 },
    ],
    hard: [
      { d: 1, w: 5 },
      { d: 2, w: 15 },
      { d: 3, w: 30 },
      { d: 4, w: 50 },
    ],
    veryhard: [
      { d: 1, w: 5 },
      { d: 2, w: 10 },
      { d: 3, w: 15 },
      { d: 4, w: 25 },
      { d: 5, w: 45 },
    ],
    custom: [
      { d: 1, w: 15 },
      { d: 2, w: 20 },
      { d: 3, w: 25 },
      { d: 4, w: 20 },
      { d: 5, w: 20 },
    ],
  };
  const dist = tables[preset] || tables.medium;
  const roll = Math.random() * 100;
  let acc = 0;
  for (const row of dist) {
    acc += row.w;
    if (roll <= acc) return row.d;
  }
  return dist[dist.length - 1].d;
}

function generateQuestionForDifficulty(topicName, preset) {
  const genFn = TOPIC_GENERATORS[topicName];
  if (!genFn) return null;
  const map = TOPIC_DIFFICULTY_TYPES[topicName];
  if (!map || !preset) return genFn();

  const maxDiff =
    { veryeasy: 1, easy: 2, medium: 3, hard: 4, veryhard: 5, custom: 5 }[
      preset
    ] || 5;
  const targetDiff = pickWeightedDiffLevel(preset);
  const minDiff = Math.min(...map.map((m) => m.diff));
  const eligible = map.filter((m) => m.diff <= Math.max(maxDiff, minDiff));

  const exactPool = eligible.filter((m) => m.diff === targetDiff);
  const chosenPool = exactPool.length > 0 ? exactPool : eligible;
  const pickedType = chosenPool[randInt(0, chosenPool.length - 1)].type;

  const origRandInt = window.randInt;
  let hooked = false;
  window.randInt = function (min, max) {
    if (!hooked && min === 1 && max >= pickedType) {
      hooked = true;
      return pickedType;
    }
    return origRandInt(min, max);
  };
  try {
    return genFn();
  } finally {
    window.randInt = origRandInt;
  }
}

// --- SMART WAVE GENERATOR (WITH DIFFICULTY SCALING & ANTI-REPEAT GUARD) ---
function generateWaveQuestions(selectedTopics, preset = "medium") {
  const topics =
    selectedTopics && selectedTopics.length > 0
      ? [...selectedTopics]
      : Object.keys(TOPIC_GENERATORS);

  for (let i = topics.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [topics[i], topics[j]] = [topics[j], topics[i]];
  }

  const count = topics.length >= 10 ? topics.length : 10;
  const waveQs = [];
  const usedTexts = new Set();

  for (let i = 0; i < count; i++) {
    if (i > 0 && i % topics.length === 0) {
      for (let k = topics.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [topics[k], topics[j]] = [topics[j], topics[k]];
      }
    }
    const topicName = topics[i % topics.length];
    let qObj = generateQuestionForDifficulty(topicName, preset);

    let attempts = 0;
    while (usedTexts.has(qObj.question) && attempts < 12) {
      qObj = generateQuestionForDifficulty(topicName, preset);
      attempts++;
    }
    usedTexts.add(qObj.question);
    waveQs.push(qObj);
  }

  return waveQs;
}
// =========================================================
// DYNAMIC BILINGUAL SYLLABUS REGISTRY (INLINE SI + EN)
// =========================================================
const TOPIC_LABELS_SI = {
  "BODMAS Simplifications": "BODMAS සුළු කිරීම්",
  "Indices & Surds": "දර්ශක සහ කරණි",
  Logarithms: "ලඝුගණක",
  "Linear Algebra": "ඒකජ සමීකරණ",
  "Simultaneous Equations": "සමගාමී සමීකරණ",
  "Quadratic Equations": "වර්ගජ සමීකරණ",
  "Quadratic Roots": "වර්ගජ සමීකරණ මූල (α, β)",
  "Discriminant (Δ)": "විවේචකය (Δ) සහ වර්ගජ ශ්‍රිත",
  "Polynomial Remainder": "බහුපද ශ්‍රිත (ශේෂ හා සාධක ප්‍රමේයය)",
  "Polynomial Identities": "බහුපද සර්වසාම්‍ය",
  "Domain & Range": "ශ්‍රිතවල වසම සහ පරාසය",
  "Linear Inequalities": "ඒකජ හා භාගික අසමානතා",
  "Modulus & Inequalities": "මාපාංක සහ අසමානතා",
  "Sequences & Patterns": "අනුක්‍රම සහ ශ්‍රේඪි",
  "Trig Exact Values & Radians": "ත්‍රිකෝණමිතික නියම අගයන් සහ රේඩියන්",
  "Trig Identities": "ත්‍රිකෝණමිතික සර්වසාම්‍ය",
  "Trig General Solutions": "ත්‍රිකෝණමිතික සාධාරණ විසඳුම්",
  "Coordinate Geometry": "ඛණ්ඩාංක ජ්‍යාමිතිය",
  Differentiation: "අවකලනය (Differentiation)",
  "Vectors (Dot Product)": "දෛශික (අදිශ ගුණිතය)",
};

window.getTopicDisplayName = function (topicKey) {
  if (typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en") {
    return topicKey;
  }
  return TOPIC_LABELS_SI[topicKey] || topicKey;
};

const SYLLABUS_CHAPTERS = [
  {
    id: "ch_algebra",
    title: "1. Basic Algebra & Number Systems",
    titleSi: "1. මූලික වීජ ගණිතය සහ සංඛ්‍යා පද්ධති",
    topics: [
      "BODMAS Simplifications",
      "Indices & Surds",
      "Logarithms",
      "Linear Algebra",
      "Simultaneous Equations",
    ],
  },
  {
    id: "ch_quadratics",
    title: "2. Quadratic Functions & Equations",
    titleSi: "2. වර්ගජ ශ්‍රිත සහ සමීකරණ",
    topics: ["Quadratic Equations", "Quadratic Roots", "Discriminant (Δ)"],
  },
  {
    id: "ch_polynomials",
    title: "3. Polynomials & Rational Functions",
    titleSi: "3. බහුපද සහ පරිමේය ශ්‍රිත",
    topics: ["Polynomial Remainder", "Polynomial Identities", "Domain & Range"],
  },
  {
    id: "ch_inequalities",
    title: "4. Inequalities & Modulus",
    titleSi: "4. අසමානතා සහ මාපාංක",
    topics: ["Linear Inequalities", "Modulus & Inequalities"],
  },
  {
    id: "ch_sequences",
    title: "5. Sequences & Series",
    titleSi: "5. අනුක්‍රම සහ ශ්‍රේඪි",
    topics: ["Sequences & Patterns"],
  },
  {
    id: "ch_trig",
    title: "6. Trigonometry",
    titleSi: "6. ත්‍රිකෝණමිතිය",
    topics: [
      "Trig Exact Values & Radians",
      "Trig Identities",
      "Trig General Solutions",
    ],
  },
  {
    id: "ch_calculus_geo",
    title: "7. Coordinate Geometry & Calculus",
    titleSi: "7. ඛණ්ඩාංක ජ්‍යාමිතිය සහ කලනය",
    topics: ["Coordinate Geometry", "Differentiation"],
  },
  {
    id: "ch_applied",
    title: "8. Applied Mathematics (Vectors)",
    titleSi: "8. ව්‍යවහාරික ගණිතය (දෛශික)",
    topics: ["Vectors (Dot Product)"],
  },
];

// Starter topics unlocked in Guest Mode (All others unlock on free Google Login!)
const GUEST_FREE_TOPICS = new Set([
  "BODMAS Simplifications",
  "Indices & Surds",
  "Linear Algebra",
  "Quadratic Equations",
  "Sequences & Patterns",
  "Coordinate Geometry",
]);

// One-Call Dynamic Bilingual Topic Adder (Supports Sinhala + English!)
window.registerSyllabusTopic = function ({
  chapterTitle,
  chapterTitleSi,
  topicName,
  topicNameSi,
  difficultyMap,
  generatorFn,
  guestFree = false,
}) {
  TOPIC_GENERATORS[topicName] = generatorFn;
  if (topicNameSi) TOPIC_LABELS_SI[topicName] = topicNameSi;
  if (Array.isArray(difficultyMap)) {
    TOPIC_DIFFICULTY_TYPES[topicName] = difficultyMap;
  }
  if (guestFree) GUEST_FREE_TOPICS.add(topicName);

  let ch = SYLLABUS_CHAPTERS.find((c) => c.title === chapterTitle);
  if (!ch) {
    ch = {
      id: "ch_" + SYLLABUS_CHAPTERS.length + "_" + Date.now(),
      title: chapterTitle,
      titleSi: chapterTitleSi || chapterTitle,
      topics: [],
    };
    SYLLABUS_CHAPTERS.push(ch);
  } else if (chapterTitleSi) {
    ch.titleSi = chapterTitleSi;
  }
  if (!ch.topics.includes(topicName)) {
    ch.topics.push(topicName);
  }
  if (typeof ALL_TOPICS !== "undefined" && !ALL_TOPICS.includes(topicName)) {
    ALL_TOPICS.push(topicName);
  }
};
registerSyllabusTopic({
  chapterTitle: "6. Trigonometry",
  chapterTitleSi: "6. ත්‍රිකෝණමිතිය",
  topicName: "Trig Quadrant Reductions",
  topicNameSi: "වෘත්ත පාද හා අනුපාත ඌනනය (ASTC)",
  difficultyMap: [
    { type: 1, diff: 1 },
    { type: 2, diff: 2 },
    { type: 3, diff: 3 },
    { type: 4, diff: 4 },
  ],
  generatorFn: function () {
    const type = randInt(1, 4);

    if (type === 1) {
      // Type 1: π ± θ සහ 2π - θ (අනුපාතය වෙනස් නොවේ)
      const shifts = [
        { label: "π - θ", quad: 2 },
        { label: "π + θ", quad: 3 },
        { label: "2π - θ", quad: 4 },
      ];
      const funcs = ["sin", "cos", "tan"];
      const signs = {
        sin: { 2: "", 3: "-", 4: "-" },
        cos: { 2: "-", 3: "-", 4: "" },
        tan: { 2: "-", 3: "", 4: "-" },
      };
      const s = shifts[randInt(0, shifts.length - 1)];
      const fn = funcs[randInt(0, funcs.length - 1)];
      const sign = signs[fn][s.quad];
      const ans = `${sign}${fn}(θ)`;
      const coFn = fn === "sin" ? "cos" : fn === "cos" ? "sin" : "cot";
      return {
        topic: "Trig Quadrant Reductions",
        question: `${fn}(${s.label}) සමාන වන්නේ කුමකටද?`,
        options: makeOptions(ans, [
          `${fn}(θ)`,
          `-${fn}(θ)`,
          `${coFn}(θ)`,
          `-${coFn}(θ)`,
        ]),
        answer: ans,
        steps: `Step 1: (${s.label}) පිහිටන්නේ ${s.quad} වන වෘත්ත පාදයේ බැවින් ${fn} හි ලකුණ "${sign || "+"}" වේ.\nStep 2: π හි පූර්ණ ගුණාකාරයක් බැවින් අනුපාතය නොවෙනස්ව ${ans} වේ.`,
      };
    } else if (type === 2) {
      // Type 2: π/2 ± θ සහ 3π/2 ± θ (සහ-අනුපාතයට මාරු වේ)
      const shifts = [
        { label: "π/2 - θ", quad: 1 },
        { label: "π/2 + θ", quad: 2 },
        { label: "3π/2 - θ", quad: 3 },
        { label: "3π/2 + θ", quad: 4 },
      ];
      const funcs = ["sin", "cos", "tan"];
      const coFunc = { sin: "cos", cos: "sin", tan: "cot" };
      const signs = {
        sin: { 1: "", 2: "", 3: "-", 4: "-" },
        cos: { 1: "", 2: "-", 3: "-", 4: "" },
        tan: { 1: "", 2: "-", 3: "", 4: "-" },
      };
      const s = shifts[randInt(0, shifts.length - 1)];
      const fn = funcs[randInt(0, funcs.length - 1)];
      const targetFn = coFunc[fn];
      const sign = signs[fn][s.quad];
      const ans = `${sign}${targetFn}(θ)`;
      return {
        topic: "Trig Quadrant Reductions",
        question: `${fn}(${s.label}) සමාන වන්නේ කුමකටද?`,
        options: makeOptions(ans, [
          `${fn}(θ)`,
          `-${fn}(θ)`,
          `${targetFn}(θ)`,
          `-${targetFn}(θ)`,
        ]),
        answer: ans,
        steps: `Step 1: (${s.label}) පිහිටන්නේ ${s.quad} වන වෘත්ත පාදයේ බැවින් ${fn} හි ලකුණ "${sign || "+"}" වේ.\nStep 2: π/2 හි ඔත්තේ ගුණාකාරයක් බැවින් ${fn} → ${targetFn} බවට මාරු වී ${ans} ලැබේ.`,
      };
    } else if (type === 3) {
      // Type 3: sec, cosec, cot වෘත්ත පාද ඌනනය
      const cases = [
        {
          q: "sec(π - θ) සමාන වන්නේ කුමකටද?",
          ans: "-sec(θ)",
          wrongs: ["sec(θ)", "-cosec(θ)", "cosec(θ)"],
          steps: "2 වන වෘත්ත පාදයේ cos සහ sec සෘණ බැවින් -sec(θ).",
        },
        {
          q: "cosec(π + θ) සමාන වන්නේ කුමකටද?",
          ans: "-cosec(θ)",
          wrongs: ["cosec(θ)", "-sec(θ)", "sec(θ)"],
          steps: "3 වන වෘත්ත පාදයේ sin සහ cosec සෘණ බැවින් -cosec(θ).",
        },
        {
          q: "cot(π/2 + θ) සමාන වන්නේ කුමකටද?",
          ans: "-tan(θ)",
          wrongs: ["tan(θ)", "-cot(θ)", "cot(θ)"],
          steps:
            "2 වන වෘත්ත පාදයේ cot සෘණ වන අතර π/2 නිසා tan(θ) බවට මාරු වේ: -tan(θ).",
        },
        {
          q: "sec(3π/2 + θ) සමාන වන්නේ කුමකටද?",
          ans: "cosec(θ)",
          wrongs: ["-cosec(θ)", "sec(θ)", "-sec(θ)"],
          steps:
            "4 වන වෘත්ත පාදයේ sec ධන වන අතර 3π/2 නිසා cosec(θ) බවට මාරු වේ.",
        },
        {
          q: "cosec(2π - θ) සමාන වන්නේ කුමකටද?",
          ans: "-cosec(θ)",
          wrongs: ["cosec(θ)", "-sec(θ)", "sec(θ)"],
          steps: "4 වන වෘත්ත පාදයේ sin සහ cosec සෘණ බැවින් -cosec(θ).",
        },
      ];
      const sc = cases[randInt(0, cases.length - 1)];
      return {
        topic: "Trig Quadrant Reductions",
        question: sc.q,
        options: makeOptions(sc.ans, sc.wrongs),
        answer: sc.ans,
        steps: `Step 1: ${sc.steps}`,
      };
    } else {
      // Type 4: සෘණ කෝණ (-θ) සහ 2nπ + θ ඌනනය
      const cases = [
        {
          q: "cos(-θ) + sin(-θ) සමාන වන්නේ කුමකටද?",
          ans: "cos(θ) - sin(θ)",
          wrongs: ["-cos(θ) - sin(θ)", "cos(θ) + sin(θ)", "-cos(θ) + sin(θ)"],
          steps:
            "cos(-θ) = cos(θ) (ඉරට්ටේ ශ්‍රිතයකි) සහ sin(-θ) = -sin(θ) (ඔත්තේ ශ්‍රිතයකි).",
        },
        {
          q: "tan(-θ) × cot(π - θ) සමාන වන්නේ කුමකටද?",
          ans: "1",
          wrongs: ["-1", "tan²(θ)", "-cot²(θ)"],
          steps:
            "tan(-θ) = -tan(θ) සහ cot(π - θ) = -cot(θ). ගුණිතය = (-tan θ)(-cot θ) = 1.",
        },
        {
          q: "sin(2π + θ) + cos(2π - θ) සමාන වන්නේ කුමකටද?",
          ans: "sin(θ) + cos(θ)",
          wrongs: ["sin(θ) - cos(θ)", "-sin(θ) + cos(θ)", "-sin(θ) - cos(θ)"],
          steps: "sin(2π + θ) = sin(θ) සහ cos(2π - θ) = cos(θ).",
        },
        {
          q: "sin(θ - π/2) සමාන වන්නේ කුමකටද?",
          ans: "-cos(θ)",
          wrongs: ["cos(θ)", "-sin(θ)", "sin(θ)"],
          steps: "sin(-(π/2 - θ)) = -sin(π/2 - θ) = -cos(θ).",
        },
      ];
      const sc = cases[randInt(0, cases.length - 1)];
      return {
        topic: "Trig Quadrant Reductions",
        question: sc.q,
        options: makeOptions(sc.ans, sc.wrongs),
        answer: sc.ans,
        steps: `Step 1: ${sc.steps}`,
      };
    }
  },
});
