// Symptom analyzer engine. Pure logic, no page code, so it runs in the browser and in Node tests.
// It never says "you have". It ranks possibilities from the project data set.
(function (root) {
  "use strict";

  // ---------- text helpers ----------
  function normalize(text) {
    return String(text || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\u2019\u2018'`]/g, "")              // can't -> cant
      .replace(/[\u064B-\u065F\u0670]/g, "")          // Urdu diacritics
      .replace(/[.,;!?\u06D4\u060C\u061B\u061F()\[\]{}\n\r]+/g, " | ") // sentence and clause breaks
      .replace(/[^\p{L}\p{N}|\/.\s-]+/gu, " ")
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  const tokenize = text => normalize(text).split(" ").filter(Boolean);

  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }
  const isLatin = w => /^[a-z0-9]+$/.test(w);
  // Typo-tolerant word match. Typos rarely change the first letter, so it must match.
  // Require length >= 6 (pattern) and >= 5 (token) for fuzzy match so short words like "sore" never match "snore".
  function wordEq(p, t) {
    if (p === t) return true;
    if (!isLatin(p) || !isLatin(t)) return false;
    if (p.length >= 4 && (t === p + "s" || p === t + "s" || t === p + "es")) return true;
    if (p.length >= 6 && t.length >= 5 && p[0] === t[0]) {
      const dist = editDistance(p, t);
      return dist <= 1 || (p.length >= 9 && dist <= 2);
    }
    return false;
  }

  // Filler words that may sit between the words of a phrase ("pain in the stomach", "bohat tez bukhar").
  const FILLER = new Set(["my", "the", "a", "an", "in", "of", "is", "very", "so", "too", "really", "bad", "severe", "mild", "slight", "little", "some", "lot", "mein", "me", "mai", "main", "ka", "ki", "ke", "ko", "bohat", "bahut", "bht", "boht", "tez", "zyada", "ziada", "halka", "thora", "sakht", "میں", "کا", "کی", "کے", "بہت", "تیز"]);

  // Finds a phrase in the token list; returns [start, end] spans.
  function findPhrase(tokens, words) {
    const spans = [];
    for (let i = 0; i < tokens.length; i++) {
      if (!wordEq(words[0], tokens[i])) continue;
      let j = i + 1, k = 1, skipped = 0;
      while (k < words.length && j < tokens.length) {
        if (wordEq(words[k], tokens[j])) { k++; j++; skipped = 0; }
        else if (FILLER.has(tokens[j]) && skipped < 2) { j++; skipped++; }
        else break;
      }
      if (k === words.length) spans.push([i, j - 1]);
    }
    return spans;
  }

  // Body part + pain word close together ("my stomach hurts", "sar mein bohat dard").
  const BODY_PARTS = {
    headache: ["head", "sar", "sir", "سر"],
    abdpain: ["stomach", "belly", "tummy", "abdomen", "abdominal", "pet", "pait", "pate", "maida", "maide", "پیٹ", "معدہ", "معدے"],
    chestpain: ["chest", "seena", "seene", "sina", "sine", "chhati", "سینہ", "سینے"],
    sorethroat: ["throat", "gala", "gale", "galay", "گلا", "گلے"],
    backpain: ["back", "kamar", "کمر"],
    earpain: ["ear", "ears", "kaan", "kan", "کان"],
    eyepain: ["eye", "eyes", "aankh", "aankhon", "ankh", "آنکھ", "آنکھوں"],
    jointpain: ["joint", "joints", "knee", "knees", "jor", "joron", "jodon", "ghutna", "ghutne", "ghutno", "جوڑ", "جوڑوں", "گھٹنے", "گھٹنوں"],
    neckpain: ["neck", "gardan", "گردن"],
    bodyache: ["body", "badan", "jism", "jisam", "بدن", "جسم"],
    periodpain: ["period", "periods", "mahwari", "ماہواری"],
    calfpain: ["calf", "pindli", "پنڈلی"],
    handpain: ["wrist", "kalai", "کلائی"],
  };
  const PAIN_WORDS = ["pain", "pains", "paining", "painful", "hurt", "hurts", "hurting", "ache", "aches", "aching", "sore", "dard", "dukh", "dukhta", "dukhti", "takleef", "درد", "تکلیف"];
  const EYES = ["eye", "eyes", "aankh", "aankhen", "aankhon", "ankh", "ankhen", "آنکھ", "آنکھیں", "آنکھوں"];
  const URINE = ["urine", "urinating", "urination", "pee", "peeing", "peshab", "pishab", "پیشاب"];
  const BLOOD = ["blood", "bloody", "khoon", "khun", "خون"];
  // Two word groups close together (within 3 words, same clause) mean one concept.
  const PAIRS = [
    ...Object.entries(BODY_PARTS).map(([id, parts]) => ({ id, a: parts, b: PAIN_WORDS })),
    { id: "itchyeyes", a: ["itchy", "itching", "itch", "burning", "kharish", "khujli", "jalan", "خارش", "جلن"], b: EYES },
    { id: "redeyes", a: ["red", "laal", "lal", "surkh", "لال", "سرخ"], b: EYES },
    { id: "wateryeyes", a: ["watery", "watering", "pani", "پانی"], b: EYES },
    { id: "jaundice", a: ["yellow", "peeli", "peela", "pili", "پیلی", "پیلا"], b: [...EYES, "skin", "jild", "جلد"] },
    { id: "facialswelling", a: ["swollen", "swelling", "soojan", "sujan", "sooja", "sooji", "سوجن", "سوج"], b: ["face", "lips", "lip", "tongue", "throat", "chehra", "chehre", "hont", "zaban", "چہرہ", "چہرے", "ہونٹ", "زبان"] },
    { id: "swellinglegs", a: ["swollen", "swelling", "soojan", "sujan", "سوجن"], b: ["legs", "leg", "feet", "foot", "ankles", "ankle", "pair", "pairon", "paon", "پاؤں", "ٹانگ"] },
    { id: "bloodurine", a: BLOOD, b: URINE },
    { id: "burningurine", a: ["burning", "burns", "jalan", "جلن"], b: URINE },
    { id: "bloodstool", a: BLOOD, b: ["stool", "stools", "poop", "potty", "pakhana", "pakhane", "latrine", "پاخانہ", "پاخانے"] },
    { id: "vomitblood", a: BLOOD, b: ["vomit", "vomiting", "vomited", "ulti", "الٹی"] },
    { id: "coughblood", a: BLOOD, b: ["cough", "coughing", "khansi", "کھانسی"] },
  ].map(p => ({ id: p.id, a: new Set(p.a), b: new Set(p.b) }));
  // A more specific concept cancels a general one found in the same words.
  const SUPPRESS = {
    heavyperiods: ["heavybleeding"], itchyeyes: ["itching"], analpain: ["itching"], vaginalitch: ["itching", "vaginaldischarge"],
    eardischarge: ["vaginaldischarge"], eyedischarge: ["vaginaldischarge"], penisdischarge: ["vaginaldischarge"],
    facialswelling: ["swellinglegs"], behindeyes: ["eyepain"], heartburn: ["chestpain"], breastpain: ["chestpain"],
    bloodurine: ["heavybleeding"], bloodstool: ["heavybleeding"], vomitblood: ["heavybleeding"], coughblood: ["heavybleeding"],
    drycough: ["phlegm"], swallowing: ["sorethroat"], hotjoint: ["jointpain"],
    stepwise_fever: ["fever"], chronic_cough: ["cough"], one_sided_headache: ["headache"], thunderclap: ["headache"],
    thick_nasal: ["runnynose"], tonsils: ["sorethroat"], stomach_burn: ["abdpain", "heartburn"],
    night_itch: ["itching"], finger_burrows: ["itching", "blisters"], ring_rash: ["rash"], pleurisy: ["chestpain"],
    obesity_fat: ["weightgain"], stroke: ["fatigue"],
  };

  // ---------- engine factory ----------
  function createEngine(data, K) {
    const diseases = data.diseases;
    const symptomName = id => (data.symptoms[id] || {}).name || id;

    // Prepare concept phrases and the diseases each concept points to.
    const concepts = K.CONCEPTS.map(c => ({
      ...c,
      phrases: c.say.map(p => tokenize(p)).filter(w => w.length),
      symptomIds: [],
      diseaseIds: new Set(),
    }));
    const conceptById = Object.fromEntries(concepts.map(c => [c.id, c]));
    for (const c of concepts) {
      if (!c.sym) continue;
      for (const [sid, s] of Object.entries(data.symptoms)) {
        const name = s.name.toLowerCase();
        if (c.sym.test(name) && !(c.not && c.not.test(name))) c.symptomIds.push(sid);
      }
    }
    const conceptsOfDisease = {};
    const coreConceptsOfDisease = {};
    const conceptSpecificity = {};
    for (const d of diseases) {
      const set = new Set(d.symptoms);
      const coreSet = new Set(d.core || []);
      conceptsOfDisease[d.id] = new Set(concepts.filter(c => c.symptomIds.some(s => set.has(s))).map(c => c.id));
      coreConceptsOfDisease[d.id] = new Set(concepts.filter(c => c.symptomIds.some(s => coreSet.has(s))).map(c => c.id));
      // key features missing from the source data, added by the app (see SUPPLEMENT in knowledge.js)
      for (const cid of (K.SUPPLEMENT[d.id] || [])) {
        conceptsOfDisease[d.id].add(cid);
        coreConceptsOfDisease[d.id].add(cid);
      }
      for (const cid of conceptsOfDisease[d.id]) conceptById[cid].diseaseIds.add(d.id);
    }
    for (const c of concepts) {
      const minSymShared = c.symptomIds.reduce((m, sid) => Math.min(m, data.symptoms[sid]?.shared || 99), 99);
      conceptSpecificity[c.id] = Math.min(c.diseaseIds.size || 99, minSymShared);
    }
    // "also" links: a specific phrase also means the general one.
    const ALSO = {
      drycough: ["cough"], phlegm: ["cough"], coughblood: ["cough"], chronic_cough: ["cough"],
      stepwise_fever: ["fever"], one_sided_headache: ["headache"], thunderclap: ["headache"],
      aura: ["lightsens"], thick_nasal: ["runnynose"], tonsils: ["sorethroat"],
      sudden_vision: ["vision"], stomach_burn: ["abdpain"], night_itch: ["itching"],
      finger_burrows: ["itching", "blisters"], ring_rash: ["rash"], pleurisy: ["chestpain"],
      obesity_fat: ["weightgain"], guilt: ["lowmood"],
      rightlower: ["abdpain"], rightupper: ["abdpain"], vomitblood: ["vomiting"], hotjoint: ["jointpain"], behindeyes: ["headache"],
      blackstool: [], bloodstool: [],
    };

    const negBefore = new Set(K.NEGATE_BEFORE.map(normalize));
    const negAfter = new Set(K.NEGATE_AFTER.map(normalize));
    const negatedAt = (tokens, s, e) => {
      for (let i = s - 1; i >= Math.max(0, s - 4); i--) {
        if (tokens[i] === "|" || tokens[i] === "but" || tokens[i] === "lekin" || tokens[i] === "magar") break;
        if (negBefore.has(tokens[i]) || tokens[i] === "normal") return true;
      }
      for (let i = e + 1; i <= Math.min(tokens.length - 1, e + 2); i++) {
        if (tokens[i] === "|") break;
        if (negAfter.has(tokens[i])) return true;
      }
      return false;
    };

    // ---------- 1. understand the words ----------
    function extractConcepts(text) {
      const tokens = tokenize(text);
      const hits = [];
      for (const c of concepts) {
        for (const words of c.phrases) for (const [s, e] of findPhrase(tokens, words)) hits.push({ id: c.id, s, e, len: e - s + 1 });
      }
      // word pairs close together ("my stomach hurts", "itchy red eyes", "peshab mein jalan")
      tokens.forEach((t, i) => {
        for (const p of PAIRS) {
          if (!p.a.has(t)) continue;
          for (let j = Math.max(0, i - 3); j <= Math.min(tokens.length - 1, i + 3); j++) {
            if (j === i || !p.b.has(tokens[j])) continue;
            if (p.id === "backpain" && (tokens[j + 1] === "of" || tokens[j - 1] === "came" || tokens[j - 1] === "come")) continue;
            const s = Math.min(i, j), e = Math.max(i, j);
            if (tokens.slice(s, e).includes("|")) continue;
            hits.push({ id: p.id, s, e, len: e - s + 1 });
            break;
          }
        }
      });
      // A specific concept cancels a general one in overlapping words ("heavy bleeding during periods" is not "heavy bleeding").
      const overlaps = (x, y) => x.s <= y.e && y.s <= x.e;
      const kept = hits.filter(h => !hits.some(o => (SUPPRESS[o.id] || []).includes(h.id) && overlaps(o, h)));
      const found = new Map(), negated = new Map();
      for (const h of kept) {
        const phrase = tokens.slice(h.s, h.e + 1).join(" ");
        if (negatedAt(tokens, h.s, h.e)) { if (!found.has(h.id)) negated.set(h.id, phrase); }
        else { found.set(h.id, phrase); negated.delete(h.id); }
      }
      for (const [id] of [...found]) for (const extra of ALSO[id] || []) if (!found.has(extra)) found.set(extra, found.get(id));
      return {
        found: [...found].map(([id, phrase]) => ({ id, phrase })),
        negated: [...negated].map(([id, phrase]) => ({ id, phrase })),
      };
    }

    // ---------- 2. pull facts (age, sex, fever reading...) from the words ----------
    const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, panch: 5, paanch: 5, chhe: 6, saat: 7, das: 10, a: 1, an: 1 };
    function extractFacts(text) {
      const raw = String(text || "").toLowerCase();
      const t = " " + normalize(text).replace(/\|/g, " ") + " ";
      const f = {};
      let m;
      if ((m = t.match(/(?:age|aged|umar|umer|عمر)\s*(?:is|hai|:)?\s*(\d{1,3})/))) {
        const a = Number(m[1]); if (a > 0 && a < 120) f.age = a;
      } else {
        // "25 years old", "30 saal ka"; skip durations such as "for 2 years" or "2 saal se"
        for (const mm of t.matchAll(/(\S+\s+)?(\d{1,3})\s*(?:years?|yrs?|yr|y\/o|yo|sal|saal|baras|برس|سال)(\s+\S+)?/g)) {
          const before = (mm[1] || "").trim(), after = (mm[3] || "").trim();
          if (/^(for|since|from|last|past|over)$/.test(before) || /^(se|from|ago|pehle|tak)$/.test(after)) continue;
          const a = Number(mm[2]); if (a > 0 && a < 120) { f.age = a; break; }
        }
      }
      if (f.age === undefined && (m = t.match(/(\d{1,2})\s*(?:months?|mahine|mahinay|maah|ماہ|مہینے)\s*(?:old|ka|ki|ke)/))) f.age = Math.round((Number(m[1]) / 12) * 10) / 10;
      if (f.age === undefined && (m = t.match(/(\d{1,2})\s*(?:weeks?|hafte)\s*(?:old|ka|ki)/))) f.age = Math.round((Number(m[1]) / 52) * 100) / 100;
      if (/\b(newborn|infant|baby|nomolood|shishu)\b/.test(t)) f.childHint = true;
      if (/\b(my )?(son|daughter|child|kid|bacha|bachcha|bacchi|bachi|beta|beti)\b|بچہ|بچی|بیٹا|بیٹی/.test(t)) f.childHint = true;
      if (/\b(male|man|boy|husband|son|father|mard|larka|ladka|beta|abbu)\b|مرد|لڑکا|بیٹا/.test(t)) f.sex = "male";
      if (/\b(female|woman|lady|girl|wife|daughter|mother|aurat|larki|ladki|beti|ammi|khatoon)\b|عورت|لڑکی|بیٹی|خاتون/.test(t)) f.sex = "female";
      if (/\b(pregnant|pregnancy|expecting a baby|hamla|hamal|hamila|haamla)\b|حاملہ|حمل/.test(t)) {
        f.pregnant = !/\b(not|no|nahi|nahin)\s+(pregnant|pregnancy)|(pregnant|hamla|hamal)\s+(nahi|nahin)/.test(t);
        if (f.pregnant) f.sex = "female";
      }
      if (/\b(breast ?feeding|nursing mother|doodh pila)/.test(t) || /دودھ پلا/.test(t)) { f.breastfeeding = true; f.sex = "female"; }
      if ((m = t.match(/(\d{1,3}(?:\.\d)?)\s*(?:kg|kgs|kilo|kilos|kilogram|kilograms|کلو)\b/))) f.weightKg = Number(m[1]);

      // duration
      const numRe = "\\b(\\d+|" + Object.keys(NUMBER_WORDS).join("|") + ")";
      const unit = { hour: 1 / 24, hours: 1 / 24, ghanta: 1 / 24, ghante: 1 / 24, day: 1, days: 1, din: 1, dino: 1, dinon: 1, week: 7, weeks: 7, hafta: 7, hafte: 7, haftay: 7, month: 30, months: 30, mahina: 30, mahine: 30, year: 365, years: 365 };
      if ((m = t.match(new RegExp(numRe + "\\s*(hours?|ghant[ae]|days?|din|dino|dinon|weeks?|haft[ae]|haftay|months?|mahin[ae]|years?|saal|sal)\\b(?!\\s*(old|ka|ki|ke)\\b)")))) {
        const n = NUMBER_WORDS[m[1]] ?? Number(m[1]);
        const u = m[2] === "saal" || m[2] === "sal" ? "year" : m[2];
        const after = t.slice(m.index + m[0].length, m.index + m[0].length + 8);
        const before = t.slice(Math.max(0, m.index - 7), m.index);
        // "2 years" only counts as a duration with "for/since" before it or "se" after it
        if (!/^years?|^year$/.test(u) || /(for|since|from|past|last) $/.test(before) || /^ ?(se|from|ago)\b/.test(after)) f.durationDays = Math.round(n * unit[u] * 10) / 10;
      }
      if (f.durationDays === undefined && /\b(since yesterday|yesterday|kal se|kal raat se|last night)\b/.test(t)) f.durationDays = 1;
      else if (f.durationDays === undefined && /\b(today|this morning|aaj se|aaj subah|subah se|few hours)\b/.test(t)) f.durationDays = 0.3;

      // temperature reading
      for (const mm of raw.matchAll(/(\d{2,3}(?:\.\d+)?)\s*(?:°|º|degrees?|deg|ڈگری)?\s*(f|c|fahrenheit|celsius)?(?![a-z])/g)) {
        const v = Number(mm[1]); const u = mm[2] ? mm[2][0] : "";
        const after = raw.slice(mm.index + mm[0].length, mm.index + mm[0].length + 8);
        if (/^\s*(years?|yrs?|sal|saal|kg|kilo|days?|din|weeks?|months?|hours?|\/10)/.test(after)) continue;
        if ((u === "f" || (!u && v >= 99 && v <= 108)) && v >= 95 && v <= 110) { f.tempC = Math.round(((v - 32) * 5 / 9) * 10) / 10; break; }
        if ((u === "c" || (!u && v >= 37.5 && v <= 42.5)) && v >= 34 && v <= 43) { f.tempC = v; break; }
      }

      // severity, course
      if ((m = t.match(/\b(\d{1,2})\s*\/\s*10\b/))) { const s = Number(m[1]); f.severity = s >= 7 ? "severe" : s >= 4 ? "moderate" : "mild"; }
      else if (/\b(severe|very bad|unbearable|worst|extreme|terrible|intense|bohat zyada|bahut zyada|bohat tez|bahut tez|sakht|shadeed)\b|شدید|بہت زیادہ/.test(t)) f.severity = "severe";
      else if (/\b(moderate|medium|kafi|quite bad)\b/.test(t)) f.severity = "moderate";
      else if (/\b(mild|slight|little|light|halka|halki|thora|thori|thoda)\b|ہلکا|ہلکی|تھوڑا/.test(t)) f.severity = "mild";
      if (/\b(getting worse|worse|worsening|increasing|spreading|barh raha|barh rahi|badh raha|badh rahi|zyada ho raha|zyada ho rahi|bigar raha)\b|بڑھ رہا|بڑھ رہی/.test(t)) f.worsening = "yes";
      else if (/\b(getting better|improving|better now|behtar|kam ho raha|kam ho rahi)\b|بہتر/.test(t)) f.worsening = "no";

      // context
      if (/\b(travel|travelled|traveled|trip|journey|safar|came back from|returned from)\b|سفر/.test(t)) f.travel = "yes";
      if (/\b(street food|outside food|restaurant|bahar ka khana|bazar ka khana|stale food|dirty water|ganda pani|bad food|food poisoning)\b/.test(t)) f.food = "yes";
      if (/\b(mosquito|mosquitoes|machar|machhar|dengue area)\b|مچھر/.test(t)) f.mosquito = "yes";
      if (/\b(others are sick|family is sick|everyone at home|ghar mein sab|ghar walon ko bhi|sick contact|contact with|my (son|daughter|wife|husband|mother|father|friend|brother|sister) also|bhi bimar)\b/.test(t)) f.sickContact = "yes";
      const chronic = [];
      const CHRONIC = [["diabetes", /\b(diabetes|diabetic|sugar ka mareez|sugar patient|sugar hai)\b|شوگر|ذیابیطس/], ["high blood pressure", /\b(high bp|high blood pressure|hypertension|bp ka mareez|bp patient|bp hai)\b|بلڈ پریشر/], ["asthma", /\b(asthma|asthmatic|dama)\b|دمہ/], ["heart disease", /\b(heart disease|heart patient|dil ka mareez|heart problem|stent|bypass)\b/], ["kidney disease", /\b(kidney disease|kidney problem|gurde)\b|گردے/], ["liver disease", /\b(liver disease|hepatitis [bc]|cirrhosis|jigar)\b/], ["thyroid problem", /\b(thyroid)\b|تھائرائڈ/], ["stomach ulcer", /\b(ulcer patient|stomach ulcer|peptic ulcer)\b/]];
      for (const [name, re] of CHRONIC) if (re.test(t) && /\b(have|has|had|history|patient|mareez|hai|hoon|hun|since|known|diagnosed|taking)\b|ہے|مریض/.test(t)) chronic.push(name);
      if (chronic.length) f.conditions = chronic.join(", ");
      if ((m = raw.match(/allerg(?:ic|y)\s+(?:to\s+)?([a-z][a-z ,]{2,40})/))) f.allergies = m[1].replace(/\b(and i|i have|my|since|but).*$/, "").trim();
      if (/\b(bleed|bleeding|khoon|spotting)\b|خون/.test(t)) f.mentionsBleeding = true;
      return f;
    }

    // ---------- 3. which questions are still missing ----------
    function missingQuestions(f) {
      const q = [];
      if (f.age === undefined) q.push("age");
      if (!f.sex) q.push("sex");
      if (f.weightKg === undefined) q.push("weight");
      if (f.sex === "female" && (f.age === undefined || (f.age >= 12 && f.age <= 55)) && f.pregnant === undefined) q.push("pregnant");
      if (f.durationDays === undefined) q.push("duration");
      if (!f.severity) q.push("severity");
      if (!f.worsening) q.push("worsening");
      if (f.conditions === undefined) q.push("conditions");
      if (f.medicines === undefined) q.push("medicines");
      if (f.allergies === undefined) q.push("allergies");
      if (f.tempC === undefined) q.push("temperature");
      if (!f.travel) q.push("travel");
      if (!f.food) q.push("food");
      if (!f.sickContact) q.push("sickContact");
      return q;
    }

    // ---------- 4. emergency check ----------
    function checkEmergency(found, f) {
      const has = id => found.some(c => c.id === id);
      const out = [];
      for (const rule of K.EMERGENCY) if (rule.concepts.some(has)) out.push(rule.key);
      if (has("fever") && has("neckpain") && (has("headache") || has("confusion") || has("lightsens") || has("vomiting"))) out.push("meningitis");
      if (f.pregnant && (f.mentionsBleeding || has("irregperiods") || has("heavyperiods") || has("heavybleeding") || (has("abdpain") && f.severity === "severe"))) out.push("pregnancy");
      if (f.age !== undefined && f.age < 0.25 && (has("fever") || (f.tempC && f.tempC >= 38))) out.push("infantFever");
      if (f.tempC && f.tempC >= 40) out.push("veryHighFever");
      if (has("headinjury") && (has("vomiting") || has("confusion") || has("fainting") || has("seizure") || has("headache"))) out.push("headInjury");
      if (has("rightlower") && (has("fever") || has("vomiting")) && f.severity === "severe") out.push("abdomen");
      return [...new Set(out)];
    }

    // ---------- 5. rank possible conditions ----------
    const D = K.DEMOGRAPHIC;
    const ACUTE = ["D176", "D268", "D187", "D095", "D156", "D150", "D384", "D186", "D224", "D360", "D198", "D202", "D375", "D151", "D074", "D053", "D042", "D392", "D394", "D398", "D399", "D400", "D403"];
    const CHRONIC_D = ["D160", "D169", "D207", "D121", "D145", "D175", "D201", "D164", "D167", "D078", "D090", "D088", "D262", "D136", "D289", "D393", "D395", "D397", "D401", "D402", "D405"];
    function prior(d, f) {
      let p = d.tier === 1 ? 2.6 : 1;
      if (f.sex === "male" && D.femaleOnly.includes(d.id)) return 0;
      if (f.sex === "female" && D.maleOnly.includes(d.id)) return 0;
      if (f.sex === "male" && D.mostlyFemale.includes(d.id)) p *= 0.05;
      const age = f.age;
      if (age !== undefined) {
        if (D.childhood.includes(d.id)) p *= age < 18 ? 2 : 0.15;
        const typical = D.olderAdult[d.id];
        if (typical) p *= age >= typical ? 2 : age < typical - 15 ? 0.1 : 0.6;
        if (age < 12 && D.sexual.includes(d.id)) p *= 0.02;
        if ((age < 10 || age > 55) && D.femaleOnly.includes(d.id) && d.id !== "D145") p *= 0.3;
      }
      if (f.mosquito === "yes" && D.mosquito.includes(d.id)) p *= 3;
      if (f.travel === "yes" && (D.mosquito.includes(d.id) || D.foodWater.includes(d.id))) p *= 1.5;
      if (f.food === "yes" && D.foodWater.includes(d.id)) p *= 2.5;
      if (f.sickContact === "yes" && D.infectious.includes(d.id)) p *= 1.8;
      if (f.durationDays !== undefined) {
        if (f.durationDays > 21 && ACUTE.includes(d.id)) p *= 0.25;
        if (f.durationDays < 3 && CHRONIC_D.includes(d.id)) p *= 0.4;
      }
      return p;
    }

    function rank(found, f) {
      const user = found.map(c => c.id).filter(id => conceptById[id] && conceptById[id].diseaseIds.size);
      if (!user.length) return [];
      const rows = [];
      for (const d of diseases) {
        const dc = conceptsOfDisease[d.id];
        const cc = coreConceptsOfDisease[d.id];
        const matched = user.filter(id => dc.has(id));
        if (!matched.length) continue;
        const p0 = prior(d, f);
        if (!p0) continue;
        let logL = Math.log(p0);
        for (const id of user) {
          if (dc.has(id)) {
            // rarer concepts and core symptoms (present in both train and test, or supplement) weigh more
            const spread = conceptById[id].diseaseIds.size;
            const bonus = cc.has(id) ? 0.35 : 0;
            logL += Math.log(0.85) + bonus + 0.65 * Math.log(diseases.length / spread);
          } else {
            logL += Math.log(0.03);
          }
        }
        logL += 1.2 * Math.log(1 + matched.length / Math.max(dc.size, 1)) - 0.2 * Math.log(Math.max(dc.size, 1));
        rows.push({ d, matched, logL });
      }
      if (!rows.length) return [];
      const max = Math.max(...rows.map(r => r.logL));
      const sum = rows.reduce((s, r) => s + Math.exp(r.logL - max), 0);
      rows.forEach(r => { r.p = Math.exp(r.logL - max) / sum; r.coverage = r.matched.length / user.length; });
      rows.sort((a, b) => b.p - a.p);
      const top = rows.filter((r, i) => i < 3 || r.p >= 0.04).slice(0, 5);
      return top.map((r, i) => {
        const dset = new Set(r.d.symptoms);
        const notExplained = user.filter(id => !r.matched.includes(id));
        // key symptoms of this condition the person did not mention (most specific first)
        const mentionedSyms = new Set(r.matched.flatMap(id => conceptById[id].symptomIds));
        const notMentioned = r.d.symptoms
          .filter(s => !mentionedSyms.has(s))
          .sort((a, b) => (data.symptoms[a]?.shared ?? 99) - (data.symptoms[b]?.shared ?? 99))
          .slice(0, 3).map(symptomName);
        let likelihood = "low";
        if (i === 0 && r.p >= 0.35 && r.coverage >= 0.5 && user.length >= 2) likelihood = "high";
        else if (r.p >= 0.15 || (r.coverage >= 0.6 && i < 3 && user.length >= 2)) likelihood = "medium";
        return {
          disease: r.d, probability: r.p, coverage: r.coverage, likelihood,
          matched: r.matched, notExplained, notMentioned,
          matchedSymptoms: r.d.symptoms.filter(s => mentionedSyms.has(s) && dset.has(s)).map(symptomName),
        };
      });
    }

    // ---------- 6. OTC guidance with safety gates ----------
    function riskGroups(f) {
      const g = [];
      if (f.age !== undefined && f.age < 12) g.push("child");
      else if (f.age === undefined && f.childHint) g.push("child");
      if (f.pregnant) g.push("pregnant");
      if (f.breastfeeding) g.push("breastfeeding");
      if (f.age !== undefined && f.age >= 65) g.push("older");
      if (f.conditions && !/^\s*(none|no|nahi|nothing|-)?\s*$/i.test(f.conditions)) g.push("chronic");
      if (f.medicines && !/^\s*(none|no|nahi|nothing|-)?\s*$/i.test(f.medicines)) g.push("medicines");
      return g;
    }
    function otcAdvice(found, f, candidates) {
      const ids = new Set(found.map(c => c.id));
      const groups = riskGroups(f);
      const askFirst = groups.length > 0;
      const topIds = candidates.slice(0, 3).map(c => c.disease.id);
      const flags = new Set();
      if (ids.has("fever") || ids.has("stepwise_fever") || topIds.some(id => ["D202", "D151", "D375", "D392"].includes(id))) flags.add("dengueRisk"), flags.add("fever");
      const allergy = String(f.allergies || "").toLowerCase();
      const items = [], seen = new Set(), blocked = [];
      for (const g of K.OTC) {
        if (!g.when.some(w => ids.has(w))) continue;
        if (g.blockIf && g.blockIf.some(x => flags.has(x))) { blocked.push(g.id); continue; }
        if (g.id === "nsaid" && (ids.has("heartburn") || ids.has("stomach_burn") || topIds.some(id => ["D280", "D160", "D253", "D321", "D402"].includes(id)))) { blocked.push("nsaidStomach"); continue; }
        for (const it of g.items) {
          if (seen.has(it.name)) continue;
          if (askFirst && !it.safeForAll) continue;
          if (it.name === "honey" && f.age !== undefined && f.age < 1) continue;
          if (it.name === "paracetamol" && /paracetamol|acetaminophen|panadol/.test(allergy)) { blocked.push("allergyParacetamol"); continue; }
          if (it.name === "ibuprofen" && /ibuprofen|nsaid|aspirin|brufen/.test(allergy)) { blocked.push("allergyNsaid"); continue; }
          seen.add(it.name); items.push(it);
        }
      }
      return { items, askFirst, groups, blocked: [...new Set(blocked)], ageUnknown: f.age === undefined };
    }

    // ---------- 7. which doctor, how soon ----------
    const LEVELS = ["selfcare", "days", "24h", "now"];
    // cold, flu, COVID-19, allergic rhinitis, allergic conjunctivitis, acne, canker sore, hives, laryngitis, eczema, gastritis, sinusitis, ringworm
    const SELFCARE_OK = ["D176", "D268", "D187", "D043", "D041", "D012", "D131", "D326", "D360", "D085", "D280", "D398", "D404"];
    function doctorAdvice(candidates, emergencies, f, found) {
      const groups = riskGroups(f);
      if (emergencies.length) return { level: "now", specialist: "Emergency department", others: candidates.slice(0, 2).map(c => c.disease.primaryDoctor), groups };
      if (!candidates.length) return { level: groups.length ? "24h" : "days", specialist: "General Physician", others: [], groups };
      const top = candidates[0].disease;
      const urgentAmongTop = candidates.slice(0, 3).find(c => (c.disease.urgency === "Emergency" || c.disease.urgency === "Urgent") && c.likelihood !== "low");
      let level = top.urgency === "Emergency" ? "now" : top.urgency === "Urgent" ? "24h" : "days";
      if (urgentAmongTop && level !== "now") level = "24h";
      const mild = f.severity === "mild" || (!f.severity && f.worsening !== "yes");
      // self-care only for conditions that usually settle on their own
      if (level === "days" && SELFCARE_OK.includes(top.id) && mild && f.worsening !== "yes" && !groups.length && (f.durationDays === undefined || f.durationDays < 7)) level = "selfcare";
      // severity or worsening moves one step up, but never to "now" on its own
      const bump = () => { const i = LEVELS.indexOf(level); if (i < 2) level = LEVELS[i + 1]; };
      if (f.severity === "severe" || f.worsening === "yes") bump();
      if ((groups.includes("child") && f.age !== undefined && f.age < 5) || groups.includes("pregnant") || groups.includes("older") || groups.includes("chronic")) {
        if (LEVELS.indexOf(level) < 1) level = "days";
        if (found.some(c => c.id === "fever" || c.id === "stepwise_fever") && LEVELS.indexOf(level) < 2) level = "24h";
      }
      if (f.tempC && f.tempC >= 39 && LEVELS.indexOf(level) < 2) level = "24h";
      if (found.some(c => c.id === "fever" || c.id === "stepwise_fever") && (f.durationDays || 0) >= 3 && LEVELS.indexOf(level) < 2) level = "24h";
      if (found.some(c => ["bloodstool", "bloodurine", "breastlump", "weightloss"].includes(c.id)) && level === "selfcare") level = "days";
      if (found.some(c => ["blackstool", "jaundice"].includes(c.id)) && LEVELS.indexOf(level) < 2) level = "24h";
      let specialist = top.primaryDoctor;
      if ((data.specialties[specialist] || 0) === 0) specialist = (top.doctors.find(x => data.specialties[x] > 0)) || "General Physician";
      const others = [...new Set(candidates.slice(0, 3).flatMap(c => c.disease.doctors).filter(x => x !== specialist))].slice(0, 3);
      if (groups.includes("child")) others.unshift(specialist), specialist = "Pediatrician";
      if (groups.includes("pregnant") && specialist !== "Gynecologist") others.unshift("Gynecologist");
      return { level, specialist, others: [...new Set(others)].filter(x => x !== specialist), groups };
    }

    // All common Pakistan conditions (typhoid, TB, pneumonia, migraine, etc.) are now in the 104-disease dataset.
    function notCovered() { return []; }

    // ---------- full analysis ----------
    function analyze(text, facts, options) {
      const understood = extractConcepts(text);
      const exclude = new Set((options && options.exclude) || []);
      understood.found = understood.found.filter(c => !exclude.has(c.id));
      understood.negated = understood.negated.filter(c => !exclude.has(c.id));
      const f = { ...extractFacts(text), ...(facts || {}) };
      const emergencies = checkEmergency(understood.found, f);
      const candidates = rank(understood.found, f);
      const usable = understood.found.filter(c => conceptById[c.id] && conceptById[c.id].diseaseIds.size);
      const certainty = !usable.length ? "none" : usable.length === 1 ? "verylow" : candidates.length && candidates[0].coverage < 0.5 ? "poorfit" : usable.length < 3 ? "low" : "ok";
      return {
        facts: f,
        found: understood.found.map(c => ({ ...c, label: conceptById[c.id].label })),
        negated: understood.negated.map(c => ({ ...c, label: conceptById[c.id].label })),
        emergencies, candidates, certainty,
        otc: otcAdvice(understood.found, f, candidates),
        doctor: doctorAdvice(candidates, emergencies, f, understood.found),
        notCovered: notCovered(understood.found, f),
        treatmentTypes: Object.fromEntries(candidates.map(c => [c.disease.id, K.TREATMENT_TYPES[c.disease.id] || ""])),
        missing: missingQuestions(f),
      };
    }

    function detectLanguage(text) {
      const s = String(text || "");
      const urdu = (s.match(/[\u0600-\u06FF]/g) || []).length;
      const latin = (s.match(/[A-Za-z]/g) || []).length;
      if (urdu > latin) return "ur";
      const roman = (" " + normalize(s) + " ").match(/ (hai|hain|mujhe|mujhay|mera|meri|mere|bukhar|dard|nahi|nahin|aur|ho|raha|rahi|kal|din|se|mein|ka|ki|ke|bohat|bahut|sar|pait|pet|ulti|khansi|gala|kamzori|chakkar|hun|hoon|tha|thi) /g) || [];
      return roman.length >= 2 ? "ro" : "en";
    }

    function findDoctors(specialty, city, limit) {
      const list = data.doctors.filter(d => d.s.includes(specialty) && (!city || d.c === city));
      return { total: list.length, list: list.slice(0, limit || 8) };
    }

    return { analyze, rank, extractConcepts, extractFacts, checkEmergency, missingQuestions, detectLanguage, findDoctors, normalize, conceptById, riskGroups, conceptsOfDisease, coreConceptsOfDisease, conceptSpecificity };
  }

  root.SA_ENGINE = { createEngine, normalize, editDistance };
})(typeof window !== "undefined" ? window : globalThis);
