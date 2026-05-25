const weddingDate = new Date("2026-12-12T08:00:00+07:00");
const body = document.body;
const openBoarding = document.getElementById("openBoarding");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const scanLine = document.querySelector(".scan-line");
const scrollPlane = document.querySelector(".scroll-plane");
const rsvpModal = document.getElementById("rsvpModal");
const openRsvp = document.getElementById("openRsvp");
const closeRsvp = document.getElementById("closeRsvp");
const rsvpForm = document.getElementById("rsvpForm");
const formNote = document.getElementById("formNote");

if (window.lucide) {
  window.lucide.createIcons();
}

const setMusicState = () => {
  musicToggle.classList.toggle("playing", !bgMusic.paused);
  musicToggle.setAttribute("aria-label", bgMusic.paused ? "Putar musik" : "Jeda musik");
};

const tryPlayMusic = async () => {
  try {
    await bgMusic.play();
  } catch (error) {
    formNote.textContent = "";
  } finally {
    setMusicState();
  }
};

openBoarding.addEventListener("click", () => {
  scanLine.classList.add("active");
  setTimeout(() => {
    body.classList.add("boarding-open");
    document.getElementById("invitation").scrollIntoView({ behavior: "smooth" });
  }, 360);
  setTimeout(() => scanLine.classList.remove("active"), 900);
  tryPlayMusic();
});

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    tryPlayMusic();
  } else {
    bgMusic.pause();
    setMusicState();
  }
});

const pad = (value, length = 2) => String(value).padStart(length, "0");

const animateNumber = (element, value) => {
  if (element.textContent !== value) {
    element.textContent = value;
    element.style.animation = "none";
    element.offsetHeight;
    element.style.animation = "";
  }
};

const updateCountdown = () => {
  const now = new Date();
  const diff = Math.max(0, weddingDate - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  animateNumber(document.getElementById("days"), pad(days, 3));
  animateNumber(document.getElementById("hours"), pad(hours));
  animateNumber(document.getElementById("minutes"), pad(minutes));
  animateNumber(document.getElementById("seconds"), pad(seconds));
};

updateCountdown();
setInterval(updateCountdown, 1000);

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, { threshold: 0.16 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const parallax = () => {
  const scrolled = window.scrollY;
  document.querySelectorAll(".hero-media").forEach((element) => {
    element.style.transform = `translateY(${scrolled * 0.08}px) scale(1.04)`;
  });
  if (scrollPlane) {
    const track = Math.min(window.innerHeight - 180, 120 + scrolled * 0.12);
    scrollPlane.style.transform = `translateY(${track}px) rotate(${Math.min(28, scrolled * 0.02)}deg)`;
  }
};

window.addEventListener("scroll", parallax, { passive: true });

openRsvp.addEventListener("click", () => {
  rsvpModal.classList.add("show");
  rsvpModal.setAttribute("aria-hidden", "false");
});

const hideRsvp = () => {
  rsvpModal.classList.remove("show");
  rsvpModal.setAttribute("aria-hidden", "true");
};

closeRsvp.addEventListener("click", hideRsvp);
rsvpModal.addEventListener("click", (event) => {
  if (event.target === rsvpModal) hideRsvp();
});

rsvpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(rsvpForm);
  const name = data.get("name") || "Tamu";
  formNote.textContent = `Terima kasih, ${name}. Konfirmasi boarding Anda telah tercatat di perangkat ini.`;
  rsvpForm.reset();
});

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const account = button.dataset.copy;
    const markCopied = () => {
      button.innerHTML = '<i data-lucide="check"></i>Copied';
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => {
        button.innerHTML = '<i data-lucide="copy"></i>Copy';
        if (window.lucide) window.lucide.createIcons();
      }, 1600);
    };

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(account);
      } else {
        const helper = document.createElement("textarea");
        helper.value = account;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      markCopied();
    } catch (error) {
      button.textContent = account;
    }
  });
});
