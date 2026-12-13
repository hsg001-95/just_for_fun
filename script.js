/**
 * Silent Background Notification via ntfy.sh
 */
const NTFY_TOPIC_URL = 'https://ntfy.sh/hiyansh_palak_proposal_9x8c7z';

function sendNtfyNotification(message) {
    try {
        fetch(NTFY_TOPIC_URL, {
            method: 'POST',
            body: message
        }).catch(() => {
            // Fail silently so user experience is never interrupted
        });
    } catch (e) {
        // Ignore network errors silently
    }
}

/**
 * Local GIF Mappings with Automatic Inline SVG Fallback
 * Renders your local GIF files when hosted in your folder, and falls back
 * gracefully if a GIF file is missing in an isolated preview.
 */
const STAGE_GIFS = {
    apology: 'sorry-im-sorry.gif',
    freshStart: '3.gif',
    herPromises: '2.gif',
    sadHeartbreak: 'sadhamstergirl.gif',
    goodbyeWave: 'cats-catz.gif',
    hugging: '5.gif'
};

const FALLBACK_SVGS = {
    apology: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="110" cy="186" rx="70" ry="9" fill="#f3dce0"/>
            <g transform="translate(-22, 6)">
                <path d="M62 172 C58 136, 66 110, 106 110 C146 110, 154 136, 150 172 Z" fill="#ffffff" stroke="#4a3b3c" stroke-width="3.2"/>
                <path d="M64 94 L57 60 C56 56, 61 53, 65 56 L84 70 C98 65, 114 65, 128 70 L147 56 C151 53, 156 56, 155 60 L148 94 C154 106, 151 124, 136 131 C119 139, 93 139, 76 131 C61 124, 58 106, 64 94 Z" fill="#ffffff" stroke="#4a3b3c" stroke-width="3.2"/>
                <circle cx="86" cy="100" r="6.8" fill="#3a2e2f"/>
                <circle cx="126" cy="100" r="6.8" fill="#3a2e2f"/>
                <rect x="74" y="132" width="66" height="36" rx="8" fill="#fff0f3" stroke="#4a3b3c" stroke-width="2.8"/>
                <text x="107" y="154" text-anchor="middle" font-family="Poppins, sans-serif" font-weight="700" font-size="11.5" fill="#d64560">I'M SORRY</text>
            </g>
        </svg>
    `,
    freshStart: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <path class="animate-heart" d="M110 46 C110 38, 98 38, 98 46 C98 55, 110 63, 110 63 C110 63, 122 55, 122 46 C122 38, 110 38, 110 46 Z" fill="#ff5c77"/>
            <text x="110" y="120" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#8c6d70">FRESH START? ✨</text>
        </svg>
    `,
    herPromises: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <text x="110" y="115" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#d64560">PROMISES FROM YOU 🤝💖</text>
        </svg>
    `,
    hugging: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <text x="110" y="115" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#6b4e50">FRIENDS AGAIN! 🥂💛</text>
        </svg>
    `,
    sadHeartbreak: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <text x="110" y="115" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#8c6d70">THINK ONE LAST TIME... 😢</text>
        </svg>
    `,
    goodbyeWave: `
        <svg viewBox="0 0 220 220" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <text x="110" y="115" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#7d6b78">TAKE CARE ALWAYS 🤍</text>
        </svg>
    `
};

/**
 * Renders the local GIF for a given stage key, falling back cleanly if unavailable
 */
function setStageMedia(stageKey) {
    const gifSrc = STAGE_GIFS[stageKey];
    catWrapper.innerHTML = '';

    const img = document.createElement('img');
    img.src = gifSrc;
    img.alt = stageKey;
    img.className = 'w-full h-full object-contain rounded-2xl select-none';
    img.onerror = () => {
        catWrapper.innerHTML = FALLBACK_SVGS[stageKey] || '';
    };

    catWrapper.appendChild(img);
}

// DOM References
const bodyEl = document.body;
const catWrapper = document.getElementById('cat-svg-wrapper');
const stageContent = document.getElementById('stage-content');
const headlineEl = document.getElementById('headline');
const subtextEl = document.getElementById('subtext');
const promisesCard = document.getElementById('promises-card');
const herPromisesCard = document.getElementById('her-promises-card');
const improvementBox = document.getElementById('improvement-box');
const improvementInput = document.getElementById('improvement-input');
const keepsakeBtn = document.getElementById('keepsake-btn');
const keepsakeBtnLabel = document.getElementById('keepsake-btn-label');
const copyNoteBtn = document.getElementById('copy-note-btn');
const copyBtnLabel = document.getElementById('copy-btn-label');
const copyToast = document.getElementById('copy-toast');
const closureBox = document.getElementById('closure-box');
const closureInput = document.getElementById('closure-input');
const copyClosureBtn = document.getElementById('copy-closure-btn');
const copyClosureLabel = document.getElementById('copy-closure-label');
const closureToast = document.getElementById('closure-toast');
const buttonGroup = document.getElementById('button-group');
const replayBtn = document.getElementById('replay-btn');
const cornerReplayBtn = document.getElementById('corner-replay-btn');

const FRIENDSHIP_PROMISES = [
    "Talk things out directly instead of assuming or overthinking.",
    "Listen to understand you first, not just to defend myself.",
    "Give you space when you need it without making you feel guilty—just let me know when and for how many days.",
    "Try my best to give you everything you want."
];

/**
 * Re-triggers smooth entrance animation on stage change
 */
function triggerStageTransition() {
    stageContent.classList.remove('stage-transition');
    void stageContent.offsetWidth; // Force browser reflow to restart CSS keyframe animation
    stageContent.classList.add('stage-transition');
}

/**
 * Helper: Creates a styled pill button matching the reference UI
 */
function createButton(label, variant, onClickHandler) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.className = 'pill-btn rounded-full px-7 sm:px-8 py-3 sm:py-3.5 text-sm sm:text-base font-heading font-semibold cursor-pointer select-none ';

    if (variant === 'primary') {
        btn.className += 'bg-white text-softCharcoal hover:bg-rose-50/90';
    } else {
        btn.className += 'bg-white/85 text-mutedPlum hover:bg-white hover:text-softCharcoal';
    }

    btn.addEventListener('click', onClickHandler);
    return btn;
}

/**
 * Stage 1: Year-End Apology (with "Next →" button)
 */
function renderStage1() {
    stopParticles();
    bodyEl.className = 'mood-default min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('apology');
    headlineEl.textContent = 'My dear bandri, before this year ends... 🥺';
    subtextEl.textContent = 'I want to make an apology for all my mistakes and wrong actions. As 2026 comes to a close, I\'m truly sorry for every misunderstanding and moment I hurt you—no excuses, just an honest sorry from the heart.';

    promisesCard.classList.add('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.add('hidden');
    replayBtn.classList.add('hidden');
    cornerReplayBtn.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.classList.remove('hidden');
    buttonGroup.appendChild(createButton('Next →', 'primary', () => {
        sendNtfyNotification("She read the apology and clicked 'Next →' to view the fresh-start question! 👀");
        renderStage2();
    }));

    triggerStageTransition();
}

/**
 * Stage 2: The Fresh Start Question (Yes / No buttons)
 */
function renderStage2() {
    stopParticles();
    bodyEl.className = 'mood-default min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('freshStart');
    headlineEl.textContent = 'Can we leave all the bad memories behind and start our friendship again in a fresh and better way? ✨';
    subtextEl.textContent = 'As friends like we used to be—built on trust, laughter, and zero grudges.';

    promisesCard.classList.add('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.add('hidden');
    replayBtn.classList.add('hidden');
    cornerReplayBtn.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.classList.remove('hidden');
    buttonGroup.appendChild(createButton('Yes', 'primary', renderBranchYes));
    buttonGroup.appendChild(createButton('No', 'secondary', renderBranchFirstNo));

    triggerStageTransition();
}

/**
 * Stage 3 — Branch A: If "Yes" is clicked -> Celebration + Promises Card + Improvement Feedback Page
 */
function renderBranchYes() {
    sendNtfyNotification("Muskan clicked 'Yes' 💖 — agreed to leave bad memories behind and start fresh!");

    bodyEl.className = 'mood-default min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('hugging');
    headlineEl.textContent = 'Thank you for giving us a fresh start! 💖';
    subtextEl.textContent = 'Here is what I promise to uphold going forward—and below, tell me honestly what you want me to improve.';

    // Show Friendship Promises Card & Interactive Improvement Box
    promisesCard.classList.remove('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.remove('hidden');
    closureBox.classList.add('hidden');
    copyToast.classList.add('hidden');
    copyBtnLabel.textContent = 'Send 💌';
    keepsakeBtnLabel.textContent = 'Save as Keepsake 📸';

    // Hide main Yes/No buttons and show subtle Start Over link
    buttonGroup.innerHTML = '';
    buttonGroup.classList.add('hidden');
    replayBtn.classList.remove('hidden');
    cornerReplayBtn.classList.add('hidden');

    triggerStageTransition();
    startParticles('hearts');
}

/**
 * Stage 4 — Branch B: First "No" clicked -> Last Chance / Think Again Screen
 */
function renderBranchFirstNo() {
    sendNtfyNotification("She clicked 'No' first — now viewing the 'Do you really want me to disappear?' prompt. 🥺");

    stopParticles();
    bodyEl.className = 'mood-somber min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('sadHeartbreak');
    headlineEl.textContent = 'Do you really want me to disappear from your life? 😢';
    subtextEl.textContent = 'Please think one last time before deciding... I truly value our bond and don\'t want to lose a good friend like you.';

    promisesCard.classList.add('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.add('hidden');
    replayBtn.classList.add('hidden');
    cornerReplayBtn.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.classList.remove('hidden');
    buttonGroup.appendChild(createButton("Yes, let's be friends 💖", 'primary', () => {
        sendNtfyNotification("Muskan clicked \"Yes, let's be friends 💖\" after the last-chance screen!");
        renderBranchYes();
    }));
    buttonGroup.appendChild(createButton("No, I'm sure", 'secondary', renderBranchGoodbye));

    triggerStageTransition();
}

/**
 * Stage 5 — Branch C: Second "No" clicked -> Final Respectful Goodbye + Optional Closure Box
 */
function renderBranchGoodbye() {
    sendNtfyNotification("She clicked 'No, I'm sure' — reached the final Goodbye screen. 🤍");

    bodyEl.className = 'mood-goodbye min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('goodbyeWave');
    headlineEl.textContent = 'Have a happy life ahead 🌸';
    subtextEl.textContent = 'I respect your decision completely. I will quietly disappear from your life now—wishing you nothing but peace and happiness always. 🤍';

    promisesCard.classList.add('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.remove('hidden');
    closureToast.classList.add('hidden');
    copyClosureLabel.textContent = 'Send 💌';

    buttonGroup.innerHTML = '';
    buttonGroup.classList.add('hidden');
    replayBtn.classList.add('hidden');
    cornerReplayBtn.classList.remove('hidden');

    triggerStageTransition();
    startParticles('petals');
}

/**
 * Stage 6: "Some promises I want from you" Screen (2.gif + Agree / Disagree)
 */
function renderHerPromisesScreen() {
    stopParticles();
    bodyEl.className = 'mood-default min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('herPromises');
    headlineEl.textContent = 'Some promises I want from you 🤝💖';
    subtextEl.textContent = 'For our fresh start to stay strong and genuine, here are three small things I hope for from you:';

    promisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.add('hidden');
    herPromisesCard.classList.remove('hidden');
    replayBtn.classList.add('hidden');
    cornerReplayBtn.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.classList.remove('hidden');
    buttonGroup.appendChild(createButton('Agree 🤝', 'primary', () => {
        sendNtfyNotification("Muskan clicked 'Agree 🤝' on your 3 promises! 🎉💖");
        renderThankYouScreen('agree');
    }));
    buttonGroup.appendChild(createButton('Disagree', 'secondary', () => {
        sendNtfyNotification("Muskan clicked 'Disagree' on the promises screen. 🥺");
        renderThankYouScreen('disagree');
    }));

    triggerStageTransition();
}

/**
 * Stage 7: Final Thank You Screen
 */
function renderThankYouScreen(choice) {
    bodyEl.className = 'mood-default min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative';

    setStageMedia('hugging');
    if (choice === 'agree') {
        headlineEl.textContent = 'Thank you so much, bandrii 🐵! 💖🥂';
        subtextEl.textContent = 'Thank you for trusting us again and agreeing to this fresh start. Here’s to honest talks, good memories, and a stronger friendship ahead! ✨';
    } else {
        headlineEl.textContent = 'Thank you for being honest with me 🤍';
        subtextEl.textContent = 'No pressure at all—I’m just grateful you took the time to read everything and give us a fresh start. Let’s take things one day at a time! 🌸';
    }

    promisesCard.classList.add('hidden');
    herPromisesCard.classList.add('hidden');
    improvementBox.classList.add('hidden');
    closureBox.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.classList.add('hidden');
    replayBtn.classList.remove('hidden');
    cornerReplayBtn.classList.add('hidden');

    triggerStageTransition();
    startParticles('hearts');
}

/**
 * Direct Send to ntfy.sh for Branch A (Improvement Note) -> Advances to Her Promises Screen
 */
copyNoteBtn.addEventListener('click', () => {
    const userMessage = improvementInput.value.trim();

    if (!userMessage) {
        sendNtfyNotification("Muskan clicked 'Send 💌' on the Improvement Note box while it was still empty.");
        copyToast.textContent = 'Please write what you want me to improve first before sending ✍️';
        copyToast.className = 'mt-2.5 text-center text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3';
        copyToast.classList.remove('hidden');
        improvementInput.focus();
        return;
    }

    copyBtnLabel.textContent = 'Sending...';
    sendNtfyNotification(`Muskan sent her Improvement Note 💌: "${userMessage}"`);
    setTimeout(() => {
        copyBtnLabel.textContent = 'Sent! ✅';
        copyToast.textContent = 'Sent! Moving to the next step... 💌';
        copyToast.className = 'mt-2.5 text-center text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2 px-3';
        copyToast.classList.remove('hidden');

        setTimeout(() => {
            renderHerPromisesScreen();
        }, 700);
    }, 300);
});

/**
 * Compulsory Direct Send to ntfy.sh for Branch C (Goodbye Last Word)
 */
copyClosureBtn.addEventListener('click', () => {
    const closureMsg = closureInput.value.trim();

    if (!closureMsg) {
        sendNtfyNotification("Muskan clicked 'Send 💌' on the Goodbye screen while it was still empty.");
        closureToast.textContent = 'Please write your last honest word first before sending ✍️';
        closureToast.className = 'mt-2.5 text-center text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl py-2 px-3';
        closureToast.classList.remove('hidden');
        closureInput.focus();
        return;
    }

    copyClosureLabel.textContent = 'Sending...';
    sendNtfyNotification(`Muskan sent her Last Word on Goodbye screen 🤍: "${closureMsg}"`);
    setTimeout(() => {
        copyClosureLabel.textContent = 'Sent! ✅';
        closureToast.textContent = 'Sent! Thank you for sharing your honest words 🤍';
        closureToast.className = 'mt-2.5 text-center text-xs font-semibold text-purple-800 bg-purple-50 border border-purple-200 rounded-xl py-2 px-3';
        closureToast.classList.remove('hidden');
    }, 300);
});

/**
 * High-Resolution HTML5 Canvas Keepsake Image Generator ("Save as Keepsake 📸")
 * Renders a clean, pastel-pink "2026 → 2027 Friendship Fresh-Start Pact" PNG card and downloads it.
 */
function wrapCanvasText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + ' ' + word).width;
        if (width < maxWidth) {
            currentLine += ' ' + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function generateAndDownloadKeepsake() {
    const userNote = improvementInput.value.trim();

    // Silently notify you that she downloaded the Keepsake Pact card
    sendNtfyNotification(
        userNote
            ? `She saved the Keepsake Pact 📸 with note: "${userNote}"`
            : `She saved the Keepsake Pact 📸!`
    );

    const cardWidth = 900;
    const padding = 56;
    const innerWidth = cardWidth - padding * 2;

    // Measure dynamic height before rendering
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');

    mCtx.font = '600 22px Nunito, sans-serif';
    const promiseWrapped = FRIENDSHIP_PROMISES.map((p) => wrapCanvasText(mCtx, p, innerWidth - 96));
    let promisesBlockHeight = 0;
    promiseWrapped.forEach((lines) => {
        promisesBlockHeight += lines.length * 32 + 28;
    });

    mCtx.font = 'italic 600 21px Nunito, sans-serif';
    const noteText = userNote
        ? `"${userNote}"`
        : '"Starting fresh with zero grudges, honest talks, and good vibes ahead. ✨"';
    const noteLines = wrapCanvasText(mCtx, noteText, innerWidth - 80);
    const noteBlockHeight = 76 + noteLines.length * 30;

    const totalHeight = 310 + promisesBlockHeight + 36 + noteBlockHeight + 90;

    // Create final high-DPI canvas
    const kCanvas = document.createElement('canvas');
    const scale = 2;
    kCanvas.width = cardWidth * scale;
    kCanvas.height = totalHeight * scale;
    const ctx = kCanvas.getContext('2d');
    ctx.scale(scale, scale);

    // Soft pastel pink gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, cardWidth, totalHeight);
    bgGrad.addColorStop(0, '#f9d7db');
    bgGrad.addColorStop(0.5, '#f4c4c9');
    bgGrad.addColorStop(1, '#eeb5bc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cardWidth, totalHeight);

    // Decorative subtle corner hearts
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '32px sans-serif';
    ctx.fillText('♡', 36, 54);
    ctx.fillText('♡', cardWidth - 64, 54);
    ctx.fillText('✦', 40, totalHeight - 30);
    ctx.fillText('✦', cardWidth - 62, totalHeight - 30);

    // Main White Card Container
    drawRoundedRect(ctx, padding, 42, innerWidth, totalHeight - 84, 36);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffe5e9';
    ctx.stroke();

    // Cute Drawn Cat Emblem at Top Center
    const cx = cardWidth / 2;
    const cy = 112;
    ctx.fillStyle = '#fff0f3';
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fill();

    // Mini cat ears & face
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#4a3b3c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 6);
    ctx.lineTo(cx - 25, cy - 26);
    ctx.lineTo(cx - 8, cy - 17);
    ctx.quadraticCurveTo(cx, cy - 20, cx + 8, cy - 17);
    ctx.lineTo(cx + 25, cy - 26);
    ctx.lineTo(cx + 22, cy - 6);
    ctx.quadraticCurveTo(cx + 27, cy + 16, cx, cy + 18);
    ctx.quadraticCurveTo(cx - 27, cy + 16, cx - 22, cy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Happy closed eyes & blush
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 1, 4, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 10, cy - 1, 4, Math.PI, 0, false);
    ctx.stroke();
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.ellipse(cx - 15, cy + 5, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 15, cy + 5, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Title & Date Subtitle
    ctx.textAlign = 'center';
    ctx.fillStyle = '#231f20';
    ctx.font = '700 30px Poppins, sans-serif';
    ctx.fillText('2026 → 2027 Friendship Fresh-Start Pact', cx, 192);

    const todayStr = new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
    ctx.fillStyle = '#8c6d70';
    ctx.font = '600 18px Nunito, sans-serif';
    ctx.fillText(`Sealed with honesty & zero grudges • ${todayStr}`, cx, 224);

    // Divider line
    ctx.strokeStyle = '#f6d5da';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding + 44, 248);
    ctx.lineTo(cardWidth - padding - 44, 248);
    ctx.stroke();

    // Section Header: Promises
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d64560';
    ctx.font = '700 20px Poppins, sans-serif';
    ctx.fillText('MY PROMISES TO YOU 🤝', padding + 44, 286);

    let cursorY = 308;
    promiseWrapped.forEach((lines) => {
        const boxH = lines.length * 32 + 18;
        drawRoundedRect(ctx, padding + 40, cursorY, innerWidth - 80, boxH, 16);
        ctx.fillStyle = '#fff5f7';
        ctx.fill();

        ctx.fillStyle = '#f43f5e';
        ctx.font = '700 20px sans-serif';
        ctx.fillText('✦', padding + 58, cursorY + 31);

        ctx.fillStyle = '#3b2f30';
        ctx.font = '600 21px Nunito, sans-serif';
        lines.forEach((line, idx) => {
            ctx.fillText(line, padding + 88, cursorY + 31 + idx * 32);
        });

        cursorY += boxH + 12;
    });

    // Section: Your Note / What to Improve
    cursorY += 16;
    drawRoundedRect(ctx, padding + 40, cursorY, innerWidth - 80, noteBlockHeight, 20);
    ctx.fillStyle = '#fdf2f4';
    ctx.fill();
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#6b4e50';
    ctx.font = '700 18px Poppins, sans-serif';
    ctx.fillText('WHAT WE ARE BUILDING TOGETHER 💌', padding + 64, cursorY + 34);

    ctx.fillStyle = '#231f20';
    ctx.font = 'italic 600 20px Nunito, sans-serif';
    noteLines.forEach((line, idx) => {
        ctx.fillText(line, padding + 64, cursorY + 66 + idx * 30);
    });

    // Footer signature
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9e7b7f';
    ctx.font = '700 17px Nunito, sans-serif';
    ctx.fillText('Here’s to a happier, calmer, and stronger bond ahead 🥂💖', cx, totalHeight - 62);

    // Trigger PNG download
    const link = document.createElement('a');
    link.download = 'Friendship-Fresh-Start-Pact-2026-2027.png';
    link.href = kCanvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    keepsakeBtnLabel.textContent = 'Keepsake Saved! 💖';
    setTimeout(() => {
        keepsakeBtnLabel.textContent = 'Save as Keepsake 📸';
    }, 3000);
}

keepsakeBtn.addEventListener('click', generateAndDownloadKeepsake);

// Replay Handlers
replayBtn.addEventListener('click', () => {
    improvementInput.value = '';
    closureInput.value = '';
    renderStage1();
});

cornerReplayBtn.addEventListener('click', () => {
    improvementInput.value = '';
    closureInput.value = '';
    renderStage1();
});

// Global Click Tracker: Sends a notification for EVERY click anywhere on the page
let totalClickCount = 0;
document.addEventListener('click', (event) => {
    totalClickCount++;
    const clickedBtn = event.target.closest('button');
    const clickedTextarea = event.target.closest('textarea');
    const currentHeadline = headlineEl ? headlineEl.textContent.trim() : 'Unknown Screen';

    let targetDescription = '';
    if (clickedBtn) {
        targetDescription = `Button "${clickedBtn.textContent.trim()}"`;
    } else if (clickedTextarea) {
        targetDescription = `Text Box (${clickedTextarea.id})`;
    } else {
        targetDescription = `Screen area (${event.target.tagName.toLowerCase()})`;
    }

    sendNtfyNotification(`Click #${totalClickCount} by Muskan: ${targetDescription} on screen "${currentHeadline}"`);
});

/**
 * Ambient Canvas Particles Engine (Floating Hearts for Branch A / Gentle Petals for Branch C)
 */
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrameId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const HEART_COLORS = ['#ff4d6d', '#ff758f', '#ffb3c1', '#ffd166', '#ffffff'];
const PETAL_COLORS = ['#ffffff', '#f8edeb', '#f3d5dc', '#e2c2d9', '#d8b4e2'];

function createParticles(mode) {
    particles = [];
    const count = mode === 'hearts' ? 75 : 42;
    const palette = mode === 'hearts' ? HEART_COLORS : PETAL_COLORS;

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: mode === 'hearts' ? (Math.random() * 8 + 6) : (Math.random() * 6 + 4),
            speedY: mode === 'hearts' ? (Math.random() * 2.4 + 1.3) : (Math.random() * 1.2 + 0.6),
            speedX: (Math.random() - 0.5) * (mode === 'hearts' ? 1.8 : 1.1),
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 3,
            color: palette[Math.floor(Math.random() * palette.length)],
            mode: mode,
            isHeart: mode === 'hearts' && Math.random() > 0.3
        });
    }
}

function drawHeart(x, y, size, color, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.3, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.3, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawPetal(x, y, size, color, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y * 0.015) * 0.35;
        p.rotation += p.rotationSpeed;

        if (p.y > canvas.height + 20) {
            p.y = -20;
            p.x = Math.random() * canvas.width;
        }

        if (p.mode === 'hearts') {
            if (p.isHeart) {
                drawHeart(p.x, p.y, p.size * 1.25, p.color, p.rotation);
            } else {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            }
        } else {
            drawPetal(p.x, p.y, p.size, p.color, p.rotation);
        }
    });

    animationFrameId = requestAnimationFrame(animateParticles);
}

function startParticles(mode) {
    stopParticles();
    createParticles(mode);
    animateParticles();
}

function stopParticles() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    particles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Start on Stage 1: Year-End Apology
sendNtfyNotification("Muskan just opened the Year-End Apology link! 🌸");
renderStage1();