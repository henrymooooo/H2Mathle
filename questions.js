window.H2_QUESTIONS = window.H2_QUESTIONS || [];

{
  const ids = new Set(window.H2_QUESTIONS.map(q => q.id));
  window.registerQuestions = function (list) {
    for (const q of list) {
      if (ids.has(q.id)) continue;
      ids.add(q.id);
      window.H2_QUESTIONS.push(q);
    }
  };
}
