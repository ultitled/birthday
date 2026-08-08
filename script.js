/* ==========================================
   CUTE ROMANTIC BIRTHDAY SCRAPBOOK SCRIPT
   Updated Content (Non-Photo Scrapbook)
   ========================================== */

let ytPlayer = null;

// Global YouTube IFrame API Ready Callback
window.onYouTubeIframeAPIReady = function() {
  ytPlayer = new YT.Player('ytPlayer', {
    events: {
      'onStateChange': onPlayerStateChange
    }
  });
};

function onPlayerStateChange(event) {
  const vinylDisc = document.getElementById('vinylDisc');
  const vinylPlayerCard = document.querySelector('.vinyl-player-card');
  const btnPlaySong = document.getElementById('btnPlaySong');

  if (event.data === YT.PlayerState.PLAYING) {
    if (vinylDisc) vinylDisc.classList.add('spin');
    if (vinylPlayerCard) vinylPlayerCard.classList.add('playing');
    if (btnPlaySong) btnPlaySong.innerText = '⏸ Pause Song';
    startFloatingNotes();
    startProgressBarTimer();
  } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
    if (vinylDisc) vinylDisc.classList.remove('spin');
    if (vinylPlayerCard) vinylPlayerCard.classList.remove('playing');
    if (btnPlaySong) btnPlaySong.innerText = '▶ Play Song';
    stopFloatingNotes();
    stopProgressBarTimer();
  }
}

// Floating Music Notes Controller
let notesInterval = null;
function startFloatingNotes() {
  stopFloatingNotes();
  const container = document.getElementById('floatingNotesContainer');
  if (!container) return;

  const noteSymbols = ['🎵', '🎶', '🎼', '💖', '✨', '♬'];
  notesInterval = setInterval(() => {
    const note = document.createElement('span');
    note.className = 'floating-note';
    note.innerText = noteSymbols[Math.floor(Math.random() * noteSymbols.length)];
    note.style.left = `${Math.random() * 80 + 10}%`;
    note.style.bottom = '20px';
    container.appendChild(note);

    setTimeout(() => note.remove(), 2400);
  }, 450);
}

function stopFloatingNotes() {
  if (notesInterval) clearInterval(notesInterval);
  notesInterval = null;
}

// Progress Bar Timer
let progressTimer = null;
let currentProgressSec = 37;
const totalDurationSec = 233; // 3:53

function startProgressBarTimer() {
  stopProgressBarTimer();
  const fill = document.getElementById('songProgressFill');
  const timeCurrent = document.getElementById('songCurrentTime');

  progressTimer = setInterval(() => {
    if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
      const cur = ytPlayer.getCurrentTime();
      const dur = ytPlayer.getDuration() || totalDurationSec;
      if (fill) fill.style.width = `${(cur / dur) * 100}%`;
      if (timeCurrent) {
        const mins = Math.floor(cur / 60);
        const secs = Math.floor(cur % 60);
        timeCurrent.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
      }
    } else {
      currentProgressSec = (currentProgressSec + 1) % totalDurationSec;
      if (fill) fill.style.width = `${(currentProgressSec / totalDurationSec) * 100}%`;
    }
  }, 1000);
}

function stopProgressBarTimer() {
  if (progressTimer) clearInterval(progressTimer);
  progressTimer = null;
}

document.addEventListener('DOMContentLoaded', () => {

  // --- STATE MANAGEMENT ---
  const state = {
    currentScreen: 'screen-lock',
    passcode: '2023',
    enteredPin: '',
    candlesLit: 3,
    openedGifts: {
      photos: false,
      letter: false,
      song: false,
      memory: false
    },
    isPlayingAudio: false,
    audioSynth: null,
    typewriterRunning: false
  };

  // --- NAVIGATION DOM ELEMENTS ---
  const screens = document.querySelectorAll('.screen');
  const progressDots = document.querySelectorAll('.progress-dot');
  const appProgressBar = document.getElementById('appProgressBar');

  function showScreen(screenId) {
    screens.forEach(screen => {
      screen.classList.remove('active');
    });

    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
      targetScreen.classList.add('active');
      state.currentScreen = screenId;
      updateProgressDots(screenId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function updateProgressDots(screenId) {
    const stepMap = {
      'screen-lock': 1,
      'screen-welcome': 2,
      'screen-cake': 3,
      'screen-scrapbook': 4,
      'screen-gifts': 5,
      'screen-sub-photos': 5,
      'screen-sub-letter': 5,
      'screen-sub-song': 5,
      'screen-sub-memory': 5,
      'screen-secret': 10,
      'screen-final': 11
    };

    const currentStep = stepMap[screenId] || 1;
    progressDots.forEach(dot => {
      const stepVal = parseInt(dot.getAttribute('data-step'));
      if (stepVal === currentStep) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    if (screenId === 'screen-lock') {
      appProgressBar.classList.add('hidden');
    } else {
      appProgressBar.classList.remove('hidden');
    }
  }

  // --- 1. LOCK SCREEN LOGIC ---
  const pinDots = document.querySelectorAll('.pin-dot');
  const pinDisplay = document.getElementById('pinDisplay');
  const keyBtns = document.querySelectorAll('.key-btn[data-key]');
  const keyDelete = document.getElementById('keyDelete');
  const keyHint = document.getElementById('keyHint');
  const hintText = document.getElementById('hintText');
  const lockFeedback = document.getElementById('lockFeedback');

  keyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.enteredPin.length < 4) {
        state.enteredPin += btn.getAttribute('data-key');
        updatePinDisplay();
        playClickSound(523.25);

        if (state.enteredPin.length === 4) {
          setTimeout(checkPin, 200);
        }
      }
    });
  });

  keyDelete.addEventListener('click', () => {
    if (state.enteredPin.length > 0) {
      state.enteredPin = state.enteredPin.slice(0, -1);
      updatePinDisplay();
      playClickSound(440);
    }
  });

  keyHint.addEventListener('click', () => {
    hintText.classList.toggle('hidden');
  });

  function updatePinDisplay() {
    pinDots.forEach((dot, idx) => {
      if (idx < state.enteredPin.length) {
        dot.classList.add('filled');
      } else {
        dot.classList.remove('filled');
      }
    });
  }

  function checkPin() {
    if (state.enteredPin === state.passcode) {
      playSuccessTone();
      triggerConfettiBurst();
      if (lockFeedback) {
        lockFeedback.innerText = "Okayyy, you got it. Now let me show you something I made for you. 🤍";
        lockFeedback.classList.remove('hidden');
      }
      setTimeout(() => {
        showScreen('screen-welcome');
        startBgMusic();
      }, 700);
    } else {
      pinDisplay.classList.add('shake');
      playErrorTone();
      if (lockFeedback) {
        lockFeedback.innerText = "Nice try 😭 That's not it.";
        lockFeedback.classList.remove('hidden');
      }
      setTimeout(() => {
        pinDisplay.classList.remove('shake');
        state.enteredPin = '';
        updatePinDisplay();
      }, 600);
    }
  }

  // --- 2. WELCOME PAGE & FLEEING NO BUTTON ---
  const btnYes = document.getElementById('btnYes');
  const btnNo = document.getElementById('btnNo');

  btnYes.addEventListener('click', () => {
    triggerConfettiBurst();
    showScreen('screen-cake');
  });

  function moveNoButton() {
    btnNo.classList.add('fleeing');
    
    const x = Math.random() * (window.innerWidth - 120);
    const y = Math.random() * (window.innerHeight - 60);

    btnNo.style.left = `${Math.max(20, Math.min(x, window.innerWidth - 140))}px`;
    btnNo.style.top = `${Math.max(20, Math.min(y, window.innerHeight - 80))}px`;
  }

  btnNo.addEventListener('mouseover', moveNoButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton();
  });
  btnNo.addEventListener('click', moveNoButton);

  // --- 3. BIRTHDAY CAKE PAGE LOGIC ---
  const candles = document.querySelectorAll('.candle');
  const cakeNextBtn = document.getElementById('cakeNextBtn');
  const cakeGreetingCard = document.getElementById('cakeGreetingCard');

  candles.forEach(candle => {
    candle.addEventListener('click', () => {
      if (!candle.classList.contains('extinguished')) {
        candle.classList.add('extinguished');
        state.candlesLit--;
        playBlowoutSound();
        createSmokeEffect(candle);

        if (state.candlesLit === 0) {
          playCelebrationCheer();
          triggerConfettiBurst();
          if (cakeGreetingCard) {
            cakeGreetingCard.innerHTML = `
              <p><strong>AND JUST LIKE THAT... YOU'RE 18! 🥹🎉</strong></p>
              <p>One more year of being everyone's unofficial mom.</p>
            `;
          }
        }
      }
    });
  });

  function createSmokeEffect(element) {
    const rect = element.getBoundingClientRect();
    for (let i = 0; i < 5; i++) {
      const p = document.createElement('div');
      p.innerText = '💨';
      p.style.position = 'fixed';
      p.style.left = `${rect.left + 4}px`;
      p.style.top = `${rect.top - 10}px`;
      p.style.fontSize = '0.8rem';
      p.style.zIndex = '9999';
      p.style.pointerEvents = 'none';
      p.style.transition = 'all 1s ease-out';
      document.body.appendChild(p);

      setTimeout(() => {
        p.style.transform = `translate(${(Math.random() - 0.5) * 40}px, -40px)`;
        p.style.opacity = '0';
      }, 50);

      setTimeout(() => p.remove(), 1100);
    }
  }

  cakeNextBtn.addEventListener('click', () => {
    showScreen('screen-scrapbook');
  });

  // --- 4. SCRAPBOOK PAGE LOGIC ---
  const scrapbookNextBtn = document.getElementById('scrapbookNextBtn');
  scrapbookNextBtn.addEventListener('click', () => {
    showScreen('screen-gifts');
  });

  // --- 5. GIFT MENU PAGE LOGIC ---
  const giftCardPhotos = document.getElementById('giftCardPhotos');
  const giftCardLetter = document.getElementById('giftCardLetter');
  const giftCardSong = document.getElementById('giftCardSong');
  const giftCardMemory = document.getElementById('giftCardMemory');
  const btnSecretGift = document.getElementById('btnSecretGift');

  giftCardPhotos.addEventListener('click', () => {
    markGiftOpened('photos', 'statusPhotos');
    showScreen('screen-sub-photos');
  });

  giftCardLetter.addEventListener('click', () => {
    markGiftOpened('letter', 'statusLetter');
    showScreen('screen-sub-letter');
    startTypewriter();
  });

  giftCardSong.addEventListener('click', () => {
    markGiftOpened('song', 'statusSong');
    showScreen('screen-sub-song');
  });

  giftCardMemory.addEventListener('click', () => {
    markGiftOpened('memory', 'statusMemory');
    showScreen('screen-sub-memory');
  });

  function markGiftOpened(giftKey, badgeId) {
    state.openedGifts[giftKey] = true;
    const cardEl = document.getElementById(`giftCard${giftKey.charAt(0).toUpperCase() + giftKey.slice(1)}`);
    if (cardEl) cardEl.classList.add('opened');

    const badge = document.getElementById(badgeId);
    if (badge) badge.innerHTML = 'Opened! ✅';

    const allOpened = Object.values(state.openedGifts).every(val => val === true);
    if (allOpened) {
      btnSecretGift.classList.remove('disabled');
      btnSecretGift.innerText = 'Go To Secret Gift 🎁 ➔';
      document.getElementById('secretPrompt').innerHTML = '<p>✨ All 4 gifts opened! Tap below to unwrap your Secret Gift! ✨</p>';
    }
  }

  btnSecretGift.addEventListener('click', () => {
    if (!btnSecretGift.classList.contains('disabled')) {
      showScreen('screen-secret');
    }
  });

  // SUB-SCREEN BACK BUTTONS
  document.getElementById('backFromPhotos').addEventListener('click', () => showScreen('screen-gifts'));
  document.getElementById('backFromLetter').addEventListener('click', () => showScreen('screen-gifts'));
  document.getElementById('backFromSong').addEventListener('click', () => showScreen('screen-gifts'));
  document.getElementById('backFromMemory').addEventListener('click', () => showScreen('screen-gifts'));

  // --- 7. TYPEWRITER LETTER LOGIC ---
  const letterText = `My Jagiya ,
You're 18.
I don't know why that feels so weird to say.
It feels like yesterday we were just being stupid together, laughing about random things, making memories, and somehow getting ourselves into situations we probably shouldn't have. 😂
And now you're officially entering adulthood. And in few months I will too join you.
But even though you're growing up, there is one thing I don't think will ever change.
You're still the person who worries about someone else before worrying about yourself.
You ask if I have eaten.
You check if I am okay.
You give advice.
You worry.
You notice when something feels wrong.
And somehow, you always end up taking care of me.
That's why I've always thought of you as my unofficial mom.
I joke about it a lot, but honestly, having someone like you in my life is something I'm genuinely grateful for.
You've been there in ways you probably don't even realize.
Sometimes it was a big conversation.
Sometimes it was a tiny message.
Sometimes it was just you being there.
And those little things matter.
You've made me feel safe.
You've made me feel heard.
You've made me feel like I don't have to handle everything alone.
You've listened to my nonsense, survived my moods, given me advice, worried about me, laughed with me, and somehow still decided to keep me as your friend. 😂
Now that you're 18, I hope you remember something too.
You deserve to be taken care of.
You deserve to rest.
You deserve to be spoiled.
I hope this year brings you the kind of happiness you've given to other people.
I hope you laugh until your stomach hurts.
I hope you make memories you'll talk about for years.
I hope you become everything you want to become.
And I hope that no matter how much you grow, you never lose the caring, ridiculous, protective person that makes you YOU.
Thank you for being my safe person.
Thank you for being my unofficial mom.
Thank you for being my friend.
And thank you for being part of my life.
Happy 18th Birthday 🤍
Welcome to 18.
You deserve a beautiful year ahead.
Love you to moon and back...

— Your Yeoja Chingu`;

  const typewriterBox = document.getElementById('typewriterBox');
  const btnReplayLetter = document.getElementById('btnReplayLetter');

  function startTypewriter() {
    if (!typewriterBox) return;
    typewriterBox.innerText = '';
    let i = 0;
    state.typewriterRunning = true;

    function typeChar() {
      if (i < letterText.length) {
        typewriterBox.innerText += letterText.charAt(i);
        i++;
        setTimeout(typeChar, 25);
      } else {
        state.typewriterRunning = false;
      }
    }

    typeChar();
  }

  if (btnReplayLetter) {
    btnReplayLetter.addEventListener('click', startTypewriter);
  }

  // --- 8. VINYL SONG PLAYER & YOUTUBE SYNC ---
  const btnPlaySong = document.getElementById('btnPlaySong');
  const vinylDisc = document.getElementById('vinylDisc');
  const vinylPlayerCard = document.querySelector('.vinyl-player-card');

  if (btnPlaySong) {
    btnPlaySong.addEventListener('click', () => {
      if (ytPlayer && typeof ytPlayer.getPlayerState === 'function') {
        const pState = ytPlayer.getPlayerState();
        if (pState === YT.PlayerState.PLAYING) {
          ytPlayer.pauseVideo();
        } else {
          ytPlayer.playVideo();
        }
      } else {
        if (!vinylDisc.classList.contains('spin')) {
          vinylDisc.classList.add('spin');
          if (vinylPlayerCard) vinylPlayerCard.classList.add('playing');
          btnPlaySong.innerText = '⏸ Pause Song';
          startFloatingNotes();
          startProgressBarTimer();
          startBgMusic();
        } else {
          vinylDisc.classList.remove('spin');
          if (vinylPlayerCard) vinylPlayerCard.classList.remove('playing');
          btnPlaySong.innerText = '▶ Play Song';
          stopFloatingNotes();
          stopProgressBarTimer();
          stopBgMusic();
        }
      }
    });
  }

  // --- 10. SECRET GIFT UNBOXING ---
  const mysteryGiftBox = document.getElementById('mysteryGiftBox');
  const secretRevealCard = document.getElementById('secretRevealCard');
  const secretNextBtn = document.getElementById('secretNextBtn');

  if (mysteryGiftBox) {
    mysteryGiftBox.addEventListener('click', () => {
      if (!mysteryGiftBox.classList.contains('open')) {
        mysteryGiftBox.classList.add('open');
        playSuccessTone();
        triggerConfettiBurst();

        setTimeout(() => {
          if (secretRevealCard) secretRevealCard.classList.remove('hidden');
        }, 600);
      }
    });
  }

  if (secretNextBtn) {
    secretNextBtn.addEventListener('click', () => {
      showScreen('screen-final');
      triggerFireworks();
    });
  }

  // --- 11. FINAL PAGE & REPLAY ---
  const btnReplayAll = document.getElementById('btnReplayAll');
  if (btnReplayAll) {
    btnReplayAll.addEventListener('click', () => {
      state.enteredPin = '';
      state.candlesLit = 3;
      document.querySelectorAll('.candle').forEach(c => c.classList.remove('extinguished'));
      if (cakeGreetingCard) {
        cakeGreetingCard.innerHTML = `<p>Make this one count. You only turn 18 once. 🤍</p>`;
      }
      if (mysteryGiftBox) mysteryGiftBox.classList.remove('open');
      if (secretRevealCard) secretRevealCard.classList.add('hidden');

      showScreen('screen-welcome');
    });
  }

  // ==========================================
  // WEB AUDIO SYNTHESIZER FOR MUSIC & SOUNDS
  // ==========================================
  const audioToggleBtn = document.getElementById('audioToggleBtn');

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (state.isPlayingAudio) {
        stopBgMusic();
      } else {
        startBgMusic();
      }
    });
  }

  function startBgMusic() {
    if (state.isPlayingAudio) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      state.audioCtx = new AudioContext();
      state.isPlayingAudio = true;
      if (audioToggleBtn) audioToggleBtn.classList.add('playing');

      const melody = [
        392.00, 392.00, 392.00, 440.00, 392.00, 329.63,
        329.63, 349.23, 392.00, 440.00, 392.00,
        261.63, 293.66, 329.63, 349.23, 392.00
      ];

      let noteIdx = 0;

      function playNextNote() {
        if (!state.isPlayingAudio || !state.audioCtx) return;

        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = melody[noteIdx % melody.length];

        gain.gain.setValueAtTime(0.08, state.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);

        osc.start();
        osc.stop(state.audioCtx.currentTime + 0.5);

        noteIdx++;
        state.musicTimer = setTimeout(playNextNote, 350);
      }

      playNextNote();
    } catch (e) {
      console.log('Audio init skipped');
    }
  }

  function stopBgMusic() {
    state.isPlayingAudio = false;
    if (audioToggleBtn) audioToggleBtn.classList.remove('playing');
    if (state.musicTimer) clearTimeout(state.musicTimer);
    if (state.audioCtx) {
      state.audioCtx.close();
      state.audioCtx = null;
    }
  }

  function playClickSound(freq) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }

  function playSuccessTone() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        setTimeout(() => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = f;
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
        }, i * 100);
      });
    } catch (e) {}
  }

  function playErrorTone() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 180;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }

  function playBlowoutSound() {
    playClickSound(300);
  }

  function playCelebrationCheer() {
    playSuccessTone();
  }

  // ==========================================
  // FLOATING HEARTS & CONFETTI CANVAS ENGINE
  // ==========================================
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const heartShapes = ['💖', '🌸', '✨', '💕', '🎀'];

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = height + 20;
      this.size = Math.random() * 16 + 12;
      this.speedY = Math.random() * 1.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.7 + 0.3;
      this.symbol = heartShapes[Math.floor(Math.random() * heartShapes.length)];
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      if (this.y < -20) this.reset();
    }

    draw() {
      ctx.globalAlpha = this.opacity;
      ctx.font = `${this.size}px serif`;
      ctx.fillText(this.symbol, this.x, this.y);
      ctx.globalAlpha = 1;
    }
  }

  for (let i = 0; i < 25; i++) {
    particles.push(new Particle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animateParticles);
  }

  animateParticles();

  function triggerConfettiBurst() {
    for (let i = 0; i < 30; i++) {
      const conf = document.createElement('div');
      conf.innerText = ['🎉', '✨', '💖', '🌸', '⭐'][Math.floor(Math.random() * 5)];
      conf.style.position = 'fixed';
      conf.style.left = `${Math.random() * 100}vw`;
      conf.style.top = '-20px';
      conf.style.fontSize = `${Math.random() * 20 + 16}px`;
      conf.style.zIndex = '9999';
      conf.style.pointerEvents = 'none';
      conf.style.transition = `all ${Math.random() * 2 + 1.5}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
      document.body.appendChild(conf);

      setTimeout(() => {
        conf.style.transform = `translate(${(Math.random() - 0.5) * 200}px, ${window.innerHeight + 50}px) rotate(${Math.random() * 360}deg)`;
        conf.style.opacity = '0';
      }, 50);

      setTimeout(() => conf.remove(), 3500);
    }
  }

  function triggerFireworks() {
    triggerConfettiBurst();
    setTimeout(triggerConfettiBurst, 800);
    setTimeout(triggerConfettiBurst, 1600);
  }

});
// --- 4A. 18 REASON CARDS — 3D FLIP ---
const reasonCards = document.querySelectorAll('.reason-card');

reasonCards.forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
  });
});