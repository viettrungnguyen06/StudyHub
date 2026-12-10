/* ==========================================================
   StudyHub — Preset Themes, Emojis, Pastel Colors & Starter Data
   ========================================================== */

window.StudyHubData = {
  THEMES: [
    { id: "sakura", name: "Sakura Pink", swatch: "#f8b4d9" },
    { id: "matcha", name: "Matcha Green", swatch: "#a7dfb8" },
    { id: "sky", name: "Sky Pastel", swatch: "#a8d1ff" },
    { id: "lavender", name: "Lavender", swatch: "#c8b6ff" },
    { id: "peach", name: "Peach Cream", swatch: "#ffcca8" },
    { id: "cozy-dark", name: "Cozy Dark", swatch: "#2c3044" }
  ],

  EMOJIS: [
    "💻", "📐", "🇬🇧", "📚", "🧪", "🎨",
    "📊", "🧠", "⚡", "🌍", "🎵", "📝",
    "🚀", "🔬", "📖", "🏆"
  ],

  CARD_COLORS: [
    "#ffd6e7", // Sakura
    "#d8f3dc", // Matcha
    "#d6eaff", // Sky
    "#e5dbff", // Lavender
    "#ffe3cc", // Peach
    "#fff3c4", // Butter Yellow
    "#d3f9f5", // Mint
    "#f3d9fa"  // Lilac
  ],

  createDefaultData() {
    return {
      version: 1,
      theme: "sakura",
      courses: [
        {
          id: "course-c-basics",
          title: "Lập trình C cơ bản",
          emoji: "💻",
          color: "#d6eaff",
          description: "Tổng hợp bài giảng, slide và bài tập thực hành ngôn ngữ C.",
          sections: [
            {
              id: "sec-c-1",
              title: "Chương 1: Làm quen & Nhập xuất",
              items: [
                {
                  id: "item-c-1",
                  title: "Bài 1: Cài đặt & Chương trình Hello World trong C",
                  type: "youtube",
                  url: "https://www.youtube.com/watch?v=KJgsSFOSQv0",
                  note: "Xem phần giới thiệu biến, printf và scanf cơ bản.",
                  completed: true
                },
                {
                  id: "item-c-2",
                  title: "Tài liệu tham khảo cú pháp C (DevDocs)",
                  type: "link",
                  url: "https://devdocs.io/c/",
                  note: "Tra cứu nhanh thư viện stdio.h, math.h, string.h.",
                  completed: false
                }
              ]
            },
            {
              id: "sec-c-2",
              title: "Chương 2: Vòng lặp & Hàm",
              items: [
                {
                  id: "item-c-3",
                  title: "Bài tập luyện vòng lặp for / while",
                  type: "link",
                  url: "https://www.learn-c.org/",
                  note: "Thực hành trực tiếp trên trình duyệt, không cần cài IDE.",
                  completed: false
                }
              ]
            }
          ]
        },
        {
          id: "course-web-start",
          title: "Nhập môn Làm Web (HTML/CSS/JS)",
          emoji: "🎨",
          color: "#ffd6e7",
          description: "Lộ trình tự học làm web dành cho người đã biết lập trình C cơ bản.",
          sections: [
            {
              id: "sec-w-1",
              title: "Phần 1: Khung xương HTML & CSS Pastel",
              items: [
                {
                  id: "item-w-1",
                  title: "MDN Web Docs — Bắt đầu với HTML",
                  type: "link",
                  url: "https://developer.mozilla.org/vi/docs/Learn/Getting_started_with_the_web/HTML_basics",
                  note: "Đọc hiểu cách hoạt động của thẻ HTML và thuộc tính.",
                  completed: false
                },
                {
                  id: "item-w-2",
                  title: "Mẹo dùng StudyHub: Bạn có thể dán link Google Drive vào đây!",
                  type: "link",
                  url: "https://drive.google.com/",
                  note: "Bấm nút '+ Thêm tài liệu' ở góc trên phải rồi dán link YouTube hoặc Google Drive bất kỳ để xem ngay trong khung này.",
                  completed: false
                }
              ]
            }
          ]
        }
      ]
    };
  }
};
