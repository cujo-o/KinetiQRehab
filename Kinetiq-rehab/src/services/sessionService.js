const KEY = "kq_sessions";

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; }
  catch { return []; }
}

function persist(sessions) {
  localStorage.setItem(KEY, JSON.stringify(sessions));
}

export const sessionService = {
  /** Save a completed session result and return it with a generated id. */
  saveSession(result) {
    const sessions = load();
    const record = {
      ...result,
      id: `s_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    sessions.unshift(record);
    persist(sessions);
    return record;
  },

  /** All sessions, newest first. */
  getSessions() {
    return load();
  },

  /** Sessions for a specific exercise id. */
  getSessionsByExercise(exerciseId) {
    return load().filter(s => s.exerciseId === exerciseId);
  },

  /** Weekly score data for the progress chart (last 7 days). */
  getWeeklyProgress() {
    const sessions = load();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = d.toISOString().slice(0, 10);
      const daySessions = sessions.filter(s => s.date === dateStr);
      const score = daySessions.length
        ? Math.round(daySessions.reduce((sum, s) => sum + s.score, 0) / daySessions.length)
        : 0;
      return { day: days[d.getDay()], date: dateStr, score, count: daySessions.length };
    });
  },

  clearAll() {
    localStorage.removeItem(KEY);
  },
};
