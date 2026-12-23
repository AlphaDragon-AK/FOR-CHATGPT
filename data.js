// --- 1. TRIG EXACT VALUES (Slot 13 — Expanded A/L Set) ---
const trigValues = [
  { expr: "2 sin(30°)", val: 1, step: "2 × (1/2) = 1" },
  { expr: "4 cos(60°)", val: 2, step: "4 × (1/2) = 2" },
  { expr: "3 tan(45°)", val: 3, step: "3 × 1 = 3" },
  { expr: "4 sin²(45°)", val: 2, step: "4 × (1/√2)² = 4 × (1/2) = 2" },
  { expr: "4 cos²(30°)", val: 3, step: "4 × (√3/2)² = 4 × (3/4) = 3" },
  { expr: "2 cos(0°)", val: 2, step: "2 × 1 = 2" },
  { expr: "4 sin²(60°)", val: 3, step: "4 × (√3/2)² = 4 × (3/4) = 3" },
  { expr: "tan²(60°)", val: 3, step: "(√3)² = 3" },
  { expr: "sec²(45°)", val: 2, step: "(√2)² = 2" },
  { expr: "cosec(30°)", val: 2, step: "1 / sin(30°) = 1 / (1/2) = 2" },
  { expr: "3 cot²(30°)", val: 9, step: "3 × (√3)² = 3 × 3 = 9" },
  { expr: "2 sin(150°)", val: 1, step: "2 × sin(180° - 30°) = 2 × (1/2) = 1" },
  { expr: "4 cos(120°)", val: -2, step: "4 × (-1/2) = -2" },
  { expr: "2 tan(135°)", val: -2, step: "2 × (-1) = -2" },
  { expr: "4 sin²(π/3)", val: 3, step: "4 × (√3/2)² = 3" },
  { expr: "2 cos(π/3)", val: 1, step: "2 × (1/2) = 1" },
  { expr: "sec(60°)", val: 2, step: "1 / cos(60°) = 1 / (1/2) = 2" },
  { expr: "cosec²(45°)", val: 2, step: "(√2)² = 2" },
];

// --- 2. TRIG IDENTITIES & RADIANS (Slot 14) ---
// --- 2. TRIG IDENTITIES (30 A/L IDENTITIES — PART 1) ---
const trigIdentities = [
  {
    q: "sin²(θ) + cos²(θ) හි අගය කුමක්ද?",
    ans: "1",
    wrongs: ["0", "-1", "2"],
    steps: "Step 1: මූලික පයිතගරස් සර්වසාම්‍යය අනුව sin²θ + cos²θ = 1.",
  },
  {
    q: "1 + tan²(θ) සමාන වන්නේ කුමකටද?",
    ans: "sec²(θ)",
    wrongs: ["cosec²(θ)", "cot²(θ)", "sin²(θ)"],
    steps: "Step 1: පයිතගරස් සර්වසාම්‍යය අනුව 1 + tan²θ = sec²θ.",
  },
  {
    q: "1 + cot²(θ) සමාන වන්නේ කුමකටද?",
    ans: "cosec²(θ)",
    wrongs: ["sec²(θ)", "tan²(θ)", "cos²(θ)"],
    steps: "Step 1: පයිතගරස් සර්වසාම්‍යය අනුව 1 + cot²θ = cosec²θ.",
  },
  {
    q: "sin(A + B) සමාන වන්නේ කුමකටද?",
    ans: "sin A cos B + cos A sin B",
    wrongs: [
      "sin A cos B - cos A sin B",
      "cos A cos B - sin A sin B",
      "cos A cos B + sin A sin B",
    ],
    steps:
      "Step 1: සංයුක්ත කෝණ සූත්‍රය අනුව sin(A + B) = sin A cos B + cos A sin B.",
  },
  {
    q: "sin(A - B) සමාන වන්නේ කුමකටද?",
    ans: "sin A cos B - cos A sin B",
    wrongs: [
      "sin A cos B + cos A sin B",
      "cos A cos B + sin A sin B",
      "cos A cos B - sin A sin B",
    ],
    steps:
      "Step 1: සංයුක්ත කෝණ සූත්‍රය අනුව sin(A - B) = sin A cos B - cos A sin B.",
  },
  {
    q: "cos(A + B) සමාන වන්නේ කුමකටද?",
    ans: "cos A cos B - sin A sin B",
    wrongs: [
      "cos A cos B + sin A sin B",
      "sin A cos B + cos A sin B",
      "sin A cos B - cos A sin B",
    ],
    steps:
      "Step 1: සංයුක්ත කෝණ සූත්‍රය අනුව cos(A + B) = cos A cos B - sin A sin B.",
  },
  {
    q: "cos(A - B) සමාන වන්නේ කුමකටද?",
    ans: "cos A cos B + sin A sin B",
    wrongs: [
      "cos A cos B - sin A sin B",
      "sin A cos B - cos A sin B",
      "sin A cos B + cos A sin B",
    ],
    steps:
      "Step 1: සංයුක්ත කෝණ සූත්‍රය අනුව cos(A - B) = cos A cos B + sin A sin B.",
  },
  {
    q: "tan(A + B) සමාන වන්නේ කුමකටද?",
    ans: "(tan A + tan B) / (1 - tan A tan B)",
    wrongs: [
      "(tan A - tan B) / (1 + tan A tan B)",
      "(tan A + tan B) / (1 + tan A tan B)",
      "(tan A - tan B) / (1 - tan A tan B)",
    ],
    steps: "Step 1: tan(A + B) = (tan A + tan B) / (1 - tan A tan B).",
  },
  {
    q: "tan(A - B) සමාන වන්නේ කුමකටද?",
    ans: "(tan A - tan B) / (1 + tan A tan B)",
    wrongs: [
      "(tan A + tan B) / (1 - tan A tan B)",
      "(tan A - tan B) / (1 - tan A tan B)",
      "(tan A + tan B) / (1 + tan A tan B)",
    ],
    steps: "Step 1: tan(A - B) = (tan A - tan B) / (1 + tan A tan B).",
  },
  {
    q: "sin(2A) සමාන වන්නේ කුමකටද? (sin, cos ඇසුරෙන්)",
    ans: "2 sin A cos A",
    wrongs: ["cos²A - sin²A", "2 sin A + cos A", "sin A cos A"],
    steps: "Step 1: ද්විත්ව කෝණ සූත්‍රය අනුව sin(2A) = 2 sin A cos A.",
  },
  {
    q: "sin(2A) සමාන වන්නේ කුමකටද? (tan A ඇසුරෙන්)",
    ans: "2 tan A / (1 + tan²A)",
    wrongs: [
      "2 tan A / (1 - tan²A)",
      "(1 - tan²A) / (1 + tan²A)",
      "tan²A / (1 + tan²A)",
    ],
    steps: "Step 1: t = tan A ආදේශය අනුව sin(2A) = 2 tan A / (1 + tan²A).",
  },
  {
    q: "cos(2A) සමාන වන්නේ කුමකටද? (sin A පමණක් ඇසුරෙන්)",
    ans: "1 - 2 sin²(A)",
    wrongs: ["2 cos²(A) - 1", "1 + 2 sin²(A)", "2 sin²(A) - 1"],
    steps: "Step 1: cos(2A) = 1 - 2 sin²(A).",
  },
  {
    q: "cos(2A) සමාන වන්නේ කුමකටද? (cos A පමණක් ඇසුරෙන්)",
    ans: "2 cos²(A) - 1",
    wrongs: ["1 - 2 sin²(A)", "1 - 2 cos²(A)", "2 cos²(A) + 1"],
    steps: "Step 1: cos(2A) = 2 cos²(A) - 1.",
  },
  {
    q: "cos(2A) සමාන වන්නේ කුමකටද? (tan A ඇසුරෙන්)",
    ans: "(1 - tan²A) / (1 + tan²A)",
    wrongs: [
      "2 tan A / (1 + tan²A)",
      "2 tan A / (1 - tan²A)",
      "(1 + tan²A) / (1 - tan²A)",
    ],
    steps: "Step 1: t = tan A ආදේශය අනුව cos(2A) = (1 - tan²A) / (1 + tan²A).",
  },
  {
    q: "tan(2A) සමාන වන්නේ කුමකටද?",
    ans: "2 tan A / (1 - tan²A)",
    wrongs: [
      "2 tan A / (1 + tan²A)",
      "(1 - tan²A) / (1 + tan²A)",
      "2 tan A / (1 - tan A)",
    ],
    steps: "Step 1: tan(2A) = 2 tan A / (1 - tan²A).",
  },
  {
    q: "sin(3A) සමාන වන්නේ කුමකටද?",
    ans: "3 sin(A) - 4 sin³(A)",
    wrongs: [
      "4 sin³(A) - 3 sin(A)",
      "3 cos(A) - 4 cos³(A)",
      "3 sin(A) + 4 sin³(A)",
    ],
    steps: "Step 1: ත්‍රිත්ව කෝණ සූත්‍රය අනුව sin(3A) = 3 sin(A) - 4 sin³(A).",
  },
  {
    q: "cos(3A) සමාන වන්නේ කුමකටද?",
    ans: "4 cos³(A) - 3 cos(A)",
    wrongs: [
      "3 cos(A) - 4 cos³(A)",
      "4 sin³(A) - 3 sin(A)",
      "4 cos³(A) + 3 cos(A)",
    ],
    steps: "Step 1: ත්‍රිත්ව කෝණ සූත්‍රය අනුව cos(3A) = 4 cos³(A) - 3 cos(A).",
  },
  {
    q: "tan(3A) සමාන වන්නේ කුමකටද?",
    ans: "(3 tan A - tan³A) / (1 - 3 tan²A)",
    wrongs: [
      "(3 tan A + tan³A) / (1 - 3 tan²A)",
      "(tan³A - 3 tan A) / (1 - 3 tan²A)",
      "(3 tan A - tan³A) / (1 + 3 tan²A)",
    ],
    steps:
      "Step 1: ත්‍රිත්ව කෝණ සූත්‍රය අනුව tan(3A) = (3 tan A - tan³A) / (1 - 3 tan²A).",
  },
  {
    q: "sin(A) + sin(B) සමාන වන්නේ කුමකටද?",
    ans: "2 sin((A+B)/2) cos((A-B)/2)",
    wrongs: [
      "2 cos((A+B)/2) sin((A-B)/2)",
      "2 cos((A+B)/2) cos((A-B)/2)",
      "-2 sin((A+B)/2) sin((A-B)/2)",
    ],
    steps: "Step 1: sin A + sin B = 2 sin((A+B)/2) cos((A-B)/2).",
  },
  {
    q: "sin(A) - sin(B) සමාන වන්නේ කුමකටද?",
    ans: "2 cos((A+B)/2) sin((A-B)/2)",
    wrongs: [
      "2 sin((A+B)/2) cos((A-B)/2)",
      "2 cos((A+B)/2) cos((A-B)/2)",
      "-2 sin((A+B)/2) sin((A-B)/2)",
    ],
    steps: "Step 1: sin A - sin B = 2 cos((A+B)/2) sin((A-B)/2).",
  },
  {
    q: "cos(A) + cos(B) සමාන වන්නේ කුමකටද?",
    ans: "2 cos((A+B)/2) cos((A-B)/2)",
    wrongs: [
      "2 sin((A+B)/2) cos((A-B)/2)",
      "-2 sin((A+B)/2) sin((A-B)/2)",
      "2 cos((A+B)/2) sin((A-B)/2)",
    ],
    steps: "Step 1: cos A + cos B = 2 cos((A+B)/2) cos((A-B)/2).",
  },
  {
    q: "cos(A) - cos(B) සමාන වන්නේ කුමකටද?",
    ans: "-2 sin((A+B)/2) sin((A-B)/2)",
    wrongs: [
      "2 sin((A+B)/2) sin((A-B)/2)",
      "2 cos((A+B)/2) cos((A-B)/2)",
      "2 cos((A+B)/2) sin((A-B)/2)",
    ],
    steps: "Step 1: cos A - cos B = -2 sin((A+B)/2) sin((A-B)/2).",
  },
  {
    q: "2 sin(A) cos(B) සමාන වන්නේ කුමකටද?",
    ans: "sin(A + B) + sin(A - B)",
    wrongs: [
      "sin(A + B) - sin(A - B)",
      "cos(A + B) + cos(A - B)",
      "cos(A + B) - cos(A - B)",
    ],
    steps: "Step 1: 2 sin A cos B = sin(A + B) + sin(A - B).",
  },
  {
    q: "2 cos(A) sin(B) සමාන වන්නේ කුමකටද?",
    ans: "sin(A + B) - sin(A - B)",
    wrongs: [
      "sin(A + B) + sin(A - B)",
      "cos(A + B) - cos(A - B)",
      "cos(A + B) + cos(A - B)",
    ],
    steps: "Step 1: 2 cos A sin B = sin(A + B) - sin(A - B).",
  },
  {
    q: "2 cos(A) cos(B) සමාන වන්නේ කුමකටද?",
    ans: "cos(A + B) + cos(A - B)",
    wrongs: [
      "cos(A + B) - cos(A - B)",
      "sin(A + B) + sin(A - B)",
      "sin(A + B) - sin(A - B)",
    ],
    steps: "Step 1: 2 cos A cos B = cos(A + B) + cos(A - B).",
  },
  {
    q: "-2 sin(A) sin(B) සමාන වන්නේ කුමකටද?",
    ans: "cos(A + B) - cos(A - B)",
    wrongs: [
      "cos(A - B) - cos(A + B)",
      "cos(A + B) + cos(A - B)",
      "sin(A + B) - sin(A - B)",
    ],
    steps: "Step 1: -2 sin A sin B = cos(A + B) - cos(A - B).",
  },
  {
    q: "1 + cos(2x) සමාන වන්නේ කුමකටද?",
    ans: "2 cos²(x)",
    wrongs: ["2 sin²(x)", "cos²(x)", "1 - 2 sin²(x)"],
    steps: "Step 1: cos(2x) = 2 cos²(x) - 1  ⇒  1 + cos(2x) = 2 cos²(x).",
  },
  {
    q: "1 - cos(2x) සමාන වන්නේ කුමකටද?",
    ans: "2 sin²(x)",
    wrongs: ["2 cos²(x)", "sin²(x)", "2 sin(x) cos(x)"],
    steps: "Step 1: cos(2x) = 1 - 2 sin²(x)  ⇒  1 - cos(2x) = 2 sin²(x).",
  },
  {
    q: "sec²(θ) - tan²(θ) සමාන වන්නේ කුමකටද?",
    ans: "cosec²(θ) - cot²(θ)",
    wrongs: ["sin²(θ) - cos²(θ)", "0", "tan²(θ) - cot²(θ)"],
    steps:
      "Step 1: sec²θ - tan²θ = 1 සහ cosec²θ - cot²θ = 1 බැවින් දෙපස සමාන වේ.",
  },
  {
    q: "cos²(A) - sin²(A) සමාන වන්නේ කුමකටද?",
    ans: "cos(2A)",
    wrongs: ["sin(2A)", "1", "tan(2A)"],
    steps: "Step 1: ද්විත්ව කෝණ සූත්‍රය අනුව cos(2A) = cos²(A) - sin²(A).",
  },
];

// --- 3. TRIG PRINCIPAL & GENERAL SOLUTIONS (Slot 15) ---
const trigSolutions = [
  {
    q: "sin(θ) = 1 / 2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද? (n ∈ ℤ)",
    ans: "nπ + (-1)ⁿ(π/6)",
    wrongs: ["2nπ ± π/6", "nπ ± π/6", "nπ + (-1)ⁿ(π/3)"],
    steps:
      "Step 1: sin(θ) = sin(π/6) බැවින් ප්‍රධාන විසඳුම α = π/6 වේ.\nStep 2: sin(θ) = sin(α) හි සාධාරණ විසඳුම θ = nπ + (-1)ⁿα වේ.\nStep 3: θ = nπ + (-1)ⁿ(π/6).",
  },
  {
    q: "cos(θ) = 1 / 2 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද? (n ∈ ℤ)",
    ans: "2nπ ± π/3",
    wrongs: ["nπ ± π/3", "2nπ ± π/6", "nπ + (-1)ⁿ(π/3)"],
    steps:
      "Step 1: cos(θ) = cos(π/3) බැවින් ප්‍රධාන විසඳුම α = π/3 වේ.\nStep 2: cos(θ) = cos(α) හි සාධාරණ විසඳුම θ = 2nπ ± α වේ.\nStep 3: θ = 2nπ ± π/3.",
  },
  {
    q: "tan(θ) = 1 සමීකරණයේ සාධාරණ විසඳුම කුමක්ද? (n ∈ ℤ)",
    ans: "nπ + π/4",
    wrongs: ["2nπ ± π/4", "nπ ± π/4", "nπ + (-1)ⁿ(π/4)"],
    steps:
      "Step 1: tan(θ) = tan(π/4) බැවින් ප්‍රධාන විසඳුම α = π/4 වේ.\nStep 2: tan(θ) = tan(α) හි සාධාරණ විසඳුම θ = nπ + α වේ.\nStep 3: θ = nπ + π/4.",
  },
  {
    q: "0 ≤ θ ≤ 2π ප්‍රාන්තරයේ cos(θ) = -1 / 2 හි ප්‍රධාන විසඳුම් මොනවාද?",
    ans: "2π/3, 4π/3",
    wrongs: ["π/3, 5π/3", "5π/6, 7π/6", "π/6, 11π/6"],
    steps:
      "Step 1: cos(π/3) = 1/2 වන අතර cos(θ) සෘණ වන්නේ 2 වන සහ 3 වන වෘත්ත පාද වලදීය.\nStep 2: 2 වන පාදය: π - π/3 = 2π/3.\nStep 3: 3 වන පාදය: π + π/3 = 4π/3.",
  },
  {
    q: "0 ≤ θ ≤ 2π ප්‍රාන්තරයේ sin(θ) = √3 / 2 හි විසඳුම් මොනවාද?",
    ans: "π/3, 2π/3",
    wrongs: ["π/6, 5π/6", "π/3, 4π/3", "π/4, 3π/4"],
    steps:
      "Step 1: sin(π/3) = √3/2 වන අතර sin(θ) ධන වන්නේ 1 වන සහ 2 වන වෘත්ත පාද වලදීය.\nStep 2: විසඳුම්: θ = π/3 සහ θ = π - π/3 = 2π/3.",
  },
];
