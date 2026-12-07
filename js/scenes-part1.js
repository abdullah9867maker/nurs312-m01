/* =====================================================================
   scenes-part1.js — Part 1 · Rakan Alrashidi · pages 1–4
   Title, child introduction, disease overview and statistics, pediatric A&P.
   ===================================================================== */
Deck.extras.part1 = function (B) {
  var P = Deck.settings.parts[0].presenter;

  K.page(B, {
    title: 'Title', presenter: P, key: 'title',
    cloud: ['stream', { x: 0.4, y: -1.0, z: -0.5, scale: 0.95, tilt: 0.42, spin: 0, lock: 1, lockAngle: 0.25, opacity: 0.75, swirl: 1.4, flow: 0.3, size: 1 }],
    bg: ['#0b1428', '#04060c'],
    notes: [
      'Good morning. We are Group M01, and today we present our pediatric case study: sickle cell disease with a vaso-occlusive crisis.',
      'Our patient is F.S., a 6-year-old boy on the general pediatric ward. We will follow the nursing process from assessment to discharge, with his family at the centre.',
      'These are the seven members of our group. Each of us presents one part. I will start with the child and the disease.'
    ]
  });

  K.page(B, {
    title: 'Meet F.S.', key: 'meet',
    cloud: ['stream', { x: 1.2, y: -1.55, z: 0, scale: 0.7, tilt: 0.15, lockAngle: 0.1, opacity: 0.55, flow: 0.4 }],
    notes: [
      'This is F.S. He weighs 18 kilograms. We used this weight for every medicine and fluid calculation in this case.',
      'He is a 6-year-old Saudi boy with homozygous sickle cell disease, HbSS, found on newborn screening. He is on day 2 of admission with an acute vaso-occlusive crisis.',
      'For two days he had a runny nose, a sore throat and was drinking very little in hot weather. Then he woke up with severe pain in both shins and his lower back and refused to walk. His pain was 8 out of 10 on admission and is 6 out of 10 today.',
      'He is now on IV fluids and scheduled pain medicines, with IV morphine when needed. His mother stays with him.'
    ]
  });

  K.page(B, {
    title: 'Disease and numbers', key: 'numbers',
    cloud: ['rbc', { x: 2.55, y: 1.15, z: 0, scale: 0.42, tilt: 0, spin: 0.18, lock: 0, opacity: 0.9, swirl: 1.6 }],
    cloudAt: { 2: ['sickle', { spin: 0.12, swirl: 1.4 }] },
    notes: [
      'Sickle cell disease is autosomal recessive. One change in the beta-globin gene, valine instead of glutamic acid at position 6, makes haemoglobin S. HbSS, which F.S. has, is the most severe common form.',
      'Worldwide, about 7.74 million people were living with SCD in 2021. The Global Burden of Disease study estimated 376,000 deaths linked to SCD that year, about 11 times the number recorded as the direct cause of death. 81,100 of these deaths were in children under 5. Source: Thomson and colleagues, 2023.',
      'In Saudi Arabia, a national community survey of 45,682 children found 24 per 10,000 with SCD, and 145 per 10,000 in the Eastern Province. Caveat: this survey is from 2008, so it is older than five years; we use it as background only.',
      'A 2024 systematic review links the high Saudi burden partly to consanguineous marriage, which matters for this family. The most common painful complication is the vaso-occlusive crisis, a leading cause of admission.'
    ]
  });

  K.page(B, {
    title: 'Why children', key: 'aandp',
    cloud: ['anatomy', { x: 3.02, y: -0.1, z: 0, scale: 0.36, tilt: 0.2, spin: 0.1, lock: 0, opacity: 0.55, swirl: 1.2 }],
    notes: [
      'Before the pathophysiology: why does this crisis look the way it does in a child? Five pediatric differences explain F.S.',
      'In children, active red marrow fills the long bones and the spine, so marrow ischemia explains his pain in the shins and lower back. Repeated splenic infarction causes functional asplenia, often before age 5, so he is at high risk from encapsulated bacteria such as Streptococcus pneumoniae.',
      'Sickling in the kidney medulla means he cannot concentrate urine, so he loses water easily. Children also need more fluid per kilogram. Two days of poor drinking were enough to start this crisis.',
      'Protective fetal haemoglobin falls after infancy, which is why crises become more frequent in the school years, exactly his age. Now I hand over to Abdullah for the pathophysiology.'
    ]
  });
};
