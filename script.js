const progress = document.getElementById("progress");
const song = document.getElementById("song");
const controlIcon = document.getElementById("controlIcon");
const playPauseButton = document.querySelector(".play-pause-btn");
const nextButton = document.querySelector(".controls button.forward");
const prevButton = document.querySelector(".controls button.backward");
const songName = document.querySelector(".music-player h1 span");
const artistName = document.querySelector(".music-player p");

const songs = [
  {
    title: "Symphony",
    name: "Clean Bandit ft. Zara Larsson",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Clean-Bandit-Symphony.mp3",
  },
  {
    title: "Pawn It All",
    name: "Alicia Keys",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Pawn-It-All.mp3",
  },
  {
    title: "Seni Dert Etmeler",
    name: "Madrigal",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Madrigal-Seni-Dert-Etmeler.mp3",
  },
  {
    title: "Instant Crush",
    name: "Daft Punk ft. Julian Casablancas",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Daft-Punk-Instant-Crush.mp3",
  },
  {
    title: "As It Was",
    name: "Harry Styles",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Harry-Styles-As-It-Was.mp3",
  },

  {
    title: "Physical",
    name: "Dua Lipa",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Dua-Lipa-Physical.mp3",
  },
  {
    title: "Delicate",
    name: "Taylor Swift",
    source:
      "https://github.com/ecemgo/mini-samples-great-tricks/raw/main/song-list/Taylor-Swift-Delicate.mp3",
  },
];

// Copy the slides once so the loop has no empty gaps on wide screens
const wrapper = document.querySelector(".swiper-wrapper");
const slideCount = wrapper.children.length;
[...wrapper.children].forEach((slide) => {
  wrapper.appendChild(slide.cloneNode(true));
});

let currentSongIndex = 3;

// Small picture in the player, same as the big centre picture
const cover = document.querySelector(".music-player .cover");
cover.src = wrapper.children[currentSongIndex].querySelector("img").src;

// Each song plays for this many seconds
const CLIP_SECONDS = 30;
const currentTimeText = document.getElementById("currentTime");
const totalTimeText = document.getElementById("totalTime");
const favButton = document.querySelector(".fav-btn");
const shuffleButton = document.querySelector(".controls button.shuffle");
const repeatButton = document.querySelector(".controls button.repeat");
let shuffleOn = false;
let repeatOn = false;

// Favourite song titles are kept in the browser's local storage
const FAV_KEY = "favouriteSongs";
let favourites = [];
try {
  const saved = JSON.parse(localStorage.getItem(FAV_KEY));
  if (Array.isArray(saved)) favourites = saved;
} catch (error) {
  // storage blocked or damaged: start with no favourites
}

function showFavourite() {
  const isFav = favourites.includes(songs[currentSongIndex].title);
  favButton.setAttribute("aria-pressed", isFav);
  favButton.firstElementChild.className = `${isFav ? "fa-solid" : "fa-regular"} fa-heart`;
}

favButton.addEventListener("click", () => {
  const title = songs[currentSongIndex].title;
  favourites = favourites.includes(title)
    ? favourites.filter((item) => item !== title)
    : [...favourites, title];
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favourites));
  } catch (error) {
    // storage blocked: the heart still works until the page closes
  }
  showFavourite();
});

function formatTime(seconds) {
  return `00:${String(Math.floor(seconds)).padStart(2, "0")}`;
}

function showProgress(seconds) {
  const max = Number(progress.max) || CLIP_SECONDS;
  progress.value = seconds;
  progress.style.setProperty("--played", `${(seconds / max) * 100}%`);
  currentTimeText.textContent = formatTime(seconds);
}

// A long song title scrolls sideways so it can be read in full
function fitTitle() {
  const box = songName.parentElement;
  box.classList.remove("scrolling");
  const extra = songName.offsetWidth - box.clientWidth;
  if (extra > 0) {
    box.style.setProperty("--shift", `-${extra}px`);
    box.classList.add("scrolling");
  }
}
window.addEventListener("resize", fitTitle);
document.fonts.ready.then(fitTitle);

function updateSongInfo() {
  songName.textContent = songs[currentSongIndex].title;
  artistName.textContent = songs[currentSongIndex].name;
  song.src = songs[currentSongIndex].source;
  progress.max = CLIP_SECONDS;
  showProgress(0);
  showFavourite();
  fitTitle();
}

const player = document.querySelector(".music-player");

// The button icon and the wave follow what the audio is really doing
song.addEventListener("play", () => {
  player.classList.add("playing");
  controlIcon.classList.replace("fa-play", "fa-pause");
});
song.addEventListener("pause", () => {
  player.classList.remove("playing");
  controlIcon.classList.replace("fa-pause", "fa-play");
});

function playSong() {
  // play() fails if the browser blocks it or the song changes first
  song.play()?.catch(() => {});
}

function playPause() {
  if (song.paused) {
    playSong();
  } else {
    song.pause();
  }
}

function nextSong() {
  if (shuffleOn) {
    // jump 1 to 9 pictures ahead, so it is never the same picture
    const jump = 1 + Math.floor(Math.random() * (slideCount - 1));
    swiper.slideToLoop((swiper.realIndex + jump) % (slideCount * 2));
  } else {
    swiper.slideNext();
  }
}

let lastFinish = 0;

function finishSong() {
  // the end can be reported twice before the next song loads: act only once
  if (Date.now() - lastFinish < 1000) return;
  lastFinish = Date.now();
  if (repeatOn) {
    song.currentTime = 0;
    showProgress(0);
    playSong();
  } else {
    nextSong();
  }
}

song.addEventListener("timeupdate", () => {
  if (song.currentTime >= CLIP_SECONDS) {
    finishSong();
  } else {
    showProgress(song.currentTime);
  }
});

song.addEventListener("loadedmetadata", () => {
  progress.max = Math.min(CLIP_SECONDS, song.duration || CLIP_SECONDS);
  totalTimeText.textContent = formatTime(Number(progress.max));
});

song.addEventListener("ended", finishSong);

playPauseButton.addEventListener("click", playPause);

progress.addEventListener("input", () => {
  // stop just short of the end so dragging does not skip the song
  const seconds = Math.min(Number(progress.value), Number(progress.max) - 0.5);
  song.currentTime = seconds;
  showProgress(seconds);
});

progress.addEventListener("change", playSong);

// Only one of shuffle and repeat can be on. Tapping the active one turns it off.
function setMode(shuffle, repeat) {
  shuffleOn = shuffle;
  repeatOn = repeat;
  shuffleButton.setAttribute("aria-pressed", shuffle);
  repeatButton.setAttribute("aria-pressed", repeat);
}

shuffleButton.addEventListener("click", () => setMode(!shuffleOn, false));
repeatButton.addEventListener("click", () => setMode(false, !repeatOn));

updateSongInfo();

const swiper = new Swiper(".swiper", {
  effect: "coverflow",
  centeredSlides: true,
  initialSlide: 3,
  loop: true,
  slidesPerView: "auto",
  grabCursor: true,
  spaceBetween: 40,
  // less space on phones, so the next pictures still peek in
  breakpoints: { 0: { spaceBetween: 16 }, 601: { spaceBetween: 40 } },
  coverflowEffect: {
    rotate: 25,
    stretch: 0,
    depth: 50,
    modifier: 1,
    slideShadows: false,
  },
});

nextButton.addEventListener("click", nextSong);
prevButton.addEventListener("click", () => swiper.slidePrev());

swiper.on("realIndexChange", () => {
  // 10 pictures share 7 songs, so the song list repeats
  currentSongIndex = (swiper.realIndex % slideCount) % songs.length;
  // look the picture up by its number: its position changes while looping
  cover.src = wrapper.querySelector(
    `[data-swiper-slide-index="${swiper.realIndex}"] img`
  ).src;
  updateSongInfo();
  playSong();
});
