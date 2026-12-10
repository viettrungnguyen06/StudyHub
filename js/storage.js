/* ==========================================================
   StudyHub — LocalStorage Persistence & Safe Non-Destructive Import
   ========================================================== */

window.StudyHubStorage = {
  STORAGE_KEY: "studyhub_lms_v1",

  generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  },

  loadState() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) {
        const initial = window.StudyHubData.createDefaultData();
        this.saveState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.courses)) {
        throw new Error("Invalid state format");
      }
      if (!parsed.sharedProgress || typeof parsed.sharedProgress !== "object") {
        parsed.sharedProgress = {};
      }
      if (!parsed.profile || typeof parsed.profile !== "object") {
        parsed.profile = { name: "", avatarDataUrl: "", avatarEmoji: "" };
      }
      if (!Array.isArray(parsed.spotifyItems)) {
        parsed.spotifyItems = this.createDefaultSpotifyItems();
      }
      if (!Array.isArray(parsed.todos)) {
        parsed.todos = this.createDefaultTodos();
      }
      return parsed;
    } catch (err) {
      const fallback = window.StudyHubData.createDefaultData();
      fallback.sharedProgress = {};
      fallback.profile = { name: "", avatarDataUrl: "", avatarEmoji: "" };
      fallback.spotifyItems = this.createDefaultSpotifyItems();
      fallback.todos = this.createDefaultTodos();
      this.saveState(fallback);
      return fallback;
    }
  },

  createDefaultTodos() {
    return [
      {
        id: "todo-welcome-1",
        text: "Xem hết 1 bài giảng trong môn học hôm nay",
        priority: "normal",
        due: "",
        done: false
      },
      {
        id: "todo-welcome-2",
        text: "Bật tiếng mưa rơi & tập trung 25 phút",
        priority: "low",
        due: "",
        done: false
      }
    ];
  },

  createDefaultSpotifyItems() {
    return [
      {
        id: "sp-lofi-1",
        title: "Lofi Beats — Nhạc tập trung học bài",
        url: "https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn"
      },
      {
        id: "sp-piano-1",
        title: "Peaceful Piano — Thư giãn nhẹ nhàng",
        url: "https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO"
      }
    ];
  },

  saveState(state) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
  },

  isItemCompleted(course, item, sharedProgressMap = {}) {
    if (course && course.isShared) {
      return Boolean(sharedProgressMap && sharedProgressMap[item.id]);
    }
    return Boolean(item.completed);
  },

  getCourseStats(course, sharedProgressMap = {}) {
    let total = 0;
    let completed = 0;
    (course.sections || []).forEach((sec) => {
      (sec.items || []).forEach((item) => {
        total += 1;
        if (this.isItemCompleted(course, item, sharedProgressMap)) completed += 1;
      });
    });
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percent };
  },

  getOverallStats(courses, sharedProgressMap = {}) {
    let total = 0;
    let completed = 0;
    courses.forEach((course) => {
      const s = this.getCourseStats(course, sharedProgressMap);
      total += s.total;
      completed += s.completed;
    });
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { courseCount: courses.length, total, completed, percent };
  },

  /**
   * Clone a course with fresh IDs and optional progress reset
   * so importing never overwrites existing user courses.
   */
  cloneCourseForImport(course, resetProgress = true) {
    return {
      id: this.generateId("course"),
      title: String(course.title || "Môn học được chia sẻ").trim(),
      emoji: course.emoji || "📚",
      color: course.color || "#ffd6e7",
      description: String(course.description || "").trim(),
      sections: Array.isArray(course.sections)
        ? course.sections.map((sec) => ({
            id: this.generateId("sec"),
            title: String(sec.title || "Chương mới").trim(),
            items: Array.isArray(sec.items)
              ? sec.items.map((item) => ({
                  id: this.generateId("item"),
                  title: String(item.title || "Tài liệu").trim(),
                  type: item.type || "link",
                  url: String(item.url || "").trim(),
                  note: String(item.note || "").trim(),
                  completed: resetProgress ? false : Boolean(item.completed)
                }))
              : []
          }))
        : []
    };
  },

  downloadJsonFile(filename, dataObject) {
    const jsonText = JSON.stringify(dataObject, null, 2);
    const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  slugify(text) {
    return String(text || "mon-hoc")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "mon-hoc";
  }
};
