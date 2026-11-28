/* =====================================================================
   scenes-part2.js — Part 2 · Abdullah Alsalamah · pages 4–8
   Pediatric A&P, cause and pathogenesis, textbook vs. F.S.,
   book-based and patient-based schematic diagrams.
   ===================================================================== */
Deck.extras.part2 = function (B) {
  var P = Deck.settings.parts[1].presenter;

  K.page(B, {
    title: 'Why children', presenter: P, key: 'aandp',
    cloud: ['anatomy', { x: 3.02, y: -0.1, z: 0, scale: 0.36, tilt: 0.2, spin: 0.1, lock: 0, opacity: 0.55, swirl: 1.2 }],
    bg: ['#0a1224', '#04060c'],
    notes: [
      'Thank you, Rakan. First: why does this crisis look the way it does in a child? Five pediatric differences explain F.S.',
      'In children, active red marrow fills the long bones and the spine, so marrow ischemia explains his pain in the shins and lower back. Repeated splenic infarction causes functional asplenia, often before age 5, so he is at high risk from encapsulated bacteria such as Streptococcus pneumoniae.',
      'Sickling in the kidney medulla means he cannot concentrate urine, so he loses water easily. Children also need more fluid per kilogram. Two days of poor drinking were enough to start this crisis.',
      'Protective fetal haemoglobin falls after infancy, which is why crises become more frequent in the school years, exactly his age.'
    ]
  });

  K.page(B, {
    title: 'From gene to crisis', key: 'pathogenesis',
    cloud: ['occlusion', { x: 2.75, y: 1.62, z: -1, scale: 0.2, tilt: 0.1, spin: 0, lock: 1, lockAngle: 0, opacity: 0.5, swirl: 1.0, flow: 0 }],
    notes: [
      'The cause: both parents carry HbS, they are HbAS, and they are first cousins. F.S. inherited one HbS gene from each parent, so he is HbSS.',
      'Three triggers came together for F.S.: dehydration from heat and poor intake, a viral upper respiratory infection, and about five missed hydroxyurea doses in two weeks. Other known triggers are cold, hypoxia, acidosis, fever and stress.',
      'This is the vicious cycle. When oxygen is low, HbS polymerises into rigid strands. Red cells become sickle-shaped, stiff and sticky, and block small vessels. That causes local hypoxia, which causes more sickling.',
      'Two results: infarction of the bone marrow releases inflammatory mediators and causes severe pain. And sickled cells live only 10 to 20 days instead of 120, which causes chronic hemolytic anemia, jaundice and high reticulocytes.'
    ]
  });

  K.page(B, {
    title: 'Textbook vs. F.S.', key: 'manifest',
    cloud: ['grid', { x: 0, y: -0.3, z: -1, scale: 0.9, tilt: 0.1, opacity: 0.18, swirl: 0.8, lock: 1, lockAngle: 0 }],
    notes: [
      'Here we compare the textbook signs with what F.S. actually showed.',
      'He had severe bone pain, 8 out of 10, from marrow ischemia; a low-grade fever of 37.9 from inflammation and the viral illness; and a heart rate of 128 from pain, anemia and low volume.',
      'He is pale and tired from chronic hemolytic anemia, haemoglobin 7.8. He has mild scleral jaundice from raised unconjugated bilirubin. His bones are tender but not swollen; hand-foot swelling, dactylitis, is mainly seen under age 3.',
      'Two textbook signs are absent. No acute chest syndrome: SpO2 97% on room air and a clear chest X-ray, but it is the complication we watch for. And no splenomegaly: by school age the spleen has usually infarcted and shrunk.'
    ]
  });

  // ---------- book-based schematic ----------
  K.flow('#flow-book', {
    nodes: [
      { id: 'A', x: 0, y: 0, w: 360, html: '<b>HbS inherited</b> from both parents (HbAS × HbAS)', step: 1 },
      { id: 'B', x: 420, y: 0, w: 380, html: '<b>Deoxygenation</b> → HbS polymerises into rigid strands', cls: 'key', step: 1 },
      { id: 'C', x: 860, y: 0, w: 340, html: '<b>Sickled</b>, rigid, adhesive red cells', cls: 'red', step: 1 },
      { id: 'T', x: 420, y: 190, w: 380, html: 'Triggers: dehydration · infection · cold · hypoxia · acidosis · stress', cls: 'trig', step: 1 },
      { id: 'D', x: 1270, y: 0, w: 390, html: '<b>Vaso-occlusion</b> of small vessels (with white cells and platelets)', cls: 'red', step: 2 },
      { id: 'E', x: 1270, y: 170, w: 390, html: '<b>Tissue hypoxia</b> → more sickling (vicious cycle)', step: 2 },
      { id: 'F', x: 1270, y: 340, w: 390, html: '<b>Ischemia and infarction</b>', step: 2 },
      { id: 'G', x: 1270, y: 520, w: 390, html: 'Pain crisis · acute chest syndrome · stroke · priapism', cls: 'red out', step: 3 },
      { id: 'H', x: 860, y: 340, w: 360, html: 'Splenic infarction → <b>functional asplenia</b>', step: 3 },
      { id: 'I', x: 860, y: 520, w: 360, html: '<b>Infection risk</b>: encapsulated bacteria, sepsis', cls: 'red out', step: 3 },
      { id: 'J', x: 860, y: 170, w: 340, html: '<b>Early destruction</b>: 10–20 days (normal 120)', step: 4 },
      { id: 'K', x: 420, y: 360, w: 380, html: '<b>Chronic hemolytic anemia</b>', step: 4 },
      { id: 'L', x: 420, y: 520, w: 380, html: 'Pallor · fatigue · jaundice · ↑ reticulocytes · gallstones', cls: 'out', step: 4 },
      { id: 'P', x: 0, y: 330, w: 360, html: '<b>Prognosis:</b> survival into adulthood is now the norm with newborn screening, prophylaxis, vaccines, hydroxyurea and family education', cls: 'out', step: 5 }
    ],
    edges: [
      { from: 'A', to: 'B', step: 1 }, { from: 'B', to: 'C', step: 1 }, { from: 'T', to: 'B', step: 1, dashed: true },
      { from: 'C', to: 'D', step: 2, cls: 'red' }, { from: 'D', to: 'E', step: 2 }, { from: 'E', to: 'F', step: 2 },
      { from: 'F', to: 'G', step: 3, cls: 'red' }, { from: 'F', to: 'H', step: 3 }, { from: 'H', to: 'I', step: 3, cls: 'red' },
      { from: 'C', to: 'J', step: 4 }, { from: 'J', to: 'K', step: 4 }, { from: 'K', to: 'L', step: 4 }
    ]
  });
  K.page(B, {
    title: 'Book-based schematic', key: 'bookdiagram',
    cloud: ['grid', { opacity: 0.12 }],
    notes: [
      'This is the book-based diagram: how sickle cell disease develops according to the literature. HbS is inherited from two carrier parents. When oxygen is low, HbS polymerises and the red cells sickle. Triggers such as dehydration, infection, cold, hypoxia, acidosis and stress feed into this step.',
      'Branch one: sickled cells block small vessels together with white cells and platelets. Tissue hypoxia causes more sickling, the vicious cycle, and then ischemia and infarction.',
      'Infarction leads to the pain crisis, acute chest syndrome, stroke and priapism. In the spleen, repeated infarction causes functional asplenia and a high risk of infection and sepsis.',
      'Branch two: sickled cells are destroyed early, after 10 to 20 days. This causes chronic hemolytic anemia, with pallor, fatigue, jaundice, high reticulocytes and gallstones.',
      'Prognosis: with newborn screening, prophylaxis, vaccines, hydroxyurea and family education, survival into adulthood is now the norm. Chronic complications include growth delay, avascular necrosis of the hip, kidney and eye damage, and silent brain infarcts that affect school performance.'
    ]
  });

  // ---------- patient-based schematic ----------
  K.flow('#flow-pt', {
    nodes: [
      { id: 'A', x: 0, y: 0, w: 360, html: 'Parents: <b>first cousins</b>, both HbAS', step: 1 },
      { id: 'B', x: 430, y: 0, w: 300, html: '<b>F.S.: HbSS</b><br>newborn screening', cls: 'key', step: 1 },
      { id: 'T', x: 900, y: 200, w: 420, html: 'Triggers: hot weather + poor intake · viral URTI · ~5 missed hydroxyurea doses', cls: 'trig', step: 2 },
      { id: 'C', x: 930, y: 0, w: 340, html: '<b>Vaso-occlusion</b> in bone marrow', cls: 'red', step: 2 },
      { id: 'D', x: 1330, y: 0, w: 330, html: 'Both shins + lower back · <b>FACES 8/10</b> · refuses to walk · HR 128 · T 37.9 °C', cls: 'red out', step: 2 },
      { id: 'E', x: 0, y: 330, w: 380, html: '<b>Hemolysis</b>: Hb 7.8 g/dL · retics 9% · bilirubin 2.8 mg/dL · mild jaundice · pale, tired', cls: 'out', step: 3 },
      { id: 'F', x: 430, y: 330, w: 360, html: '<b>Functional asplenia</b>: spleen not palpable', step: 4 },
      { id: 'G', x: 430, y: 520, w: 420, html: '<b>Infection risk</b>: WBC 13.5 · CRP 18 · IV line · no flu vaccine', cls: 'red out', step: 4 },
      { id: 'H', x: 1330, y: 320, w: 330, html: '<b>Risk:</b> acute chest syndrome · chest X-ray clear, SpO₂ 97% → monitored', cls: 'risk', step: 5 }
    ],
    edges: [
      { from: 'A', to: 'B', step: 1 },
      { from: 'B', to: 'C', step: 2 }, { from: 'T', to: 'C', step: 2, dashed: true }, { from: 'C', to: 'D', step: 2, cls: 'red' },
      { from: 'B', to: 'E', step: 3 },
      { from: 'B', to: 'F', step: 4 }, { from: 'F', to: 'G', step: 4, cls: 'red' },
      { from: 'C', to: 'H', step: 5, dashed: true }
    ]
  });
  K.page(B, {
    title: 'Patient-based schematic', key: 'ptdiagram',
    cloud: ['grid', { opacity: 0.12 }],
    notes: [
      'Now the same picture with only F.S.\'s own data. His parents are first cousins and both are carriers, HbAS. F.S. is HbSS, identified on newborn screening.',
      'His three triggers: hot weather with poor intake, a viral URTI, and about five missed hydroxyurea doses. They caused vaso-occlusion in his bone marrow: pain in both shins and the lower back, FACES 8 out of 10, refusing to walk, heart rate 128 and temperature 37.9.',
      'Hemolysis in F.S.: haemoglobin 7.8, reticulocytes 9 percent, bilirubin 2.8, mild jaundice, and he is pale and tired.',
      'His spleen is not palpable: functional asplenia. With WBC 13.5, CRP 18, an IV line and no flu vaccine this season, he is at real risk of infection.',
      'The dashed box is a risk, not a finding: acute chest syndrome. His chest X-ray is clear and SpO2 is 97 percent, so we monitor him closely. Now I hand over to Abdulaziz for the health history.'
    ]
  });
};
