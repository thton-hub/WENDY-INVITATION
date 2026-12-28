
document.addEventListener("DOMContentLoaded", () => {
  const pages = Array.from(document.querySelectorAll(".page"));
  const openButton = document.getElementById("openLetter");
  const music = document.getElementById("bgMusic");

  const curtainLeft = document.getElementById("curtainLeft");
  const curtainRight = document.getElementById("curtainRight");

  let currentPage = document.querySelector(".page.active") || pages[0];
  let isTransitioning = false;
  let musicStarted = false;

  const TRANSITION_TIME = 650;

  // =========================
  // PERSONALIZE GUEST NAME
  // =========================

  const guestName = document.getElementById("guestName");
  const guest = new URLSearchParams(window.location.search).get("to");

  if (guest && guest.trim() && guestName) {
    guestName.textContent = guest.replace(/\+/g, " ").trim();
  }

  // =========================
  // BACKGROUND MUSIC
  // =========================

  function startMusic() {
    if (!music || musicStarted) return;

    musicStarted = true;
    music.loop = false;
    music.currentTime = 0;

    const playPromise = music.play();

    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn("Trình duyệt chưa cho phép phát nhạc:", error);
        musicStarted = false;
      });
    }
  }

  // =========================
  // PAGE TRANSITION
  // =========================

  function getPage(pageId) {
    return document.getElementById(pageId);
  }

  function showPage(pageId, useCurtain = false) {
    const nextPage = getPage(pageId);

    if (!nextPage || nextPage === currentPage || isTransitioning) {
      return;
    }

    isTransitioning = true;

    const previousPage = currentPage;

    pages.forEach((page) => {
      page.classList.remove("is-entering", "is-leaving");
    });

    nextPage.classList.add("active");

    if (useCurtain) {
      document.body.classList.add("curtains-active");
    }

    previousPage.classList.add("is-leaving");
    nextPage.classList.add("is-entering");

    window.scrollTo(0, 0);

    window.setTimeout(() => {
      previousPage.classList.remove(
        "active",
        "is-leaving",
        "is-entering"
      );

      nextPage.classList.remove("is-entering", "is-leaving");
      nextPage.classList.add("active");

      currentPage = nextPage;

      if (useCurtain) {
        document.body.classList.remove("curtains-active");
      }

      isTransitioning = false;
    }, TRANSITION_TIME);
  }

  // =========================
  // OPEN ENVELOPE
  // FIX: ALLOW REOPENING AFTER RETURNING TO COVER
  // =========================

  if (openButton) {
    openButton.addEventListener("click", () => {
      if (isTransitioning) return;

      // Giữ trạng thái phong bì đã mở.
      // Không chặn thao tác bấm lần tiếp theo.
      if (!openButton.classList.contains("opened")) {
        openButton.classList.add("opened");
      }

      // Nhạc chỉ bắt đầu một lần, không tự phát lại từ đầu.
      startMusic();

      // Cho phép quay lại trang thư bất cứ lúc nào.
      window.setTimeout(() => {
        showPage("page2", true);
      }, 350);
    });
  }

  // =========================
  // NAVIGATION BUTTONS
  // =========================

  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      const destination = button.dataset.go;
      showPage(destination);
    });
  });

  // =========================
  // IMAGE FALLBACK
  // =========================

  document.querySelectorAll(".photo-slot img, .cover-photo img").forEach((img) => {
    img.addEventListener("error", () => {
      img.style.opacity = "0";
      img.style.background = "#eadfd5";
      img.alt = "Ảnh sẽ được cập nhật sau";
    });
  });

  // =========================
  // KEYBOARD NAVIGATION
  // =========================

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isTransitioning) {
      return;
    }

    if (event.key === "ArrowRight") {
      const currentIndex = pages.indexOf(currentPage);

      if (currentIndex < pages.length - 1) {
        showPage(pages[currentIndex + 1].id);
      }
    }

    if (event.key === "ArrowLeft") {
      const currentIndex = pages.indexOf(currentPage);

      if (currentIndex > 0) {
        showPage(pages[currentIndex - 1].id);
      }
    }
  });
});
