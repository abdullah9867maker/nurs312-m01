/* =====================================================================
   scenes-part5.js — Part 5 · Ibrahim Alabiky · pages 15–18
   Laboratory findings, medications with safe dose calculations, data clustering.
   Every calculation was rechecked against the case file (weight 18 kg).
   ===================================================================== */
Deck.extras.part5 = function (B) {
  var P = Deck.settings.parts[4].presenter;

  K.page(B, {
    title: 'Laboratory findings', presenter: P, key: 'labs',
    cloud: ['grid', { x: 0, y: -0.3, z: -1, scale: 0.9, tilt: 0.1, spin: 0, lock: 1, lockAngle: 0, opacity: 0.12, swirl: 1 }],
    bg: ['#0a1020', '#04060c'],
    notes: [
      'Thank you, Rakan. These are the day 1 results. The reference ranges are typical pediatric ranges from our case file; the hospital\'s own ranges should be confirmed.',
      'Haemoglobin 7.8, low, and just below his own baseline of 8.5: chronic hemolytic anemia. We watch for pallor, fatigue and tachycardia, and a transfusion is considered if it falls 2 or more below baseline. Reticulocytes 9 percent, high: the marrow is replacing destroyed cells. That is reassuring; a sudden drop would suggest an aplastic crisis.',
      'WBC 13.5, upper normal, which is common in SCD, so we monitor temperature and infection signs. Platelets 380, normal.',
      'Total bilirubin 2.8, high and mostly indirect, from hemolysis. We explain to the parents that the yellow eyes are expected. LDH 650, high: ongoing hemolysis and tissue damage; we trend it with treatment.',
      'CRP 18, raised: inflammation from infarction and the viral illness. Creatinine 0.4, normal, so ibuprofen can be given safely while we keep watching output. Urine specific gravity 1.010: dilute despite dehydration because of isosthenuria, so we judge hydration by intake, output and clinical signs, not urine concentration.',
      'Haemoglobin electrophoresis on file: HbS 82, HbF 15, HbA2 3 percent. This confirms HbSS, and HbF is rising on hydroxyurea, a good reason to reinforce adherence. The chest X-ray was clear: acute chest syndrome excluded on admission.'
    ]
  });

  K.page(B, {
    title: 'Medications A', key: 'meds-a',
    cloud: ['grid', { opacity: 0.1 }],
    notes: [
      'Medications, all calculated for 18 kg. The dose ranges are the commonly cited pediatric doses listed in our case file and should be confirmed against the unit\'s drug reference.',
      'Morphine, an opioid and a high-alert drug, 1.5 mg IV every 4 hours as needed for pain of 6 or more. Safe range: 0.05 to 0.1 mg per kg, times 18, is 0.9 to 1.8 mg. 1.5 mg is within range: safe. Nursing: independent double-check, sedation score, respiratory rate and SpO2 before and 15 to 30 minutes after, naloxone ready, give slowly.',
      'Ibuprofen 180 mg orally every 8 hours with food. 5 to 10 mg per kg times 18 is 90 to 180 mg per dose: safe. Daily: 3 doses is 540 mg, below the maximum of 40 mg per kg per day, which is 720 mg. We watch urine output and creatinine because of the kidney risk.',
      'Paracetamol 270 mg orally every 6 hours. 10 to 15 mg per kg times 18 is 180 to 270 mg: the top of the range, safe. Daily: 4 doses is 1,080 mg, below the maximum of 75 mg per kg per day, 1,350 mg. We count every source, including the home dose, and use an oral syringe.'
    ]
  });

  K.page(B, {
    title: 'Medications B', key: 'meds-b',
    cloud: ['drops', { x: 2.95, y: -1.0, z: -1, scale: 0.26, tilt: 0, spin: 0.2, lock: 0, opacity: 0.3, swirl: 1.2 }],
    notes: [
      'Fluids and the long-term medicines.',
      'IV fluid: dextrose 5% with 0.45% sodium chloride at 58 mL per hour. Holliday-Segar: 1,000 mL for the first 10 kg plus 50 mL for each of the next 8 kg is 1,400 mL a day, divided by 24 is 58 mL per hour, one times maintenance. In the last 24 hours he received 1,392 IV plus 400 oral, 1,792 mL, which is 1.28 times maintenance, within the safe limit of 1 to 1.5. Too much fluid raises the risk of acute chest syndrome, so we use a pump and strict intake and output.',
      'Folic acid 1 mg daily, the usual dose in SCD: safe. It supports red-cell production; we teach the family to continue it at home.',
      'Hydroxyurea 360 mg daily. Range: 15 to 35 mg per kg per day times 18 is 270 to 630 mg; his dose is 20 mg per kg per day: safe. The solution is 100 mg per mL, so 3.6 mL. It is a hazardous drug: gloves, oral syringe, CBC before continuing, and with pharmacist approval a little sweet drink if he refuses the taste.'
    ]
  });

  K.page(B, {
    title: 'Data clusters', key: 'clusters',
    cloud: ['network', { x: 2.85, y: -0.2, z: 0, scale: 0.42, tilt: 0, spin: 0.05, lock: 0, swirl: 1.2, opacity: 0.55 }],
    notes: [
      'Next, we grouped all his data into four patterns.',
      'Cluster one, pain: FACES 8 then 6, tenderness of the shins and lower back, guarding, refusing to walk, crying, heart rate 128 and shallow breathing.',
      'Cluster two, fluid: half his normal intake for two days in hot weather, dry lips, urine output 0.9 mL/kg/h, dilute urine from isosthenuria, and a temperature of 37.9.',
      'Cluster three, infection: functional asplenia, WBC 13.5, CRP 18, a recent viral infection, an IV line, and no flu vaccine this season.',
      'Cluster four, family: about five missed hydroxyurea doses, a mother unsure of warning signs and fluid needs, tearful and feeling guilty, and the missed flu vaccine. Now Salman will present our nursing diagnoses and care plan.'
    ]
  });
};
