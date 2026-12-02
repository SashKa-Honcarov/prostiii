const TG_USERNAME = 'твой_ник';
const TG_MESSAGE = 'Ладно, я посмотрела твой сайт. Давай без детского сада, я согласна 🙂';

const TOTAL_STEPS = 6;
const bgContainer = document.getElementById('floatingBg');
const bgEmojis = ['💖', '🌸', '✨', '🔥', '🖤', '🍓', '💕', '⚡'];

function spawnBgParticle() {
  const el = document.createElement('div');
  el.className = 'bg-particle';
  el.textContent = bgEmojis[Math.floor(Math.random() * bgEmojis.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.fontSize = (16 + Math.random() * 14) + 'px';
  const duration = 7 + Math.random() * 6;
  el.style.animationDuration = duration + 's';
  bgContainer.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

setInterval(spawnBgParticle, 700);

function createTapSparkle(x, y, emoji = '✨') {
  const s = document.createElement('div');
  s.className = 'tap-sparkle';
  s.textContent = emoji;
  s.style.left = x + 'px';
  s.style.top = y + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 800);
}

let audioCtx = null;
let isPlaying = false;
let melodyTimer = null;

const chords = [
  [261.63, 329.63, 392.00, 493.88],
  [220.00, 261.63, 329.63, 392.00],
  [174.61, 220.00, 261.63, 349.23],
  [196.00, 246.94, 293.66, 392.00]
];
let stepIndex = 0;

function playWarmStep() {
  if (!isPlaying || !audioCtx) return;
  const chord = chords[Math.floor(stepIndex / 4) % chords.length];
  const noteFreq = chord[stepIndex % 4];
  const bassFreq = chord[0] / 2;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(noteFreq, audioCtx.currentTime);

  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.055, audioCtx.currentTime + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.3);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 1.35);

  if (stepIndex % 4 === 0) {
    const bassOsc = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(bassFreq, audioCtx.currentTime);

    bassGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    bassGain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.15);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.9);

    bassOsc.connect(bassGain);
    bassGain.connect(audioCtx.destination);
    bassOsc.start();
    bassOsc.stop(audioCtx.currentTime + 2.0);
  }

  stepIndex++;
}

function toggleMusic(forceStart = false) {
  const icon = document.getElementById('musicIcon');
  const label = document.getElementById('musicLabel');

  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  if (!isPlaying || forceStart) {
    if (!isPlaying) {
      isPlaying = true;
      playWarmStep();
      melodyTimer = setInterval(playWarmStep, 480);
    }
    icon.textContent = '🎵';
    label.textContent = 'Музыка играет';
  } else {
    isPlaying = false;
    clearInterval(melodyTimer);
    icon.textContent = '🔇';
    label.textContent = 'Включить музыку';
  }
}

document.getElementById('musicBtn').addEventListener('click', () => toggleMusic(false));

const progressBar = document.getElementById('progressBar');

function goToStep(stepNumber) {
  document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
  const target = document.getElementById('step' + stepNumber);
  if (target) {
    target.classList.add('active');
    progressBar.style.width = (stepNumber / TOTAL_STEPS * 100) + '%';
  }
}

document.getElementById('openEnvelope').addEventListener('click', (e) => {
  createTapSparkle(e.clientX, e.clientY, '💌');
  toggleMusic(true);
  goToStep(2);
});

let lovePercent = 0;
const catAvatar = document.getElementById('catAvatar');
const loveFill = document.getElementById('loveFill');
const loveText = document.getElementById('loveText');
const nextToStep3 = document.getElementById('nextToStep3');

catAvatar.addEventListener('click', (e) => {
  if (lovePercent < 100) {
    lovePercent += 20;
    if (lovePercent > 100) lovePercent = 100;
    loveFill.style.width = lovePercent + '%';
    loveText.textContent = `Снятие напряжения: ${lovePercent}%`;

    const clientX = e.clientX || e.touches?.[0]?.clientX || window.innerWidth / 2;
    const clientY = e.clientY || e.touches?.[0]?.clientY || window.innerHeight / 2;
    createTapSparkle(clientX, clientY, lovePercent === 100 ? '😎' : '✨');

    if (lovePercent >= 60) {
      catAvatar.textContent = '😸';
    }
    if (lovePercent === 100) {
      catAvatar.textContent = '😎';
      loveText.textContent = 'Попустило на 100%, погнали дальше';
      nextToStep3.classList.remove('hidden');
    }
  }
});

document.getElementById('nextToStep3').addEventListener('click', () => goToStep(3));

let remainingBubbles = 6;
const bubbleCounter = document.getElementById('bubbleCounter');
const nextToStep4 = document.getElementById('nextToStep4');

document.querySelectorAll('.bubble').forEach(bubble => {
  bubble.addEventListener('click', (e) => {
    if (bubble.classList.contains('popped')) return;
    bubble.classList.add('popped');
    remainingBubbles--;
    createTapSparkle(e.clientX, e.clientY, '💥');

    if (remainingBubbles > 0) {
      bubbleCounter.textContent = `Осталось лопнуть: ${remainingBubbles}`;
    } else {
      bubbleCounter.textContent = 'Минус весь этот бред';
      nextToStep4.classList.remove('hidden');
    }
  });
});

document.getElementById('nextToStep4').addEventListener('click', () => goToStep(4));

let openedCoupons = 0;
const nextToStep5 = document.getElementById('nextToStep5');

function flipCoupon(el) {
  if (!el.classList.contains('opened')) {
    el.classList.add('opened');
    openedCoupons++;
    if (openedCoupons === 3) {
      nextToStep5.classList.remove('hidden');
    }
  }
}

document.getElementById('nextToStep5').addEventListener('click', () => goToStep(5));

const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const teaseText = document.getElementById('teaseText');

let noClickCount = 0;
let yesScale = 1;

const teaseMessages = [
  'Ну куда она дёргается',
  'Я и так не уверен, не добивай',
  'Хватит жать нет, жми левую',
  'Почти свалила кнопка',
  'Ладно, без обид, остаётся только «Да»'
];

function dodgeNoButton() {
  noClickCount++;
  yesScale += 0.22;
  yesBtn.style.transform = `scale(${yesScale})`;

  if (noClickCount <= teaseMessages.length) {
    teaseText.textContent = teaseMessages[noClickCount - 1];
  }

  if (noClickCount >= 5) {
    noBtn.style.opacity = '0';
    noBtn.style.pointerEvents = 'none';
    noBtn.style.transform = 'scale(0)';
    return;
  }

  const maxX = 95;
  const maxY = 45;
  const randX = (Math.random() * 2 - 1) * maxX;
  const randY = (Math.random() * 2 - 1) * maxY;
  const shrink = Math.max(0.55, 1 - noClickCount * 0.12);

  noBtn.style.transform = `translate(${randX}px, ${randY}px) scale(${shrink})`;
}

noBtn.addEventListener('click', dodgeNoButton);
noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  dodgeNoButton();
}, { passive: false });

yesBtn.addEventListener('click', () => {
  goToStep(6);
  for (let i = 0; i < 35; i++) {
    setTimeout(() => {
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;
      createTapSparkle(x, y, bgEmojis[Math.floor(Math.random() * bgEmojis.length)]);
    }, i * 60);
  }
});

document.getElementById('sendTgBtn').addEventListener('click', () => {
  const encodedText = encodeURIComponent(TG_MESSAGE);
  const cleanUser = TG_USERNAME.replace('@', '').trim();
  const appUrl = `tg://resolve?domain=${cleanUser}&text=${encodedText}`;
  const fallbackUrl = `https://t.me/${cleanUser}?text=${encodedText}`;

  window.location.href = appUrl;
  setTimeout(() => {
    window.location.href = fallbackUrl;
  }, 1200);
});