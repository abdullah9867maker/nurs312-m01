/* =====================================================================
   scenes-part3.js — Part 3 · Abdulaziz Alrashidi · pages 9–11
   Chief complaint and HPI, past health history, genogram and family.
   ===================================================================== */
Deck.extras.part3 = function (B) {
  var P = Deck.settings.parts[2].presenter;

  K.page(B, {
    title: 'Chief complaint and HPI', presenter: P, key: 'hpi',
    cloud: ['drift', { x: 0, y: 0, z: 0, scale: 1, tilt: 0, spin: 0.03, lock: 0, opacity: 0.35, swirl: 1.2 }],
    bg: ['#0c1226', '#05070d'],
    notes: [
      'Thank you, Abdullah. Our historian was the mother, 32 years old and the primary caregiver. Her information was reliable and matched the medical record. F.S. also described his own pain.',
      'In the mother\'s words: "His legs and back hurt so much he can\'t stand, and he has barely been drinking for two days." And F.S. said: "My legs hurt like someone is hitting them."',
      'Using PQRST: it started after two days of a cold and poor drinking in hot weather. The pain is worse with movement and touch and a little better lying still with warm compresses. It is deep and throbbing.',
      'It is in both shins and the lower back, with no chest or abdominal pain. Severity 8 out of 10 on Wong-Baker FACES. It was constant for about 10 hours before arrival.',
      'At home he had paracetamol 250 mg once and extra fluids, with little relief. Important negatives: no chest pain, cough, breathing difficulty, headache, weakness, abdominal swelling, vomiting or diarrhea. These rule out early signs of acute chest syndrome, stroke and splenic sequestration.'
    ]
  });

  K.page(B, {
    title: 'Past health history', key: 'pasthx',
    cloud: ['helix', { x: 0.2, y: -1.78, z: -1, scale: 0.42, tilt: 0.25, spin: 0.25, lock: 0, opacity: 0.22, swirl: 1.2 }],
    notes: [
      'His past health history.',
      'The pregnancy was uncomplicated; he was born at 39 weeks by vaginal delivery, 3.1 kg, Apgar 8 and 9, with no NICU stay. HbSS was found on newborn screening and confirmed by electrophoresis. He had dactylitis at 14 months and two previous crisis admissions at 4 and 5 years, but no acute chest syndrome, stroke or surgery.',
      'No known allergies. At home he takes folic acid 1 mg daily with good adherence, and hydroxyurea 360 mg daily, but he missed about five doses in two weeks because he refuses the taste. Penicillin prophylaxis was stopped at age 5 by hematology.',
      'Compared with the Saudi MOH National Immunization Schedule, his routine vaccines are complete for age, including the school-entry boosters. For SCD he had PCV13 and meningococcal vaccine. Two gaps: the PPSV23 booster is due, and he has not had this season\'s influenza vaccine.',
      'He eats a normal family diet with fair appetite and drinks 3 to 4 cups a day, mostly juice; this halved over the last two days. His milestones were on time, he is in grade 1 with average performance, and he has missed 6 school days this term.'
    ]
  });

  K.page(B, {
    title: 'Family and genogram', key: 'family',
    cloud: ['family', { x: 2.95, y: 1.62, z: -1, scale: 0.19, tilt: 0, spin: 0, lock: 1, lockAngle: 0, opacity: 0.5, swirl: 1.4 }],
    notes: [
      'This is the three-generation genogram. Generation one: both sets of grandparents are alive; their carrier status was not tested. The paternal grandmother has type 2 diabetes.',
      'Generation two: the father, 38, a teacher, and the mother, 32, a homemaker, are both HbAS carriers. The double line shows consanguinity: they are first cousins. The mother\'s brother has sickle cell disease, HbSS.',
      'Generation three: a sister of 9 who is a carrier, F.S., 6, HbSS, our index child, and a brother of 3 who is HbAA. With two carrier parents, each pregnancy has a 25 percent chance of HbSS.',
      'The family: a nuclear family living in a house in Buraidah. The father works days and visits each evening; the mother is the main caregiver. The maternal grandmother looks after the siblings.',
      'The mother is tired and tearful and feels guilty about the missed doses; the father is calm and supportive. They are unsure which signs need an emergency visit, how much he should drink, and how to give hydroxyurea. They are a Muslim family; the mother recites Quran for him and uses honey and black seed, which do not interfere with treatment. They prefer a male nurse for intimate care and information in Arabic. Now Rakan will present the physical assessment.'
    ]
  });
};
