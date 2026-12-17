import pandas as pd, sqlite3, shutil, os
SRC = "/mnt/user-data/outputs/unified_data/"; OUT = "/mnt/user-data/outputs/common_data/"
dz = pd.read_csv(SRC+"diseases.csv"); sy = pd.read_csv(SRC+"symptoms.csv")
lk = pd.read_csv(SRC+"disease_symptoms.csv")
mtr = pd.read_csv(SRC+"model_train.csv"); mte = pd.read_csv(SRC+"model_test.csv")

# Tier 1: everyday and seasonal illnesses. Tier 2: other common conditions
# (infections common in Pakistan, long term and lifestyle illnesses, common women's, mental, eye and stomach problems).
T1 = ["Common cold","Flu","Coronavirus","Acute bronchitis","Asthma","Allergic rhinitis","Allergic conjunctivitis",
      "Conjunctivitis or pink eye","Ear infection","Laryngitis","Bacterial gastroenteritis","Gastritis","Dehydration",
      "Cystitis - acute","Acne","Hives","Atopic dermatitis","Anemia","Insomnia","Hemorrhoids","Canker sore",
      "Gingivitis","Allergic reactions"]
T2 = ["Dengue fever","Malaria","Hepatitis","Chikungunya virus","Cholera","Measles","Chickenpox","Diabetes",
      "Chronic obstructive pulmonary disease","Heart attack","Arrhythmias","Atrial fibrillation and atrial flutter",
      "Chronic kidney disease","Cirrhosis","Jaundice","Kidney stones","Gallstones","Generalized anxiety disorder",
      "Bipolar disorder","Attention deficit hyperactivity disorder","Autism spectrum disorder","Anorexia",
      "Binge eating disorder","Arthritis","Gout","Hyperthyroidism","Chronic thyroiditis (Hashimoto disease)",
      "Low blood pressure","Low blood sugar","Impetigo","Cellulitis","Herniated(slipped) disk","Carpal tunnel syndrome",
      "Cervical spondylosis","Colitis","Crohn disease","Celiac disease – sprue","Diverticulitis","Esophagitis",
      "Fecal impaction","Hernia","Hiatal hernia","Appendicitis","Enlarged prostate","Endometriosis",
      "Abnormal uterine bleeding (AUB)","Fibrocystic breasts","Breast cancer","Colorectal cancer","Cervical cancer",
      "Epilepsy","Benign positional vertigo","Concussion","Cataract - adult","Glaucoma","Farsightedness",
      "Keratosis pilaris","Epidermoid cyst","Herpes - oral","Bunions","Deep vein thrombosis","Anaphylaxis",
      "Dementia","HIV/AIDS","Chlamydia","Gonorrhea","Genital herpes"]
key = lambda s: s.replace("\u2013","-").replace(" ","").lower()
have = {key(x): x for x in dz.disease}
miss = [x for x in T1+T2 if key(x) not in have]
print("names not found in data:", miss)
tier = {have[key(x)]: 1 for x in T1 if key(x) in have}; tier.update({have[key(x)]: 2 for x in T2 if key(x) in have})

cd = dz[dz.disease.isin(tier)].copy()
cd["commonness_tier"] = cd.disease.map(tier)
cd = cd.sort_values(["commonness_tier","disease"]).reset_index(drop=True)
cd = cd[["disease_id","disease","commonness_tier","category_draft","symptom_count","in_train","in_test"]]

cl = lk[lk.disease_id.isin(cd.disease_id)].copy()
cs = sy[sy.symptom_id.isin(cl.symptom_id)].copy()
cs["common_disease_count"] = cs.symptom_id.map(cl.groupby("symptom_id").size())
cs = cs.drop(columns=["disease_count"]).sort_values(["common_disease_count","symptom"], ascending=[False,True]).reset_index(drop=True)
cs.insert(0, "symptom_rank", range(1, len(cs)+1))
cd["symptom_count"] = cd.disease_id.map(cl.groupby("disease_id").size()).fillna(0).astype(int)

name_by_sid = dict(zip(sy.symptom_id, sy.symptom)); sid_by_name = {v:k for k,v in name_by_sid.items()}
def sub(m):
    m = m[m.disease_id.isin(cd.disease_id)]
    cols = [c for c in cs.symptom if c in m.columns]
    return m[["disease_id","disease"]+cols].reset_index(drop=True)
ctr, cte = sub(mtr), sub(mte)

cd.to_csv(OUT+"common_diseases.csv", index=False)
cs.to_csv(OUT+"common_symptoms.csv", index=False)
cl.to_csv(OUT+"common_disease_symptoms.csv", index=False)
ctr.to_csv(OUT+"common_model_train.csv", index=False); cte.to_csv(OUT+"common_model_test.csv", index=False)
for f in ["doctors_clean.csv","doctor_specialties.csv","specialties.csv","cities.csv","category_specialty_map.csv"]:
    shutil.copy(SRC+f, OUT+f)
if os.path.exists(OUT+"common_project.db"): os.remove(OUT+"common_project.db")
con = sqlite3.connect(OUT+"common_project.db")
for n, df in [("common_diseases",cd),("common_symptoms",cs),("common_disease_symptoms",cl)]: df.to_sql(n, con, index=False)
for n, f in [("doctors","doctors_clean.csv"),("doctor_specialties","doctor_specialties.csv"),("specialties","specialties.csv"),("category_specialty_map","category_specialty_map.csv")]:
    pd.read_csv(OUT+f).to_sql(n, con, index=False)
con.close()

print("common diseases:", len(cd), "| tier1:", (cd.commonness_tier==1).sum(), "| tier2:", (cd.commonness_tier==2).sum())
print("common symptoms:", len(cs), "of", len(sy))
print("train", ctr.shape, "test", cte.shape, "| links:", len(cl))
print("diseases per category:"); print(cd.category_draft.value_counts().to_string())
print("top 15 symptoms (most shared):"); print(cs.head(15)[["symptom_rank","symptom","common_disease_count"]].to_string(index=False))
print("diseases with fewest symptoms:"); print(cd.nsmallest(5,"symptom_count")[["disease","symptom_count"]].to_string(index=False))
# which commonly expected conditions are absent from the source
for x in ["Typhoid","Pneumonia","Tuberculosis","High blood pressure","Hypertension","Migraine","Depression","Sinusitis","Stroke","Urinary tract infection","Tonsillitis","Obesity"]:
    print(x, "->", [d for d in dz.disease if x.lower() in d.lower()][:3])
print("last disease in alphabet:", dz.disease.iloc[-1])
