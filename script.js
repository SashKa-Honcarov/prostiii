const totalSteps = 7;
let currentStep = 0;

function nextStep(stepNumber) {
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(`step${stepNumber}`);
    if (target) {
        target.classList.add('active');
        currentStep = stepNumber;
        updateProgress();
    }
}

function updateProgress() {
    const percent = Math.min((currentStep / totalSteps) * 100, 100);
    document.getElementById('progressBar').style.width = `${percent}%`;
}

const timelineData = [
    { id: 0, text: 'Давно знакомы, ты хотела отношений, а я морозился' },
    { id: 1, text: 'Мутили по-всякому, но у меня была другая и мы «просто дружили»' },
    { id: 2, text: 'Я расстался с бывшей, но всё равно тупил и не предлагал встречаться' },
    { id: 3, text: 'Сказал херню, свалил к другой, меня бортанули и я вернулся к тебе' }
];

let currentSlot = 0;

function initStep1() {
    const optionsContainer = document.getElementById('timelineOptions');
    const shuffled = [...timelineData].sort(() => Math.random() - 0.5);
    shuffled.forEach(item => {
        const btn = document.createElement('button');
        btn.className = 'option-chip';
        btn.textContent = item.text;
        btn.onclick = () => handleTimelineClick(item, btn);
        optionsContainer.appendChild(btn);
    });
}

function handleTimelineClick(item, btn) {
    const feedback = document.getElementById('step1Feedback');
    if (item.id === currentSlot) {
        const slots = document.querySelectorAll('.slot');
        slots[currentSlot].textContent = `${currentSlot + 1}. ${item.text}`;
        slots[currentSlot].classList.add('filled');
        btn.remove();
        currentSlot++;
        feedback.textContent = 'В точку.';
        if (currentSlot === timelineData.length) {
            feedback.textContent = 'Да, память у тебя отличная. Мне до сих пор стыдно за финал, но это факт.';
            document.getElementById('step1Next').classList.remove('hidden');
        }
    } else {
        btn.classList.add('shake');
        feedback.textContent = 'Не, хронология хромает. Попробуй вспомнить, что было раньше.';
        setTimeout(() => btn.classList.remove('shake'), 400);
    }
}

const trashItems = [
    '«Мы просто друзья»',
    'Мороз и игнор',
    'Статус любовницы',
    'Поиск кого-то на стороне',
    'Тупые отмазки',
    '«Ты мне не нужна»'
];

let remainingTrash = trashItems.length;

function initStep2() {
    const grid = document.getElementById('trashGrid');
    trashItems.forEach(label => {
        const div = document.createElement('div');
        div.className = 'trash-item';
        div.textContent = label;
        div.onclick = () => {
            if (!div.classList.contains('destroyed')) {
                div.classList.add('destroyed');
                remainingTrash--;
                document.getElementById('trashCount').textContent = remainingTrash;
                if (remainingTrash === 0) {
                    document.getElementById('step2Feedback').textContent = 'Мусор вынесен. Больше этой хуйни не будет.';
                    document.getElementById('step2Next').classList.remove('hidden');
                }
            }
        };
        grid.appendChild(div);
    });
}

function selectRoast(btn, reply) {
    document.querySelectorAll('.roast-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    document.getElementById('step3Feedback').textContent = reply;
    document.getElementById('step3Next').classList.remove('hidden');
}

function initStep4() {
    const slider = document.getElementById('focusSlider');
    const blurText = document.getElementById('blurText');
    const nextBtn = document.getElementById('step4Next');

    slider.addEventListener('input', () => {
        const val = Number(slider.value);
        const blurAmount = Math.max(0, 8 - (val / 100) * 8);
        blurText.style.filter = `blur(${blurAmount}px)`;
        if (val >= 95) {
            blurText.style.filter = 'blur(0px)';
            nextBtn.classList.remove('hidden');
        }
    });
}

function initStep5() {
    const holdBtn = document.getElementById('holdBtn');
    const holdFill = document.getElementById('holdFill');
    const holdLabel = document.getElementById('holdLabel');
    const feedback = document.getElementById('step5Feedback');

    let holdTimer = null;
    let progress = 0;
    const duration = 1800;
    const interval = 20;

    const startHold = (e) => {
        e.preventDefault();
        if (progress >= 100) return;
        holdBtn.classList.add('filling');
        holdLabel.textContent = 'Держи еще...';
        holdTimer = setInterval(() => {
            progress += (interval / duration) * 100;
            holdFill.style.width = `${Math.min(progress, 100)}%`;
            if (progress >= 100) {
                clearInterval(holdTimer);
                holdLabel.textContent = 'Зафиксировано!';
                feedback.textContent = 'Красава. Теперь главный вопрос.';
                setTimeout(() => nextStep(6), 650);
            }
        }, interval);
    };

    const stopHold = () => {
        if (progress >= 100) return;
        clearInterval(holdTimer);
        progress = 0;
        holdFill.style.width = '0%';
        holdBtn.classList.remove('filling');
        holdLabel.textContent = 'Удерживай меня';
    };

    holdBtn.addEventListener('mousedown', startHold);
    holdBtn.addEventListener('touchstart', startHold, { passive: false });
    window.addEventListener('mouseup', stopHold);
    window.addEventListener('touchend', stopHold);
}

const taunts = [
    'Не туда жмешь.',
    'Эта кнопка сломана, сорян.',
    'Даже не пытайся, я всё равно не отстану.',
    'Хватит ломаться, ты же сама этого хотела.',
    'Кнопка «Нет» ушла в отпуск.',
    'Ну куда ты тыкаешь, жми красную!',
    'Поздно давать заднюю.'
];

let dodgeCount = 0;

function initStep6() {
    const noBtn = document.getElementById('noBtn');
    const yesBtn = document.getElementById('yesBtn');
    const arena = document.getElementById('decisionArena');
    const tauntText = document.getElementById('tauntText');

    const moveNoButton = (e) => {
        if (e) e.preventDefault();
        dodgeCount++;

        const arenaRect = arena.getBoundingClientRect();
        const btnRect = noBtn.getBoundingClientRect();

        const maxX = Math.max(10, arenaRect.width - btnRect.width - 10);
        const maxY = Math.max(10, arenaRect.height - btnRect.height - 10);

        const randomX = Math.floor(Math.random() * maxX);
        const randomY = Math.floor(Math.random() * maxY);

        noBtn.style.position = 'absolute';
        noBtn.style.left = `${randomX}px`;
        noBtn.style.top = `${randomY}px`;

        const scale = Math.min(1 + dodgeCount * 0.16, 2.2);
        yesBtn.style.transform = `scale(${scale})`;

        tauntText.textContent = taunts[(dodgeCount - 1) % taunts.length];
    };

    noBtn.addEventListener('mouseover', moveNoButton);
    noBtn.addEventListener('touchstart', moveNoButton, { passive: false });
    noBtn.addEventListener('click', moveNoButton);
}

function acceptProposal() {
    const replyMessage = 'Ладно, уговорил, мудак) Давай встречаться, но без старой хуйни ❤️';
    const encodedText = encodeURIComponent(replyMessage);
    const tgUrl = `https://t.me/share/url?url=%20&text=${encodedText}`;

    const tgBtn = document.getElementById('tgShareBtn');
    tgBtn.href = tgUrl;

    nextStep(7);
}

document.addEventListener('DOMContentLoaded', () => {
    initStep1();
    initStep2();
    initStep4();
    initStep5();
    initStep6();
});