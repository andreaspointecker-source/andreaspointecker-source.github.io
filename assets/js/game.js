// SONGS FROM FIREBASE
const songs = [
  {
    title: "The Scientist",
    artist: "Coldplay",
    year: 2002,
    genre: "Pop",
    playlist: "2000s Hits",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b9/b4/2a/b9b42ad1-1e25-5096-da43-497a247e69a3/190295978051.jpg/512x512bb.jpg",
    preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ae/a6/27/aea62715-e6ae-9562-ba81-1f969a2ee2fa/mzaf_9054259057357054559.plus.aac.p.m4a",
    appleMusic: "https://music.apple.com/de/album/the-scientist/1122775993?i=1122776155&uo=4"
  },
  {
    title: "Welcome to the Black Parade",
    artist: "My Chemical Romance",
    year: 2006,
    genre: "Rock",
    playlist: "2000s Hits",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/56/99/8a/56998a1c-efe7-fdf0-2b1d-e2da88d8df52/093624917724.jpg/512x512bb.jpg",
    preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/3e/89/c3/3e89c31b-d115-21be-1433-a5879fd26ffb/mzaf_8935836115613487885.plus.aac.p.m4a",
    appleMusic: "https://music.apple.com/de/album/welcome-to-the-black-parade/1156310650?i=1156310692&uo=4"
  },
  {
    title: "7 Days",
    artist: "Craig David",
    year: 2000,
    genre: "R&B",
    playlist: "2000s Hits",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/60/1e/27/601e27d3-e057-fde1-6b33-aa839c4d2526/886446379371.jpg/512x512bb.jpg",
    preview: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/2b/be/b6/2bbeb680-1c54-b291-9939-db84d606df38/mzaf_10024522447480986230.plus.aac.p.m4a",
    appleMusic: "https://music.apple.com/de/album/7-days/1209606459?i=1209606571&uo=4"
  }
];

let currentRoundIndex = 0;
let currentQType = null;

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const nextBtn = document.getElementById('next-btn');
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const finalScreen = document.getElementById('final-screen');
const finalDownloadBtn = document.getElementById('final-download-btn');

// Set dynamic download link based on OS
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
if (isIOS && finalDownloadBtn) {
  finalDownloadBtn.href = "https://apps.apple.com/app/beatmaster-music-quiz-game/id6769146005";
}

const audio = document.getElementById('audio-engine');
const vinylPlayer = document.getElementById('vinyl-player');
const vinylWrapper = document.getElementById('vinyl-wrapper');
const vinylArm = document.getElementById('vinyl-arm');
const progressFg = document.getElementById('progress-fg');
const currentRoundEl = document.getElementById('current-round');
const phaseBadgeTop = document.getElementById('phase-badge-top');
const gameplayQuestion = document.getElementById('gameplay-question');

const shuffleContainer = document.getElementById('shuffle-container');
const questionReveal = document.getElementById('question-reveal');
const countdownOverlay = document.getElementById('countdown-overlay');
const countdownNumber = document.getElementById('countdown-number');
const resultScreen = document.getElementById('result-screen');
const resultBg = document.getElementById('result-bg');
const resultCover = document.getElementById('result-cover');
const songTitleRes = document.getElementById('song-title-res');
const songArtistRes = document.getElementById('song-artist-res');
const songMetaRes = document.getElementById('song-meta-res');
const correctAnswerMain = document.getElementById('correct-answer-main');
const resultQType = document.getElementById('result-q-type');

startBtn.addEventListener('click', () => {
  audio.load();
  audio.play().then(() => audio.pause()).catch(() => {});
  startGame();
});

document.getElementById('home-btn').addEventListener('click', () => location.reload());
restartBtn.addEventListener('click', startGame);
nextBtn.addEventListener('click', () => {
  currentRoundIndex++;
  if (currentRoundIndex < songs.length) {
    loadRound();
  } else {
    gameScreen.hidden = true;
    finalScreen.hidden = false;
  }
});

function startGame() {
  currentRoundIndex = 0;
  startScreen.hidden = true;
  finalScreen.hidden = true;
  gameScreen.hidden = false;
  loadRound();
}

const questionTypes = [
  { id: 'title',  label: "Wie heißt der Song?",            resultLabel: "WELCHER TITEL?",         pick: (s) => s.title },
  { id: 'artist', label: "Wer singt den Song?",            resultLabel: "WER IST DER INTERPRET?", pick: (s) => s.artist },
  { id: 'year',   label: "Aus welchem Jahr ist der Song?", resultLabel: "AUS WELCHEM JAHR?",      pick: (s) => s.year }
];

// Alle laufenden Timer mit Handle, damit nichts doppelt oder verspätet feuert
const timers = { shuffle: null, reveal: null, countdown: null, music: null, fallback: null, playDelay: null, progress: null };
let resolved = false;
let roundPlaying = false;

function clearTimers() {
  clearTimeout(timers.shuffle);
  clearTimeout(timers.reveal);
  clearInterval(timers.countdown);
  clearTimeout(timers.music);
  clearTimeout(timers.fallback);
  clearTimeout(timers.playDelay);
  clearInterval(timers.progress);
}

function loadRound() {
  clearTimers();
  resolved = false;
  roundPlaying = false;
  const song = songs[currentRoundIndex];
  currentRoundEl.textContent = currentRoundIndex + 1;
  
  resultScreen.hidden = true;
  vinylPlayer.hidden = true;
  questionReveal.hidden = true;
  countdownOverlay.hidden = true;
  phaseBadgeTop.textContent = "MISCHEN";
  
  shuffleContainer.hidden = false;
  const cards = document.querySelectorAll('.shuffle-card');
  cards.forEach((c, idx) => {
    c.style.animationDelay = (idx * 0.1) + 's';
    c.classList.add('animating');
  });
  
  timers.shuffle = setTimeout(() => {
    cards.forEach(c => c.classList.remove('animating'));
    shuffleContainer.hidden = true;
    
    currentQType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
    questionReveal.textContent = currentQType.label;
    questionReveal.hidden = false;
    phaseBadgeTop.textContent = "DEINE FRAGE";
    
    timers.reveal = setTimeout(() => {
      questionReveal.hidden = true;
      startCountdown(() => {
        playMusic(song);
      });
    }, 3000);
  }, 3000);
}

function startCountdown(callback) {
  countdownOverlay.hidden = false;
  let count = 3;
  countdownNumber.textContent = count;
  
  timers.countdown = setInterval(() => {
    count--;
    if (count > 0) {
      countdownNumber.textContent = count;
    } else {
      clearInterval(timers.countdown);
      countdownOverlay.hidden = true;
      callback();
    }
  }, 1000);
}

function playMusic(song) {
  phaseBadgeTop.textContent = "HÖR GENAU HIN";
  gameplayQuestion.textContent = currentQType.label;
  vinylPlayer.hidden = false;
  roundPlaying = true;
  
  audio.src = song.preview;
  audio.load();
  
  progressFg.style.strokeDashoffset = 754;
  
  // Attempt play after small delay to ensure loading
  timers.playDelay = setTimeout(() => {
    audio.play().then(() => {
      if (resolved) return;
      vinylWrapper.classList.add('spinning');
      vinylArm.classList.add('active');
      startProgress(30000);
      timers.music = setTimeout(showResolution, 30000);
    }).catch(err => {
      console.error("Audio block:", err);
      // Show resolution early if audio is blocked (Handle, damit es abbrechbar ist)
      if (!resolved) timers.fallback = setTimeout(showResolution, 4000);
    });
  }, 500);
}

// Audio-Fehler (z.B. Preview nicht ladbar) -> direkt zur Auflösung
audio.addEventListener('error', () => {
  if (roundPlaying && !resolved) {
    console.error("Audio error:", audio.error);
    showResolution();
  }
});

function startProgress(duration) {
  const start = Date.now();
  clearInterval(timers.progress);
  timers.progress = setInterval(() => {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const offset = 754 - (progress * 754);
    progressFg.style.strokeDashoffset = offset;
    if (progress >= 1 || resolved) clearInterval(timers.progress);
  }, 50);
}

function showResolution() {
  if (resolved) return;
  resolved = true;
  roundPlaying = false;
  clearTimers();
  audio.pause();
  vinylWrapper.classList.remove('spinning');
  vinylArm.classList.remove('active');
  vinylPlayer.hidden = true;
  
  const song = songs[currentRoundIndex];
  
  // Update Resolution UI
  resultBg.style.backgroundImage = `url(${song.cover})`;
  resultCover.src = song.cover;
  songTitleRes.textContent = song.title;
  songArtistRes.textContent = song.artist;
  songMetaRes.textContent = `${song.year} • ${song.genre} • ${song.playlist}`;
  
  resultQType.textContent = currentQType.resultLabel;
  correctAnswerMain.textContent = currentQType.pick(song);
  
  resultScreen.hidden = false;
  phaseBadgeTop.textContent = "AUFLÖSUNG";
}
