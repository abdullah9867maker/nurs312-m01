/* =====================================================================
   scenes-part6.js — Part 6 · Salman Alayyaf · pages 18–24
   Data clusters, priority diagnoses, goals and interventions, evaluation.
   ===================================================================== */
Deck.extras.part6 = function (B) {
  var P = Deck.settings.parts[5].presenter;
  var side = { x: 2.85, y: -0.2, z: 0, scale: 0.42, tilt: 0, spin: 0.05, lock: 0, swirl: 1.2 };

  K.page(B, {
    title: 'Data clusters', presenter: P, key: 'clusters',
    cloud: ['network', Object.assign({}, side, { opacity: 0.55 })],
    bg: ['#0b1226', '#04060c'],
    notes: [
      'Thank you, Ibrahim. We grouped his data into four patterns.',
      'Cluster one, pain: FACES 8 then 6, tenderness of the shins and lower back, guarding, refusing to walk, crying, heart rate 128 and shallow breathing.',
      'Cluster two, fluid: half his normal intake for two days in hot weather, dry lips, urine output 0.9 mL/kg/h, dilute urine from isosthenuria, and a temperature of 37.9.',
      'Cluster three, infection: functional asplenia, WBC 13.5, CRP 18, a recent viral infection, an IV line, and no flu vaccine this season.',
      'Cluster four, family: about five missed hydroxyurea doses, a mother unsure of warning signs and fluid needs, tearful and feeling guilty, and the missed flu vaccine.'
    ]
  });

  K.page(B, {
    title: 'Nursing diagnoses', key: 'diagnoses',
    cloud: ['network', { x: 0, y: -0.2, z: -2.5, scale: 0.7, opacity: 0.12 }],
    notes: [
      'From these clusters, four NANDA-I diagnoses in PES format: problem, related to, as evidenced by.',
      'Priority one: Acute pain related to tissue ischemia from vaso-occlusion in the bone marrow, as evidenced by FACES 8 out of 10, guarding of both legs, refusal to bear weight, crying and a heart rate of 128.',
      'Priority two: Risk for deficient fluid volume. A risk diagnosis has no signs, so it is written with risk factors: decreased intake, fever, hot weather and isosthenuria.',
      'Priority three: Risk for infection, with risk factors functional asplenia, an invasive IV line and incomplete seasonal vaccination.',
      'Priority four, our family diagnosis: Ineffective family health self-management, related to insufficient knowledge of the regimen and difficulty giving medicine to a young child, as evidenced by missed hydroxyurea doses, a missed flu vaccine and the mother saying she does not know which signs need an emergency visit.',
      'Why this order: his airway and breathing are not compromised, so the active, severe pain comes first; it also causes shallow breathing, which raises the risk of acute chest syndrome. Fluid is next because dehydration drives sickling. Infection is a safety risk that can become life-threatening. And the family diagnosis addresses the cause of this crisis and prevention of the next one.'
    ]
  });

  K.page(B, {
    title: 'Plan: acute pain', key: 'plan-pain',
    cloud: ['grid', { opacity: 0.1 }],
    notes: [
      'Diagnosis one, acute pain. Short-term goal: pain 4 or less within 2 hours of each analgesic dose. Long-term goal: before discharge, pain 2 or less, walking independently and sleeping through the night.',
      'We assess with FACES every hour while pain is severe and 15 to 30 minutes after each IV opioid dose (NHLBI, 2014). As a dependent intervention we give scheduled paracetamol and ibuprofen with morphine as needed, double-checked, because multimodal analgesia is recommended for severe crisis pain and NSAIDs reduce opioid needs (Brandow et al., 2020).',
      'After each opioid dose we check sedation, respiratory rate and SpO2, with naloxone at the bedside (Hockenberry, 2023). We apply warm compresses and positioning, and never cold packs, because cold constricts vessels and increases sickling.',
      'Atraumatic and family-centred care: tablet games and drawing, his mother holding him, and topical anesthetic before blood tests. And incentive spirometry, 10 breaths every 2 hours while awake, to prevent acute chest syndrome (NHLBI, 2014).'
    ]
  });

  K.page(B, {
    title: 'Plan: fluid volume', key: 'plan-fluid',
    cloud: ['drops', { x: 2.95, y: -1.0, z: -1, scale: 0.24, spin: 0.2, lock: 0, opacity: 0.28 }],
    notes: [
      'Diagnosis two, risk for deficient fluid volume. Short-term: urine output at least 1 mL/kg/h, that is 18 mL per hour, and moist mucous membranes over the next 24 hours. Long-term: he drinks his daily target by mouth without IV support before discharge.',
      'Strict intake and output and a daily weight on the same scale, because with isosthenuria output and weight are more reliable than urine concentration. IV fluid at 58 mL per hour on a pump, keeping the total within 1 to 1.5 times maintenance: hydration lowers viscosity, but too much fluid raises the risk of acute chest syndrome.',
      'We offer his favourite drinks, water, laban or juice, every hour with a sticker chart, which suits his developmental stage. And we check for overload every 4 hours: crackles, a rising respiratory rate and edema.'
    ]
  });

  K.page(B, {
    title: 'Plan: infection', key: 'plan-infection',
    cloud: ['grid', { opacity: 0.1 }],
    notes: [
      'Diagnosis three, risk for infection. Short-term: afebrile, below 38.5, with a clean IV site throughout admission. Long-term: the flu vaccine before discharge, and the family can state three ways to prevent infection.',
      'Temperature every 4 hours, and any 38.5 or more is reported immediately for blood culture and IV antibiotics, because a child without a working spleen can develop sepsis very quickly. Hand hygiene, aseptic IV care, and hourly IV site checks.',
      'Collaborative: with the physician we give the influenza vaccine before discharge and schedule the PPSV23 booster.'
    ]
  });

  K.page(B, {
    title: 'Plan: family self-management', key: 'plan-family',
    cloud: ['family', { x: 2.95, y: 1.62, z: -1, scale: 0.19, lock: 1, lockAngle: 0, opacity: 0.35 }],
    notes: [
      'Diagnosis four, the family. Short-term: within 24 hours the mother states at least four warning signs. Long-term: she gives hydroxyurea correctly by oral syringe, and both parents describe the home plan.',
      'We assess their knowledge, beliefs and learning style and teach in Arabic with teach-back. We acknowledge the mother\'s guilt and reassure her that crises can happen even with good care.',
      'With the pharmacist we find an acceptable way to give hydroxyurea and a reminder routine. We refer to the hematology clinic nurse and offer genetic counselling information, because both parents are carriers and each pregnancy has a 25 percent chance of HbSS.',
      'Finally, we give and explain our Arabic education leaflet, which you will see in the last part.'
    ]
  });

  K.page(B, {
    title: 'Evaluation', key: 'evaluation',
    cloud: ['network', { x: 0, y: -0.2, z: -2.5, scale: 0.7, opacity: 0.1 }],
    notes: [
      'Evaluation on day 4.',
      'Pain: the short-term goal was met, FACES 3 two hours after doses from the evening of day 2, and he needed morphine only twice on day 3, so he moved to oral analgesics. The long-term goal is partially met: he walks to the bathroom with support and wakes once at night, so we continue oral analgesia and add physiotherapy.',
      'Fluid: urine output 1.4 to 1.8, moist lips: met. Drinking by mouth is partially met, about 1,100 of 1,400 mL, so we use an hourly drink plan with rewards and stop the IV once he reaches the target.',
      'Infection: both goals met. He has been afebrile since day 3 with a clean site, received the flu vaccine on day 4, and his mother named hand washing, vaccines and avoiding sick contacts.',
      'Family: the mother stated five warning signs by teach-back: met. Giving hydroxyurea is partially met; he took it on 2 of 3 days, so the plan is a pharmacist review, a phone alarm and a nurse follow-up call. Now Ahmad will present the discharge plan.'
    ]
  });
};
