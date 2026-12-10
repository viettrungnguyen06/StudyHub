/* ==========================================================
   StudyHub — Firebase Firestore Real-Time Sync (Kho Môn Chung)
   ========================================================== */

window.StudyHubFirebase = (function () {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAHe1-HZbGXSJioXesrt59SK5SIAWBFO8U",
    authDomain: "studyhub-11361.firebaseapp.com",
    projectId: "studyhub-11361",
    storageBucket: "studyhub-11361.firebasestorage.app",
    messagingSenderId: "552911127320",
    appId: "1:552911127320:web:542a724a31d1f817f5146d",
    measurementId: "G-ZN028JE1W1"
  };

  const COLLECTION = "shared_courses";
  let db = null;
  let unsubscribe = null;
  let isReady = false;

  function init() {
    if (typeof window.firebase === "undefined") {
      return false;
    }
    try {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = window.firebase.firestore();
      isReady = true;
      return true;
    } catch (err) {
      console.error("Firebase init failed:", err);
      isReady = false;
      return false;
    }
  }

  function subscribeSharedCourses(onUpdate, onError) {
    if (!isReady && !init()) {
      if (onError) onError(new Error("Firebase SDK chưa tải được (kiểm tra mạng)."));
      return;
    }
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }

    unsubscribe = db
      .collection(COLLECTION)
      .orderBy("updatedAt", "desc")
      .onSnapshot(
        (snapshot) => {
          const courses = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            courses.push({
              ...data,
              id: doc.id,
              isShared: true
            });
          });
          onUpdate(courses);
        },
        (err) => {
          console.error("Firestore listen error:", err);
          if (onError) onError(err);
        }
      );
  }

  async function saveSharedCourse(course) {
    if (!isReady && !init()) {
      throw new Error("Chưa kết nối được Firebase.");
    }
    const cleanCourse = {
      title: String(course.title || "Môn học chung").trim(),
      emoji: course.emoji || "📚",
      color: course.color || "#d6eaff",
      description: String(course.description || "").trim(),
      sections: Array.isArray(course.sections)
        ? course.sections.map((sec) => ({
            id: sec.id,
            title: String(sec.title || "Chương mới").trim(),
            items: Array.isArray(sec.items)
              ? sec.items.map((item) => ({
                  id: item.id,
                  title: String(item.title || "Tài liệu").trim(),
                  type: item.type || "link",
                  url: String(item.url || "").trim(),
                  note: String(item.note || "").trim()
                }))
              : []
          }))
        : [],
      updatedAt: Date.now()
    };

    await db.collection(COLLECTION).doc(course.id).set(cleanCourse);
    return { ...cleanCourse, id: course.id, isShared: true };
  }

  async function deleteSharedCourse(courseId) {
    if (!isReady && !init()) {
      throw new Error("Chưa kết nối được Firebase.");
    }
    await db.collection(COLLECTION).doc(courseId).delete();
  }

  return {
    init,
    isConnected: () => isReady,
    subscribeSharedCourses,
    saveSharedCourse,
    deleteSharedCourse
  };
})();
