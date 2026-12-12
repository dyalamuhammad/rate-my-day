let currentAudio = $state(null);
let currentId = $state(null);

export const audioManager = {
  get currentId() {
    return currentId;
  },
  play(id, url) {
    if (currentId === id && currentAudio) {
      // klik tombol yang sama → toggle pause/play
      if (currentAudio.paused) currentAudio.play();
      else currentAudio.pause();
      return;
    }
    // hentikan yang lama
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    const audio = new Audio(url);
    audio.addEventListener("ended", () => {
      if (currentId === id) {
        currentId = null;
        currentAudio = null;
      }
    });
    audio.play();
    currentAudio = audio;
    currentId = id;
  },
  stop() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    currentAudio = null;
    currentId = null;
  },
};
