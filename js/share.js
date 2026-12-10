/* ==========================================================
   StudyHub — Share Course via URL (#share=...) & JSON Parsing
   ========================================================== */

window.StudyHubShare = {
  /**
   * Encode UTF-8 string to URL-safe Base64
   */
  encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },

  /**
   * Decode URL-safe Base64 back to object
   */
  decodePayload(encoded) {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  },

  /**
   * Build a clean shareable payload for a single course (strip progress)
   */
  createShareUrl(course) {
    const compactCourse = {
      title: course.title,
      emoji: course.emoji,
      color: course.color,
      description: course.description,
      sections: (course.sections || []).map((sec) => ({
        title: sec.title,
        items: (sec.items || []).map((item) => ({
          title: item.title,
          type: item.type,
          url: item.url,
          note: item.note
        }))
      }))
    };

    const encoded = this.encodePayload({ kind: "studyhub-course", version: 1, course: compactCourse });
    const baseUrl = window.location.href.split("#")[0];
    return `${baseUrl}#share=${encoded}`;
  },

  /**
   * Extract shared course from a URL or hash string containing #share=...
   */
  parseShareFromUrl(urlOrHash) {
    if (!urlOrHash) return null;
    const match = String(urlOrHash).match(/#share=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    try {
      const payload = this.decodePayload(match[1]);
      if (payload && payload.kind === "studyhub-course" && payload.course && payload.course.title) {
        return payload.course;
      }
    } catch (err) {
      return null;
    }
    return null;
  },

  /**
   * Parse uploaded JSON file (supports both single-course export and full StudyHub backup)
   */
  parseUploadedJson(rawText) {
    const parsed = JSON.parse(rawText);
    if (parsed && parsed.kind === "studyhub-course" && parsed.course) {
      return { kind: "single", courses: [parsed.course] };
    }
    if (parsed && Array.isArray(parsed.courses)) {
      return { kind: "backup", courses: parsed.courses, theme: parsed.theme };
    }
    throw new Error("File JSON không đúng định dạng StudyHub.");
  }
};
