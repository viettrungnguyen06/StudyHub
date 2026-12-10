/* ==========================================================
   StudyHub — Smart URL Parser & Embedded Viewer (YouTube, Drive, PDF)
   ========================================================== */

window.StudyHubEmbed = {
  TYPE_META: {
    youtube: { icon: "▶️", logo: "assets/youtube.png", label: "Video YouTube" },
    drive: { icon: "📄", logo: "assets/drive.png", label: "Google Drive" },
    spotify: { icon: "🎵", logo: "assets/spotify.png", label: "Spotify" },
    pdf: { icon: "📕", label: "Tài liệu PDF" },
    link: { icon: "🔗", label: "Trang web" }
  },

  renderTypeIcon(type) {
    const meta = this.TYPE_META[type] || this.TYPE_META.link;
    if (meta.logo) {
      return `<img src="${meta.logo}" class="inline-logo" alt="${this.escapeHtml(meta.label)}" />`;
    }
    return `<span>${meta.icon}</span>`;
  },

  detectType(url) {
    if (!url) return "link";
    const lower = url.toLowerCase();
    if (this.extractYouTubeId(url)) return "youtube";
    if (this.buildSpotifyEmbedUrl(url)) return "spotify";
    if (
      lower.includes("drive.google.com") ||
      lower.includes("docs.google.com")
    ) {
      return "drive";
    }
    if (/\.pdf(\?.*|#.*)?$/i.test(lower)) return "pdf";
    return "link";
  },

  buildSpotifyEmbedUrl(url) {
    try {
      const parsed = new URL(url);
      if (!parsed.hostname.includes("spotify.com")) return null;
      // Handles /playlist/ID, /intl-vi/track/ID, /album/ID, /episode/ID, /show/ID, /embed/...
      const match = parsed.pathname.match(/\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|playlist|album|episode|show|artist)\/([A-Za-z0-9]+)/i);
      if (!match) return null;
      const kind = match[1].toLowerCase();
      const id = match[2];
      return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`;
    } catch (e) {
      return null;
    }
  },

  extractYouTubeId(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "");
      if (host === "youtu.be") {
        return parsed.pathname.slice(1).split("/")[0] || null;
      }
      if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
        if (parsed.pathname === "/watch") {
          return parsed.searchParams.get("v");
        }
        const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
        if (match) return match[2];
      }
    } catch (e) {
      return null;
    }
    return null;
  },

  buildYouTubeMusicEmbedUrl(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "");
      if (
        host !== "youtu.be" &&
        host !== "youtube.com" &&
        host !== "m.youtube.com" &&
        host !== "music.youtube.com"
      ) {
        return null;
      }
      const listId = parsed.searchParams.get("list");
      const videoId = this.extractYouTubeId(url);
      if (videoId) {
        const listPart = listId ? `&list=${encodeURIComponent(listId)}` : "";
        return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0${listPart}`;
      }
      if (listId) {
        return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`;
      }
    } catch (e) {
      return null;
    }
    return null;
  },

  buildDrivePreviewUrl(url) {
    try {
      // Standard Drive file link: /file/d/<ID>/view
      const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
      if (fileMatch) {
        return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
      }
      // Drive open?id=<ID>
      const parsed = new URL(url);
      if (parsed.hostname.includes("drive.google.com") && parsed.searchParams.get("id")) {
        return `https://drive.google.com/file/d/${parsed.searchParams.get("id")}/preview`;
      }
      // Google Docs / Slides / Sheets: /document/d/<ID>/edit -> /preview
      const docsMatch = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([^/?#]+)/i);
      if (docsMatch) {
        return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
      }
    } catch (e) {
      return null;
    }
    return null;
  },

  escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  renderEmbedHtml(item) {
    const resolvedType = item.type === "auto" || !item.type
      ? this.detectType(item.url)
      : item.type;

    const safeUrl = this.escapeHtml(item.url);

    if (resolvedType === "youtube") {
      const videoId = this.extractYouTubeId(item.url);
      if (videoId) {
        const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`;
        const isFileProtocol = window.location.protocol === "file:";
        const tipHtml = isFileProtocol
          ? `<div class="embed-tip">💡 Mẹo: Khi mở bằng file trên máy, một số video YouTube có bản quyền có thể yêu cầu bấm <strong>↗ Mở tab mới</strong>. Khi đưa web lên mạng (GitHub Pages / Netlify) sẽ xem trực tiếp mượt hơn.</div>`
          : "";
        return `
          <div class="embed-frame-video">
            <iframe
              src="${embedUrl}"
              title="${this.escapeHtml(item.title)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
            ></iframe>
          </div>
          ${tipHtml}
        `;
      }
    }

    if (resolvedType === "drive") {
      const previewUrl = this.buildDrivePreviewUrl(item.url);
      if (previewUrl) {
        return `
          <iframe
            class="embed-frame-doc"
            src="${this.escapeHtml(previewUrl)}"
            title="${this.escapeHtml(item.title)}"
            allow="autoplay"
          ></iframe>
          <div class="embed-tip">💡 Nếu tài liệu Google Drive yêu cầu quyền truy cập hoặc chưa hiện, hãy bấm <strong>↗ Mở tab mới</strong> ở góc trên.</div>
        `;
      }
    }

    if (resolvedType === "spotify") {
      const spotifyEmbed = this.buildSpotifyEmbedUrl(item.url);
      if (spotifyEmbed) {
        return `
          <iframe
            class="embed-frame-spotify"
            src="${this.escapeHtml(spotifyEmbed)}"
            title="${this.escapeHtml(item.title)}"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          ></iframe>
          <div class="embed-tip">🎵 Đăng nhập Spotify trên trình duyệt này để nghe trọn bài không bị giới hạn 30 giây nhé!</div>
        `;
      }
    }

    if (resolvedType === "pdf") {
      return `
        <iframe
          class="embed-frame-doc"
          src="${safeUrl}"
          title="${this.escapeHtml(item.title)}"
        ></iframe>
        <div class="embed-tip">💡 Nếu trình duyệt không hiển thị trực tiếp file PDF này, bấm <strong>↗ Mở tab mới</strong> để xem đầy đủ.</div>
      `;
    }

    return `
      <div class="embed-fallback-card">
        <div class="embed-fallback-icon">🌐</div>
        <h3>Tài liệu trang web bên ngoài</h3>
        <div class="embed-fallback-url" title="${safeUrl}">${safeUrl}</div>
        <div>
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            ↗ Mở trang tài liệu ngay
          </a>
        </div>
      </div>
    `;
  }
};
