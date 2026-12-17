# Common conditions data set

This is a smaller, cleaner version of the unified data. It keeps only 90 common conditions out of the 391 in the source, and only the symptoms linked to them.

## Files

| File | What it holds |
|---|---|
| common_diseases.csv | 90 diseases with commonness_tier (1 or 2), category_draft, and symptom_count |
| common_symptoms.csv | 579 symptoms, ranked by how many common diseases share them (symptom_rank) |
| common_disease_symptoms.csv | Which symptom belongs to which disease |
| common_model_train.csv, common_model_test.csv | 0/1 matrices for the 90 diseases and 579 symptoms |
| doctors_clean.csv, doctor_specialties.csv, specialties.csv, cities.csv | Same doctor tables as the unified data |
| category_specialty_map.csv | Draft link from symptom category to doctor specialty |
| care_guidance.csv | For each of the 90 diseases: urgency, general care tips, warning signs, and suggested doctor types |
| diagnosis_info.csv | For each disease: how doctors usually check for it (exams and tests) and what they may ask |
| prescription_template.csv | One blank row per disease with the fields a doctor fills in. The app never fills it |
| common_project.db | The main tables in one SQLite file, including care_guidance and prescription_template |
| build_common_data.py | The script that made this folder |

## Tiers

- Tier 1 (23 diseases): everyday and seasonal illnesses such as common cold, flu, asthma, gastritis, ear infection, acne, and UTI (cystitis).
- Tier 2 (67 diseases): other common conditions, such as dengue, malaria, hepatitis, diabetes, heart problems, thyroid problems, and common women's, eye, stomach, and mental health conditions.

## How the list was chosen

I picked the diseases by hand from the 391 available, using general knowledge of everyday illnesses and common health problems in Pakistan. It is a judgement, not a calculation, so please review it with your instructor or a doctor.

## Important limits

- The source data only contains diseases from A to M (it ends at "Meniere disease"). Several very common conditions are not in it at all, for example typhoid, tuberculosis (only a rare form is present), high blood pressure, migraine, depression, sinusitis, tonsillitis, stroke, and obesity.
- The symptom names are long MedlinePlus phrases, not short words.
- category_draft comes from keyword rules and has not been reviewed by a doctor.
- This data is for information only. The app must not diagnose.

## Care guidance and prescription template

- care_guidance.csv has no medicine names and no doses on purpose. urgency is Emergency (get help now), Urgent (see a doctor as soon as you can), or Routine (book a normal visit, but go earlier if a warning sign appears).
- suggested_doctor_types uses the same names as specialties.csv, and the first one is primary_doctor_type. The Neurologist type has 0 doctors in the doctor file.
- The text was written by me for this project. It is a draft. The status column says "draft, needs doctor review", and reviewed_by and review_date are empty until a doctor or your instructor checks each row. Do not show a row to patients before that.
- prescription_template.csv is blank by design. In the app, a licensed doctor types the medicine, strength, form, dose, times per day, timing, days, and instructions for each patient. A real prescription belongs to one patient, not to one disease, so the template only holds the field names linked to the disease IDs.

## Diagnosis information

- diagnosis_info.csv explains how doctors usually check for each condition, in plain words. It does not let the app diagnose anyone. The app must never use it to tell a user "you have" a disease.
- Show it to patients as "What to expect at the doctor", next to the doctor type and warning signs from care_guidance.csv.
- Like the care guidance, it is a draft written for this project. Every row says "draft, needs doctor review", and reviewed_by and review_date are empty until a doctor or your instructor checks it.
- For emergencies (heart attack, appendicitis, anaphylaxis) the text says to get emergency help first, because the tests happen after.

## CareBrief Web App

An offline web app built on this dataset is in `app/`.

### How to run
1. Open `app/index.html` directly in any browser (Chrome, Edge, Firefox), or run `node tools/serve.mjs` and visit `http://localhost:3000`. No internet connection is needed.
2. Type symptoms in your own words (English, Roman Urdu, Urdu script, or mixed). Everyday terms and spelling mistakes are handled automatically.
3. Review the 6-part report: your symptoms, possible causes (High/Medium/Low), how doctors diagnose each one, care and prescription guidance (including a blank doctor-only prescription form), which doctor to see (with city search from `doctors_clean.csv`), and warning signs.

### Rebuilding data & running tests
If you update any CSV file in this folder, rebuild the browser data bundle and run the automated test suite with Node.js:

```powershell
node tools/build-data.mjs
node tests/run-tests.mjs
```

### App files
| Path | Purpose |
|---|---|
| `app/index.html` | Main web page |
| `app/css/styles.css` | Layout, RTL Urdu support, print/PDF styling |
| `app/data/app-data.js` | Generated browser bundle of the 104 diseases, 614 symptoms, and 1,564 doctors from `project(2).db` |
| `app/js/knowledge.js` | Everyday symptom synonyms (English, Roman Urdu, Urdu), emergency rules, OTC safety rules, and doctor-prescribed treatment summaries |
| `app/js/engine.js` | Symptom extraction, typo tolerance, negation handling, demographic adjustments, likelihood ranking, and urgency logic |
| `app/js/i18n.js` | English, Urdu, and Roman Urdu UI text |
| `app/js/ui.js` | Interactive UI, prescription template, and city/specialty doctor finder |
| `tools/build-data.mjs` | Converts `project(2).db` and `cities.csv` into `app/data/app-data.js` |
| `tests/run-tests.mjs` | 79 automated unit tests covering language understanding, emergencies, ranking, and safety rules |
