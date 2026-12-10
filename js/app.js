/* ==========================================================
   StudyHub — Main UI Controller (Personal + Firebase Shared LMS)
   ========================================================== */

(function () {
  const Data = window.StudyHubData;
  const Storage = window.StudyHubStorage;
  const Embed = window.StudyHubEmbed;
  const Share = window.StudyHubShare;
  const Firebase = window.StudyHubFirebase;
  const Ambient = window.StudyHubAmbient;
  const Timer = window.StudyHubTimer;

  const PROFILE_EMOJIS = [
    "🐱", "🦊", "🐻", "🐰", "🐼", "🐸",
    "🦄", "🐥", "🌸", "⭐", "🚀", "🎓"
  ];

  // ---------- App Runtime State ----------
  let state = Storage.loadState();
  let sharedCourses = [];
  let currentUser = null;
  let isApplyingCloudState = false;
  let activeScope = "all"; // "all" | "shared" | "personal"
  let activeCourseId = null;
  let activeItemId = null;
  let searchQuery = "";
  let selectedEmoji = Data.EMOJIS[0];
  let selectedColor = Data.CARD_COLORS[0];
  let draftProfileAvatarDataUrl = "";
  let draftProfileEmoji = "";
  let authMode = "login"; // "login" | "register"
  let activeSpotifyId = null;
  let spotifyEmbedLoadedId = null;
  let todoFilter = "all"; // "all" | "active" | "done"
  let pendingSharedCourse = null;
  let toastTimer = null;

  // ---------- DOM References ----------
  const el = {
    homeView: document.getElementById("homeView"),
    homePageTitle: document.getElementById("homePageTitle"),
    courseView: document.getElementById("courseView"),
    coursesGrid: document.getElementById("coursesGrid"),
    emptyCoursesState: document.getElementById("emptyCoursesState"),
    overallStats: document.getElementById("overallStats"),
    overallPercent: document.getElementById("overallPercent"),

    syncStatusDot: document.getElementById("syncStatusDot"),
    syncStatusText: document.getElementById("syncStatusText"),
    scopeTabs: document.getElementById("scopeTabs"),
    countAll: document.getElementById("countAll"),
    countShared: document.getElementById("countShared"),
    countPersonal: document.getElementById("countPersonal"),

    searchInput: document.getElementById("searchInput"),
    btnClearSearch: document.getElementById("btnClearSearch"),

    btnLogoHome: document.getElementById("btnLogoHome"),
    btnTimerToggle: document.getElementById("btnTimerToggle"),
    timerTopLabel: document.getElementById("timerTopLabel"),
    timerPanel: document.getElementById("timerPanel"),
    btnTimerClose: document.getElementById("btnTimerClose"),
    timerModeTabs: document.getElementById("timerModeTabs"),
    timerDisplay: document.getElementById("timerDisplay"),
    timerCustomRow: document.getElementById("timerCustomRow"),
    timerMinutesInput: document.getElementById("timerMinutesInput"),
    btnTimerApplyMins: document.getElementById("btnTimerApplyMins"),
    btnTimerStartPause: document.getElementById("btnTimerStartPause"),
    btnTimerReset: document.getElementById("btnTimerReset"),
    btnTodoToggle: document.getElementById("btnTodoToggle"),
    todoTopBadge: document.getElementById("todoTopBadge"),
    todoBackdrop: document.getElementById("todoBackdrop"),
    todoDrawer: document.getElementById("todoDrawer"),
    btnTodoClose: document.getElementById("btnTodoClose"),
    todoStatsText: document.getElementById("todoStatsText"),
    todoProgressFill: document.getElementById("todoProgressFill"),
    todoAddForm: document.getElementById("todoAddForm"),
    todoTextInput: document.getElementById("todoTextInput"),
    todoPrioritySelect: document.getElementById("todoPrioritySelect"),
    todoDueInput: document.getElementById("todoDueInput"),
    todoFilters: document.getElementById("todoFilters"),
    btnTodoClearDone: document.getElementById("btnTodoClearDone"),
    todoList: document.getElementById("todoList"),
    btnSpotifyToggle: document.getElementById("btnSpotifyToggle"),
    spotifyPanel: document.getElementById("spotifyPanel"),
    btnSpotifyExpand: document.getElementById("btnSpotifyExpand"),
    btnSpotifyMinimize: document.getElementById("btnSpotifyMinimize"),
    btnSpotifyClose: document.getElementById("btnSpotifyClose"),
    spotifyAddForm: document.getElementById("spotifyAddForm"),
    spotifyUrlInput: document.getElementById("spotifyUrlInput"),
    spotifyTitleInput: document.getElementById("spotifyTitleInput"),
    spotifyList: document.getElementById("spotifyList"),
    spotifyEmbedWrap: document.getElementById("spotifyEmbedWrap"),
    musicModeTabs: document.getElementById("musicModeTabs"),
    musicTabStream: document.getElementById("musicTabStream"),
    musicTabAmbient: document.getElementById("musicTabAmbient"),
    ambientActiveBadge: document.getElementById("ambientActiveBadge"),
    ambientMixerList: document.getElementById("ambientMixerList"),
    btnAmbientStopAll: document.getElementById("btnAmbientStopAll"),
    btnThemeMenu: document.getElementById("btnThemeMenu"),
    themeDropdown: document.getElementById("themeDropdown"),
    themeList: document.getElementById("themeList"),
    btnDataModal: document.getElementById("btnDataModal"),
    btnAddCourseTop: document.getElementById("btnAddCourseTop"),
    btnOpenAuth: document.getElementById("btnOpenAuth"),
    btnGoogleLogin: document.getElementById("btnGoogleLogin"),
    userChip: document.getElementById("userChip"),
    btnOpenProfile: document.getElementById("btnOpenProfile"),
    userAvatar: document.getElementById("userAvatar"),
    userAvatarEmoji: document.getElementById("userAvatarEmoji"),
    userName: document.getElementById("userName"),
    btnLogout: document.getElementById("btnLogout"),
    btnLogoutInProfile: document.getElementById("btnLogoutInProfile"),

    // Auth Modal
    authModal: document.getElementById("authModal"),
    authModeTabs: document.getElementById("authModeTabs"),
    authAccountForm: document.getElementById("authAccountForm"),
    authDisplayNameGroup: document.getElementById("authDisplayNameGroup"),
    authDisplayNameInput: document.getElementById("authDisplayNameInput"),
    authIdentifierInput: document.getElementById("authIdentifierInput"),
    authPasswordInput: document.getElementById("authPasswordInput"),
    authErrorBox: document.getElementById("authErrorBox"),
    btnAuthSubmit: document.getElementById("btnAuthSubmit"),

    // Profile Modal
    profileModal: document.getElementById("profileModal"),
    profileForm: document.getElementById("profileForm"),
    profilePreviewImg: document.getElementById("profilePreviewImg"),
    profilePreviewEmoji: document.getElementById("profilePreviewEmoji"),
    profilePreviewName: document.getElementById("profilePreviewName"),
    profilePreviewSub: document.getElementById("profilePreviewSub"),
    profileNameInput: document.getElementById("profileNameInput"),
    profileAvatarFileInput: document.getElementById("profileAvatarFileInput"),
    btnResetProfileAvatar: document.getElementById("btnResetProfileAvatar"),
    profileEmojiPicker: document.getElementById("profileEmojiPicker"),
    btnEmptyAddCourse: document.getElementById("btnEmptyAddCourse"),
    btnEmptyImport: document.getElementById("btnEmptyImport"),

    // Course Detail View
    btnBackHome: document.getElementById("btnBackHome"),
    courseViewEmoji: document.getElementById("courseViewEmoji"),
    courseViewTitle: document.getElementById("courseViewTitle"),
    courseViewDesc: document.getElementById("courseViewDesc"),
    courseProgressText: document.getElementById("courseProgressText"),
    courseProgressPercent: document.getElementById("courseProgressPercent"),
    courseProgressFill: document.getElementById("courseProgressFill"),
    btnPublishToShared: document.getElementById("btnPublishToShared"),
    btnShareCourse: document.getElementById("btnShareCourse"),
    btnEditCurrentCourse: document.getElementById("btnEditCurrentCourse"),
    btnAddSection: document.getElementById("btnAddSection"),
    btnAddMaterial: document.getElementById("btnAddMaterial"),
    sidebarItemCount: document.getElementById("sidebarItemCount"),
    sectionsContainer: document.getElementById("sectionsContainer"),

    // Viewer
    viewerEmpty: document.getElementById("viewerEmpty"),
    viewerContent: document.getElementById("viewerContent"),
    btnViewerAddMaterial: document.getElementById("btnViewerAddMaterial"),
    viewerTypeBadge: document.getElementById("viewerTypeBadge"),
    viewerItemTitle: document.getElementById("viewerItemTitle"),
    viewerCompleteCheck: document.getElementById("viewerCompleteCheck"),
    viewerOpenNewTab: document.getElementById("viewerOpenNewTab"),
    btnEditActiveItem: document.getElementById("btnEditActiveItem"),
    btnDeleteActiveItem: document.getElementById("btnDeleteActiveItem"),
    embedContainer: document.getElementById("embedContainer"),
    viewerNoteBox: document.getElementById("viewerNoteBox"),
    viewerNoteText: document.getElementById("viewerNoteText"),

    // Course Modal
    courseModal: document.getElementById("courseModal"),
    courseModalTitle: document.getElementById("courseModalTitle"),
    courseForm: document.getElementById("courseForm"),
    courseIdInput: document.getElementById("courseIdInput"),
    courseTitleInput: document.getElementById("courseTitleInput"),
    courseDescInput: document.getElementById("courseDescInput"),
    courseScopeGroup: document.getElementById("courseScopeGroup"),
    courseScopeInput: document.getElementById("courseScopeInput"),
    courseScopePicker: document.getElementById("courseScopePicker"),
    courseEmojiInput: document.getElementById("courseEmojiInput"),
    emojiPicker: document.getElementById("emojiPicker"),
    colorPicker: document.getElementById("colorPicker"),
    btnDeleteCourseInModal: document.getElementById("btnDeleteCourseInModal"),

    // Section Modal
    sectionModal: document.getElementById("sectionModal"),
    sectionModalTitle: document.getElementById("sectionModalTitle"),
    sectionForm: document.getElementById("sectionForm"),
    sectionIdInput: document.getElementById("sectionIdInput"),
    sectionTitleInput: document.getElementById("sectionTitleInput"),
    btnDeleteSectionInModal: document.getElementById("btnDeleteSectionInModal"),

    // Material Modal
    materialModal: document.getElementById("materialModal"),
    materialModalTitle: document.getElementById("materialModalTitle"),
    materialForm: document.getElementById("materialForm"),
    materialIdInput: document.getElementById("materialIdInput"),
    materialSectionSelect: document.getElementById("materialSectionSelect"),
    materialTitleInput: document.getElementById("materialTitleInput"),
    materialUrlInput: document.getElementById("materialUrlInput"),
    materialTypeSelect: document.getElementById("materialTypeSelect"),
    materialTypePicker: document.getElementById("materialTypePicker"),
    materialNoteInput: document.getElementById("materialNoteInput"),
    urlAutoDetectHint: document.getElementById("urlAutoDetectHint"),

    // Share Course Modal
    shareCourseModal: document.getElementById("shareCourseModal"),
    shareCourseName: document.getElementById("shareCourseName"),
    shareLinkInput: document.getElementById("shareLinkInput"),
    btnCopyShareLink: document.getElementById("btnCopyShareLink"),
    shareLinkWarning: document.getElementById("shareLinkWarning"),
    btnExportSingleCourse: document.getElementById("btnExportSingleCourse"),

    // Global Data Modal
    dataModal: document.getElementById("dataModal"),
    importFileInput: document.getElementById("importFileInput"),
    pasteShareLinkInput: document.getElementById("pasteShareLinkInput"),
    btnImportFromLink: document.getElementById("btnImportFromLink"),
    btnExportAll: document.getElementById("btnExportAll"),

    // Incoming Shared Course Modal
    incomingShareModal: document.getElementById("incomingShareModal"),
    incomingEmoji: document.getElementById("incomingEmoji"),
    incomingTitle: document.getElementById("incomingTitle"),
    incomingMeta: document.getElementById("incomingMeta"),
    btnConfirmIncomingShare: document.getElementById("btnConfirmIncomingShare"),

    toast: document.getElementById("toast")
  };

  // ---------- Helpers ----------
  function persist() {
    Storage.saveState(state);
    if (currentUser && Firebase && !isApplyingCloudState) {
      Firebase.saveUserData(currentUser.uid, state).catch((err) => {
        console.error("Cloud user save error:", err);
      });
    }
  }

  function getAllCourses() {
    return [...sharedCourses, ...state.courses];
  }

  function findCourseById(courseId) {
    return getAllCourses().find((c) => c.id === courseId) || null;
  }

  function getActiveCourse() {
    return findCourseById(activeCourseId);
  }

  function findItemInCourse(course, itemId) {
    if (!course) return null;
    for (const sec of course.sections || []) {
      const item = (sec.items || []).find((i) => i.id === itemId);
      if (item) return { section: sec, item };
    }
    return null;
  }

  async function saveCourseChange(course) {
    if (course.isShared) {
      await Firebase.saveSharedCourse(course);
    } else {
      persist();
    }
  }

  function setSyncStatus(status, text) {
    if (!el.syncStatusDot || !el.syncStatusText) return;
    el.syncStatusDot.className = `sync-dot ${status}`;
    el.syncStatusText.textContent = text;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add("hidden");
    }, 3000);
  }

  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
  }

  // ---------- Profile & Firebase Auth UI ----------
  function getEffectiveProfile() {
    const p = state.profile || {};
    const displayName = (p.name && p.name.trim()) || (currentUser && (currentUser.displayName || currentUser.email)) || "";
    const avatarImg = p.avatarDataUrl || (!p.avatarEmoji && currentUser && currentUser.photoURL) || "";
    const avatarEmoji = p.avatarEmoji || "🎓";
    return { displayName, avatarImg, avatarEmoji };
  }

  function renderAuthUI(user) {
    const prof = getEffectiveProfile();

    if (el.btnOpenAuth && el.btnLogout) {
      el.btnOpenAuth.classList.toggle("hidden", Boolean(user));
      el.btnLogout.classList.toggle("hidden", !user);
    }
    if (el.btnLogoutInProfile) {
      el.btnLogoutInProfile.classList.toggle("hidden", !user);
    }

    if (el.userAvatar && el.userAvatarEmoji) {
      if (prof.avatarImg) {
        el.userAvatar.src = prof.avatarImg;
        el.userAvatar.classList.remove("hidden");
        el.userAvatarEmoji.classList.add("hidden");
      } else {
        el.userAvatar.classList.add("hidden");
        el.userAvatarEmoji.textContent = prof.avatarEmoji;
        el.userAvatarEmoji.classList.remove("hidden");
      }
    }

    if (el.userName) {
      el.userName.textContent = prof.displayName || "Hồ sơ";
    }

    if (el.homePageTitle) {
      el.homePageTitle.textContent = prof.displayName
        ? `Các môn học của ${prof.displayName} ✨`
        : "Các môn học của bạn ✨";
    }
  }

  function renderProfileEmojiPicker() {
    if (!el.profileEmojiPicker) return;
    el.profileEmojiPicker.innerHTML = PROFILE_EMOJIS.map((em) => {
      const active = !draftProfileAvatarDataUrl && draftProfileEmoji === em ? "active" : "";
      return `<button type="button" class="emoji-chip ${active}" data-profile-emoji="${em}">${em}</button>`;
    }).join("");
  }

  function updateProfilePreview() {
    const typedName = (el.profileNameInput.value || "").trim();
    const fallbackName = (currentUser && (currentUser.displayName || currentUser.email)) || "Bạn";
    el.profilePreviewName.textContent = typedName || fallbackName;
    el.profilePreviewSub.textContent = currentUser
      ? `Đã đồng bộ Google (${currentUser.email || ""})`
      : "Lưu trên trình duyệt này";

    const imgToShow = draftProfileAvatarDataUrl || (!draftProfileEmoji && currentUser && currentUser.photoURL) || "";
    if (imgToShow) {
      el.profilePreviewImg.src = imgToShow;
      el.profilePreviewImg.classList.remove("hidden");
      el.profilePreviewEmoji.classList.add("hidden");
    } else {
      el.profilePreviewImg.classList.add("hidden");
      el.profilePreviewEmoji.textContent = draftProfileEmoji || "🎓";
      el.profilePreviewEmoji.classList.remove("hidden");
    }
  }

  function openProfileModal() {
    const p = state.profile || {};
    el.profileNameInput.value = p.name || (currentUser && currentUser.displayName) || "";
    draftProfileAvatarDataUrl = p.avatarDataUrl || "";
    draftProfileEmoji = p.avatarEmoji || "";
    renderProfileEmojiPicker();
    updateProfilePreview();
    openModal(el.profileModal);
    setTimeout(() => el.profileNameInput.focus(), 50);
  }

  function handleProfileAvatarUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        draftProfileAvatarDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        draftProfileEmoji = "";
        renderProfileEmojiPicker();
        updateProfilePreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    el.profileAvatarFileInput.value = "";
  }

  function handleProfileSubmit(e) {
    e.preventDefault();
    state.profile = {
      name: (el.profileNameInput.value || "").trim(),
      avatarDataUrl: draftProfileAvatarDataUrl,
      avatarEmoji: draftProfileEmoji
    };
    persist();
    renderAuthUI(currentUser);
    closeModal(el.profileModal);
    showToast("Đã cập nhật hồ sơ của bạn ✨");
  }

  function setAuthMode(mode) {
    authMode = mode === "register" ? "register" : "login";
    el.authModeTabs.querySelectorAll("[data-auth-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.authMode === authMode);
    });
    el.authDisplayNameGroup.classList.toggle("hidden", authMode !== "register");
    el.btnAuthSubmit.textContent = authMode === "register" ? "Tạo tài khoản & Đăng nhập" : "Đăng nhập";
    el.authErrorBox.classList.add("hidden");
  }

  function showAuthError(msg) {
    el.authErrorBox.textContent = msg;
    el.authErrorBox.classList.remove("hidden");
  }

  function openAuthModal() {
    setAuthMode("login");
    el.authAccountForm.reset();
    el.authErrorBox.classList.add("hidden");
    openModal(el.authModal);
  }

  function translateFirebaseAuthError(err) {
    const code = (err && err.code) || "";
    if (code === "auth/operation-not-allowed") {
      return "Chưa bật phương thức 'Email/Password' trong Firebase Console (Authentication → Sign-in method).";
    }
    if (code === "auth/email-already-in-use") {
      return "Tên đăng nhập hoặc Email này đã có người tạo rồi. Hãy chọn tên khác hoặc chuyển sang tab Đăng nhập.";
    }
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
      return "Sai tên đăng nhập/email hoặc mật khẩu.";
    }
    if (code === "auth/weak-password") {
      return "Mật khẩu cần ít nhất 6 ký tự.";
    }
    if (code === "auth/invalid-email") {
      return "Tên đăng nhập hoặc Email không hợp lệ.";
    }
    if (code === "auth/unauthorized-domain") {
      return "Tên miền này chưa được thêm vào Authorized domains trên Firebase.";
    }
    return (err && err.message) || "Có lỗi xảy ra khi đăng nhập.";
  }

  async function handleAccountFormSubmit(e) {
    e.preventDefault();
    if (!Firebase) return;
    if (window.location.protocol === "file:") {
      showAuthError("Đăng nhập chỉ hoạt động khi mở bằng link web (https://...).");
      return;
    }

    el.authErrorBox.classList.add("hidden");
    const identifier = el.authIdentifierInput.value.trim();
    const password = el.authPasswordInput.value;
    const displayName = el.authDisplayNameInput.value.trim();

    el.btnAuthSubmit.disabled = true;
    try {
      if (authMode === "register") {
        const user = await Firebase.registerWithAccount(identifier, password, displayName);
        if (displayName) {
          state.profile = { name: displayName, avatarDataUrl: "", avatarEmoji: "🎓" };
        }
        closeModal(el.authModal);
        showToast(`Đã tạo tài khoản thành công! Chào ${displayName || identifier} 🎉`);
        return user;
      } else {
        await Firebase.signInWithAccount(identifier, password);
        closeModal(el.authModal);
        showToast("Đăng nhập thành công! Đang tải dữ liệu... ☁️");
      }
    } catch (err) {
      showAuthError(translateFirebaseAuthError(err));
    } finally {
      el.btnAuthSubmit.disabled = false;
    }
  }

  async function handleGoogleLogin() {
    if (!Firebase) return;
    if (window.location.protocol === "file:") {
      showAuthError("Đăng nhập Google chỉ hoạt động khi mở bằng đường link web (https://...).");
      return;
    }
    el.authErrorBox.classList.add("hidden");
    try {
      const user = await Firebase.signInWithGoogle();
      closeModal(el.authModal);
      showToast(`Chào ${user.displayName || "bạn"}! Đang đồng bộ dữ liệu... ☁️`);
    } catch (err) {
      if (err && err.code === "auth/popup-closed-by-user") return;
      showAuthError(translateFirebaseAuthError(err));
    }
  }

  async function handleLogout() {
    if (!Firebase) return;
    if (!confirm("Đăng xuất khỏi tài khoản hiện tại trên trình duyệt này?")) return;
    await Firebase.signOut();
    closeModal(el.profileModal);
    // Reset local browser workspace cleanly so switching to another account never leaks courses
    state = Data.createDefaultData();
    state.sharedProgress = {};
    state.profile = { name: "", avatarDataUrl: "", avatarEmoji: "" };
    Storage.saveState(state);
    applyTheme(state.theme || "sakura");
    renderAuthUI(null);
    renderTodos();
    showHomeView();
    showToast("Đã đăng xuất — sẵn sàng đăng nhập tài khoản khác 👋");
  }

  function initFirebaseSync() {
    if (!Firebase) {
      setSyncStatus("offline", "Chế độ Offline");
      return;
    }

    Firebase.onAuthStateChanged((user) => {
      currentUser = user;
      renderAuthUI(user);

      if (user) {
        Firebase.subscribeUserData(
          user.uid,
          (cloudData) => {
            isApplyingCloudState = true;
            if (Array.isArray(cloudData.courses)) {
              state.courses = cloudData.courses;
            }
            if (cloudData.sharedProgress && typeof cloudData.sharedProgress === "object") {
              state.sharedProgress = cloudData.sharedProgress;
            }
            if (cloudData.theme) {
              state.theme = cloudData.theme;
              document.documentElement.setAttribute("data-theme", state.theme);
              renderThemeList();
            }
            if (cloudData.profile && typeof cloudData.profile === "object") {
              state.profile = cloudData.profile;
              renderAuthUI(currentUser);
            }
            if (Array.isArray(cloudData.spotifyItems)) {
              state.spotifyItems = cloudData.spotifyItems;
              renderSpotifyList();
            }
            if (Array.isArray(cloudData.todos)) {
              state.todos = cloudData.todos;
              renderTodos();
            }
            Storage.saveState(state);
            isApplyingCloudState = false;

            if (activeCourseId) {
              renderCourseView();
            } else {
              renderHome();
            }
          },
          () => {
            // First time this Google account logs in: upload current local courses to Cloud!
            Firebase.saveUserData(user.uid, state).catch((err) => {
              console.error("Initial cloud upload failed:", err);
            });
          }
        );
      } else {
        Firebase.stopUserSync();
      }
    });

    Firebase.subscribeSharedCourses(
      (courses) => {
        sharedCourses = courses;
        setSyncStatus("online", `Kho Chung đã đồng bộ (${courses.length})`);
        if (activeCourseId) {
          renderCourseView();
        } else {
          renderHome();
        }
      },
      () => {
        setSyncStatus("offline", "Kho Chung chưa kết nối");
      }
    );
  }

  // ---------- Spotify Floating Music Player ----------
  function ensureSpotifyItems() {
    if (!Array.isArray(state.spotifyItems)) {
      state.spotifyItems = Storage.createDefaultSpotifyItems();
    }
    return state.spotifyItems;
  }

  function resolveMusicEmbed(url) {
    const sp = Embed.buildSpotifyEmbedUrl(url);
    if (sp) return { provider: "spotify", embedUrl: sp };
    const yt = Embed.buildYouTubeMusicEmbedUrl(url);
    if (yt) return { provider: "youtube", embedUrl: yt };
    return null;
  }

  function renderSpotifyList() {
    const items = ensureSpotifyItems();
    if (!activeSpotifyId && items.length > 0) {
      activeSpotifyId = items[0].id;
    }

    el.spotifyList.innerHTML = items
      .map((item) => {
        const activeClass = item.id === activeSpotifyId ? "active" : "";
        const resolved = resolveMusicEmbed(item.url);
        const logoSrc = resolved && resolved.provider === "youtube"
          ? "assets/youtube.png"
          : "assets/spotify.png";
        return `
          <div class="spotify-chip ${activeClass}" data-spotify-select="${item.id}" title="${Embed.escapeHtml(item.title)}">
            <img src="${logoSrc}" class="inline-logo" alt="" />
            <span class="spotify-chip-label">${Embed.escapeHtml(item.title)}</span>
            <button type="button" class="spotify-chip-del" data-spotify-del="${item.id}" title="Xóa khỏi danh sách">✕</button>
          </div>
        `;
      })
      .join("");

    renderSpotifyEmbed();
  }

  function renderSpotifyEmbed() {
    const items = ensureSpotifyItems();
    const active = items.find((i) => i.id === activeSpotifyId) || items[0] || null;
    if (!active) {
      el.spotifyEmbedWrap.innerHTML = `<div class="spotify-tip">Dán link Spotify hoặc YouTube ở trên để nghe nhạc 🎧</div>`;
      spotifyEmbedLoadedId = null;
      return;
    }
    if (spotifyEmbedLoadedId === active.id) return;
    const resolved = resolveMusicEmbed(active.url);
    if (!resolved) {
      el.spotifyEmbedWrap.innerHTML = `<div class="spotify-tip">Link nhạc này không hợp lệ.</div>`;
      spotifyEmbedLoadedId = null;
      return;
    }
    spotifyEmbedLoadedId = active.id;
    el.spotifyEmbedWrap.innerHTML = `
      <iframe
        src="${Embed.escapeHtml(resolved.embedUrl)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        loading="lazy"
      ></iframe>
    `;
  }

  function toggleSpotifyPanel() {
    const isHidden = el.spotifyPanel.classList.contains("hidden");
    if (isHidden) {
      el.spotifyPanel.classList.remove("hidden", "minimized");
      el.btnSpotifyToggle.classList.add("active");
      renderSpotifyList();
    } else if (el.spotifyPanel.classList.contains("minimized")) {
      el.spotifyPanel.classList.remove("minimized");
    } else {
      el.spotifyPanel.classList.add("hidden");
      el.btnSpotifyToggle.classList.remove("active");
    }
  }

  function handleSpotifyAdd(e) {
    e.preventDefault();
    const url = el.spotifyUrlInput.value.trim();
    const resolved = resolveMusicEmbed(url);
    if (!resolved) {
      alert("Link chưa đúng định dạng Spotify hoặc YouTube! Hãy dán link open.spotify.com/... hoặc youtube.com/... / youtu.be/...");
      return;
    }
    const customTitle = el.spotifyTitleInput.value.trim();
    let defaultLabel = "Nhạc Spotify";
    if (resolved.provider === "youtube") {
      defaultLabel = url.includes("list=") ? "YouTube Playlist" : "Nhạc YouTube";
    } else {
      const kindMatch = url.match(/\/(track|playlist|album|episode|show|artist)\//i);
      defaultLabel = kindMatch ? `Spotify ${kindMatch[1]}` : "Nhạc Spotify";
    }
    const newItem = {
      id: Storage.generateId("sp"),
      title: customTitle || defaultLabel,
      url
    };
    ensureSpotifyItems().unshift(newItem);
    activeSpotifyId = newItem.id;
    spotifyEmbedLoadedId = null;
    persist();
    el.spotifyUrlInput.value = "";
    el.spotifyTitleInput.value = "";
    renderSpotifyList();
    showToast(`Đã thêm "${newItem.title}" 🎵`);
  }

  // ---------- Floating Study Timer ----------
  const basePageTitle = document.title;

  function initTimerUI() {
    if (!Timer) return;
    Timer.subscribe(
      ({ mode, isRunning, formatted }) => {
        el.timerDisplay.textContent = formatted;
        el.btnTimerStartPause.textContent = isRunning ? "⏸ Tạm dừng" : "▶ Bắt đầu";
        el.btnTimerToggle.classList.toggle("running", isRunning);
        if (isRunning) {
          el.timerTopLabel.textContent = formatted;
          el.timerTopLabel.classList.remove("hide-md");
          document.title = `(${formatted}) ${basePageTitle}`;
        } else {
          el.timerTopLabel.textContent = "Hẹn giờ";
          el.timerTopLabel.classList.add("hide-md");
          document.title = basePageTitle;
        }
        el.timerCustomRow.classList.toggle("hidden", mode !== "focus");
      },
      (finishedMode) => {
        const msg =
          finishedMode === "focus"
            ? "🎉 Hết giờ học tập rồi! Nghỉ ngơi 5 phút nhé!"
            : "☕ Hết giờ nghỉ rồi — quay lại học tiếp thôi!";
        showToast(msg);
      }
    );
  }

  // ---------- To-do List Drawer ----------
  function ensureTodos() {
    if (!Array.isArray(state.todos)) {
      state.todos = Storage.createDefaultTodos();
    }
    return state.todos;
  }

  function formatDueDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}`;
  }

  function renderTodos() {
    const todos = ensureTodos();
    const total = todos.length;
    const doneCount = todos.filter((t) => t.done).length;
    const activeCount = total - doneCount;
    const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    el.todoTopBadge.textContent = activeCount;
    el.todoTopBadge.classList.toggle("hidden", activeCount === 0);
    el.todoStatsText.textContent = `${doneCount} / ${total} việc đã xong (${percent}%)`;
    el.todoProgressFill.style.width = `${percent}%`;
    el.btnTodoClearDone.classList.toggle("hidden", doneCount === 0);

    const filtered = todos.filter((t) => {
      if (todoFilter === "active") return !t.done;
      if (todoFilter === "done") return t.done;
      return true;
    });

    if (filtered.length === 0) {
      el.todoList.innerHTML = `
        <div class="todo-empty">
          <div style="font-size: 2rem; margin-bottom: 6px;">${todoFilter === "done" ? "🌱" : "🎉"}</div>
          <div>${todoFilter === "done" ? "Chưa có việc nào hoàn thành." : "Tuyệt vời! Không còn việc nào tồn đọng."}</div>
        </div>
      `;
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const prioLabel = {
      high: "🔴 Gấp",
      normal: "🟡 Bình thường",
      low: "🟢 Thong thả"
    };

    el.todoList.innerHTML = filtered
      .map((t) => {
        const isOverdue = !t.done && t.due && t.due < todayStr;
        const dueHtml = t.due
          ? `<span class="todo-due-pill ${isOverdue ? "overdue" : ""}">📅 ${formatDueDate(t.due)}${isOverdue ? " (Quá hạn)" : ""}</span>`
          : "";
        return `
          <div class="todo-item ${t.done ? "done" : ""}">
            <input type="checkbox" class="todo-check" data-todo-toggle="${t.id}" ${t.done ? "checked" : ""} />
            <div class="todo-item-body">
              <div class="todo-item-text">${Embed.escapeHtml(t.text)}</div>
              <div class="todo-item-meta">
                <span class="todo-prio-pill ${t.priority || "normal"}">${prioLabel[t.priority] || prioLabel.normal}</span>
                ${dueHtml}
              </div>
            </div>
            <button type="button" class="todo-del-btn" data-todo-del="${t.id}" title="Xóa việc này">🗑️</button>
          </div>
        `;
      })
      .join("");
  }

  function openTodoDrawer() {
    el.todoBackdrop.classList.remove("hidden");
    el.todoDrawer.classList.remove("hidden");
    renderTodos();
    setTimeout(() => el.todoTextInput.focus(), 80);
  }

  function closeTodoDrawer() {
    el.todoBackdrop.classList.add("hidden");
    el.todoDrawer.classList.add("hidden");
  }

  function handleTodoAdd(e) {
    e.preventDefault();
    const text = el.todoTextInput.value.trim();
    if (!text) return;
    ensureTodos().unshift({
      id: Storage.generateId("todo"),
      text,
      priority: el.todoPrioritySelect.value || "normal",
      due: el.todoDueInput.value || "",
      done: false
    });
    persist();
    el.todoTextInput.value = "";
    el.todoDueInput.value = "";
    renderTodos();
    showToast("Đã thêm việc mới vào To-do ✅");
  }

  // ---------- Ambient Sound Mixer (Offline, Ad-Free) ----------
  function renderAmbientMixer() {
    if (!Ambient || !el.ambientMixerList) return;
    const activeCount = Ambient.getActiveCount();
    el.ambientActiveBadge.textContent = activeCount;
    el.ambientActiveBadge.classList.toggle("hidden", activeCount === 0);
    el.btnAmbientStopAll.classList.toggle("hidden", activeCount === 0);

    el.ambientMixerList.innerHTML = Ambient.SOUNDS.map((s) => {
      const playing = Ambient.isPlaying(s.id);
      const vol = Math.round(Ambient.getVolume(s.id) * 100);
      return `
        <div class="ambient-row ${playing ? "playing" : ""}">
          <div class="ambient-row-top">
            <div class="ambient-row-info">
              <span class="ambient-row-emoji">${s.emoji}</span>
              <div>
                <span class="ambient-row-name">${s.name}</span>
                <span class="ambient-row-desc">${s.desc}</span>
              </div>
            </div>
            <button type="button" class="ambient-toggle-btn" data-ambient-toggle="${s.id}">
              ${playing ? "Đang bật" : "Bật"}
            </button>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value="${vol}"
            class="ambient-slider"
            data-ambient-vol="${s.id}"
            title="Âm lượng ${s.name}"
          />
        </div>
      `;
    }).join("");
  }

  function setMusicTab(tabName) {
    const isAmbient = tabName === "ambient";
    el.musicTabStream.classList.toggle("hidden", isAmbient);
    el.musicTabAmbient.classList.toggle("hidden", !isAmbient);
    el.musicModeTabs.querySelectorAll("[data-music-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.musicTab === (isAmbient ? "ambient" : "stream"));
    });
    if (isAmbient) renderAmbientMixer();
  }

  // ---------- Theme Management ----------
  function applyTheme(themeId) {
    const valid = Data.THEMES.some((t) => t.id === themeId) ? themeId : "sakura";
    state.theme = valid;
    document.documentElement.setAttribute("data-theme", valid);
    persist();
    renderThemeList();
  }

  function renderThemeList() {
    el.themeList.innerHTML = Data.THEMES.map((t) => {
      const activeClass = state.theme === t.id ? "active" : "";
      const check = state.theme === t.id ? "✓" : "";
      return `
        <button type="button" class="theme-option ${activeClass}" data-theme-id="${t.id}">
          <span class="theme-option-left">
            <span class="theme-swatch" style="background: ${t.swatch}"></span>
            <span>${t.name}</span>
          </span>
          <span>${check}</span>
        </button>
      `;
    }).join("");
  }

  // ---------- View Navigation ----------
  function showHomeView() {
    activeCourseId = null;
    activeItemId = null;
    el.courseView.classList.add("hidden");
    el.homeView.classList.remove("hidden");
    renderHome();
  }

  function openCourse(courseId, preferredItemId = null) {
    const course = findCourseById(courseId);
    if (!course) {
      showHomeView();
      return;
    }
    activeCourseId = course.id;

    if (preferredItemId && findItemInCourse(course, preferredItemId)) {
      activeItemId = preferredItemId;
    } else {
      let firstId = null;
      for (const sec of course.sections || []) {
        if (sec.items && sec.items.length > 0) {
          firstId = sec.items[0].id;
          break;
        }
      }
      activeItemId = firstId;
    }

    el.homeView.classList.add("hidden");
    el.courseView.classList.remove("hidden");
    renderCourseView();
  }

  // ---------- Render Home Dashboard ----------
  function renderHome() {
    const all = getAllCourses();
    const overall = Storage.getOverallStats(all, state.sharedProgress);
    el.overallStats.textContent = `${overall.courseCount} môn học • ${overall.completed}/${overall.total} tài liệu đã hoàn thành`;
    el.overallPercent.textContent = `${overall.percent}%`;

    // Update scope tab counts
    el.countAll.textContent = all.length;
    el.countShared.textContent = sharedCourses.length;
    el.countPersonal.textContent = state.courses.length;

    let scopedCourses = all;
    if (activeScope === "shared") scopedCourses = sharedCourses;
    if (activeScope === "personal") scopedCourses = state.courses;

    const query = searchQuery.trim().toLowerCase();
    const filteredCourses = scopedCourses.filter((course) => {
      if (!query) return true;
      if (course.title.toLowerCase().includes(query)) return true;
      if ((course.description || "").toLowerCase().includes(query)) return true;
      return (course.sections || []).some(
        (sec) =>
          sec.title.toLowerCase().includes(query) ||
          (sec.items || []).some((item) => item.title.toLowerCase().includes(query))
      );
    });

    if (all.length === 0) {
      el.coursesGrid.innerHTML = "";
      el.emptyCoursesState.classList.remove("hidden");
      return;
    }

    el.emptyCoursesState.classList.add("hidden");

    if (filteredCourses.length === 0) {
      const emptyMsg = query
        ? `Không tìm thấy kết quả cho "${Embed.escapeHtml(searchQuery)}"`
        : activeScope === "shared"
          ? "Chưa có môn nào trong Kho Môn Chung 🌐"
          : "Chưa có môn riêng nào 🔒";
      const emptySub = query
        ? "Thử tìm bằng từ khóa khác hoặc xóa bộ lọc tìm kiếm nhé."
        : activeScope === "shared"
          ? "Bấm '＋ Thêm môn' rồi chọn 'Kho Môn Chung', hoặc mở 1 môn riêng rồi bấm '☁️ Đẩy lên Kho Chung' để cả nhóm cùng học!"
          : "Bấm '＋ Thêm môn' để tạo môn học riêng của bạn nhé.";

      el.coursesGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-emoji">${query ? "🔍" : activeScope === "shared" ? "🌐" : "🔒"}</div>
          <h3>${emptyMsg}</h3>
          <p>${emptySub}</p>
        </div>
      `;
      return;
    }

    el.coursesGrid.innerHTML = filteredCourses
      .map((course) => {
        const stats = Storage.getCourseStats(course, state.sharedProgress);
        const safeTitle = Embed.escapeHtml(course.title);
        const safeDesc = Embed.escapeHtml(course.description || "Bấm để mở danh sách bài học và tài liệu...");
        const safeEmoji = Embed.escapeHtml(course.emoji || "📚");
        const bannerColor = course.color || "#ffd6e7";
        const scopeBadge = course.isShared
          ? `<span class="course-scope-badge shared">🌐 Kho Chung • Tự cập nhật</span>`
          : `<span class="course-scope-badge personal">🔒 Môn Riêng</span>`;

        return `
          <article class="course-card" data-open-course="${course.id}">
            <div class="course-card-banner" style="background: ${bannerColor};">
              <div class="course-card-emoji">${safeEmoji}</div>
              <div class="course-card-actions">
                <button type="button" class="card-mini-btn" data-share-course="${course.id}" title="Chia sẻ môn học">🔗</button>
                <button type="button" class="card-mini-btn" data-edit-course="${course.id}" title="Chỉnh sửa môn học">✏️</button>
              </div>
            </div>
            <div class="course-card-body">
              ${scopeBadge}
              <h2 class="course-card-title">${safeTitle}</h2>
              <p class="course-card-desc">${safeDesc}</p>
              <div class="progress-meta">
                <span>${stats.completed} / ${stats.total} bài đã học</span>
                <strong>${stats.percent}%</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${stats.percent}%"></div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ---------- Render Course Detail View ----------
  function renderCourseView() {
    const course = getActiveCourse();
    if (!course) {
      showHomeView();
      return;
    }

    const stats = Storage.getCourseStats(course, state.sharedProgress);
    el.courseViewEmoji.textContent = course.emoji || "📚";
    el.courseViewEmoji.style.background = course.color || "var(--primary-soft)";
    el.courseViewTitle.textContent = course.isShared ? `${course.title} 🌐` : course.title;
    el.courseViewDesc.textContent =
      course.description ||
      (course.isShared
        ? "Môn thuộc Kho Chung — mọi bài học mới sẽ tự đồng bộ cho cả nhóm, tiến độ vẫn lưu riêng từng bạn."
        : "Không gian tài liệu & bài giảng của môn học này.");
    el.courseProgressText.textContent = `${stats.completed} / ${stats.total} bài đã học`;
    el.courseProgressPercent.textContent = `${stats.percent}%`;
    el.courseProgressFill.style.width = `${stats.percent}%`;
    el.sidebarItemCount.textContent = `${stats.total} mục`;

    // Show "Publish to Shared" button only for personal courses
    el.btnPublishToShared.classList.toggle("hidden", Boolean(course.isShared));

    renderSectionsSidebar(course);
    renderViewer(course);
  }

  function renderSectionsSidebar(course) {
    const sections = course.sections || [];
    const query = searchQuery.trim().toLowerCase();

    if (sections.length === 0) {
      el.sectionsContainer.innerHTML = `
        <div class="section-empty">
          Chưa có chương nào. Bấm <strong><img src="assets/folder.png" class="inline-logo" alt="" /> + Chương</strong> hoặc <strong>＋ Thêm tài liệu</strong> để bắt đầu!
        </div>
      `;
      return;
    }

    el.sectionsContainer.innerHTML = sections
      .map((sec) => {
        const items = (sec.items || []).filter((item) => {
          if (!query) return true;
          return (
            item.title.toLowerCase().includes(query) ||
            (item.note || "").toLowerCase().includes(query) ||
            sec.title.toLowerCase().includes(query)
          );
        });

        const itemsHtml =
          items.length === 0
            ? `<div class="section-empty">${query ? "Không có bài khớp từ khóa." : "Chưa có tài liệu trong chương này."}</div>`
            : items
                .map((item) => {
                  const resolvedType = item.type === "auto" || !item.type ? Embed.detectType(item.url) : item.type;
                  const meta = Embed.TYPE_META[resolvedType] || Embed.TYPE_META.link;
                  const isActive = item.id === activeItemId ? "active" : "";
                  const done = Storage.isItemCompleted(course, item, state.sharedProgress);
                  const isDone = done ? "completed" : "";

                  return `
                    <div class="lesson-item ${isActive} ${isDone}" data-select-item="${item.id}">
                      <input
                        type="checkbox"
                        class="lesson-check"
                        data-toggle-item="${item.id}"
                        ${done ? "checked" : ""}
                        title="Đánh dấu đã học xong (lưu riêng trên máy bạn)"
                      />
                      <div class="lesson-info">
                        <div class="lesson-title">${Embed.escapeHtml(item.title)}</div>
                        <div class="lesson-meta">${Embed.renderTypeIcon(resolvedType)} <span>${meta.label}</span></div>
                      </div>
                    </div>
                  `;
                })
                .join("");

        return `
          <div class="section-block">
            <div class="section-header">
              <span class="section-title"><img src="assets/folder.png" class="inline-logo" alt="" /> ${Embed.escapeHtml(sec.title)}</span>
              <div class="section-actions">
                <button type="button" class="section-mini-btn" data-add-item-to-sec="${sec.id}" title="Thêm tài liệu vào chương này">＋</button>
                <button type="button" class="section-mini-btn" data-edit-sec="${sec.id}" title="Sửa tên chương">✏️</button>
              </div>
            </div>
            <div class="lesson-list">${itemsHtml}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderViewer(course) {
    const found = activeItemId ? findItemInCourse(course, activeItemId) : null;
    if (!found) {
      el.viewerEmpty.classList.remove("hidden");
      el.viewerContent.classList.add("hidden");
      return;
    }

    const { item } = found;
    const resolvedType = item.type === "auto" || !item.type ? Embed.detectType(item.url) : item.type;
    const meta = Embed.TYPE_META[resolvedType] || Embed.TYPE_META.link;
    const done = Storage.isItemCompleted(course, item, state.sharedProgress);

    el.viewerEmpty.classList.add("hidden");
    el.viewerContent.classList.remove("hidden");

    el.viewerTypeBadge.innerHTML = `${Embed.renderTypeIcon(resolvedType)} <span>${meta.label}</span>`;
    el.viewerItemTitle.textContent = item.title;
    el.viewerCompleteCheck.checked = done;
    el.viewerOpenNewTab.href = item.url;
    el.embedContainer.innerHTML = Embed.renderEmbedHtml(item);

    if (item.note && item.note.trim()) {
      el.viewerNoteBox.classList.remove("hidden");
      el.viewerNoteText.textContent = item.note;
    } else {
      el.viewerNoteBox.classList.add("hidden");
      el.viewerNoteText.textContent = "";
    }
  }

  // ---------- Picker Builders ----------
  function renderEmojiPicker() {
    el.emojiPicker.innerHTML = Data.EMOJIS.map((em) => {
      const active = selectedEmoji === em ? "active" : "";
      return `<button type="button" class="emoji-chip ${active}" data-emoji="${em}">${em}</button>`;
    }).join("");
  }

  function renderColorPicker() {
    el.colorPicker.innerHTML = Data.CARD_COLORS.map((hex) => {
      const active = selectedColor === hex ? "active" : "";
      return `<button type="button" class="color-dot ${active}" data-color="${hex}" style="background:${hex};" title="${hex}"></button>`;
    }).join("");
  }

  function setCourseScope(scopeValue) {
    const val = scopeValue === "shared" ? "shared" : "personal";
    el.courseScopeInput.value = val;
    el.courseScopePicker.querySelectorAll("[data-course-scope]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.courseScope === val);
    });
  }

  // ---------- Course CRUD ----------
  function openCourseModal(course = null) {
    if (course) {
      el.courseModalTitle.textContent = course.isShared
        ? "Chỉnh sửa môn học (Kho Chung 🌐)"
        : "Chỉnh sửa môn học";
      el.courseIdInput.value = course.id;
      el.courseTitleInput.value = course.title;
      el.courseDescInput.value = course.description || "";
      el.courseScopeGroup.classList.add("hidden");
      setCourseScope(course.isShared ? "shared" : "personal");
      selectedEmoji = course.emoji || "📚";
      selectedColor = course.color || Data.CARD_COLORS[0];
      el.courseEmojiInput.value = selectedEmoji;
      el.btnDeleteCourseInModal.classList.remove("hidden");
    } else {
      el.courseModalTitle.textContent = "Thêm môn học mới";
      el.courseIdInput.value = "";
      el.courseTitleInput.value = "";
      el.courseDescInput.value = "";
      el.courseScopeGroup.classList.remove("hidden");
      setCourseScope(activeScope === "shared" ? "shared" : "personal");
      const count = getAllCourses().length;
      selectedEmoji = Data.EMOJIS[count % Data.EMOJIS.length];
      selectedColor = Data.CARD_COLORS[count % Data.CARD_COLORS.length];
      el.courseEmojiInput.value = selectedEmoji;
      el.btnDeleteCourseInModal.classList.add("hidden");
    }

    renderEmojiPicker();
    renderColorPicker();
    openModal(el.courseModal);
    setTimeout(() => el.courseTitleInput.focus(), 50);
  }

  async function handleCourseSubmit(e) {
    e.preventDefault();
    const id = el.courseIdInput.value;
    const title = el.courseTitleInput.value.trim();
    const description = el.courseDescInput.value.trim();
    const emoji = el.courseEmojiInput.value.trim() || selectedEmoji || "📚";
    const scope = el.courseScopeInput.value;
    if (!title) return;

    try {
      if (id) {
        const course = findCourseById(id);
        if (course) {
          course.title = title;
          course.description = description;
          course.emoji = emoji;
          course.color = selectedColor;
          await saveCourseChange(course);
          showToast(course.isShared ? "Đã cập nhật môn trên Kho Chung 🌐" : "Đã cập nhật môn học ✨");
        }
      } else {
        const newCourse = {
          id: Storage.generateId(scope === "shared" ? "shared" : "course"),
          title,
          emoji,
          color: selectedColor,
          description,
          isShared: scope === "shared",
          sections: [
            {
              id: Storage.generateId("sec"),
              title: "Chương 1: Tài liệu chung",
              items: []
            }
          ]
        };

        if (scope === "shared") {
          await Firebase.saveSharedCourse(newCourse);
          showToast(`Đã tạo môn "${title}" trên Kho Chung 🌐`);
        } else {
          state.courses.unshift(newCourse);
          persist();
          showToast(`Đã tạo môn "${title}" 🎉`);
        }
      }

      closeModal(el.courseModal);
      if (activeCourseId) {
        renderCourseView();
      } else {
        renderHome();
      }
    } catch (err) {
      alert("Không lưu được lên Firebase Kho Chung. Kiểm tra kết nối mạng hoặc Firestore Rules nhé!\n" + err.message);
    }
  }

  async function handleDeleteCourse() {
    const id = el.courseIdInput.value;
    const course = findCourseById(id);
    if (!course) return;
    const warning = course.isShared
      ? `Xóa môn "${course.title}" khỏi Kho Môn Chung? Mọi người trong nhóm sẽ không thấy môn này nữa!`
      : `Bạn có chắc muốn xóa môn "${course.title}" và toàn bộ tài liệu bên trong không?`;
    if (!confirm(warning)) return;

    try {
      if (course.isShared) {
        await Firebase.deleteSharedCourse(course.id);
        showToast(`Đã xóa "${course.title}" khỏi Kho Chung`);
      } else {
        state.courses = state.courses.filter((c) => c.id !== id);
        persist();
        showToast(`Đã xóa môn "${course.title}"`);
      }
      closeModal(el.courseModal);
      showHomeView();
    } catch (err) {
      alert("Không thể xóa trên Firebase: " + err.message);
    }
  }

  async function handlePublishCurrentCourseToShared() {
    const course = getActiveCourse();
    if (!course || course.isShared) return;
    if (!confirm(`Đẩy bản sao của môn "${course.title}" lên Kho Môn Chung để cả nhóm cùng xem và tự cập nhật khi thêm bài mới?`)) {
      return;
    }

    try {
      const cloned = Storage.cloneCourseForImport(course, true);
      cloned.id = Storage.generateId("shared");
      cloned.isShared = true;
      await Firebase.saveSharedCourse(cloned);
      showToast(`Đã đẩy "${course.title}" lên Kho Môn Chung 🌐`);
      openCourse(cloned.id);
    } catch (err) {
      alert("Không thể đẩy lên Firebase: " + err.message);
    }
  }

  // ---------- Section CRUD ----------
  function openSectionModal(section = null) {
    if (section) {
      el.sectionModalTitle.textContent = "Đổi tên chương / chủ đề";
      el.sectionIdInput.value = section.id;
      el.sectionTitleInput.value = section.title;
      el.btnDeleteSectionInModal.classList.remove("hidden");
    } else {
      el.sectionModalTitle.textContent = "Thêm chương / chủ đề mới";
      el.sectionIdInput.value = "";
      el.sectionTitleInput.value = "";
      el.btnDeleteSectionInModal.classList.add("hidden");
    }
    openModal(el.sectionModal);
    setTimeout(() => el.sectionTitleInput.focus(), 50);
  }

  async function handleSectionSubmit(e) {
    e.preventDefault();
    const course = getActiveCourse();
    if (!course) return;
    const secId = el.sectionIdInput.value;
    const title = el.sectionTitleInput.value.trim();
    if (!title) return;

    if (secId) {
      const sec = course.sections.find((s) => s.id === secId);
      if (sec) sec.title = title;
    } else {
      course.sections.push({
        id: Storage.generateId("sec"),
        title,
        items: []
      });
    }

    try {
      await saveCourseChange(course);
      showToast(secId ? "Đã cập nhật tên chương" : "Đã thêm chương mới");
      closeModal(el.sectionModal);
      renderCourseView();
    } catch (err) {
      alert("Lỗi đồng bộ Firebase: " + err.message);
    }
  }

  async function handleDeleteSection() {
    const course = getActiveCourse();
    if (!course) return;
    const secId = el.sectionIdInput.value;
    const sec = course.sections.find((s) => s.id === secId);
    if (!sec) return;
    if (!confirm(`Xóa chương "${sec.title}" và toàn bộ tài liệu trong chương này?`)) return;

    course.sections = course.sections.filter((s) => s.id !== secId);
    if (activeItemId && !findItemInCourse(course, activeItemId)) {
      activeItemId = null;
    }

    try {
      await saveCourseChange(course);
      closeModal(el.sectionModal);
      showToast("Đã xóa chương");
      renderCourseView();
    } catch (err) {
      alert("Lỗi đồng bộ Firebase: " + err.message);
    }
  }

  // ---------- Material CRUD ----------
  function setMaterialType(typeValue) {
    const val = typeValue || "auto";
    el.materialTypeSelect.value = val;
    if (!el.materialTypePicker) return;
    el.materialTypePicker.querySelectorAll("[data-material-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.materialType === val);
    });
  }

  async function openMaterialModal(existing = null, defaultSectionId = null) {
    const course = getActiveCourse();
    if (!course) return;

    if (!course.sections || course.sections.length === 0) {
      course.sections = [
        { id: Storage.generateId("sec"), title: "Chương 1: Tài liệu chung", items: [] }
      ];
      await saveCourseChange(course);
    }

    el.materialSectionSelect.innerHTML = course.sections
      .map((s) => `<option value="${s.id}">${Embed.escapeHtml(s.title)}</option>`)
      .join("");

    if (existing) {
      el.materialModalTitle.textContent = "Chỉnh sửa tài liệu";
      el.materialIdInput.value = existing.item.id;
      el.materialSectionSelect.value = existing.section.id;
      el.materialTitleInput.value = existing.item.title;
      el.materialUrlInput.value = existing.item.url;
      setMaterialType(existing.item.type || "auto");
      el.materialNoteInput.value = existing.item.note || "";
    } else {
      el.materialModalTitle.textContent = "Thêm bài học / tài liệu mới";
      el.materialIdInput.value = "";
      if (defaultSectionId) {
        el.materialSectionSelect.value = defaultSectionId;
      }
      el.materialTitleInput.value = "";
      el.materialUrlInput.value = "";
      setMaterialType("auto");
      el.materialNoteInput.value = "";
    }

    updateUrlAutoDetectHint();
    openModal(el.materialModal);
    setTimeout(() => el.materialTitleInput.focus(), 50);
  }

  function updateUrlAutoDetectHint() {
    const url = el.materialUrlInput.value.trim();
    if (!url) {
      el.urlAutoDetectHint.textContent = "Hệ thống sẽ tự nhận diện link YouTube / Google Drive để xem trực tiếp.";
      return;
    }
    const detected = Embed.detectType(url);
    const meta = Embed.TYPE_META[detected] || Embed.TYPE_META.link;
    el.urlAutoDetectHint.innerHTML = `✨ Tự nhận diện: ${Embed.renderTypeIcon(detected)} <strong>${meta.label}</strong>`;
  }

  async function handleMaterialSubmit(e) {
    e.preventDefault();
    const course = getActiveCourse();
    if (!course) return;

    const itemId = el.materialIdInput.value;
    const targetSecId = el.materialSectionSelect.value;
    const title = el.materialTitleInput.value.trim();
    const url = el.materialUrlInput.value.trim();
    const chosenType = el.materialTypeSelect.value;
    const type = chosenType === "auto" ? Embed.detectType(url) : chosenType;
    const note = el.materialNoteInput.value.trim();

    if (!title || !url) return;

    const targetSec = course.sections.find((s) => s.id === targetSecId) || course.sections[0];

    if (itemId) {
      const existing = findItemInCourse(course, itemId);
      if (existing) {
        existing.item.title = title;
        existing.item.url = url;
        existing.item.type = type;
        existing.item.note = note;

        if (existing.section.id !== targetSec.id) {
          existing.section.items = existing.section.items.filter((i) => i.id !== itemId);
          targetSec.items.push(existing.item);
        }
        activeItemId = existing.item.id;
      }
    } else {
      const newItem = {
        id: Storage.generateId("item"),
        title,
        type,
        url,
        note,
        completed: false
      };
      targetSec.items.push(newItem);
      activeItemId = newItem.id;
    }

    try {
      await saveCourseChange(course);
      showToast(
        course.isShared
          ? "Đã cập nhật lên Kho Chung — cả nhóm sẽ thấy ngay! 🌐"
          : itemId
            ? "Đã cập nhật tài liệu ✨"
            : "Đã thêm tài liệu mới 🎉"
      );
      closeModal(el.materialModal);
      renderCourseView();
    } catch (err) {
      alert("Lỗi đồng bộ Firebase: " + err.message);
    }
  }

  function toggleItemCompletion(itemId, isCompleted) {
    const course = getActiveCourse();
    const found = findItemInCourse(course, itemId);
    if (!found) return;

    if (course.isShared) {
      state.sharedProgress[itemId] = Boolean(isCompleted);
    } else {
      found.item.completed = Boolean(isCompleted);
    }
    persist();
    renderCourseView();
  }

  async function deleteActiveItem() {
    const course = getActiveCourse();
    const found = findItemInCourse(course, activeItemId);
    if (!found) return;
    if (!confirm(`Xóa tài liệu "${found.item.title}"?`)) return;

    found.section.items = found.section.items.filter((i) => i.id !== activeItemId);
    activeItemId = null;
    for (const sec of course.sections) {
      if (sec.items.length > 0) {
        activeItemId = sec.items[0].id;
        break;
      }
    }

    try {
      await saveCourseChange(course);
      showToast("Đã xóa tài liệu");
      renderCourseView();
    } catch (err) {
      alert("Lỗi đồng bộ Firebase: " + err.message);
    }
  }

  // ---------- Share & Export / Import ----------
  let sharingCourseId = null;

  function openShareCourseModal(courseId) {
    const course = findCourseById(courseId);
    if (!course) return;
    sharingCourseId = course.id;
    el.shareCourseName.textContent = `${course.emoji || "📚"} ${course.title}`;

    const shareUrl = Share.createShareUrl(course);
    el.shareLinkInput.value = shareUrl;

    if (window.location.protocol === "file:") {
      el.shareLinkWarning.textContent =
        "💡 Lưu ý: Bạn đang mở file trên máy (file://). Mở web bằng link Netlify để tạo link https:// gửi cho bạn bè nhé!";
    } else if (shareUrl.length > 3500) {
      el.shareLinkWarning.textContent =
        "⚠️ Môn học này có rất nhiều tài liệu nên link khá dài — khuyên dùng Cách 2 (file .json) hoặc đẩy lên Kho Môn Chung.";
    } else {
      el.shareLinkWarning.textContent = "✨ Link gọn đẹp! Gửi qua Messenger/Zalo là bạn bè mở và lưu được ngay.";
    }

    openModal(el.shareCourseModal);
  }

  function handleCopyShareLink() {
    el.shareLinkInput.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.shareLinkInput.value).then(() => {
        showToast("Đã sao chép link chia sẻ! 📋");
      });
    } else {
      document.execCommand("copy");
      showToast("Đã sao chép link chia sẻ! 📋");
    }
  }

  function handleExportSingleCourse() {
    const course = findCourseById(sharingCourseId);
    if (!course) return;
    const payload = {
      kind: "studyhub-course",
      version: 1,
      exportedAt: new Date().toISOString(),
      course: Storage.cloneCourseForImport(course, true)
    };
    const filename = `studyhub-${Storage.slugify(course.title)}.json`;
    Storage.downloadJsonFile(filename, payload);
    showToast("Đã tải file môn học (.json) 💾");
  }

  function handleExportAll() {
    const filename = `studyhub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    Storage.downloadJsonFile(filename, state);
    showToast("Đã tải bản sao lưu toàn bộ Môn Riêng 💾");
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = Share.parseUploadedJson(reader.result);
        const resetProgress = result.kind === "single";
        const importedCourses = result.courses.map((c) =>
          Storage.cloneCourseForImport(c, resetProgress)
        );
        state.courses = [...importedCourses, ...state.courses];
        persist();
        closeModal(el.dataModal);
        showHomeView();
        showToast(`Đã nhập thành công ${importedCourses.length} môn học! 🎉`);
      } catch (err) {
        alert("Không thể đọc file này. Hãy chọn đúng file .json xuất từ StudyHub nhé!");
      } finally {
        el.importFileInput.value = "";
      }
    };
    reader.readAsText(file);
  }

  function openIncomingSharePreview(courseData) {
    pendingSharedCourse = courseData;
    const secCount = (courseData.sections || []).length;
    let itemCount = 0;
    (courseData.sections || []).forEach((s) => {
      itemCount += (s.items || []).length;
    });

    el.incomingEmoji.textContent = courseData.emoji || "📚";
    el.incomingTitle.textContent = courseData.title || "Môn học được chia sẻ";
    el.incomingMeta.textContent = `${secCount} chương • ${itemCount} tài liệu`;
    openModal(el.incomingShareModal);
  }

  function handleConfirmIncomingShare() {
    if (!pendingSharedCourse) return;
    const cloned = Storage.cloneCourseForImport(pendingSharedCourse, true);
    state.courses.unshift(cloned);
    persist();
    pendingSharedCourse = null;
    closeModal(el.incomingShareModal);

    if (window.location.hash.startsWith("#share=")) {
      history.replaceState(null, "", window.location.href.split("#")[0]);
    }

    openCourse(cloned.id);
    showToast(`Đã thêm môn "${cloned.title}" vào StudyHub của bạn! 🎉`);
  }

  function checkUrlForSharedCourse() {
    const shared = Share.parseShareFromUrl(window.location.hash);
    if (shared) {
      openIncomingSharePreview(shared);
    }
  }

  // ---------- Event Listeners ----------
  function bindEvents() {
    el.btnLogoHome.addEventListener("click", showHomeView);
    el.btnTimerToggle.addEventListener("click", () => {
      el.timerPanel.classList.toggle("hidden");
    });
    el.btnTimerClose.addEventListener("click", () => {
      el.timerPanel.classList.add("hidden");
    });
    el.timerModeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-timer-mode]");
      if (!btn || !Timer) return;
      Timer.setMode(btn.dataset.timerMode);
      el.timerModeTabs.querySelectorAll("[data-timer-mode]").forEach((b) => {
        b.classList.toggle("active", b.dataset.timerMode === btn.dataset.timerMode);
      });
    });
    el.btnTimerApplyMins.addEventListener("click", () => {
      if (!Timer) return;
      Timer.setCustomMinutes(el.timerMinutesInput.value);
      showToast(`Đã đặt ${Timer.getCustomMinutes()} phút học 🍅`);
    });
    el.btnTimerStartPause.addEventListener("click", () => {
      if (Timer) Timer.toggle();
    });
    el.btnTimerReset.addEventListener("click", () => {
      if (Timer) Timer.reset();
    });
    el.btnTodoToggle.addEventListener("click", openTodoDrawer);
    el.btnTodoClose.addEventListener("click", closeTodoDrawer);
    el.todoBackdrop.addEventListener("click", closeTodoDrawer);
    el.todoAddForm.addEventListener("submit", handleTodoAdd);
    el.todoFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-todo-filter]");
      if (!btn) return;
      todoFilter = btn.dataset.todoFilter;
      el.todoFilters.querySelectorAll("[data-todo-filter]").forEach((b) => {
        b.classList.toggle("active", b.dataset.todoFilter === todoFilter);
      });
      renderTodos();
    });
    el.btnTodoClearDone.addEventListener("click", () => {
      state.todos = ensureTodos().filter((t) => !t.done);
      persist();
      renderTodos();
      showToast("Đã dọn các việc hoàn thành 🧹");
    });
    el.todoList.addEventListener("click", (e) => {
      const toggleEl = e.target.closest("[data-todo-toggle]");
      if (toggleEl) {
        const item = ensureTodos().find((t) => t.id === toggleEl.dataset.todoToggle);
        if (item) {
          item.done = toggleEl.checked;
          persist();
          renderTodos();
        }
        return;
      }
      const delBtn = e.target.closest("[data-todo-del]");
      if (delBtn) {
        state.todos = ensureTodos().filter((t) => t.id !== delBtn.dataset.todoDel);
        persist();
        renderTodos();
      }
    });
    el.btnSpotifyToggle.addEventListener("click", toggleSpotifyPanel);
    el.musicModeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-music-tab]");
      if (!btn) return;
      setMusicTab(btn.dataset.musicTab);
    });
    el.ambientMixerList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ambient-toggle]");
      if (!btn || !Ambient) return;
      Ambient.toggle(btn.dataset.ambientToggle);
      renderAmbientMixer();
    });
    el.ambientMixerList.addEventListener("input", (e) => {
      const slider = e.target.closest("[data-ambient-vol]");
      if (!slider || !Ambient) return;
      Ambient.setVolume(slider.dataset.ambientVol, Number(slider.value) / 100);
    });
    el.btnAmbientStopAll.addEventListener("click", () => {
      if (!Ambient) return;
      Ambient.stopAll();
      renderAmbientMixer();
      showToast("Đã tắt tất cả âm thanh nền 🔇");
    });
    el.btnSpotifyMinimize.addEventListener("click", () => {
      el.spotifyPanel.classList.remove("expanded");
      el.spotifyPanel.classList.toggle("minimized");
    });
    el.btnSpotifyClose.addEventListener("click", () => {
      el.spotifyPanel.classList.add("hidden");
      el.btnSpotifyToggle.classList.remove("active");
    });
    el.btnSpotifyExpand.addEventListener("click", () => {
      el.spotifyPanel.classList.remove("minimized");
      el.spotifyPanel.classList.toggle("expanded");
    });
    el.spotifyAddForm.addEventListener("submit", handleSpotifyAdd);
    el.spotifyList.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-spotify-del]");
      if (delBtn) {
        e.stopPropagation();
        const id = delBtn.dataset.spotifyDel;
        state.spotifyItems = ensureSpotifyItems().filter((i) => i.id !== id);
        if (activeSpotifyId === id) {
          activeSpotifyId = state.spotifyItems[0] ? state.spotifyItems[0].id : null;
          spotifyEmbedLoadedId = null;
        }
        persist();
        renderSpotifyList();
        return;
      }
      const chip = e.target.closest("[data-spotify-select]");
      if (chip) {
        activeSpotifyId = chip.dataset.spotifySelect;
        renderSpotifyList();
      }
    });
    el.btnBackHome.addEventListener("click", showHomeView);
    el.btnAddCourseTop.addEventListener("click", () => openCourseModal(null));
    el.btnEmptyAddCourse.addEventListener("click", () => openCourseModal(null));
    el.btnEmptyImport.addEventListener("click", () => openModal(el.dataModal));
    el.btnDataModal.addEventListener("click", () => openModal(el.dataModal));
    el.btnOpenAuth.addEventListener("click", openAuthModal);
    el.btnGoogleLogin.addEventListener("click", handleGoogleLogin);
    el.btnLogout.addEventListener("click", handleLogout);
    el.btnLogoutInProfile.addEventListener("click", handleLogout);
    el.authModeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-auth-mode]");
      if (!btn) return;
      setAuthMode(btn.dataset.authMode);
    });
    el.authAccountForm.addEventListener("submit", handleAccountFormSubmit);
    el.btnOpenProfile.addEventListener("click", openProfileModal);
    el.profileNameInput.addEventListener("input", updateProfilePreview);
    el.profileAvatarFileInput.addEventListener("change", handleProfileAvatarUpload);
    el.btnResetProfileAvatar.addEventListener("click", () => {
      draftProfileAvatarDataUrl = "";
      draftProfileEmoji = "";
      renderProfileEmojiPicker();
      updateProfilePreview();
    });
    el.profileEmojiPicker.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-profile-emoji]");
      if (!chip) return;
      draftProfileEmoji = chip.dataset.profileEmoji;
      draftProfileAvatarDataUrl = "";
      renderProfileEmojiPicker();
      updateProfilePreview();
    });
    el.profileForm.addEventListener("submit", handleProfileSubmit);

    // Scope Tabs
    el.scopeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-scope]");
      if (!btn) return;
      activeScope = btn.dataset.scope;
      el.scopeTabs.querySelectorAll("[data-scope]").forEach((t) => {
        t.classList.toggle("active", t.dataset.scope === activeScope);
      });
      renderHome();
    });

    // Search
    el.searchInput.addEventListener("input", () => {
      searchQuery = el.searchInput.value;
      el.btnClearSearch.classList.toggle("hidden", !searchQuery);
      if (activeCourseId) {
        renderSectionsSidebar(getActiveCourse());
      } else {
        renderHome();
      }
    });

    el.btnClearSearch.addEventListener("click", () => {
      searchQuery = "";
      el.searchInput.value = "";
      el.btnClearSearch.classList.add("hidden");
      if (activeCourseId) {
        renderSectionsSidebar(getActiveCourse());
      } else {
        renderHome();
      }
    });

    // Theme dropdown
    el.btnThemeMenu.addEventListener("click", (e) => {
      e.stopPropagation();
      el.themeDropdown.classList.toggle("hidden");
    });

    el.themeList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-theme-id]");
      if (!btn) return;
      applyTheme(btn.dataset.themeId);
      el.themeDropdown.classList.add("hidden");
      showToast("Đã đổi màu giao diện 🎨");
    });

    document.addEventListener("click", (e) => {
      if (!el.themeDropdown.contains(e.target) && !el.btnThemeMenu.contains(e.target)) {
        el.themeDropdown.classList.add("hidden");
      }
    });

    // Courses Grid delegation
    el.coursesGrid.addEventListener("click", (e) => {
      const shareBtn = e.target.closest("[data-share-course]");
      if (shareBtn) {
        e.stopPropagation();
        openShareCourseModal(shareBtn.dataset.shareCourse);
        return;
      }

      const editBtn = e.target.closest("[data-edit-course]");
      if (editBtn) {
        e.stopPropagation();
        openCourseModal(findCourseById(editBtn.dataset.editCourse));
        return;
      }

      const card = e.target.closest("[data-open-course]");
      if (card) {
        openCourse(card.dataset.openCourse);
      }
    });

    // Course Detail header actions
    el.btnPublishToShared.addEventListener("click", handlePublishCurrentCourseToShared);
    el.btnShareCourse.addEventListener("click", () => {
      if (activeCourseId) openShareCourseModal(activeCourseId);
    });
    el.btnEditCurrentCourse.addEventListener("click", () => {
      const course = getActiveCourse();
      if (course) openCourseModal(course);
    });
    el.btnAddSection.addEventListener("click", () => openSectionModal(null));
    el.btnAddMaterial.addEventListener("click", () => openMaterialModal(null));
    el.btnViewerAddMaterial.addEventListener("click", () => openMaterialModal(null));

    // Sidebar delegation
    el.sectionsContainer.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-item-to-sec]");
      if (addBtn) {
        openMaterialModal(null, addBtn.dataset.addItemToSec);
        return;
      }

      const editSecBtn = e.target.closest("[data-edit-sec]");
      if (editSecBtn) {
        const course = getActiveCourse();
        const sec = course && course.sections.find((s) => s.id === editSecBtn.dataset.editSec);
        if (sec) openSectionModal(sec);
        return;
      }

      const checkbox = e.target.closest("[data-toggle-item]");
      if (checkbox) {
        e.stopPropagation();
        toggleItemCompletion(checkbox.dataset.toggleItem, checkbox.checked);
        return;
      }

      const lessonRow = e.target.closest("[data-select-item]");
      if (lessonRow) {
        activeItemId = lessonRow.dataset.selectItem;
        renderCourseView();
      }
    });

    // Viewer actions
    el.viewerCompleteCheck.addEventListener("change", () => {
      if (activeItemId) {
        toggleItemCompletion(activeItemId, el.viewerCompleteCheck.checked);
      }
    });

    el.btnEditActiveItem.addEventListener("click", () => {
      const found = findItemInCourse(getActiveCourse(), activeItemId);
      if (found) openMaterialModal(found);
    });

    el.btnDeleteActiveItem.addEventListener("click", deleteActiveItem);

    // Course Modal pickers & form
    el.courseScopePicker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-course-scope]");
      if (!btn) return;
      setCourseScope(btn.dataset.courseScope);
    });

    el.emojiPicker.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-emoji]");
      if (!chip) return;
      selectedEmoji = chip.dataset.emoji;
      el.courseEmojiInput.value = selectedEmoji;
      renderEmojiPicker();
    });

    el.colorPicker.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-color]");
      if (!dot) return;
      selectedColor = dot.dataset.color;
      renderColorPicker();
    });

    el.courseForm.addEventListener("submit", handleCourseSubmit);
    el.btnDeleteCourseInModal.addEventListener("click", handleDeleteCourse);

    // Section Modal form
    el.sectionForm.addEventListener("submit", handleSectionSubmit);
    el.btnDeleteSectionInModal.addEventListener("click", handleDeleteSection);

    // Material Modal form
    el.materialUrlInput.addEventListener("input", updateUrlAutoDetectHint);
    el.materialTypePicker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-material-type]");
      if (!btn) return;
      setMaterialType(btn.dataset.materialType);
    });
    el.materialForm.addEventListener("submit", handleMaterialSubmit);

    // Share & Data Modals
    el.btnCopyShareLink.addEventListener("click", handleCopyShareLink);
    el.btnExportSingleCourse.addEventListener("click", handleExportSingleCourse);
    el.btnExportAll.addEventListener("click", handleExportAll);
    el.importFileInput.addEventListener("change", handleImportFile);
    el.btnImportFromLink.addEventListener("click", () => {
      const raw = el.pasteShareLinkInput.value.trim();
      const parsed = Share.parseShareFromUrl(raw);
      if (!parsed) {
        alert("Link không hợp lệ hoặc không chứa dữ liệu chia sẻ (#share=...).");
        return;
      }
      el.pasteShareLinkInput.value = "";
      closeModal(el.dataModal);
      openIncomingSharePreview(parsed);
    });
    el.btnConfirmIncomingShare.addEventListener("click", handleConfirmIncomingShare);

    // Modal close buttons & backdrop click
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modal = document.getElementById(btn.dataset.close);
        if (modal) closeModal(modal);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach((m) => closeModal(m));
        el.themeDropdown.classList.add("hidden");
        closeTodoDrawer();
      }
    });

    window.addEventListener("hashchange", checkUrlForSharedCourse);
  }

  // ---------- Boot ----------
  applyTheme(state.theme || "sakura");
  renderAuthUI(null);
  renderTodos();
  initTimerUI();
  bindEvents();
  showHomeView();
  checkUrlForSharedCourse();
  initFirebaseSync();
})();
