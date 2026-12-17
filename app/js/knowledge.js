// Hand-written knowledge used by the engine. Status: draft, needs doctor review.
// 1. CONCEPTS: everyday words (English, Roman Urdu, Urdu) -> symptom names in the data set.
// 2. EMERGENCY rules, 3. OTC guidance (no doses), 4. treatment types a doctor may consider.
(function (root) {
  "use strict";

  // c(id, English label, Urdu label, Roman Urdu label, phrases people use, regex on data-set symptom names, regex to exclude)
  const CONCEPTS = [];
  function c(id, en, ur, ro, say, sym, not) { CONCEPTS.push({ id, label: { en, ur, ro }, say, sym, not }); }

  // ---- General body ----
  c("fever", "Fever", "بخار", "Bukhar", ["fever", "feverish", "high temperature", "temperature", "fevr", "feaver", "fiver", "bukhar", "bukhaar", "bokhar", "bhukar", "taap", "hararat", "بخار", "حرارت", "تیز بخار"], /\bfever\b/, /signs of uti|typically during fever/);
  c("stepwise_fever", "Prolonged rising fever", "مسلسل بڑھتا تیز بخار", "Lagatar barhta tez bukhar", ["rising fever", "stepwise fever", "fever rising", "prolonged high fever", "bukhar roz barh", "lagatar tez bukhar", "لگاتار تیز بخار"], /prolonged high fever that rises/);
  c("chills", "Chills or shivering", "کپکپی", "Kapkapi / sardi lagna", ["chills", "chill", "shivering", "shivers", "shaking with cold", "rigors", "kapkapi", "kap kapi", "thand lag", "sardi lag", "کپکپی", "ٹھنڈ لگ"], /chills|chills and shaking/);
  c("sweating", "Sweating", "پسینہ", "Paseena", ["sweating", "sweats", "sweaty", "night sweats", "paseena", "pasina", "pasena", "پسینہ"], /sweat/);
  c("cyclicfever", "Fever that comes and goes", "بخار آتا جاتا ہے", "Bukhar aata jata hai", ["comes and goes", "come and go", "on and off", "off and on", "every other day", "every second day", "fever returns", "aata jata", "ata jata", "aa jata hai phir utar", "baari ka bukhar", "آتا جاتا", "باری کا بخار"], /fever and chills that come and go/);
  c("fatigue", "Tiredness or weakness", "تھکاوٹ یا کمزوری", "Thakan / kamzori", ["tired", "tiredness", "fatigue", "fatigued", "weakness", "weak", "exhausted", "no energy", "low energy", "lethargic", "lazy feeling", "thakan", "thakawat", "thakaawat", "kamzori", "kamzoori", "kamzor", "susti", "nidhal", "تھکاوٹ", "تھکن", "کمزوری", "سستی"], /fatigue|tired|^weakness$|lethargy|sluggishness|malaise|feeling weak/);
  c("bodyache", "Body or muscle aches", "بدن درد", "Badan dard", ["body ache", "body aches", "body pain", "bodyache", "muscle pain", "muscle ache", "muscle aches", "myalgia", "aching all over", "badan dard", "badan mein dard", "badan toot", "jism dard", "jism mein dard", "jisam dard", "بدن درد", "جسم درد", "جسم میں درد", "بدن ٹوٹ"], /body aches|muscle pain|muscle aches/);
  c("jointpain", "Joint pain or swelling", "جوڑوں کا درد", "Jorron ka dard", ["joint pain", "joints pain", "joint ache", "joints ache", "painful joints", "swollen joint", "knee pain", "jodon mein dard", "jorron mein dard", "joron mein dard", "joron ka dard", "jor dard", "ghutno mein dard", "ghutne mein dard", "جوڑوں کا درد", "جوڑوں میں درد", "گھٹنوں میں درد"], /joint/);
  c("bonepain", "Bone pain", "ہڈیوں میں درد", "Haddiyon mein dard", ["bone pain", "bones hurt", "haddiyon mein dard", "haddi dard", "ہڈیوں میں درد"], /bone pain/);
  c("weightloss", "Weight loss", "وزن کم ہونا", "Wazan kam hona", ["weight loss", "losing weight", "lost weight", "weight is going down", "wazan kam", "wazan ghat", "wazan gir", "وزن کم", "وزن گر"], /weight loss/);
  c("weightgain", "Weight gain", "وزن بڑھنا", "Wazan barhna", ["weight gain", "gaining weight", "gained weight", "wazan barh", "wazan zyada ho", "وزن بڑھ"], /weight gain/);
  c("obesity_fat", "Excess weight or belly fat", "موٹاپا / پیٹ کا بڑھنا", "Motapa / pait barhna", ["obese", "obesity", "overweight", "belly fat", "excess body fat", "fat around waist", "motapa", "motaapa", "موٹاپا"], /excess body fat/);
  c("thirst", "Excessive thirst", "بہت پیاس", "Bohat pyaas", ["thirsty", "excessive thirst", "always thirsty", "very thirsty", "pyaas", "pyas", "پیاس"], /thirst/);
  c("hunger", "Always hungry", "بہت بھوک", "Bohat bhook", ["always hungry", "excessive hunger", "very hungry", "bhook zyada", "bohat bhook", "بہت بھوک"], /^hunger$|increased appetite/);
  c("pale", "Pale skin", "پیلا پن", "Rang peela / zard", ["pale", "pale skin", "paleness", "pallor", "rang peela", "rang zard", "zard", "زرد", "رنگ پیلا"], /\bpale\b|paleness|pallor/, /vaginal discharge|stool abnormalities/);
  c("dehydrated", "Dry mouth or signs of dehydration", "منہ خشک / پانی کی کمی", "Munh khushk / pani ki kami", ["dry mouth", "dehydrated", "dehydration", "sunken eyes", "no tears", "munh khushk", "munh sookh", "pani ki kami", "منہ خشک", "پانی کی کمی"], /dry mouth|dry or sticky mouth|sunken eyes|lack of tears|^dehydration$/);
  c("heatintol", "Cannot tolerate heat", "گرمی برداشت نہیں", "Garmi bardasht nahi", ["heat intolerance", "cannot tolerate heat", "can't tolerate heat", "feel hot all the time", "garmi bardasht nahi", "garmi zyada lagti"], /heat intolerance/);
  c("coldintol", "Always feeling cold", "سردی زیادہ لگنا", "Sardi zyada lagna", ["always cold", "feel cold all the time", "cold intolerance", "sardi zyada lagti", "thand zyada lagti"], /intolerance to cold/);
  c("swellinglegs", "Swollen feet or legs", "پاؤں یا ٹانگوں پر سوجن", "Pairon mein soojan", ["swollen feet", "swollen legs", "swollen ankles", "leg swelling", "feet swelling", "ankle swelling", "edema", "pairon mein soojan", "paon mein soojan", "taangon mein soojan", "soojan", "sujan", "پاؤں میں سوجن", "سوجن"], /swelling of (legs|feet|arms|hands)|edema|swelling due to the body keeping/);
  c("swollenglands", "Swollen glands or lumps in neck/armpit", "گلٹیاں", "Gilti / ghadood", ["swollen glands", "swollen lymph nodes", "lymph nodes", "lump in neck", "lumps in neck", "gland swelling", "gilti", "giltiyan", "گلٹی", "گلٹیاں"], /lymph nodes|swollen glands/);

  // ---- Head, brain, mood ----
  c("headache", "Headache", "سر درد", "Sar dard", ["headache", "head ache", "headach", "hedache", "head pain", "head is paining", "sir dard", "sar dard", "sir mein dard", "sar mein dard", "sar me dard", "sir me dard", "sar phat", "سر درد", "سر میں درد"], /headache/, /before the headache/);
  c("one_sided_headache", "One-sided throbbing headache", "آدھے سر کا درد", "Aadhe sar ka dard", ["one sided headache", "headache on one side", "half head pain", "migraine", "aadhe sar ka dard", "adhe sar dard", "آدھے سر کا درد", "آدھے سر میں درد"], /headache on one side|seem like a migraine|throbbing headache/);
  c("thunderclap", "Sudden severe headache", "اچانک شدید سر درد", "Achanak shadeed sar dard", ["sudden severe headache", "worst headache", "thunderclap headache", "achanak tez sar dard"], /sudden severe headache/);
  c("aura", "Flashing lights or zigzag lines before headache", "سر درد سے پہلے روشنی کی لکیریں", "Sar dard se pehle chamak", ["flashing lights", "zigzag lines", "visual aura", "aura before headache", "chamakte nuqte"], /flashing lights or zigzag lines/);
  c("behindeyes", "Pain behind the eyes", "آنکھوں کے پیچھے درد", "Aankhon ke peeche dard", ["pain behind eyes", "pain behind the eyes", "behind my eyes", "aankhon ke peeche dard", "آنکھوں کے پیچھے درد"], /behind the eyes/);
  c("facial_pain", "Pain or pressure around eyes, nose and cheeks", "چہرے اور ناک کے گرد درد یا دباؤ", "Chehre / naak ke aas paas dard", ["facial pain", "face pain", "sinus pain", "pain around eyes and nose", "pain around cheeks", "chehre mein dard", "naak ke paas dard"], /pain or pressure in the face|headache between the eyes/);
  c("dizziness", "Dizziness or spinning", "چکر", "Chakkar", ["dizzy", "dizziness", "dizzyness", "lightheaded", "light headed", "vertigo", "spinning", "room spinning", "loss of balance", "chakkar", "chakar", "chakker", "sar ghoom", "چکر", "سر گھوم"], /dizz|lightheaded|spinning|vertigo|loss of balance/);
  c("fainting", "Fainting or passing out", "بے ہوشی", "Behoshi", ["faint", "fainted", "fainting", "passed out", "pass out", "blackout", "blacked out", "unconscious", "collapsed", "behosh", "behoshi", "be hosh", "بے ہوش", "بیہوش", "بے ہوشی"], /fainting|unconscious|coma/);
  c("confusion", "Confusion or very drowsy", "الجھن / غنودگی", "Confusion / ghunoodgi", ["confused", "confusion", "disoriented", "not making sense", "hard to wake", "not responding", "unresponsive", "hosh mein nahi", "bat samajh nahi", "الجھن"], /confus|stupor|drowsy, hard to wake/);
  c("seizure", "Seizure or fits", "دورہ / مرگی", "Dora / jhatke", ["seizure", "seizures", "having fits", "fits aa", "fits aate", "fit aaya", "convulsion", "convulsions", "jhatke", "mirgi", "dora pada", "dora para", "مرگی", "جھٹکے", "دورہ"], /seizure|convulsion|violent shaking|staring spells/);
  c("stroke", "Face drooping, arm/leg weakness or slurred speech", "چہرہ ٹیڑھا، بازو یا ٹانگ کی کمزوری یا زبان لڑکھڑانا", "Chehra tedha / ek taraf kamzori", ["face drooping", "face droop", "drooping face", "face is crooked", "one side weak", "one side of body", "one sided weakness", "weakness on one side", "arm weakness", "leg weakness", "slurred speech", "speech slurred", "can't speak properly", "cannot speak properly", "munh tedha", "chehra tedha", "zaban larkhara", "lakwa", "falij", "فالج", "لقوہ", "چہرہ ٹیڑھا"], /weakness of the face|slurred speech|weakness of an arm or leg/);
  c("numbness", "Numbness or tingling", "سن ہونا یا جھنجھناہٹ", "Sunn hona / jhunjhuni", ["numbness", "numb", "tingling", "pins and needles", "sunn", "sun ho", "jhunjhuni", "jhunjhunahat", "سن ہو", "جھنجھناہٹ"], /numb|tingling/, /near the lips/);
  c("tremor", "Shaking hands or trembling", "ہاتھ کانپنا", "Haath kaanpna", ["tremor", "shaking hands", "hands shake", "trembling", "shaky", "haath kaanp", "hath kanp", "ہاتھ کانپ"], /tremor|trembling/);
  c("sleep", "Trouble sleeping", "نیند نہ آنا", "Neend na aana", ["can't sleep", "cannot sleep", "insomnia", "trouble sleeping", "sleepless", "no sleep", "waking up at night", "neend nahi", "neend na aana", "neend nahi aati", "نیند نہیں", "نیند نہ آنا"], /difficulty sleeping|falling asleep|staying asleep|waking up|sleep problems|change in sleep patterns|sleep abnormalities|not feeling refreshed/);
  c("sleepy", "Very sleepy during the day", "دن میں بہت نیند", "Din mein neend", ["sleepy", "sleepiness", "drowsy", "drowsiness", "falling asleep during the day", "neend aati rehti", "ungh", "غنودگی"], /sleepiness|falling asleep during the day|drowsiness/);
  c("anxiety", "Anxiety or nervousness", "گھبراہٹ", "Ghabrahat", ["anxiety", "anxious", "nervous", "panic", "worried all the time", "worry a lot", "restless", "restlessness", "ghabrahat", "ghabrahat", "bechaini", "be chaini", "pareshani", "گھبراہٹ", "بے چینی", "پریشانی"], /anxi|nervous|restlessness|doom/);
  c("lowmood", "Low mood or loss of interest", "اداسی یا دل نہ لگنا", "Udaasi / dil na lagna", ["sad", "sadness", "depressed", "depression", "hopeless", "low mood", "no interest", "lost interest", "crying", "udaas", "udas", "udaasi", "dil nahi lagta", "اداس", "اداسی"], /sad or hopeless|losing interest|flat mood|depressed/);
  c("guilt", "Feeling worthless or guilty", "خود کو بیکار یا مجرم سمجھنا", "Khud ko bekaar samajhna", ["worthless", "guilty", "feeling worthless", "feeling guilty", "bekaar mehsoos"], /worthless or guilty/);
  c("irritable", "Irritability or anger", "چڑچڑاپن", "Chirchirapan", ["irritable", "irritability", "angry", "short temper", "temper", "chirchira", "ghussa", "chirchirapan", "چڑچڑا", "غصہ"], /irritab|temper|agitation/);
  c("memory", "Memory problems", "بھولنا", "Bhoolna", ["memory loss", "forgetful", "forgetting", "forgets", "poor memory", "bhool jata", "bhool jati", "bhoolna", "بھول"], /memory|forget|misplacing|lost on familiar/);
  c("focus", "Poor concentration", "توجہ نہ دے پانا", "Dhyan na lagna", ["can't concentrate", "cannot concentrate", "poor concentration", "poor focus", "attention problem", "short attention", "easily distracted", "dhyan nahi lagta", "توجہ"], /concentrat|attention|focusing|distracted/);
  c("hyperactive", "Hyperactive or impulsive (child)", "حد سے زیادہ متحرک", "Bohat shararti / hyperactive", ["hyperactive", "can't sit still", "cannot sit still", "fidgety", "fidgets", "impulsive", "always on the go", "talks too much", "interrupts"], /fidgets|on the go|leaves their seat|runs about|talks all the time|interrupts|awaiting their turn|playing or working quietly|blurts/);
  c("autismsigns", "Speech delay, poor eye contact or repetitive behaviour (child)", "بولنے میں تاخیر یا نظر نہ ملانا", "Bolne mein der / nazar na milana", ["speech delay", "not talking", "does not talk", "doesn't talk", "late talking", "no eye contact", "avoids eye contact", "doesn't respond to name", "repetitive behaviour", "repetitive behavior", "lines up toys", "flapping hands"], /eye contact|language slowly|repeat|routines|gestures instead|pretend|alone rather|make friends|point to show|imitate|ritualistic/);
  c("mania", "Racing thoughts or very high energy", "بہت زیادہ توانائی", "Bohat zyada energy", ["racing thoughts", "very high energy", "no need for sleep", "feel on top of the world", "reckless", "talking very fast"], /racing thoughts|little need for sleep|reckless|excess involvement|rapid speech|poor judgment/);
  c("eatingissue", "Eating problems (binge eating or not eating)", "کھانے کے مسائل", "Khane ke masail", ["binge eating", "overeating", "eat too much", "can't stop eating", "not eating", "fear of gaining weight", "afraid of getting fat", "make myself vomit"], /^eats |keeps eating|overeating|after eating so much|instead of eating|refusing to eat|weight at what|fear of gaining|body image|exercising all the time|right after meals|pills to make/);
  c("headinjury", "Head injury", "سر پر چوٹ", "Sar par chot", ["head injury", "hit my head", "hit his head", "hit her head", "fell on head", "head trauma", "sar par chot", "sar pe chot", "سر پر چوٹ"], /injury/);

  // ---- Eyes, ears, nose, throat, mouth ----
  c("cough", "Cough", "کھانسی", "Khansi", ["cough", "coughing", "coughs", "cof", "coff", "kof", "caugh", "khansi", "khaansi", "khasi", "khaasi", "کھانسی"], /cough/, /worse when|made worse by|pain may be worse|coughing up blood|contains pus or blood|more than 3 weeks/);
  c("chronic_cough", "Cough lasting more than 3 weeks", "تین ہفتے سے زیادہ کھانسی", "3 hafte se zyada khansi", ["cough for 3 weeks", "cough for weeks", "cough for a month", "chronic cough", "cough lasting more than 3 weeks", "3 hafte se khansi", "mahine se khansi", "تین ہفتے سے کھانسی"], /cough lasting more than 3 weeks/);
  c("phlegm", "Cough with mucus (phlegm)", "بلغم", "Balgham", ["phlegm", "mucus", "sputum", "wet cough", "productive cough", "balgham", "balgam", "بلغم"], /mucus|phlegm|sputum/, /leukorrhea/);
  c("drycough", "Dry cough", "خشک کھانسی", "Sookhi khansi", ["dry cough", "sookhi khansi", "sukhi khansi", "khushk khansi", "خشک کھانسی"], /dry cough/);
  c("coughblood", "Coughing up blood", "کھانسی میں خون", "Khansi mein khoon", ["coughing blood", "cough blood", "coughing up blood", "blood in cough", "blood in sputum", "khansi mein khoon", "khoon thook", "کھانسی میں خون"], /coughing up blood|contains pus or blood/);
  c("sorethroat", "Sore throat", "گلا خراب", "Gala kharab", ["sore throat", "throat pain", "throat ache", "painful throat", "throat infection", "scratchy throat", "throat is paining", "gala kharab", "gala kharaab", "gala dard", "gale mein dard", "gale me dard", "گلا خراب", "گلے میں درد"], /sore throat|throat pain|pain in throat|scratchy throat|pain in the throat/);
  c("tonsils", "Swollen tonsils with white patches", "ٹانسلز سوجے ہوئے / سفید دھبے", "Tonsils sooje hue", ["tonsils", "swollen tonsils", "tonsillitis", "white patches on tonsils", "white spots in throat", "tonsils sooj", "gale mein safed daane", "ٹانسلز"], /swollen tonsils/);
  c("runnynose", "Runny nose", "ناک بہنا / نزلہ", "Naak behna / nazla", ["runny nose", "running nose", "nose running", "nose is running", "watery nose", "naak beh", "nak beh", "nazla", "zukam", "zukaam", "zukham", "نزلہ", "زکام", "ناک بہ"], /runny nose|drainage from nose/);
  c("thick_nasal", "Thick yellow or green nasal discharge", "گاڑھا پیلا یا سبز نزلہ", "Garha peela / sabz nazla", ["thick nasal discharge", "yellow mucus", "green mucus", "thick yellow", "thick green", "garha nazla", "peela nazla"], /thick yellow or green nasal/);
  c("blockednose", "Blocked nose", "ناک بند", "Naak band", ["blocked nose", "stuffy nose", "nasal congestion", "nose blocked", "congestion", "naak band", "nak band", "ناک بند"], /nasal congestion/);
  c("sneezing", "Sneezing", "چھینکیں", "Chheenkein", ["sneeze", "sneezing", "sneezes", "sneezng", "cheenk", "chheenk", "cheenkein", "chheenkain", "چھینک"], /^sneezing/);
  c("smelltaste", "Loss of smell or taste", "خوشبو یا ذائقہ ختم", "Khushboo / zaiqa khatam", ["loss of smell", "loss of taste", "can't smell", "cannot smell", "no taste", "khushboo nahi", "zaiqa nahi", "ذائقہ"], /sense of taste|problems with smell|loss of smell/);
  c("snoring", "Loud snoring", "زور سے خراٹے", "Tez kharrate", ["snoring", "loud snoring", "snore", "kharrate", "kharate", "خراٹے"], /loud snoring/);
  c("hoarse", "Hoarse voice", "آواز بیٹھنا", "Awaaz baith gayi", ["hoarse", "hoarseness", "lost my voice", "lost voice", "voice change", "voice gone", "awaaz baith", "awaz beth", "آواز بیٹھ"], /hoarseness/);
  c("swallowing", "Difficulty swallowing", "نگلنے میں مشکل", "Nigalne mein mushkil", ["difficulty swallowing", "hard to swallow", "painful swallowing", "pain when swallowing", "can't swallow", "nigalne mein mushkil", "nigalne mein dard", "نگلنے"], /swallow/);
  c("earpain", "Ear pain", "کان درد", "Kaan dard", ["ear pain", "earache", "ear ache", "ear is paining", "pain in ear", "kaan dard", "kaan mein dard", "kan dard", "کان درد", "کان میں درد"], /ear pain|ear discomfort|pain deep inside the ear/);
  c("eardischarge", "Fluid or pus from the ear", "کان بہنا", "Kaan behna", ["ear discharge", "pus from ear", "fluid from ear", "ear leaking", "kaan beh", "kaan se pani", "کان بہ"], /drainage.*ear|ear discharge/);
  c("hearing", "Hearing loss or blocked ear", "کم سنائی دینا", "Kam sunai dena", ["hearing loss", "can't hear", "cannot hear", "ear blocked", "blocked ear", "kam sunai", "کم سنائی"], /hearing loss|fullness or stuffiness in the ears/);
  c("redeyes", "Red eyes", "آنکھیں لال", "Aankhen laal", ["red eyes", "red eye", "pink eye", "bloodshot", "eyes red", "aankhen laal", "ankhen lal", "aankh laal", "آنکھیں لال", "سرخ آنکھ"], /red eyes|bloodshot|^conjunctivitis$|widened blood vessels/);
  c("wateryeyes", "Watery eyes", "آنکھوں سے پانی", "Aankhon se pani", ["watery eyes", "eyes watering", "tearing", "teary eyes", "aankhon se pani", "ankhon se pani", "آنکھوں سے پانی"], /watery eyes|^tearing/);
  c("itchyeyes", "Itchy or burning eyes", "آنکھوں میں خارش یا جلن", "Aankhon mein kharish", ["itchy eyes", "burning eyes", "eyes itching", "eye itching", "gritty eyes", "aankhon mein kharish", "aankhon mein jalan", "آنکھوں میں خارش", "آنکھوں میں جلن"], /itching or burning eyes|gritty feeling/);
  c("eyedischarge", "Sticky eye discharge", "آنکھ سے گید", "Aankh se geed", ["eye discharge", "sticky eyes", "crusty eyes", "pus in eye", "geed", "keechar", "گید"], /eye discharge|crusts that form on the eyelid/);
  c("vision", "Blurred or reduced vision", "نظر دھندلی", "Nazar dhundli", ["blurred vision", "blurry vision", "blurry eyes", "vision problem", "can't see clearly", "cannot see clearly", "poor eyesight", "halos", "nazar dhundli", "dhundla dikh", "kam nazar", "نظر دھندلی", "دھندلا"], /blurred vision|blurring of vision|cloudy, fuzzy|vision problems|halos|glare|seeing at night|loss of vision|double vision/);
  c("sudden_vision", "Sudden trouble seeing in one or both eyes", "اچانک نظر خراب ہونا", "Achanak nazar kam hona", ["sudden vision loss", "sudden trouble seeing", "suddenly can't see", "achanak nazar"], /sudden trouble seeing/);
  c("eyepain", "Eye pain", "آنکھ میں درد", "Aankh mein dard", ["eye pain", "painful eye", "eyes hurt", "aankh mein dard", "aankhon mein dard", "آنکھ میں درد"], /eye pain/);
  c("lightsens", "Sensitive to light or sound", "روشنی یا آواز سے تکلیف", "Roshni se takleef", ["sensitive to light", "light sensitivity", "photophobia", "light hurts my eyes", "sensitive to sound", "roshni se takleef", "روشنی"], /light sensitivity|flashing lights|sensitive to glare|sensitivity to light/);
  c("mouthulcer", "Mouth ulcers or sores", "منہ میں چھالے", "Munh mein chaale", ["mouth ulcer", "mouth ulcers", "mouth sore", "mouth sores", "canker sore", "ulcer in mouth", "munh mein chaale", "muh mein chale", "منہ میں چھالے", "منہ کے چھالے"], /mouth sores|ulcers in the mouth|mouth and throat ulcers|sores on the inner surface|sores developed/);
  c("gums", "Gum bleeding or swelling", "مسوڑھوں سے خون", "Masoorhon se khoon", ["bleeding gums", "swollen gums", "gum pain", "gums bleed", "masoorhe", "masoron se khoon", "مسوڑھ"], /gums/);
  c("coldsore", "Sore or tingling on the lips", "ہونٹوں پر چھالے", "Honton par chaale", ["cold sore", "fever blister", "lip blister", "sore on lip", "honton par chaale", "hont par chala", "ہونٹ"], /lips or mouth area|around the mouth/);
  c("badbreath", "Bad breath", "منہ سے بدبو", "Munh se badboo", ["bad breath", "mouth smell", "smelly breath", "munh se badboo", "منہ سے بدبو"], /bad breath|breath odor/);
  c("facialswelling", "Swelling of the face, lips, tongue or throat", "چہرے، ہونٹوں یا زبان پر سوجن", "Chehre / honton par soojan", ["swollen face", "face swelling", "face is swollen", "swollen lips", "lips swelling", "swollen tongue", "tongue swelling", "throat swelling", "throat closing", "chehre par soojan", "chehra sooj", "hont sooj", "zaban sooj", "چہرے پر سوجن", "ہونٹ سوج", "زبان سوج"], /swelling of the face|swelling of tongue|enlarged tongue|swelling of eye/);
  c("bluelips", "Blue lips or face", "ہونٹ نیلے", "Hont neele", ["blue lips", "bluish lips", "lips turning blue", "lips are blue", "face turning blue", "hont neele", "ہونٹ نیلے"], /bluish color to the lips/);

  // ---- Chest, heart, breathing ----
  c("breathless", "Shortness of breath", "سانس پھولنا", "Saans phoolna", ["shortness of breath", "short of breath", "breathless", "breathlessness", "difficulty breathing", "difficulty in breathing", "hard to breathe", "can't breathe", "cannot breathe", "trouble breathing", "breathing problem", "breathing difficulty", "fast breathing", "rapid breathing", "saans phool", "saans lene mein", "sans lene me", "saans ki takleef", "saans nahi", "tez saans", "سانس پھول", "سانس لینے میں", "سانس کی تکلیف"], /shortness of breath|difficulty breathing|catching one|breathing difficulty|shallow breathing|rapid respiratory|abnormal breathing|fast breathing/);
  c("wheezing", "Wheezing", "سانس میں سیٹی", "Saans mein seeti", ["wheeze", "wheezing", "whistling chest", "whistling sound", "seeti", "سیٹی"], /wheez/);
  c("chestpain", "Chest pain or pressure", "سینے میں درد", "Seene mein dard", ["chest pain", "pain in chest", "pain in my chest", "chest pressure", "chest tightness", "tight chest", "chest discomfort", "heavy chest", "chest hurts", "seene mein dard", "seene me dard", "seena dard", "sine mein dard", "chhati mein dard", "سینے میں درد", "سینہ درد"], /chest pain|chest discomfort|chest tightness|on your chest|pressure on chest|band around the chest|chest or shoulder pain/);
  c("pleurisy", "Chest pain worse when breathing deeply", "گہرا سانس لینے پر سینے میں درد", "Gehra saans lene par seene mein dard", ["chest pain when breathing", "pain on deep breath", "hurts to breathe in", "pleurisy"], /worsens when you breathe in deeply|made worse by a deep breath/);
  c("palpitations", "Fast or irregular heartbeat", "دل کی دھڑکن تیز", "Dil ki dhadkan tez", ["palpitations", "palpitation", "heart racing", "racing heart", "fast heartbeat", "heart pounding", "irregular heartbeat", "heart beating fast", "dhadkan tez", "dil ki dhadkan", "dil tez dhadak", "دل کی دھڑکن", "دھڑکن تیز"], /palpitation|heartbeat|heart rate|heart beats/);
  c("high_bp", "High blood pressure reading", "بلڈ پریشر زیادہ", "High BP", ["high blood pressure", "high bp", "bp is high", "blood pressure high", "hypertension", "bp zyada", "بلڈ پریشر زیادہ"], /high blood pressure|blood pressure is very high/);

  // ---- Stomach and gut ----
  c("nausea", "Nausea", "متلی", "Matli / ji matlana", ["nausea", "nauseous", "nauseated", "feel like vomiting", "feel sick", "queasy", "ji matla", "jee matla", "matli", "dil kharab", "متلی", "جی متلا"], /nausea/);
  c("vomiting", "Vomiting", "الٹی", "Ulti", ["vomit", "vomiting", "vomitting", "throwing up", "threw up", "puking", "ulti", "ultee", "ultiyan", "ultian", "qay", "الٹی", "الٹیاں", "قے"], /vomiting/, /vomiting blood/);
  c("vomitblood", "Vomiting blood", "خون کی الٹی", "Khoon ki ulti", ["vomiting blood", "vomited blood", "blood in vomit", "khoon ki ulti", "ulti mein khoon", "خون کی الٹی"], /vomiting blood/);
  c("diarrhea", "Diarrhoea / loose motions", "دست", "Dast / loose motion", ["diarrhea", "diarrhoea", "diarhea", "diarrea", "loose motion", "loose motions", "loose stool", "loose stools", "watery stool", "dast", "dust lag", "jullab", "patla pakhana", "دست", "پتلا پاخانہ"], /diarrhea/);
  c("constipation", "Constipation", "قبض", "Qabz", ["constipation", "constipated", "hard stool", "can't pass stool", "qabz", "qabzi", "kabz", "قبض"], /constipation|hard stools|straining when trying|unable to pass stools/);
  c("abdpain", "Stomach / belly pain", "پیٹ درد", "Pait dard", ["stomach pain", "stomach ache", "stomachache", "abdominal pain", "abdomen pain", "belly pain", "tummy pain", "tummy ache", "stomach cramps", "abdominal cramps", "pain in stomach", "pet dard", "pait dard", "pait mein dard", "pet mein dard", "pet me dard", "maide mein dard", "pait dukh", "پیٹ درد", "پیٹ میں درد", "معدے میں درد"], /abdom|belly|stomach pain/, /swelling of abdomen|ascites/);
  c("stomach_burn", "Burning stomach pain", "پیٹ یا معدے میں جلن", "Pait / maide mein jalan", ["burning stomach", "stomach burning", "burning pain in stomach", "ulcer pain", "maide mein jalan", "pait mein jalan", "معدے میں جلن", "پیٹ میں جلن"], /burning stomach pain/);
  c("rightlower", "Pain in the lower right belly", "پیٹ کے دائیں نیچے درد", "Pait ke daayen neeche dard", ["lower right abdomen", "lower right belly", "right lower abdomen", "right lower belly", "lower right side", "right side lower", "daayen taraf neeche", "dayen neeche"], /lower abdomen|lower right/);
  c("rightupper", "Pain in the upper right belly", "پیٹ کے دائیں اوپر درد", "Pait ke daayen upar dard", ["upper right abdomen", "upper right belly", "right upper abdomen", "under right ribs", "right side under ribs", "daayen taraf upar", "jigar ki jagah"], /right upper|upper right|right, upper|right side or upper middle|right shoulder blade/);
  c("bloating", "Bloating or gas", "اپھارہ / گیس", "Afara / gas", ["bloating", "bloated", "gas", "gassy", "flatulence", "wind", "afara", "aphara", "pait phool", "gas ban", "اپھارہ", "گیس"], /bloating|excessive gas/);
  c("heartburn", "Heartburn, acidity or indigestion", "تیزابیت / سینے میں جلن", "Tezabiyat / seene mein jalan", ["heartburn", "heart burn", "acidity", "acid reflux", "reflux", "indigestion", "sour burps", "burning in chest after eating", "tezabiyat", "seene mein jalan", "badhazmi", "bad hazmi", "khatte dakar", "تیزابیت", "سینے میں جلن", "بدہضمی"], /heartburn|indigestion/);
  c("appetite", "Loss of appetite", "بھوک نہ لگنا", "Bhook na lagna", ["loss of appetite", "no appetite", "poor appetite", "not hungry", "don't feel like eating", "bhook nahi", "bhook na lag", "bhook kam", "بھوک نہیں", "بھوک نہ لگ", "بھوک کم"], /appetite|not feeling hungry/, /increased appetite/);
  c("bloodstool", "Blood in stool or from the back passage", "پاخانے میں خون", "Pakhane mein khoon", ["blood in stool", "blood in stools", "bloody stool", "bloody diarrhea", "rectal bleeding", "bleeding from anus", "blood from back passage", "pakhane mein khoon", "potty mein khoon", "پاخانے میں خون"], /blood in the stool|rectal bleeding|blood from the rectum|diarrhea, sometimes bloody|diarrhea which may be blood/);
  c("blackstool", "Black, tarry stool", "کالا پاخانہ", "Kala pakhana", ["black stool", "black stools", "black tarry stool", "tarry stool", "kala pakhana", "kaala pakhana", "کالا پاخانہ"], /black, tarry|black or tarry/);
  c("analpain", "Pain, lump or itching around the anus", "مقعد میں درد / بواسیر", "Bawaseer / maqad mein dard", ["anal pain", "pain in anus", "piles", "lump near anus", "anal itching", "itchy bottom", "bawaseer", "bavaseer", "بواسیر"], /anus|anal|rectal pain|rectal discharge/);
  c("jaundice", "Yellow skin or eyes (jaundice)", "یرقان / پیلیا", "Peeliya / yarqan", ["jaundice", "yellow eyes", "yellow skin", "yellowing", "eyes are yellow", "skin is yellow", "peeliya", "pilia", "piliya", "yarqan", "aankhen peeli", "یرقان", "پیلیا", "آنکھیں پیلی"], /yellow skin|yellowing|jaundice|yellow color inside/);
  c("hiccups", "Hiccups that won't stop", "ہچکی", "Hichki", ["hiccups", "hiccup", "hichki", "ہچکی"], /hiccups/);

  // ---- Urine, kidney, genital ----
  c("burningurine", "Burning or pain when passing urine", "پیشاب میں جلن", "Peshab mein jalan", ["burning urine", "burning urination", "burning when urinating", "burning when peeing", "pain when urinating", "painful urination", "pain while peeing", "burning pee", "uti", "urine infection", "peshab mein jalan", "peshab me jalan", "pishab mein jalan", "peshab mein dard", "پیشاب میں جلن", "پیشاب میں درد"], /burning.*urinat|pain.*urinat|dysuria|signs of uti/);
  c("frequrine", "Passing urine often", "بار بار پیشاب", "Baar baar peshab", ["frequent urination", "urinating often", "urinate often", "peeing a lot", "pee a lot", "passing urine frequently", "bar bar peshab", "baar baar peshab", "peshab zyada", "بار بار پیشاب", "پیشاب زیادہ"], /urinate often|need to urinate|urge to urinate|urinate 2 or more|excessive urination/);
  c("bloodurine", "Blood in urine", "پیشاب میں خون", "Peshab mein khoon", ["blood in urine", "red urine", "bloody urine", "peshab mein khoon", "پیشاب میں خون"], /blood in the urine/);
  c("darkurine", "Dark urine", "گہرا پیشاب", "Gehra peshab", ["dark urine", "dark yellow urine", "brown urine", "cola urine", "peela peshab", "gehra peshab", "گہرا پیشاب", "پیلا پیشاب"], /dark urine|abnormal urine color/);
  c("lessurine", "Passing little or no urine", "پیشاب کم آنا", "Peshab kam aana", ["less urine", "little urine", "not peeing", "no urine", "can't pass urine", "peshab kam", "peshab nahi aa", "پیشاب کم", "پیشاب نہیں آ"], /decreased urine|little or no urine|inability to pass urine/);
  c("weakstream", "Weak urine flow or dribbling", "پیشاب کی دھار کمزور", "Peshab ki dhaar kamzor", ["weak urine stream", "weak stream", "dribbling", "difficulty starting urination", "bladder not empty", "peshab ruk ruk"], /urine stream|urinary stream|dribbling|incomplete emptying|bladder emptying|urinate except in certain/);
  c("testicle", "Groin bulge or testicle pain", "خصیوں میں درد / ابھار", "Groin mein ubhaar", ["testicle pain", "testicular pain", "scrotal swelling", "groin bulge", "bulge in groin", "groin pain", "lump in groin", "hernia"], /testic|bulge in the groin|scrotum|groin pain/);
  c("penisdischarge", "Discharge from the penis", "عضو سے رطوبت", "Discharge from penis", ["discharge from penis", "penile discharge", "pus from penis"], /penis/);
  c("genitalsores", "Sores or blisters on the genitals", "شرم گاہ پر چھالے", "Genital chaale", ["genital sores", "genital blisters", "sores on private parts", "blisters on private parts"], /genital|vaginal opening|tender lump on either side/);

  // ---- Women's health ----
  c("heavyperiods", "Heavy periods", "زیادہ ماہواری", "Zyada mahwari", ["heavy periods", "heavy period", "heavy menstrual", "heavy bleeding during periods", "periods are heavy", "mahwari zyada", "zyada mahwari", "periods zyada", "زیادہ ماہواری", "ماہواری زیادہ"], /heavy menstrual|periods that become heavier|increased menstrual|heavier bleeding/);
  c("irregperiods", "Irregular periods or bleeding between periods", "بے قاعدہ ماہواری", "Be qaida mahwari", ["irregular periods", "irregular period", "missed period", "periods late", "bleeding between periods", "spotting", "mahwari be qaida", "periods irregular", "بے قاعدہ ماہواری"], /between periods|periods changes|not regular|periods that occur|abnormal uterine|after menopause|irregular or missed periods/);
  c("excess_hair", "Excess facial or body hair", "چہرے یا جسم پر زیادہ بال", "Chehre ya jism par zyada baal", ["excess facial hair", "facial hair", "unwanted hair", "hair on chin", "excess hair", "chehre par baal", "چہرے پر بال"], /excess hair on the face/);
  c("infertility", "Difficulty getting pregnant", "حمل ٹھہرنے میں مشکل", "Hamal theharne mein mushkil", ["difficulty getting pregnant", "trouble getting pregnant", "cannot get pregnant", "can't get pregnant", "infertility", "hamal nahi theharta"], /difficulty getting pregnant|infertility/);
  c("periodpain", "Painful periods", "ماہواری میں درد", "Mahwari mein dard", ["painful periods", "period pain", "period cramps", "menstrual cramps", "mahwari mein dard", "periods mein dard", "ماہواری میں درد"], /painful (menstrual )?periods/);
  c("vaginaldischarge", "Vaginal discharge", "لیکوریا / سفید پانی", "Likoria / safed pani", ["vaginal discharge", "white discharge", "discharge", "leucorrhea", "leukorrhea", "likoria", "safed pani", "لیکوریا", "سفید پانی"], /vaginal discharge|leukorrhea/);
  c("vaginalitch", "Vaginal itching", "شرم گاہ میں خارش", "Vaginal kharish", ["vaginal itching", "itching down there", "itchy vagina"], /vaginal itching/);
  c("pelvicpain", "Pelvic pain or pain during sex", "پیڑو میں درد", "Pairoo mein dard", ["pelvic pain", "pain in pelvis", "lower belly pain", "pain during sex", "painful sex", "painful intercourse", "pairoo mein dard", "pedu mein dard"], /pelvic|pelvis|intercourse/, /bleeding/);
  c("breastlump", "Breast lump or nipple change", "چھاتی میں گلٹی", "Chhati mein gilti", ["breast lump", "lump in breast", "lump in my breast", "nipple discharge", "nipple change", "chhati mein gilti", "chhati mein gaanth", "چھاتی میں گلٹی"], /breast lump|lump in the armpit|breast or nipple|nipple/);
  c("breastpain", "Breast pain or tenderness", "چھاتی میں درد", "Chhati mein dard", ["breast pain", "sore breasts", "tender breasts", "breast tenderness", "chhati mein dard"], /pain or discomfort in both breasts|breasts that feel/);
  c("hotflash", "Hot flashes", "اچانک گرمی لگنا", "Garmi ke jhatke", ["hot flashes", "hot flushes", "flushed face", "garmi ke jhatke"], /hot flashes|flushed face/);

  // ---- Skin, hair ----
  c("rash", "Skin rash or spots", "جلد پر دانے", "Daane / rash", ["rash", "rashes", "skin rash", "red spots", "spots on skin", "spots on body", "red patches", "daane", "dane", "dany", "rashes ho", "دانے", "سرخ دھبے"], /rash|papules|spots|eruptions|skin sores|lesions|scaly skin/);
  c("rose_spots", "Rose coloured spots on chest or belly", "سینے یا پیٹ پر گلابی دھبے", "Seene ya pait par gulabi daane", ["rose spots", "rose coloured spots", "pink spots on belly"], /rose coloured spots/);
  c("ring_rash", "Ring-shaped red scaly skin patch", "گول خارش دار دھبہ (داد)", "Daad / gol daag", ["ringworm", "ring shaped", "red scaly patch", "scaly patch", "scaly skin", "circular rash", "daad", "daadh", "gol daag", "gol dhabba", "داد"], /ring shaped red scaly|scaly skin patches/);
  c("itching", "Itchy skin", "خارش", "Kharish / khujli", ["itching", "itchy", "itch", "itchiness", "scratching", "kharish", "kharsh", "khujli", "khaarish", "خارش", "کھجلی"], /itch/, /eyes|anal|vaginal|lips/);
  c("night_itch", "Intense itching worse at night", "رات کو بڑھتی خارش", "Raat ko barhti kharish", ["itching worse at night", "itchy at night", "night itching", "worse at night", "raat ko kharish", "رات کو خارش"], /intense itching that is worse at night/);
  c("finger_burrows", "Tiny bumps or burrows between fingers and wrists", "انگلیوں کے درمیان دانے یا خارش", "Ungliyon ke beech daane", ["between fingers", "itch between fingers", "blisters between fingers", "burrows", "scabies", "ungliyon ke beech"], /tiny burrows or blisters/);
  c("hives", "Hives (raised itchy welts)", "چھپاکی", "Chhapaki / pitti", ["hives", "wheals", "welts", "urticaria", "raised itchy patches", "pitti", "chhapaki", "chapaki", "چھپاکی", "پتی"], /hives|wheals|welts/);
  c("blisters", "Blisters", "چھالے", "Chaale", ["blister", "blisters", "water filled bumps", "fluid filled bumps", "chaale", "chhale", "chale", "آبلے", "چھالے"], /blister/);
  c("acne", "Pimples or acne", "کیل مہاسے", "Kil muhase", ["pimples", "pimple", "acne", "zits", "blackheads", "whiteheads", "kil", "keel", "muhase", "dane chehre par", "مہاسے", "کیل"], /pustules|blackheads|papules|^cysts$|^acne$/, /mistaken for acne/);
  c("dark_skin_patches", "Dark thick patches of skin", "جلد پر سیاہ موٹے دھبے", "Jild par kaale nishan", ["dark thick skin", "dark patches on neck", "dark neck patches"], /dark thick patches of skin/);
  c("dryskin", "Dry or rough skin", "خشک جلد", "Khushk jild", ["dry skin", "flaky skin", "rough skin", "scaly skin", "khushk jild", "jild khushk", "خشک جلد"], /dry skin|rough sandpaper|thickened or leather|goose bumps/);
  c("skininfection", "Red, warm, swollen or painful skin", "جلد سرخ، گرم اور سوجی ہوئی", "Jild laal, garam, sooji hui", ["red swollen skin", "warm skin", "hot skin", "skin infection", "spreading redness", "skin is red and swollen", "painful red skin", "pus", "boil"], /skin redness|warm skin|warm to the touch|redness or inflammation|tight, glossy|redness around|tender or sore skin/);
  c("hairloss", "Hair loss", "بال گرنا", "Baal girna", ["hair loss", "hair falling", "hair fall", "losing hair", "baal gir", "bal gir", "بال گر"], /hair loss/);
  c("bite", "Insect or spider bite", "کیڑے کا کاٹنا", "Keere ka kaatna", ["insect bite", "spider bite", "bee sting", "bitten", "keera kaat", "کیڑے نے کاٹ"], /bite/);

  // ---- Bones, joints, muscles ----
  c("backpain", "Back pain", "کمر درد", "Kamar dard", ["back pain", "backache", "back ache", "lower back pain", "kamar dard", "kamar mein dard", "kamar me dard", "کمر درد", "کمر میں درد"], /back pain|low back|lower back/);
  c("neckpain", "Neck pain or stiff neck", "گردن درد / اکڑاؤ", "Gardan dard / akraao", ["neck pain", "stiff neck", "neck stiffness", "neck is stiff", "gardan dard", "gardan mein dard", "gardan akar", "گردن درد", "گردن اکڑ"], /neck pain|stiffness in the neck|neck stiffness|moving your neck/);
  c("sciatica", "Pain going down the leg", "ٹانگ میں اترتا درد", "Taang mein utarta dard", ["pain going down leg", "pain down my leg", "sciatica", "leg pain from back", "rang ka dard", "taang mein dard"], /radiating along both legs|leg, hip, or buttocks|calf or sole|pain in the arms or legs/);
  c("calfpain", "Calf pain or swelling in one leg", "پنڈلی میں درد", "Pindli mein dard", ["calf pain", "pain in calf", "swollen calf", "one leg swollen", "pindli mein dard", "pindli dard", "پنڈلی"], /calf|swelling of legs/);
  c("handpain", "Wrist or hand pain, weak grip", "کلائی یا ہاتھ میں درد", "Kalai / haath dard", ["wrist pain", "hand pain", "weak grip", "dropping things", "kalai mein dard", "haath mein dard", "کلائی"], /wrist|gripping|weak grip|thumb|weakness in one or both hands/);
  c("cramps", "Muscle cramps or spasms", "پٹھے کھنچنا", "Patthe khinchna", ["muscle cramps", "leg cramps", "muscle spasm", "muscle spasms", "cramp in leg", "patthe khinch", "patha charh", "پٹھے کھنچ"], /muscle cramps|muscle spasms|tetany/);
  c("toe", "Big toe pain or bump", "پاؤں کے انگوٹھے میں درد", "Angoothe mein dard", ["big toe", "toe pain", "bunion", "toe bump", "angootha"], /toe/);
  c("hotjoint", "Hot, red, swollen joint", "گرم، سرخ اور سوجا جوڑ", "Garam laal soja jor", ["hot swollen joint", "red swollen joint", "joint is red", "joint is hot", "gout"], /joint appears warm|warmth of the skin around a joint|uric acid/);
  c("goiter", "Swelling in the front of the neck (thyroid)", "گلے کی گلٹی / گوائٹر", "Gala phoolna / goiter", ["goiter", "goitre", "thyroid swelling", "neck swelling in front", "gala phool"], /goiter|thyroid gland/);

  // ---- Bleeding (general) ----
  c("heavybleeding", "Heavy bleeding", "بہت زیادہ خون بہنا", "Bohat khoon behna", ["heavy bleeding", "bleeding a lot", "bleeding heavily", "won't stop bleeding", "bleeding won't stop", "lots of blood", "khoon nahi ruk", "bohat khoon", "خون نہیں رک", "بہت خون"], /heavier bleeding|bleeding that lasts|easy bruising/);

  // Self-harm has no symptom link. It is only used for the emergency check.
  c("selfharm", "Thoughts of self-harm", "خود کو نقصان پہنچانے کے خیالات", "Khud ko nuqsan ke khayal", ["suicide", "suicidal", "kill myself", "end my life", "want to die", "self harm", "self-harm", "hurt myself", "harm myself", "no reason to live", "khudkushi", "khud kushi", "marna chahta", "marna chahti", "mar jana chahta", "mar jana chahti", "zindagi khatam", "خودکشی", "مرنا چاہت", "خود کو نقصان"], null);

  // ---------------------------------------------------------------------------
  // Words that change the meaning of a phrase next to them.
  const NEGATE_BEFORE = ["no", "not", "without", "never", "denies", "nor", "dont", "don't", "didn't", "na", "bina"];
  const NEGATE_AFTER = ["nahi", "nahin", "nai", "nhi", "nahi hai", "نہیں", "نہ"];

  // ---------------------------------------------------------------------------
  // Emergency rules. Each rule fires when any listed concept is found (and the test passes).
  const EMERGENCY = [
    { key: "chest", concepts: ["chestpain"] },
    { key: "breathing", concepts: ["breathless", "bluelips"] },
    { key: "stroke", concepts: ["stroke"] },
    { key: "bleeding", concepts: ["heavybleeding", "vomitblood", "coughblood"] },
    { key: "fainting", concepts: ["fainting", "confusion"] },
    { key: "seizure", concepts: ["seizure"] },
    { key: "allergy", concepts: ["facialswelling"] },
    { key: "selfharm", concepts: ["selfharm"] },
  ];

  // ---------------------------------------------------------------------------
  // Over-the-counter guidance. No doses: the product label is the guide.
  // safeForAll = a non-drug or very low risk product that does not need the "ask first" block.
  const OTC = [
    { id: "fever", when: ["fever", "stepwise_fever", "headache", "one_sided_headache", "bodyache", "jointpain", "earpain", "sorethroat", "tonsils", "backpain", "neckpain", "periodpain"],
      items: [
        { name: "paracetamol", warn: ["noParacetamolDouble", "noParacetamolLiver"] },
      ] },
    { id: "nsaid", when: ["headache", "one_sided_headache", "bodyache", "backpain", "neckpain", "periodpain", "jointpain", "earpain"],
      items: [{ name: "ibuprofen", warn: ["noNsaidStomach", "noNsaidKidney", "noNsaidPregnancy", "noNsaidAsthma"] }], blockIf: ["fever", "dengueRisk"] },
    { id: "fluids", when: ["diarrhea", "vomiting", "dehydrated", "fever", "stepwise_fever", "lessurine"],
      items: [{ name: "ors", safeForAll: true, warn: ["orsMix"] }] },
    { id: "nose", when: ["runnynose", "thick_nasal", "blockednose", "sneezing"],
      items: [
        { name: "saline", safeForAll: true, warn: [] },
        { name: "antihistamine", warn: ["drowsy"] },
        { name: "decongestant", warn: ["decongestantBp", "decongestantDays"] },
      ] },
    { id: "throat", when: ["sorethroat", "tonsils", "hoarse", "cough", "drycough"],
      items: [{ name: "lozenges", warn: ["lozengeKids"] }, { name: "honey", safeForAll: true, warn: ["honeyBaby"] }] },
    { id: "acid", when: ["heartburn", "stomach_burn"],
      items: [{ name: "antacid", warn: ["antacidKidney", "antacidLong"] }] },
    { id: "skin", when: ["itching", "night_itch", "finger_burrows", "hives", "rash", "ring_rash", "dryskin"],
      items: [{ name: "calamine", safeForAll: true, warn: [] }, { name: "moisturizer", safeForAll: true, warn: [] }, { name: "antihistamine", warn: ["drowsy"] }] },
    { id: "eyes", when: ["itchyeyes", "redeyes", "wateryeyes"],
      items: [{ name: "artificialTears", safeForAll: true, warn: ["eyeDropsShare"] }] },
    { id: "mouth", when: ["mouthulcer"],
      items: [{ name: "mouthGel", warn: [] }, { name: "saltRinse", safeForAll: true, warn: [] }] },
    { id: "constipation", when: ["constipation"],
      items: [{ name: "fibre", warn: ["laxativeLong"] }] },
    { id: "piles", when: ["analpain"],
      items: [{ name: "pilesCream", warn: ["pilesBleed"] }] },
  ];

  // ---------------------------------------------------------------------------
  // Treatment types a doctor may consider. Doctor's prescription required. No doses, no brands.
  const TREATMENT_TYPES = {
    D012: "Prescription creams (retinoids), antibiotic creams or tablets, or hormone treatment for some women.",
    D018: "Usually no antibiotics are needed because most cases are viral. Inhalers if there is wheezing; antibiotics only if a bacterial infection is found.",
    D041: "Prescription anti-allergy eye drops. Steroid eye drops only under an eye specialist.",
    D042: "Prescription anti-allergy medicines; steroids for severe reactions; an adrenaline auto-injector for people at risk of anaphylaxis.",
    D043: "Steroid nasal sprays, prescription anti-allergy medicines, or allergy shots (immunotherapy).",
    D055: "Iron, vitamin B12 or folic acid chosen after blood tests, treatment of the cause, and a blood transfusion if severe.",
    D083: "Inhaled reliever and preventer medicines with a written asthma action plan.",
    D085: "Anti-inflammatory skin creams (steroid or non-steroid) and antibiotics only if the skin is infected.",
    D095: "Rehydration (a drip if severe). Antibiotics only in specific cases after the doctor's assessment or stool test.",
    D131: "Prescription mouth gels or rinses for painful or repeated sores.",
    D176: "Usually no prescription is needed. Antibiotics do not work on colds.",
    D186: "Antibiotic eye drops if bacterial; most viral cases clear on their own.",
    D187: "Antiviral medicines for high-risk patients; oxygen and hospital care if severe.",
    D195: "Antibiotics chosen by the doctor, sometimes after a urine culture.",
    D198: "Fluids through a drip (IV) if severe or if you cannot drink.",
    D224: "Antibiotics in some cases (especially young children or severe infection), or ear drops for an outer ear infection.",
    D268: "Antiviral medicines for high-risk people, best started early.",
    D280: "Acid-lowering medicines, and a combined treatment if a test finds H. pylori bacteria.",
    D287: "Professional cleaning at the dentist and an antiseptic mouthwash.",
    D310: "Prescription creams or suppositories; banding or surgery for severe piles.",
    D326: "Prescription anti-allergy medicines; a short steroid course for severe cases.",
    D350: "Talking therapy for insomnia (CBT-I) first; sleep medicines only short-term under close doctor supervision.",
    D360: "Voice rest and treatment of the cause, such as reflux or infection.",
    D004: "Hormone treatment, medicines that reduce bleeding, iron, or a procedure depending on the cause.",
    D053: "Adrenaline (epinephrine) injection given urgently and emergency hospital care; an auto-injector for the future.",
    D058: "Specialist talking therapy and nutrition support; medicines only for related problems.",
    D074: "Surgery to remove the appendix and antibiotics in hospital.",
    D076: "Heart-rhythm medicines, blood thinners for some people, or a pacemaker or ablation procedure.",
    D078: "Anti-inflammatory medicines, disease-modifying medicines for rheumatoid arthritis, physiotherapy, or joint injections.",
    D086: "Rate or rhythm control medicines, blood thinners, cardioversion or ablation.",
    D088: "Behaviour therapy and, if needed, ADHD medicines prescribed by a specialist.",
    D090: "No medicine cures autism. Speech, behaviour and occupational therapy; medicines only for specific problems.",
    D105: "Head-positioning manoeuvres (such as the Epley manoeuvre) done by a doctor or physiotherapist.",
    D109: "Talking therapy (CBT) and sometimes medicines prescribed by a specialist.",
    D110: "Mood stabilisers and other medicines with talking therapy, managed by a psychiatrist.",
    D121: "Surgery, chemotherapy, radiotherapy, or hormone or targeted therapy, planned by a cancer team.",
    D125: "Wide shoes, padding or insoles; surgery if severe.",
    D135: "Wrist splint, an injection, or surgery.",
    D136: "Surgery to replace the cloudy lens.",
    D139: "A lifelong gluten-free diet and vitamin or mineral supplements if needed.",
    D140: "Antibiotics as tablets or through a drip. Do not treat this yourself.",
    D145: "Surgery, radiotherapy or chemotherapy, planned by a cancer team.",
    D147: "Physiotherapy, pain medicines, muscle relaxants, injections, or surgery if nerves are pressed.",
    D150: "Antiviral medicine for adults and high-risk people; anti-itch treatment. A vaccine prevents it.",
    D151: "No specific antiviral. Fever and pain control chosen by a doctor, and physiotherapy for lasting joint pain.",
    D152: "Antibiotics for you and your partner(s).",
    D156: "Urgent rehydration (ORS or a drip); antibiotics in moderate or severe cases; zinc for children.",
    D160: "Medicines for blood pressure and blood sugar, a kidney diet, anaemia treatment, and later dialysis or transplant.",
    D164: "Inhaled medicines, lung rehabilitation, and oxygen if needed.",
    D167: "Thyroid hormone tablets guided by blood tests.",
    D169: "Treatment of the cause (such as hepatitis or alcohol), medicines for fluid build-up and bleeding risk, and possibly a transplant.",
    D172: "Depends on the cause: anti-inflammatory or immune medicines, or antibiotics for infection.",
    D175: "Surgery, chemotherapy or radiotherapy, planned by a cancer team.",
    D180: "Rest and a slow return to activity. A CT scan if needed. No specific medicine.",
    D191: "Anti-inflammatory, immune-calming and biologic medicines; surgery sometimes.",
    D197: "Blood-thinning medicines started urgently.",
    D201: "Some dementia medicines for certain types, plus support and safety planning.",
    D202: "No specific antiviral. Fluids (a drip if needed), platelet monitoring, and hospital care if warning signs appear.",
    D207: "Diet and exercise changes, diabetes tablets, or insulin.",
    D214: "Antibiotics in some cases, a liquid diet, or surgery for complications.",
    D234: "Pain medicines, hormone treatment, or surgery.",
    D237: "Medicines that relax or shrink the prostate, or surgery.",
    D241: "Removal with minor surgery; antibiotics if infected.",
    D246: "Anti-seizure medicines chosen by a neurologist.",
    D253: "Acid-lowering medicines and treatment of the cause (such as infection or allergy).",
    D262: "Glasses, contact lenses, or laser surgery.",
    D263: "Enemas or manual removal by a doctor, then a bowel plan.",
    D266: "A supportive bra and pain relief; the doctor checks every lump.",
    D277: "Surgery to remove the gallbladder if stones cause symptoms.",
    D283: "Talking therapy (CBT) and anti-anxiety medicines prescribed by a doctor.",
    D284: "Antiviral medicines.",
    D289: "Pressure-lowering eye drops, laser treatment, or surgery.",
    D297: "Antibiotics for you and your partner(s).",
    D298: "Anti-inflammatory medicines during attacks, and medicines that lower uric acid long-term.",
    D300: "Lifelong antiretroviral therapy (ART).",
    D304: "Emergency treatment: clot-busting medicine or a stent procedure, blood thinners and heart medicines.",
    D314: "Depends on the type: antivirals for hepatitis B or C, supportive care for A or E.",
    D316: "Surgery for most hernias.",
    D317: "Physiotherapy, pain and nerve-pain medicines, injections, or surgery.",
    D319: "Antiviral creams or tablets.",
    D321: "Acid-lowering medicines; surgery rarely.",
    D337: "Antithyroid medicines, medicines to slow the heart, radioactive iodine, or surgery.",
    D349: "Antibiotic cream or tablets.",
    D351: "Depends on the cause, which needs blood tests and a scan to find.",
    D353: "Moisturisers and prescription creams (urea, lactic acid or retinoids).",
    D354: "Pain relief, medicines that help pass the stone, shock-wave treatment or surgery.",
    D368: "Treatment of the cause; more salt and fluids only if a doctor advises; medicines rarely.",
    D370: "Fast sugar right away (first aid), then the doctor adjusts diabetes medicines; glucagon for severe cases.",
    D375: "Antimalarial medicines chosen after a blood test. This is urgent.",
    D384: "Supportive care and vitamin A. A vaccine prevents it.",
    D392: "Antibiotics chosen by the doctor after blood or stool tests, plus fluids (or a drip if needed).",
    D393: "A full 6-month (or longer) course of anti-TB antibiotics under a doctor's supervision. Never stop early.",
    D394: "Antibiotics if bacterial, or antivirals if viral; oxygen and hospital care if severe.",
    D395: "Daily blood-pressure-lowering medicines chosen by your doctor, alongside salt reduction and lifestyle changes.",
    D396: "Prescription migraine abortive medicines (such as triptans) and daily preventive medicines if attacks are frequent.",
    D397: "Talking therapy (CBT) and antidepressant medicines prescribed by a doctor.",
    D398: "Nasal steroid sprays, saline rinses, or antibiotics only if a bacterial sinus infection is confirmed.",
    D399: "Pain relief and fluids; antibiotics only if a doctor confirms bacterial (strep) tonsillitis.",
    D400: "Emergency clot-busting medicine or clot removal in hospital (must be given within hours), followed by blood thinners and rehab.",
    D401: "Structured nutrition and activity plans; weight-management medicines or surgery only in selected cases under a specialist.",
    D402: "Acid-suppressing medicines (PPIs) and combined antibiotic treatment if H. pylori bacteria are found.",
    D403: "Prescription anti-mite skin cream (permethrin) or oral ivermectin for you and close household contacts.",
    D404: "Prescription antifungal skin creams or oral antifungal tablets if the scalp, nails, or wide areas are involved.",
    D405: "Hormone regulation (such as contraceptive pills), insulin-sensitising medicines (metformin), or fertility treatment if trying to conceive.",
  };

  // Disease-level adjustments by age, sex and context (multipliers on the prior).
  const DEMOGRAPHIC = {
    femaleOnly: ["D004", "D145", "D234", "D266", "D405"],
    mostlyFemale: ["D121"],
    maleOnly: ["D237"],
    childhood: ["D088", "D090"],
    olderAdult: { D201: 50, D237: 40, D136: 40, D175: 40, D121: 30, D145: 25, D164: 35, D304: 30, D086: 40, D395: 35, D400: 45 },
    infectious: ["D176", "D268", "D187", "D150", "D384", "D095", "D156", "D186", "D224", "D360", "D349", "D392", "D393", "D394", "D398", "D399", "D403", "D404"],
    foodWater: ["D095", "D156", "D314", "D351", "D392"],
    mosquito: ["D202", "D375", "D151"],
    sexual: ["D152", "D297", "D284", "D300"],
  };

  // Key features that the source data leaves out for a few diseases (added by the app, draft).
  const SUPPLEMENT = {
    D074: ["abdpain", "rightlower", "appetite"],   // appendicitis: belly pain moving to the lower right, poor appetite
    D095: ["diarrhea", "vomiting"],                 // bacterial gastroenteritis: diarrhoea is the main symptom
  };

  root.SA_KNOWLEDGE = { CONCEPTS, NEGATE_BEFORE, NEGATE_AFTER, EMERGENCY, OTC, TREATMENT_TYPES, DEMOGRAPHIC, SUPPLEMENT };
})(typeof window !== "undefined" ? window : globalThis);
