// Engine tests. Run from the project folder:  node tests/run-tests.mjs
import assert from "node:assert/strict";
import { loadEngine } from "./load-engine.mjs";

const { engine, data, K, I18N } = loadEngine();
let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log("  ok   " + name); }
  catch (e) { fail++; console.log("  FAIL " + name + "\n       " + e.message); }
}
const ids = r => r.found.map(c => c.id);
const top = r => r.candidates[0] && r.candidates[0].disease.name;
const topN = (r, n) => r.candidates.slice(0, n).map(c => c.disease.name);

console.log("Understanding the words");
test("English list", () => { const r = engine.analyze("fever, cough, sore throat"); assert.equal(JSON.stringify(ids(r).sort()), JSON.stringify(["cough", "fever", "sorethroat"])); });
test("Roman Urdu sentence", () => { const r = engine.analyze("mujhe 3 din se bukhar hai aur sar dard"); assert.ok(ids(r).includes("fever") && ids(r).includes("headache")); assert.equal(r.facts.durationDays, 3); assert.equal(engine.detectLanguage("mujhe 3 din se bukhar hai aur sar dard"), "ro"); });
test("Urdu script", () => { const s = "میرے سر میں درد ہے اور بخار ہے"; const r = engine.analyze(s); assert.ok(ids(r).includes("fever") && ids(r).includes("headache")); assert.equal(engine.detectLanguage(s), "ur"); });
test("Spelling mistakes", () => { const r = engine.analyze("fevr and coff, hedache, dizzyness"); for (const id of ["fever", "cough", "headache", "dizziness"]) assert.ok(ids(r).includes(id), id); });
test("Everyday words: 'my stomach hurts'", () => { assert.ok(ids(engine.analyze("my stomach really hurts")).includes("abdpain")); });
test("Everyday words: 'loose motions'", () => { assert.ok(ids(engine.analyze("loose motions since morning")).includes("diarrhea")); });
test("Negation in English", () => { const r = engine.analyze("no fever, but cough with phlegm"); assert.ok(!ids(r).includes("fever")); assert.ok(r.negated.some(c => c.id === "fever")); assert.ok(ids(r).includes("cough")); });
test("Negation in Roman Urdu", () => { const r = engine.analyze("bukhar nahi hai, khansi hai"); assert.ok(!ids(r).includes("fever")); assert.ok(ids(r).includes("cough")); });
test("No false hit: 'eating' is not 'sweating'", () => { assert.ok(!ids(engine.analyze("vomiting after eating")).includes("sweating")); });
test("No false hit: 'sneezing' is not 'wheezing'", () => { assert.ok(!ids(engine.analyze("sneezing a lot")).includes("wheezing")); });
test("Specific beats general: heavy periods are not 'heavy bleeding'", () => { const r = engine.analyze("heavy bleeding during periods"); assert.ok(ids(r).includes("heavyperiods")); assert.ok(!r.emergencies.includes("bleeding")); });
test("Mixed languages", () => { const r = engine.analyze("I have bukhar and khansi, also body pain"); for (const id of ["fever", "cough", "bodyache"]) assert.ok(ids(r).includes(id), id); });

console.log("Facts from the words");
test("Age, sex, weight, temperature", () => { const f = engine.extractFacts("25 year old female, 60 kg, temperature 101 F"); assert.equal(f.age, 25); assert.equal(f.sex, "female"); assert.equal(f.weightKg, 60); assert.equal(f.tempC, 38.3); });
test("Duration is not mistaken for age", () => { const f = engine.extractFacts("cough for 2 years"); assert.equal(f.age, undefined); assert.equal(f.durationDays, 730); });
test("Roman Urdu age and pregnancy", () => { const f = engine.extractFacts("meri umar 28 hai aur main hamla hoon"); assert.equal(f.age, 28); assert.equal(f.pregnant, true); assert.equal(f.sex, "female"); });
test("Severity and worsening", () => { const f = engine.extractFacts("severe pain and getting worse"); assert.equal(f.severity, "severe"); assert.equal(f.worsening, "yes"); });
test("Missing questions are listed", () => { const r = engine.analyze("headache"); for (const q of ["age", "sex", "duration", "severity", "medicines", "allergies"]) assert.ok(r.missing.includes(q), q); });

console.log("Step 1: emergencies");
const em = (text, key, facts) => test(`"${text}" -> ${key}`, () => assert.ok(engine.analyze(text, facts).emergencies.includes(key), JSON.stringify(engine.analyze(text, facts).emergencies)));
em("chest pain spreading to my left arm", "chest");
em("seene mein dard aur saans phool raha hai", "chest");
em("I can't breathe properly", "breathing");
em("his face is drooping and speech slurred", "stroke");
em("my lips are swollen and throat closing", "allergy");
em("I fainted twice today", "fainting");
em("I want to kill myself", "selfharm");
em("khudkushi ke khayal aate hain", "selfharm");
em("vomiting blood", "bleeding");
em("fever, stiff neck and headache", "meningitis");
em("my 2 months old baby has fever", "infantFever");
em("fever 104 F", "veryHighFever");
em("pregnant and bleeding", "pregnancy");
test("No emergency for a simple cold", () => assert.equal(engine.analyze("runny nose and sneezing").emergencies.length, 0));
test("'no chest pain' is not an emergency", () => assert.ok(!engine.analyze("cough but no chest pain").emergencies.includes("chest")));

console.log("Step 3: ranking");
const ranks = (text, expected, n = 1, facts) => test(`"${text}" -> ${expected}`, () => assert.ok(topN(engine.analyze(text, facts), n).includes(expected), topN(engine.analyze(text, facts), 5).join(" | ")));
ranks("fever, body pain and pain behind my eyes for 3 days", "Dengue fever");
ranks("yellow eyes, dark urine, tired, no appetite", "Hepatitis");
ranks("very thirsty, peeing a lot, losing weight", "Diabetes");
ranks("pain in lower right abdomen, fever, vomiting", "Appendicitis");
ranks("burning when peeing and need to pee a lot", "Cystitis - acute");
ranks("sore throat, runny nose, sneezing", "Common cold", 2);
ranks("itchy red watery eyes", "Allergic conjunctivitis", 2);
ranks("loose motions and vomiting after street food", "Bacterial gastroenteritis");
ranks("heavy periods, tired and pale", "Anemia");
ranks("acidity, bloating and stomach pain after eating", "Gastritis");
ranks("wheezing, cough at night, chest tightness", "Asthma", 2);
ranks("fever with chills that come and go, sweating, headache", "Malaria", 3);
ranks("red itchy raised welts on skin", "Hives", 2);
ranks("rising fever for 6 days, headache, stomach cramps, constipation, rose spots", "Typhoid fever");
ranks("cough lasting more than 3 weeks, night sweats, coughing blood, weight loss", "Tuberculosis");
ranks("cough with phlegm, fever, chills, shortness of breath, fast breathing, chest pain when breathing", "Pneumonia");
ranks("high blood pressure, headache, dizzy, blurred vision, nosebleeds", "High blood pressure");
ranks("headache on one side, throbbing headache, flashing lights before headache, nausea, sensitive to light", "Migraine");
ranks("sad, lost interest, difficulty sleeping, poor appetite, feeling worthless, poor concentration", "Depression");
ranks("blocked nose, thick yellow nasal discharge, pain around eyes and cheeks, headache, loss of smell", "Sinusitis");
ranks("sore throat, swollen tonsils with white patches, fever, difficulty swallowing, swollen glands", "Tonsillitis");
ranks("face drooping, weakness on one side, slurred speech, sudden trouble seeing", "Stroke");
ranks("excess body fat, weight gain, loud snoring, shortness of breath, joint pain", "Obesity");
ranks("burning stomach pain, heartburn, bloating, nausea, black tarry stool", "Peptic ulcer");
ranks("intense itching worse at night, blisters between fingers, rash", "Scabies");
ranks("ring shaped red scaly patch, itching", "Ringworm (fungal skin infection)");
ranks("irregular periods, excess facial hair, acne, weight gain, difficulty getting pregnant", "Polycystic ovary syndrome (PCOS)");
test("Female-only conditions are removed for men", () => { const r = engine.analyze("pelvic pain and lower belly pain", { sex: "male" }); assert.ok(!r.candidates.some(c => ["D004", "D145", "D234", "D266", "D405"].includes(c.disease.id))); });
test("Never more than 5 possibilities", () => assert.ok(engine.analyze("fever cough headache vomiting diarrhea rash").candidates.length <= 5));
test("Uncertainty is reported for one symptom", () => assert.equal(engine.analyze("headache").certainty, "verylow"));

console.log("Safety rules");
test("Fever blocks ibuprofen (dengue risk)", () => { const r = engine.analyze("fever and body pain"); assert.ok(!r.otc.items.some(i => i.name === "ibuprofen")); assert.ok(r.otc.blocked.includes("nsaid")); });
test("Burning stomach pain / peptic ulcer blocks NSAIDs", () => { const r = engine.analyze("burning stomach pain, bloating, nausea, headache"); assert.ok(!r.otc.items.some(i => i.name === "ibuprofen")); assert.ok(r.otc.blocked.includes("nsaidStomach")); });
test("Pregnancy: ask a doctor first, only low-risk items", () => { const r = engine.analyze("headache and runny nose", { pregnant: true, sex: "female", age: 27 }); assert.ok(r.otc.askFirst); assert.ok(r.otc.items.every(i => i.safeForAll)); });
test("Child: ask first and see a pediatrician", () => { const r = engine.analyze("fever and cough", { age: 4 }); assert.ok(r.otc.askFirst); assert.equal(r.doctor.specialist, "Pediatrician"); });
test("Older person: ask first", () => assert.ok(engine.analyze("joint pain", { age: 70 }).otc.askFirst));
test("Chronic illness: ask first", () => assert.ok(engine.analyze("headache", { conditions: "kidney disease" }).otc.askFirst));
test("No honey for a baby", () => assert.ok(!engine.analyze("cough", { age: 0.5 }).otc.items.some(i => i.name === "honey")));
test("Allergy removes paracetamol", () => assert.ok(!engine.analyze("headache", { age: 30, allergies: "paracetamol" }).otc.items.some(i => i.name === "paracetamol")));
test("OTC list never contains antibiotics, steroids or sedatives", () => {
  const all = K.OTC.flatMap(g => g.items.map(i => i.name + " " + JSON.stringify(I18N.OTC_TEXT[i.name] || {}))).join(" ").toLowerCase();
  for (const bad of ["antibiotic", "amoxicillin", "steroid", "prednis", "hydrocortisone", "diazepam", "sleeping", "sedative"]) assert.ok(!all.includes(bad), bad);
});
test("Emergency always means 'now'", () => assert.equal(engine.analyze("chest pain").doctor.level, "now"));
test("Self-care only for mild self-limiting illness", () => { assert.equal(engine.analyze("runny nose and sneezing, mild").doctor.level, "selfcare"); assert.notEqual(engine.analyze("heavy periods, tired and pale").doctor.level, "selfcare"); });
test("Fever for 3+ days -> see a doctor within 24 hours", () => assert.equal(engine.analyze("bukhar 4 din se, sar dard").doctor.level, "24h"));

console.log("Data completeness");
test("All 104 diseases have care, tests, warnings and treatment types", () => { assert.equal(data.diseases.length, 104); for (const d of data.diseases) { assert.ok(d.care && d.howChecked && d.warning, d.name); assert.ok(K.TREATMENT_TYPES[d.id], "treatment " + d.name); } });
test("Every OTC item and warning has text", () => { for (const g of K.OTC) for (const i of g.items) { assert.ok(I18N.OTC_TEXT[i.name], i.name); for (const w of i.warn) assert.ok(I18N.WARN_TEXT[w], w); } });
test("Every emergency message exists in English, Urdu and Roman Urdu", () => {
  const keys = [...K.EMERGENCY.map(e => e.key), "meningitis", "pregnancy", "infantFever", "veryHighFever", "headInjury", "abdomen"];
  for (const lang of ["en", "ur", "ro"]) for (const k of keys) assert.ok(I18N.STR[lang]["em_" + k], lang + " em_" + k);
});
test("Doctor finder returns doctors", () => { const r = engine.findDoctors("General Physician", "Lahore", 5); assert.ok(r.total > 0 && r.list.length <= 5); });
test("Every concept links to the data set (except self-harm)", () => { for (const c of Object.values(engine.conceptById)) if (c.id !== "selfharm") assert.ok(c.diseaseIds.size > 0, c.id); });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
