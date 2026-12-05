const stageElements = Array.from(document.querySelectorAll(".screen[data-stage]"));
const stageIds = stageElements.map((stage) => stage.dataset.stage);
const particles = document.getElementById("particles");
const giftButton = document.getElementById("giftButton");
const backgroundMusic = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");
const musicStatus = document.getElementById("musicStatus");
const playingMusicIcon = document.querySelector(".music-toggle__icon--playing");
const pausedMusicIcon = document.querySelector(".music-toggle__icon--paused");
const pinContent = document.querySelector(".pin-content");
const pinDisplay = document.getElementById("pinDisplay");
const pinMessage = document.getElementById("pinMessage");
const keypad = document.getElementById("keypad");
const cakeButton = document.getElementById("cakeButton");
const birthdayScene = document.querySelector(".birthday-scene");
const wishPrompt = document.getElementById("wishPrompt");
const envelopeButton = document.getElementById("envelopeButton");
const envelopeLetter = document.getElementById("envelopeLetter");
const envelopeHint = document.getElementById("envelopeHint");
const envelopeContinue = document.getElementById("envelopeContinue");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");

if (stageElements.length !== 8 || !particles || !giftButton || !backgroundMusic || !musicToggle || !musicStatus || !playingMusicIcon || !pausedMusicIcon || !keypad || !lightbox || !document.getElementById("restartButton")) {
    throw new Error("The birthday experience is missing required page elements.");
}

backgroundMusic.volume = 0.4;

let activeStage = "gift";
let enteredPin = "";
let pinUnlocked = false;
let pinPending = false;
let giftPending = false;
let pinFeedbackTimer = 0;
let pinSuccessTimer = 0;
let cakeEffectsTimer = 0;
let finalHeartsTimer = 0;

for (let index = 0; index < 72; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.setProperty("--size", `${1 + Math.random() * 2.5}px`);
    particle.style.setProperty("--duration", `${2.5 + Math.random() * 5}s`);
    particle.style.setProperty("--delay", `${Math.random() * -6}s`);
    if (index % 5 === 0) {
        particle.style.setProperty("--particle-color", "#f28bb7");
    }
    particles.appendChild(particle);
}

document.querySelectorAll(".confetti-field").forEach((field) => {
    const colors = ["#e8c47c", "#e987b8", "#a886c9", "#f3e5b7"];
    for (let index = 0; index < 26; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti";
        piece.style.setProperty("--left", `${Math.random() * 100}%`);
        piece.style.setProperty("--color", colors[index % colors.length]);
        piece.style.setProperty("--duration", `${5 + Math.random() * 7}s`);
        piece.style.setProperty("--delay", `${Math.random() * -12}s`);
        field.appendChild(piece);
    }
});

function showStage(stageId) {
    const targetIndex = stageIds.indexOf(stageId);
    const currentIndex = stageIds.indexOf(activeStage);

    if (targetIndex === -1) {
        return;
    }

    const movingForward = targetIndex === currentIndex + 1;
    const movingBack = targetIndex === currentIndex - 1;

    if (!movingForward && !movingBack) {
        return;
    }
    if (stageId === "celebration" && !pinUnlocked) {
        return;
    }

    stageElements.forEach((stage) => {
        const isActive = stage.dataset.stage === stageId;
        stage.classList.toggle("active", isActive);
        stage.setAttribute("aria-hidden", String(!isActive));
    });

    activeStage = stageId;
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (stageId === "finalLetter") {
        startFinalHearts();
    }
}

function updateMusicToggle() {
    const isPlaying = !backgroundMusic.paused && !backgroundMusic.ended;
    playingMusicIcon.hidden = !isPlaying;
    pausedMusicIcon.hidden = isPlaying;
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.title = isPlaying ? "Pause background music" : "Play background music";
    musicToggle.classList.toggle("is-playing", isPlaying);
}

function requestMusicPlayback() {
    musicStatus.textContent = "";
    backgroundMusic.play().catch(() => {
        musicStatus.textContent = "Music could not start. Check that music/birthday-song.mp3 is a playable audio file, then try again.";
        musicToggle.title = "Check that music/birthday-song.mp3 is a playable audio file.";
        updateMusicToggle();
    });
}

function startFinalHearts() {
    window.clearTimeout(finalHeartsTimer);
    document.getElementById("finalHeartsOverlay")?.remove();

    const overlay = document.createElement("div");
    const heartEmojis = ["💗", "❤️", "🤍", "💖", "💕"];
    overlay.id = "finalHeartsOverlay";
    overlay.className = "final-hearts-overlay";
    overlay.setAttribute("aria-hidden", "true");

    for (let index = 0; index < 50; index += 1) {
        const heart = document.createElement("span");
        const maxSize = Math.min(42, Math.max(24, window.innerWidth * 0.07));
        const size = 22 + Math.random() * (maxSize - 22);
        heart.className = "final-falling-heart";
        heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.fontSize = `${size}px`;
        heart.style.setProperty("--heart-rotation", `${Math.random() * 40 - 20}deg`);
        heart.style.setProperty("--heart-drift", `${Math.random() * 100 - 50}px`);
        heart.style.setProperty("--fall-duration", `${1.72 + Math.random() * 0.18}s`);
        heart.style.animationDelay = `${Math.random() * 0.08}s`;
        overlay.appendChild(heart);
    }

    document.body.appendChild(overlay);
    finalHeartsTimer = window.setTimeout(() => {
        overlay.remove();
        finalHeartsTimer = 0;
    }, 2000);
}

backgroundMusic.addEventListener("play", updateMusicToggle);
backgroundMusic.addEventListener("pause", updateMusicToggle);
backgroundMusic.addEventListener("error", () => {
    musicStatus.textContent = "Music could not load. Check that music/birthday-song.mp3 is a playable audio file.";
    musicToggle.title = "Music could not load. Check music/birthday-song.mp3.";
    updateMusicToggle();
});

musicToggle.addEventListener("click", () => {
    if (backgroundMusic.paused || backgroundMusic.ended) {
        requestMusicPlayback();
    } else {
        backgroundMusic.pause();
    }
});

function updatePinDisplay() {
    const dots = pinDisplay.querySelectorAll(".pin-dot");
    dots.forEach((dot, index) => {
        dot.classList.toggle("filled", index < enteredPin.length);
    });
    pinDisplay.setAttribute(
        "aria-label",
        `Four digit PIN, ${enteredPin.length} ${enteredPin.length === 1 ? "digit" : "digits"} entered`
    );
}

function resetPinMessage() {
    pinMessage.textContent = "Your surprise is waiting.";
    pinMessage.classList.remove("is-error");
    pinMessage.classList.remove("is-success");
    pinContent.classList.remove("is-success");
    pinDisplay.classList.remove("is-error", "is-success");
    keypad.classList.remove("is-error", "is-success");
}

function submitPin() {
    if (enteredPin.length !== 4 || pinPending) {
        return;
    }

    if (enteredPin === "0812") {
        pinPending = true;
        pinMessage.textContent = "Sweetie, Welcome! ❤️";
        pinMessage.classList.remove("is-error");
        pinMessage.classList.add("is-success");
        pinContent.classList.add("is-success");
        pinDisplay.classList.add("is-success");
        keypad.classList.add("is-success");
        pinSuccessTimer = window.setTimeout(() => {
            pinUnlocked = true;
            enteredPin = "";
            pinPending = false;
            pinSuccessTimer = 0;
            pinMessage.classList.remove("is-success");
            pinContent.classList.remove("is-success");
            pinDisplay.classList.remove("is-success");
            keypad.classList.remove("is-success");
            updatePinDisplay();
            showStage("celebration");
        }, 1500);
        return;
    }

    pinPending = true;
    pinMessage.textContent = "Oops! Sweetie, try again! 💗";
    pinMessage.classList.add("is-error");
    pinDisplay.classList.remove("is-error");
    keypad.classList.remove("is-error");
    void pinDisplay.offsetWidth;
    pinDisplay.classList.add("is-error");
    keypad.classList.add("is-error");
    pinFeedbackTimer = window.setTimeout(() => {
        enteredPin = "";
        pinPending = false;
        pinFeedbackTimer = 0;
        pinDisplay.classList.remove("is-error");
        keypad.classList.remove("is-error");
        updatePinDisplay();
    }, 620);
    updatePinDisplay();
}

function enterDigit(digit) {
    if (activeStage !== "pin" || pinPending || enteredPin.length >= 4) {
        return;
    }
    if (pinMessage.classList.contains("is-error") || pinMessage.classList.contains("is-success")) {
        resetPinMessage();
    }
    enteredPin += digit;
    updatePinDisplay();
    if (enteredPin.length === 4) {
        submitPin();
    }
}

giftButton.addEventListener("click", () => {
    if (giftPending) {
        return;
    }
    requestMusicPlayback();
    giftPending = true;
    giftButton.classList.add("is-opening");
    window.setTimeout(() => {
        showStage("pin");
        giftPending = false;
        giftButton.classList.remove("is-opening");
    }, 620);
});

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || activeStage !== "pin" || pinPending) {
        return;
    }

    if (button.dataset.number !== undefined) {
        enterDigit(button.dataset.number);
    } else if (button.dataset.action === "delete") {
        enteredPin = enteredPin.slice(0, -1);
        resetPinMessage();
        updatePinDisplay();
    } else if (button.dataset.action === "clear") {
        enteredPin = "";
        resetPinMessage();
        updatePinDisplay();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.open) {
        lightbox.close();
        return;
    }

    if (activeStage !== "pin" || pinPending) {
        return;
    }

    if (/^\d$/.test(event.key)) {
        event.preventDefault();
        enterDigit(event.key);
    } else if (event.key === "Backspace") {
        event.preventDefault();
        enteredPin = enteredPin.slice(0, -1);
        resetPinMessage();
        updatePinDisplay();
    } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
        enteredPin = "";
        resetPinMessage();
        updatePinDisplay();
    }
});

document.addEventListener("click", (event) => {
    const nextButton = event.target.closest("[data-next]");
    if (nextButton && !nextButton.disabled) {
        showStage(nextButton.dataset.next);
        return;
    }

    const backButton = event.target.closest("[data-back]");
    if (backButton) {
        if (activeStage === "pin") {
            window.clearTimeout(pinFeedbackTimer);
            window.clearTimeout(pinSuccessTimer);
            pinFeedbackTimer = 0;
            pinSuccessTimer = 0;
            enteredPin = "";
            pinPending = false;
            updatePinDisplay();
            resetPinMessage();
        }
        showStage(backButton.dataset.back);
    }
});

cakeButton.addEventListener("click", () => {
    cakeButton.classList.add("is-loved");
    cakeButton.classList.remove("is-bouncing");
    birthdayScene.classList.remove("is-celebrating");
    void cakeButton.offsetWidth;
    void birthdayScene.offsetWidth;
    cakeButton.classList.add("is-bouncing");
    birthdayScene.classList.add("is-celebrating");
    wishPrompt.textContent = "Make a wish, Sweetie! ❤️";
    cakeButton.setAttribute("aria-label", "Make a wish, Sweetie!");
    window.clearTimeout(cakeEffectsTimer);
    cakeEffectsTimer = window.setTimeout(() => {
        birthdayScene.classList.remove("is-celebrating");
        cakeEffectsTimer = 0;
    }, 1450);
});

envelopeButton.addEventListener("click", () => {
    const isOpen = envelopeButton.classList.toggle("is-open");
    envelopeButton.setAttribute("aria-expanded", String(isOpen));
    envelopeLetter.classList.toggle("is-visible", isOpen);
    envelopeContinue.disabled = !isOpen;
    envelopeHint.textContent = isOpen ? "A little reminder, whenever you need it." : "Tap the envelope to open your letter";
});

document.querySelectorAll(".memory-card").forEach((card) => {
    card.addEventListener("click", () => {
        lightboxImage.src = card.dataset.image;
        lightboxImage.alt = card.querySelector("img").alt;
        lightboxCaption.textContent = card.dataset.caption;
        lightbox.showModal();
    });
});

document.querySelector(".lightbox__close").addEventListener("click", () => {
    lightbox.close();
});

lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
        lightbox.close();
    }
});

lightbox.addEventListener("close", () => {
    lightboxImage.removeAttribute("src");
});

document.getElementById("restartButton").addEventListener("click", () => {
    enteredPin = "";
    pinUnlocked = false;
    pinPending = false;
    giftPending = false;
    window.clearTimeout(pinFeedbackTimer);
    window.clearTimeout(pinSuccessTimer);
    window.clearTimeout(cakeEffectsTimer);
    pinFeedbackTimer = 0;
    pinSuccessTimer = 0;
    cakeEffectsTimer = 0;
    giftButton.classList.remove("is-opening");
    cakeButton.classList.remove("is-loved", "is-bouncing");
    birthdayScene.classList.remove("is-celebrating");
    cakeButton.setAttribute("aria-label", "Make a birthday wish");
    wishPrompt.textContent = "Tap the cake and make a wish";
    envelopeButton.classList.remove("is-open");
    envelopeButton.setAttribute("aria-expanded", "false");
    envelopeLetter.classList.remove("is-visible");
    envelopeHint.textContent = "Tap the envelope to open your letter";
    envelopeContinue.disabled = true;
    updatePinDisplay();
    resetPinMessage();
    stageElements.forEach((stage) => {
        const isActive = stage.dataset.stage === "gift";
        stage.classList.toggle("active", isActive);
        stage.setAttribute("aria-hidden", String(!isActive));
    });
    activeStage = "gift";
    window.scrollTo({ top: 0, behavior: "smooth" });
});

updatePinDisplay();
