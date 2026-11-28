/* =====================================================================
   deck.js — the running order of the whole show.
   Each part lives in its own file (js/scenes-partN.js). This file only
   decides the order and offers named "slots" where a scene file can
   insert extra pages without editing this file (Deck.addSlot('after-part3', fn)).
   Page numbers come from the order of B.scene() calls: nothing to renumber.
   ===================================================================== */
Deck.start(function (B) {
  B.slot('before-part1');
  B.part('part1');         // Title, introduction, disease overview
  B.slot('after-part1');
  B.part('part2');         // Pathophysiology
  B.slot('after-part2');
  B.part('part3');         // Health history, family assessment, genogram
  B.slot('after-part3');
  B.part('part4');         // Physical, growth, development
  B.slot('after-part4');
  B.part('part5');         // Labs, diagnostics, medications
  B.slot('after-part5');
  B.part('part6');         // Clustering, diagnoses, goals, interventions, evaluation
  B.slot('after-part6');
  B.part('part7');         // METHOD, education, reflection, references
  B.slot('end');
});
