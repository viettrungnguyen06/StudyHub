/* ==========================================================
   StudyHub — Firebase Auth (Google) & Firestore Real-Time Sync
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

  const SHARED_COLLECTION = "shared_courses";
  const USERS_COLLECTION = "users";

  let db = null;
  let auth = null;
  let unsubscribeShared = null;
  let unsubscribeUser = null;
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
      auth = window.firebase.auth ? window.firebase.auth() : null;
      isReady = true;
      return true;
    } catch (err) {
      console.error("Firebase init failed:", err);
      isReady = false;
      return false;
    }
  }

  // ---------- Authentication (Google Sign-In) ----------
  function onAuthStateChanged(callback) {
    if (!isReady && !init()) return;
    if (!auth) return;
    auth.onAuthStateChanged((user) => {
      callback(user || null);
    });
  }

  function normalizeAuthEmail(identifier) {
    const clean = String(identifier || "").trim().toLowerCase();
    if (!clean) return "";
    if (clean.includes("@")) return clean;
    const safeUser = clean.replace(/[^a-z0-9._-]/g, "");
    return safeUser ? `${safeUser}@studyhub.app` : "";
  }

  async function signInWithGoogle() {
    if (!isReady && !init()) {
      throw new Error("Chưa tải được Firebase Auth.");
    }
    if (!auth) {
      throw new Error("Firebase Auth SDK chưa sẵn sàng.");
    }
    const provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await auth.signInWithPopup(provider);
    return result.user;
  }

  async function signInWithAccount(identifier, password) {
    if (!isReady && !init()) {
      throw new Error("Chưa tải được Firebase Auth.");
    }
    const email = normalizeAuthEmail(identifier);
    if (!email) {
      throw new Error("Vui lòng nhập tên đăng nhập hoặc email hợp lệ.");
    }
    const result = await auth.signInWithEmailAndPassword(email, password);
    return result.user;
  }

  async function registerWithAccount(identifier, password, displayName) {
    if (!isReady && !init()) {
      throw new Error("Chưa tải được Firebase Auth.");
    }
    const email = normalizeAuthEmail(identifier);
    if (!email) {
      throw new Error("Tên đăng nhập chỉ nên gồm chữ không dấu, số, dấu chấm hoặc gạch dưới.");
    }
    const result = await auth.createUserWithEmailAndPassword(email, password);
    if (displayName && displayName.trim() && result.user) {
      await result.user.updateProfile({ displayName: displayName.trim() });
    }
    return result.user;
  }

  async function signOut() {
    if (!auth) return;
    if (unsubscribeUser) {
      unsubscribeUser();
      unsubscribeUser = null;
    }
    await auth.signOut();
  }

  // ---------- Personal Cloud Sync (users/{uid}) ----------
  function subscribeUserData(uid, onData, onEmpty, onError) {
    if (!isReady && !init()) return;
    if (unsubscribeUser) {
      unsubscribeUser();
      unsubscribeUser = null;
    }
    unsubscribeUser = db
      .collection(USERS_COLLECTION)
      .doc(uid)
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            onData(doc.data());
          } else if (onEmpty) {
            onEmpty();
          }
        },
        (err) => {
          console.error("User cloud sync error:", err);
          if (onError) onError(err);
        }
      );
  }

  function stopUserSync() {
    if (unsubscribeUser) {
      unsubscribeUser();
      unsubscribeUser = null;
    }
  }

  async function saveUserData(uid, stateObj) {
    if (!isReady && !init()) return;
    if (!uid) return;
    await db
      .collection(USERS_COLLECTION)
      .doc(uid)
      .set(
        {
          version: 1,
          theme: stateObj.theme || "sakura",
          profile: stateObj.profile || { name: "", avatarDataUrl: "", avatarEmoji: "" },
          spotifyItems: Array.isArray(stateObj.spotifyItems) ? stateObj.spotifyItems : [],
          todos: Array.isArray(stateObj.todos) ? stateObj.todos : [],
          courses: Array.isArray(stateObj.courses) ? stateObj.courses : [],
          sharedProgress: stateObj.sharedProgress || {},
          updatedAt: Date.now()
        },
        { merge: true }
      );
  }

  // ---------- Shared Courses (shared_courses) ----------
  function subscribeSharedCourses(onUpdate, onError) {
    if (!isReady && !init()) {
      if (onError) onError(new Error("Firebase SDK chưa tải được."));
      return;
    }
    if (unsubscribeShared) {
      unsubscribeShared();
      unsubscribeShared = null;
    }

    unsubscribeShared = db
      .collection(SHARED_COLLECTION)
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

    await db.collection(SHARED_COLLECTION).doc(course.id).set(cleanCourse);
    return { ...cleanCourse, id: course.id, isShared: true };
  }

  async function deleteSharedCourse(courseId) {
    if (!isReady && !init()) {
      throw new Error("Chưa kết nối được Firebase.");
    }
    await db.collection(SHARED_COLLECTION).doc(courseId).delete();
  }

  return {
    init,
    isConnected: () => isReady,
    onAuthStateChanged,
    signInWithGoogle,
    signInWithAccount,
    registerWithAccount,
    signOut,
    subscribeUserData,
    stopUserSync,
    saveUserData,
    subscribeSharedCourses,
    saveSharedCourse,
    deleteSharedCourse
  };
})();
