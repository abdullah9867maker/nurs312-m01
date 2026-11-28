/* =====================================================================
   settings.js — the ONE place for group details.
   Edit this file in Notepad / TextEdit. Keep the quotes and commas.

   - group      : your group number (used in the title page and the file name)
   - diagnosis  : short diagnosis for the export file name (no spaces)
   - members    : everyone in the group, in title-page order
   - parts      : who presents each part, in order, and their target minutes.
                  The first page of each part shows "Presenter: <name>".
                  Targets should add up to 20 minutes (handovers included).
   ===================================================================== */
window.SETTINGS = {
  course: 'NURS 312',
  group: 'M01',
  diagnosis: 'SickleCellVOC',  // used in NURS312_CaseStudy_<group>_<diagnosis>.pptx

  members: [
    { name: 'Rakan Alrashidi',     id: '241110001' },
    { name: 'Abdullah Alsalamah',  id: '241110156' },
    { name: 'Abdulaziz Alrashidi', id: '241110054' },
    { name: 'Rakan Alsuwaida',     id: '241110164' },
    { name: 'Ibrahim Alabiky',     id: '241110142' },
    { name: 'Salman Alayyaf',      id: '241110138' },
    { name: 'Ahmad Alheji',        id: '241110409' }
  ],

  // Task allocation confirmed by the group (28 Nov 2026). Targets add up to 20:00.
  parts: [
    { presenter: 'Rakan Alrashidi',     minutes: 2.25, covers: 'Pages 1–3: title, child introduction, disease overview and statistics' },
    { presenter: 'Abdullah Alsalamah',  minutes: 3.5,  covers: 'Pages 4–8: A&P, pathogenesis, textbook vs. child, two schematic diagrams' },
    { presenter: 'Abdulaziz Alrashidi', minutes: 2.5,  covers: 'Pages 9–11: chief complaint, history, genogram and family' },
    { presenter: 'Rakan Alsuwaida',     minutes: 2.5,  covers: 'Pages 12–14: physical assessment, growth, development' },
    { presenter: 'Ibrahim Alabiky',     minutes: 2.75, covers: 'Pages 15–17: labs, medications and dose calculations' },
    { presenter: 'Salman Alayyaf',      minutes: 4.5,  covers: 'Pages 18–24: clusters, diagnoses, goals and interventions, evaluation' },
    { presenter: 'Ahmad Alheji',        minutes: 2.0,  covers: 'Pages 25–27: METHOD discharge and education, reflection, references' }
  ]
};
