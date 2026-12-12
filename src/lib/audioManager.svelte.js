let currentAudio = $state(null);
let currentId = $state(null);
let isPlaying = $state(false);

export const audioManager = {
  get currentId() {
    return currentId;
  },

  get isPlaying() {
    return isPlaying;
  },

  play(id, url) {
    if (currentId === id && currentAudio) {
      if (currentAudio.paused) {
        currentAudio.play();
      } else {
        currentAudio.pause();
      }
      return;
    }

    // Hentikan audio sebelumnya
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    const audio = new Audio(url);

    audio.addEventListener("play", () => {
      if (currentAudio === audio) isPlaying = true;
    });

    audio.addEventListener("pause", () => {
      if (currentAudio === audio) isPlaying = false;
    });

    audio.addEventListener("ended", () => {
      if (currentAudio === audio) {
        currentId = null;
        currentAudio = null;
        isPlaying = false;
      }
    });

    currentAudio = audio;
    currentId = id;
    isPlaying = false;

    audio.play().catch(() => {
      if (currentAudio === audio) {
        currentId = null;
        currentAudio = null;
        isPlaying = false;
      }
    });
  },

  stop() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }

    currentAudio = null;
    currentId = null;
    isPlaying = false;
  },
};
