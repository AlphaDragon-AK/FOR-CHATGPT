// =========================================================
// LANG.JS — SITE-WIDE BILINGUAL ENGINE (සිංහල <-> ENGLISH)
// =========================================================
window.APP_LANG = localStorage.getItem("AK_APP_LANG") || "si";

window.t = function (siText, enText) {
  return window.APP_LANG === "en" ? enText : siText;
};

window.translateMathText = function (raw) {
  if (!raw || window.APP_LANG !== "en") return raw;
  let s = String(raw);

  // 1. Word Problems (Simultaneous Equations)
  s = s
    .replace(
      /නිමල් ළඟ හරක් x ගණනක් සහ කමල් ළඟ හරක් y ගණනක් ඇත\. දෙදෙනා ළඟම සිටින මුළු හරක් ගණන (\d+) කි\. නිමල් කමල්ට හරක් (\d+) ක් දුන් විට, නිමල් ළඟ ඉතිරි ගණන කමල් ළඟ දැන් සිටින ගණන මෙන් දෙගුණයකි\. x සහ y අගයන් මොනවාද\?/g,
      "Nimal has x cattle and Kamal has y cattle. Together they have $1 cattle in total. When Nimal gives $2 cattle to Kamal, Nimal's remaining count is twice Kamal's new count. Find the values of x and y.",
    )
    .replace(
      /පියාගේ වත්මන් වයස \(x\) පුතාගේ වත්මන් වයස \(y\) මෙන් තුන් ගුණයකි\. වසර (\d+) කට පසු පියාගේ වයස පුතාගේ වයස මෙන් දෙගුණයක් වේ නම්, x සහ y අගයන් මොනවාද\?/g,
      "A father's present age (x) is three times his son's present age (y). After $1 years, the father's age will be twice the son's age. Find x and y.",
    )
    .replace(
      /පෑනක මිල රු\. x ක් සහ පොතක මිල රු\. y කි\. පෑනක් හා පොතක් රු\. (\d+) ක් වන අතර පෑන් 2ක් හා පොතක් රු\. (\d+) ක් වේ නම්, x සහ y අගයන් මොනවාද\?/g,
      "A pen costs Rs. x and a book costs Rs. y. One pen and one book cost Rs. $1, while 2 pens and one book cost Rs. $2. Find x and y.",
    )
    .replace(
      /ගොවිපොළක සිටින කුකුළන් \(x\) සහ බල්ලන් \(y\) ගේ මුළු සතුන් ගණන (\d+) කි\. ඔවුන් සියලු දෙනාගේම පාදවල එකතුව (\d+) ක් නම්, x සහ y අගයන් මොනවාද\?/g,
      "The total number of chickens (x) and dogs (y) on a farm is $1. If the total number of their legs is $2, find the values of x and y.",
    )
    .replace(
      /බෝතලයක සහ මූඩියක මුළු මිල රු\. (\d+) කි\. බෝතලයේ මිල මූඩියේ මිලට වඩා රු\. (\d+) කින් වැඩි නම්, මූඩියේ මිල රුපියල් කීයද\?/g,
      "A bottle and a cap cost Rs. $1 in total. If the bottle costs Rs. $2 more than the cap, what is the price of the cap in Rupees?",
    )
    .replace(
      /බෝතලයක සහ මූඩියක මුළු මිල රු\. (\d+) කි\. බෝතලයේ මිල මූඩියේ මිලට වඩා රු\. (\d+) කින් වැඩි නම්, බෝතලයේ මිල රුපියල් කීයද\?/g,
      "A bottle and a cap cost Rs. $1 in total. If the bottle costs Rs. $2 more than the cap, what is the price of the bottle in Rupees?",
    );
  // 2. Question Templates & Mathematical Phrases
  const rules = [
    [/නම්, x හි අගය කුමක්ද\?/g, "— find the value of x."],
    [/නම්, k හි ධන අගය කුමක්ද\?/g, "— find the positive value of k."],
    [/නම්, k හි අගය කුමක්ද\?/g, "— find the value of k."],
    [/නම්, x හා y හි අගයන් මොනවාද\?/g, "— find the values of x and y."],
    [/නම්, p සහ q හි අගයන් මොනවාද\?/g, "— find the values of p and q."],
    [
      /සමීකරණයේ y = (\d+) විට x හි අගය කුමක්ද\?/g,
      "— when y = $1, what is the value of x?",
    ],
    [/සමීකරණයේ මූල මොනවාද\?/g, "— what are the roots of this equation?"],
    [
      /සමීකරණයේ ධන මූලය \(Positive Root\) කුමක්ද\?/g,
      "— what is the positive root of this equation?",
    ],
    [
      /සමීකරණයේ විශාලම මූලය කුමක්ද\?/g,
      "— what is the largest root of this equation?",
    ],
    [
      /සමීකරණයේ x < 0 තෘප්ත කරන මූලය කුමක්ද\?/g,
      "— find the root satisfying x < 0.",
    ],
    [
      /සමීකරණයේ x > 0 තෘප්ත කරන මූලය කුමක්ද\?/g,
      "— find the root satisfying x > 0.",
    ],
    [
      /සමීකරණයේ ප්‍රභින්න මූලවල \(Distinct Roots\) එකතුව කුමක්ද\?/g,
      "— find the sum of the distinct roots.",
    ],
    [
      /සමීකරණයේ ප්‍රභින්න මූලවල \(Distinct Roots\) ගුණිතය කුමක්ද\?/g,
      "— find the product of the distinct roots.",
    ],
    [
      /සමීකරණයේ ප්‍රභින්න මූලවල එකතුව කුමක්ද\?/g,
      "— find the sum of the distinct roots.",
    ],
    [
      /සමීකරණයේ ප්‍රභින්න මූලවල ගුණිතය කුමක්ද\?/g,
      "— find the product of the distinct roots.",
    ],
    [
      /සමීකරණයේ ප්‍රභින්න ඉරට්ටේ \(Even\) මූලවල එකතුව කුමක්ද\?/g,
      "— find the sum of the distinct even roots.",
    ],
    [/හි සරලතම අගය කුමක්ද\?/g, "— find the simplest value."],
    [/හි අගය කුමක්ද\?/g, "— find the value."],
    [
      /හි අගය a හා b ඇසුරෙන් කුමක්ද\?/g,
      "— express the value in terms of a and b.",
    ],
    [
      /අසමානතාව තෘප්ත කරන x හි ප්‍රාන්තරය කුමක්ද\?/g,
      "— find the interval of x satisfying this inequality.",
    ],
    [
      /අසමානතාව තෘප්ත කරන කුඩාම පූර්ණ සංඛ්‍යාව \(Smallest Integer\) කුමක්ද\?/g,
      "— find the smallest integer satisfying this inequality.",
    ],
    [
      /අසමානතාව තෘප්ත කරන විශාලම පූර්ණ සංඛ්‍යාව \(Largest Integer\) කුමක්ද\?/g,
      "— find the largest integer satisfying this inequality.",
    ],
    [
      /අසමානතාව තෘප්ත කරන කුඩාම x අගය කුමක්ද\?/g,
      "— find the smallest value of x satisfying this inequality.",
    ],
    [
      /යන්න ප්‍රාන්තර අංකනයෙන් \(Interval Notation\) නිවැරදිව දැක්වෙන්නේ කෙසේද\?/g,
      "— how is this written in interval notation?",
    ],
    [
      /යන්න ප්‍රාන්තර අංකනයෙන් නිවැරදිව ලියූ විට කුමක්ද\?/g,
      "— write this in interval notation.",
    ],
    [
      /ශ්‍රිතයේ වසම \(Domain\) කුමක්ද\?/g,
      "— what is the domain of this function?",
    ],
    [
      /ශ්‍රිතයේ පරාසය \(Range\) කුමක්ද\?/g,
      "— what is the range of this function?",
    ],
    [
      /ශ්‍රිතයේ අවම \(Minimum\) අගය කුමක්ද\?/g,
      "— what is the minimum value of this function?",
    ],
    [
      /ශ්‍රිතයේ උපරිම \(Maximum\) අගය කුමක්ද\?/g,
      "— what is the maximum value of this function?",
    ],
    [
      /ශ්‍රිතයේ හැරුම් ලක්ෂ්‍යයේ x-ඛණ්ඩාංකය කුමක්ද\?/g,
      "— find the x-coordinate of the turning point.",
    ],
    [/සමීකරණයට සමාන තාත්වික මූල පවතී නම්,/g, "has equal real roots,"],
    [
      /සමීකරණයට තාත්වික හා ප්‍රභින්න මූල පැවතීමට k හි ප්‍රාන්තරය කුමක්ද\?/g,
      "— find the range of k for real and distinct roots.",
    ],
    [/සියලුම තාත්වික x සඳහා/g, "For all real x,"],
    [/වීමට k හි ප්‍රාන්තරය කුමක්ද\?/g, "— find the range of k."],
    [
      /සමීකරණයේ විවේචකයේ \(Δ\) අගය කුමක්ද\?/g,
      "— find the discriminant (Δ) of this equation.",
    ],
    [
      /ශ්‍රිතය (.+?) න් බෙදූ විට ශේෂය කුමක්ද\?/g,
      "is divided by $1 — find the remainder.",
    ],
    [
      /ශ්‍රිතය (.+?) න් බෙදූ විට ලැබෙන ලබ්ධිය \(Quotient\) කුමක්ද\?/g,
      "is divided by $1 — find the quotient.",
    ],
    [/ශ්‍රිතයේ \(x - 1\) සාධකයක් වේ නම්,/g, "has (x - 1) as a factor,"],
    [
      /ශ්‍රිතය (.+?) න් සහ (.+?) න් බෙදූ විට සමාන ශේෂ ලැබේ නම්,/g,
      "leaves equal remainders when divided by $1 and $2,",
    ],
    [
      /ශ්‍රිතයේ \(x - 1\) සහ \(x \+ 2\) සාධක වේ නම්,/g,
      "has (x - 1) and (x + 2) as factors,",
    ],
    [
      /බහුපදය \(x - (\d+)\) න් බෙදූ විට ශේෂය (-?\d+) ක්ද, \(x - (\d+)\) න් බෙදූ විට ශේෂය (-?\d+) ක්ද වේ නම්, P\(x\) ශ්‍රිතය \(x - (\d+)\)\(x - (\d+)\) න් බෙදූ විට ලැබෙන ශේෂය කුමක්ද\?/g,
      "When polynomial P(x) is divided by (x - $1) the remainder is $2, and when divided by (x - $3) the remainder is $4. Find the remainder when P(x) is divided by (x - $5)(x - $6).",
    ],
    [
      /අනුක්‍රමයේ ඊළඟ පදය කුමක්ද\?/g,
      "— what is the next term in this sequence?",
    ],
    [
      /සමාන්තර ශ්‍රේඪියේ (\d+) වන පදය කුමක්ද\?/g,
      "— find the $1th term of this arithmetic progression.",
    ],
    [
      /ගුණෝත්තර ශ්‍රේඪියේ ඊළඟ පදය කුමක්ද\?/g,
      "— find the next term of this geometric progression.",
    ],
    [
      /සමාවර්ත දශමය සරලම භාගයක් හෝ පූර්ණ සංඛ්‍යාවක් ලෙස ලියූ විට කුමක්ද\?/g,
      "— express this recurring decimal as a simplest fraction or integer.",
    ],
    [
      /සමාවර්ත දශමය සරලම භාගයක් ලෙස ලියූ විට කුමක්ද\?/g,
      "— express this recurring decimal as a simplest fraction.",
    ],
    [/රේඩියන් අංශක වලින් කීයද\?/g, "radians in degrees is:"],
    [/කෝණය රේඩියන් වලින් කීයද\?/g, "in radians is:"],
    [/සමාන වන්නේ කුමකටද\?/g, "is equal to:"],
    [
      /සමීකරණයේ සාධාරණ විසඳුම කුමක්ද\?/g,
      "— what is the general solution of this equation?",
    ],
    [
      /ලක්ෂ්‍ය යා කරන සරල රේඛාවේ අනුක්‍රමණය \(Gradient\) කුමක්ද\?/g,
      "— find the gradient of the straight line joining these points.",
    ],
    [
      /ලක්ෂ්‍ය දෙක අතර දුර \(Distance\) කුමක්ද\?/g,
      "— find the distance between these two points.",
    ],
    [
      /යා කරන රේඛා ඛණ්ඩයේ මධ්‍ය ලක්ෂ්‍යය \(Midpoint\) කුමක්ද\?/g,
      "— find the midpoint of the line segment.",
    ],
    [
      /සරල රේඛාව x-අක්ෂය කපන ලක්ෂ්‍යය කුමක්ද\?/g,
      "— find the point where this line intersects the x-axis.",
    ],
    [
      /සරල රේඛාව y-අක්ෂය කපන ලක්ෂ්‍යය කුමක්ද\?/g,
      "— find the point where this line intersects the y-axis.",
    ],
    [
      /සර්වසාම්‍යයේ ([A-Z]) හි අගය කුමක්ද\?/g,
      "— find the value of $1 in this identity.",
    ],
    [
      /සර්වසාම්‍යයේ ([A-Z]) සහ ([A-Z]) හි අගයන් පිළිවෙළින් මොනවාද\?/g,
      "— find the values of $1 and $2 respectively in this identity.",
    ],
    [
      /නම්, x = (\d+) දී dy\/dx හි අගය කුමක්ද\?/g,
      "— find the value of dy/dx at x = $1.",
    ],
    [
      /වක්‍රයට x = (\d+) ලක්ෂ්‍යයේදී අඳින ලද ස්පර්ශකයේ අනුක්‍රමණය කුමක්ද\?/g,
      "— find the gradient of the tangent to the curve at x = $1.",
    ],
    [/නම්, dy\/dx ප්‍රකාශනය කුමක්ද\?/g, "— find the expression for dy/dx."],
    [/ශූන්‍ය නොවන a සහ b දෛශික සඳහා/g, "For non-zero vectors a and b,"],
    [/අදිශ ගුණිතය\) කුමක්ද\?/g, "dot product)?"],
    [
      /නම්, a හා b අතර කෝණය θ කුමක්ද\?/g,
      "— find the angle θ between vectors a and b.",
    ],
    [
      /u සහ v ඒකක දෛශික අතර කෝණය (.+?) නම්,/g,
      "If the angle between unit vectors u and v is $1,",
    ],
    [/දෛශික එකිනෙකට ලම්බක නම්,/g, "are perpendicular to each other,"],
    [/හෝ/g, "or"],
    [/සහ/g, "and"],
    [/නම්,/g, "If"],
  ];

  rules.forEach(([rx, rep]) => {
    s = s.replace(rx, rep);
  });
  // 3. Common Solution Step Phrases
  const stepRules = [
    [/දෙපසම වර්ග කරන්න/g, "Square both sides"],
    [/හරස් ගුණිතයෙන්/g, "Cross-multiplying"],
    [/වරහන් ඉවත් කරන්න/g, "Expand the brackets"],
    [/සාධක කැඩූ විට/g, "Factorizing gives"],
    [/වර්ග පූර්ණයෙන්/g, "Completing the square"],
    [/ප්‍රභින්න මූල/g, "Distinct roots"],
    [/එකතුව/g, "Sum"],
    [/ගුණිතය/g, "Product"],
    [/අවම අගය/g, "Minimum value"],
    [/උපරිම අගය/g, "Maximum value"],
    [/ශේෂ ප්‍රමේයය අනුව ශේෂය/g, "By the Remainder Theorem, remainder"],
    [/සාධක ප්‍රමේයය අනුව/g, "By the Factor Theorem"],
    [/ලබ්ධිය/g, "Quotient"],
    [/ශේෂය/g, "Remainder"],
    [/පොදු අනුපාතය/g, "Common ratio"],
    [/ඊළඟ පදය/g, "Next term"],
    [/පිළිතුර/g, "Answer"],
    [/එබැවින්/g, "Therefore,"],
    [/බැවින්/g, "since"],
    [/වේ\./g, "."],
  ];

  stepRules.forEach(([rx, rep]) => {
    s = s.replace(rx, rep);
  });

  return s;
};

window.toggleAppLanguage = function () {
  window.APP_LANG = window.APP_LANG === "en" ? "si" : "en";
  localStorage.setItem("AK_APP_LANG", window.APP_LANG);
  if (typeof renderLangToggleUI === "function") renderLangToggleUI();
  if (typeof renderRules === "function") renderRules();
  if (typeof renderTopicCheckboxes === "function") renderTopicCheckboxes();
  if (typeof renderAllHUDs === "function") renderAllHUDs();
  const qScreen = document.getElementById("quizScreen");
  if (qScreen && !qScreen.hidden && typeof loadQuestion === "function") {
    loadQuestion();
  }
  const hub = document.getElementById("profileHubScreen");
  if (hub && !hub.hidden && typeof renderHubTab === "function") {
    const activeTab =
      document.querySelector(".hub-nav-item.active")?.dataset.hubtab ||
      "profile";
    renderHubTab(activeTab);
  }
};

window.renderLangToggleUI = function () {
  const btn = document.getElementById("globalLangToggleBtn");
  if (!btn) return;
  const isEn = window.APP_LANG === "en";
  btn.innerHTML = isEn ? "🇬🇧 EN ⇄ 🇱🇰 සිං" : "🇱🇰 සිං ⇄ 🇬🇧 EN";
  btn.title = isEn
    ? "Switch Questions & Rules to Sinhala"
    : "Switch Questions & Rules to English";
};
window.applyStaticTranslations = function () {
  const isEn = window.APP_LANG === "en";
  document.querySelectorAll("[data-si][data-en]").forEach((el) => {
    const val = isEn ? el.dataset.en : el.dataset.si;
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      el.placeholder = val;
    } else {
      el.innerHTML = val;
    }
  });
};

window.setAppLanguage = function (lang) {
  window.APP_LANG = lang === "en" ? "en" : "si";
  localStorage.setItem("AK_APP_LANG", window.APP_LANG);
  applyStaticTranslations();
  if (typeof renderRules === "function") renderRules();
  if (typeof renderTopicCheckboxes === "function") renderTopicCheckboxes();
  if (typeof renderAllHUDs === "function") renderAllHUDs();
  const hub = document.getElementById("profileHubScreen");
  if (hub && !hub.hidden && typeof renderHubTab === "function") {
    const activeTab =
      document.querySelector(".hub-nav-item.active")?.dataset.hubtab || "help";
    renderHubTab(activeTab);
  }
};

document.addEventListener("DOMContentLoaded", applyStaticTranslations);
document.addEventListener("DOMContentLoaded", () => {
  const bar = document.getElementById("selectAllBtn")?.parentElement;
  if (bar && !document.getElementById("step1QuickLangBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "step1QuickLangBtn";
    btn.className = "mini-btn";
    btn.style.cssText = "border-color:#38bdf8;color:#38bdf8;font-weight:800;";
    const syncLbl = () => {
      btn.textContent =
        window.APP_LANG === "en" ? "🇬🇧 EN ⇄ 🇱🇰 සිං" : "🇱🇰 සිං ⇄ 🇬🇧 EN";
    };
    syncLbl();
    btn.onclick = () => {
      setAppLanguage(window.APP_LANG === "en" ? "si" : "en");
      syncLbl();
    };
    bar.prepend(btn);
  }
});
