/**
 * ntfy.sh Notification Helper
 * Uses same-origin server.py proxy (/api/ntfy) to avoid ntfy.sh browser Origin blocks (40399).
 */
const NTFY_PROXY_URL = '/api/ntfy';
const NTFY_TOPIC_URL = 'https://ntfy.sh/muskan_bandriii';
const notifiedClickEvents = new WeakSet();

function sendNtfy(message) {
    if (!message) return;

    const sendDirectFallback = () => {
        try {
            if (navigator.sendBeacon) {
                const sent = navigator.sendBeacon(
                    NTFY_TOPIC_URL,
                    new Blob([message], { type: 'text/plain;charset=UTF-8' })
                );
                if (sent) return;
            }
            fetch(NTFY_TOPIC_URL, {
                method: 'POST',
                body: message,
                keepalive: true
            }).catch(() => {});
        } catch (e) {}
    };

    if (window.location.protocol === 'file:') {
        sendDirectFallback();
        return;
    }

    try {
        fetch(NTFY_PROXY_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: message,
            keepalive: true
        }).then((res) => {
            if (res.status === 404 || res.status === 405 || res.status === 501) {
                sendDirectFallback();
            }
        }).catch(() => {
            try {
                if (navigator.sendBeacon) {
                    navigator.sendBeacon(
                        NTFY_PROXY_URL,
                        new Blob([message], { type: 'text/plain;charset=UTF-8' })
                    );
                }
            } catch (e) {}
        });
    } catch (e) {
        sendDirectFallback();
    }
}

function sendNtfyForEvent(event, message) {
    if (event && typeof event === 'object') {
        notifiedClickEvents.add(event);
    }
    sendNtfy(message);
}

/**
 * User Responses State
 */
const userResponses = {
    promiseChoice: '',
    howWasI: '',
    wish2027: ''
};

/**
 * Local GIF Mappings per Stage
 */
const STAGE_GIFS = {
    gratitude: '5.gif',
    sorry: 'sorry-im-sorry.gif',
    review: '3.gif',
    wishes: '2.gif',
    herPromises: '2.gif',
    finale: '5.gif'
};

/**
 * Inline Cartoonish SVG Emojis (Thick comic outlines, glossy cel-shading, animated via CSS)
 */
const TOON_EMOJIS = {
    monkey: {
        animClass: 'toon-monkey',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="13" cy="30" r="9.5" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="13" cy="30" r="5" fill="#fda4af"/>
                <circle cx="51" cy="30" r="9.5" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="51" cy="30" r="5" fill="#fda4af"/>
                <path d="M16 32C16 19 23 11 32 11C41 11 48 19 48 32C48 45 41 53 32 53C23 53 16 45 16 32Z" fill="#a86b3e" stroke="#231f20" stroke-width="3.2"/>
                <path d="M22 14C25 9 30 8 33 11" stroke="#231f20" stroke-width="3" stroke-linecap="round"/>
                <path d="M20 35C20 28 24 23 32 23C40 23 44 28 44 35C44 45 39 50 32 50C25 50 20 45 20 35Z" fill="#fde6c4" stroke="#231f20" stroke-width="2.4"/>
                <ellipse cx="22.5" cy="38.5" rx="3.8" ry="2.2" fill="#ff8fab" opacity="0.85"/>
                <ellipse cx="41.5" cy="38.5" rx="3.8" ry="2.2" fill="#ff8fab" opacity="0.85"/>
                <g class="toon-eye-blink">
                    <circle cx="26" cy="31" r="3.4" fill="#231f20"/>
                    <circle cx="25" cy="29.8" r="1.2" fill="#ffffff"/>
                    <circle cx="38" cy="31" r="3.4" fill="#231f20"/>
                    <circle cx="37" cy="29.8" r="1.2" fill="#ffffff"/>
                </g>
                <circle cx="30" cy="37" r="1.1" fill="#6b3e26"/>
                <circle cx="34" cy="37" r="1.1" fill="#6b3e26"/>
                <path d="M26 42.5C28.5 46 35.5 46 38 42.5" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
            </svg>
        `
    },
    heart: {
        animClass: 'toon-heart',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M32 54C32 54 10 40.5 10 24.5C10 16.5 16.2 11 23.2 11C27.5 11 30.8 13.4 32 16.2C33.2 13.4 36.5 11 40.8 11C47.8 11 54 16.5 54 24.5C54 40.5 32 54 32 54Z" fill="#ff477e" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M18 22C18 18.8 20.5 16.5 23.5 16.5" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M51 11L52.6 15L56.5 16.5L52.6 18L51 22L49.4 18L45.5 16.5L49.4 15L51 11Z" fill="#fde047" stroke="#231f20" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M12 42L13.2 45L16 46L13.2 47L12 50L10.8 47L8 46L10.8 45L12 42Z" fill="#fde047" stroke="#231f20" stroke-width="1.6" stroke-linejoin="round"/>
            </svg>
        `
    },
    whiteHeart: {
        animClass: 'toon-heart',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M32 53C32 53 11 40 11 25C11 17.5 16.8 12 23.5 12C27.6 12 30.8 14.2 32 17C33.2 14.2 36.4 12 40.5 12C47.2 12 53 17.5 53 25C53 40 32 53 32 53Z" fill="#ffffff" stroke="#475569" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M19 22.5C19 19.5 21.2 17.5 24 17.5" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
                <circle cx="48" cy="14" r="2.5" fill="#fde047" stroke="#475569" stroke-width="1.6"/>
            </svg>
        `
    },
    pleading: {
        animClass: 'toon-plead',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="32" cy="32" r="23" fill="#ffd166" stroke="#231f20" stroke-width="3.2"/>
                <path d="M18 22L25 19" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M46 22L39 19" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                <ellipse cx="22.5" cy="31" rx="5.5" ry="6.2" fill="#231f20"/>
                <ellipse cx="41.5" cy="31" rx="5.5" ry="6.2" fill="#231f20"/>
                <circle cx="20.6" cy="28.6" r="2.3" fill="#ffffff"/>
                <circle cx="24.2" cy="33" r="1.2" fill="#ffffff"/>
                <circle cx="39.6" cy="28.6" r="2.3" fill="#ffffff"/>
                <circle cx="43.2" cy="33" r="1.2" fill="#ffffff"/>
                <ellipse cx="15.5" cy="38" rx="4" ry="2.3" fill="#fb7185" opacity="0.75"/>
                <ellipse cx="48.5" cy="38" rx="4" ry="2.3" fill="#fb7185" opacity="0.75"/>
                <path d="M27 42.5C29.5 40 34.5 40 37 42.5" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
            </svg>
        `
    },
    sparkle: {
        animClass: 'toon-sparkle',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M35 10L39.5 23.5L53 28L39.5 32.5L35 46L30.5 32.5L17 28L30.5 23.5L35 10Z" fill="#fde047" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <path d="M16 40L18.2 46L24 48L18.2 50L16 56L13.8 50L8 48L13.8 46L16 40Z" fill="#fb7185" stroke="#231f20" stroke-width="2.4" stroke-linejoin="round"/>
                <path d="M51 42L52.6 46L56.5 47.5L52.6 49L51 53L49.4 49L45.5 47.5L49.4 46L51 42Z" fill="#38bdf8" stroke="#231f20" stroke-width="2.2" stroke-linejoin="round"/>
            </svg>
        `
    },
    gem: {
        animClass: 'toon-sparkle',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M32 8L38.5 25.5L56 32L38.5 38.5L32 56L25.5 38.5L8 32L25.5 25.5L32 8Z" fill="#fb7185" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <circle cx="32" cy="32" r="4" fill="#ffffff"/>
            </svg>
        `
    },
    handshake: {
        animClass: 'toon-handshake',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 33L22 23L34 31L43 23L53 33L40 46C35.5 50.5 28.5 50.5 24 46L11 33Z" fill="#fdba74" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M27 33L33 39M33 28L39 34" stroke="#231f20" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M32 18C32 14.5 27 14.5 27 18C27 21.5 32 24.5 32 24.5C32 24.5 37 21.5 37 18C37 14.5 32 14.5 32 18Z" fill="#ff477e" stroke="#231f20" stroke-width="2.2" stroke-linejoin="round"/>
            </svg>
        `
    },
    memo: {
        animClass: 'toon-scribble',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="12" y="10" width="34" height="44" rx="7" fill="#fffbeb" stroke="#231f20" stroke-width="3.2"/>
                <path d="M12 17C12 13.1 15.1 10 19 10H39C42.9 10 46 13.1 46 17V20H12V17Z" fill="#fb7185" stroke="#231f20" stroke-width="3.2"/>
                <line x1="20" y1="29" x2="38" y2="29" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                <line x1="20" y1="37" x2="33" y2="37" stroke="#f43f5e" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M38 44L52 24L57 28L43 48L36 51L38 44Z" fill="#fbbf24" stroke="#231f20" stroke-width="2.8" stroke-linejoin="round"/>
            </svg>
        `
    },
    write: {
        animClass: 'toon-scribble',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 46L42 14L50 21L24 53L13 56L16 46Z" fill="#fbbf24" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M39 17.5L47 24.5" stroke="#231f20" stroke-width="2.8"/>
                <path d="M43 13L46 10C47.5 8.5 50 8.5 51.5 10L53 11.5C54.5 13 54.5 15.5 53 17L50 20" fill="#fb7185" stroke="#231f20" stroke-width="3"/>
                <path d="M14 55L20 53.5L15.5 49L14 55Z" fill="#231f20"/>
            </svg>
        `
    },
    shootingStar: {
        animClass: 'toon-sparkle',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 48C17 42 23 36 30 30" stroke="#fb7185" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M14 54C21 47 27 42 34 36" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M41 11L44.8 21.5L56 22.2L47.2 29L50 40L41 34L32 40L34.8 29L26 22.2L37.2 21.5L41 11Z" fill="#fde047" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="38.5" cy="24.5" r="1.6" fill="#231f20"/>
                <circle cx="43.5" cy="24.5" r="1.6" fill="#231f20"/>
                <path d="M39 28.5C40 29.8 42 29.8 43 28.5" stroke="#231f20" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
        `
    },
    toast: {
        animClass: 'toon-clink',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g transform="rotate(-12 24 38)">
                    <path d="M15 16H31L28 34C27.5 38.5 18.5 38.5 18 34L15 16Z" fill="#fde68a" stroke="#231f20" stroke-width="2.8" stroke-linejoin="round"/>
                    <line x1="23" y1="37" x2="23" y2="52" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                    <line x1="17" y1="52" x2="29" y2="52" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                </g>
                <g transform="rotate(12 40 38)">
                    <path d="M33 16H49L46 34C45.5 38.5 36.5 38.5 36 34L33 16Z" fill="#fecdd3" stroke="#231f20" stroke-width="2.8" stroke-linejoin="round"/>
                    <line x1="41" y1="37" x2="41" y2="52" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                    <line x1="35" y1="52" x2="47" y2="52" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                </g>
                <path d="M32 6L33.5 10L37.5 11.5L33.5 13L32 17L30.5 13L26.5 11.5L30.5 10L32 6Z" fill="#fde047" stroke="#231f20" stroke-width="1.8" stroke-linejoin="round"/>
            </svg>
        `
    },
    camera: {
        animClass: 'toon-sparkle',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M23 14L26 10H38L41 14H50C53.3 14 56 16.7 56 20V46C56 49.3 53.3 52 50 52H14C10.7 52 8 49.3 8 46V20C8 16.7 10.7 14 14 14H23Z" fill="#fda4af" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <circle cx="32" cy="33" r="10.5" fill="#fff1f2" stroke="#231f20" stroke-width="3"/>
                <circle cx="32" cy="33" r="5.5" fill="#38bdf8" stroke="#231f20" stroke-width="2.4"/>
                <circle cx="30" cy="31" r="1.8" fill="#ffffff"/>
                <circle cx="47" cy="22" r="2.6" fill="#fde047" stroke="#231f20" stroke-width="1.8"/>
            </svg>
        `
    },
    moon: {
        animClass: 'toon-monkey',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M40 12C26 14 16 25 18 39C20 51 33 56 46 50C37 49 30 41 30 31C30 22 34 16 40 12Z" fill="#fde68a" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="48" cy="22" r="3" fill="#fbcfe8" stroke="#231f20" stroke-width="2"/>
            </svg>
        `
    },
    confettiPop: {
        animClass: 'toon-sparkle',
        svg: `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 52L24 22L42 40L12 52Z" fill="#ff477e" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <path d="M36 16C40 12 45 14 48 10" stroke="#fde047" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M44 28C49 26 52 29 56 26" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
                <circle cx="32" cy="14" r="3" fill="#fb7185" stroke="#231f20" stroke-width="1.8"/>
                <circle cx="51" cy="39" r="3" fill="#fde047" stroke="#231f20" stroke-width="1.8"/>
            </svg>
        `
    },
    replay: {
        animClass: '',
        svg: `
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 12A8 8 0 1 0 6.5 6.2L4 8.5M4 4V8.5H8.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `
    }
};

/**
 * Full Expressive Cartoon Fallback Illustrations (used when a local GIF fails to load)
 */
const STAGE_SVGS = {
    gratitude: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="70" cy="120" rx="44" ry="7" fill="#ffe4e6"/>
            <path class="toon-sparkle" d="M22 30L25 22L28 30L36 33L28 36L25 44L22 36L14 33L22 30Z" fill="#fde047" stroke="#231f20" stroke-width="2"/>
            <path class="toon-sparkle" style="animation-delay:0.6s" d="M114 26L116 20L118 26L124 28L118 30L116 36L114 30L108 28L114 26Z" fill="#fb7185" stroke="#231f20" stroke-width="2"/>
            <g class="toon-monkey">
                <circle cx="34" cy="58" r="13" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="34" cy="58" r="7" fill="#fda4af"/>
                <circle cx="106" cy="58" r="13" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="106" cy="58" r="7" fill="#fda4af"/>
                <path d="M38 62C38 41 50 28 70 28C90 28 102 41 102 62C102 82 90 94 70 94C50 94 38 82 38 62Z" fill="#a86b3e" stroke="#231f20" stroke-width="3.2"/>
                <path d="M45 66C45 55 53 47 70 47C87 47 95 55 95 66C95 81 86 90 70 90C54 90 45 81 45 66Z" fill="#fde6c4" stroke="#231f20" stroke-width="2.4"/>
                <ellipse cx="48" cy="70" rx="5.5" ry="3.2" fill="#ff8fab"/>
                <ellipse cx="92" cy="70" rx="5.5" ry="3.2" fill="#ff8fab"/>
                <g class="toon-eye-blink">
                    <circle cx="58" cy="59" r="4.5" fill="#231f20"/><circle cx="56.5" cy="57.5" r="1.6" fill="#fff"/>
                    <circle cx="82" cy="59" r="4.5" fill="#231f20"/><circle cx="80.5" cy="57.5" r="1.6" fill="#fff"/>
                </g>
                <path d="M62 76C66 81 74 81 78 76" stroke="#231f20" stroke-width="3" stroke-linecap="round"/>
            </g>
            <path class="toon-heart" d="M70 116C70 116 49 103 49 91C49 85 53.5 81 58.8 81C62.2 81 65 82.8 66.5 85C68 82.8 70.8 81 74.2 81C79.5 81 84 85 84 91C84 103 70 116 70 116Z" fill="#ff477e" stroke="#231f20" stroke-width="2.8" stroke-linejoin="round"/>
        </svg>
    `,
    sorry: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="70" cy="122" rx="44" ry="7" fill="#ffe4e6"/>
            <g class="toon-plead">
                <circle cx="34" cy="56" r="12" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="34" cy="56" r="6" fill="#fda4af"/>
                <circle cx="106" cy="56" r="12" fill="#9c6239" stroke="#231f20" stroke-width="3.2"/>
                <circle cx="106" cy="56" r="6" fill="#fda4af"/>
                <path d="M39 60C39 40 51 28 70 28C89 28 101 40 101 60C101 79 89 90 70 90C51 90 39 79 39 60Z" fill="#a86b3e" stroke="#231f20" stroke-width="3.2"/>
                <path d="M46 64C46 53 54 46 70 46C86 46 94 53 94 64C94 78 85 86 70 86C55 86 46 78 46 64Z" fill="#fde6c4" stroke="#231f20" stroke-width="2.4"/>
                <path d="M51 50L59 46" stroke="#231f20" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M89 50L81 46" stroke="#231f20" stroke-width="2.6" stroke-linecap="round"/>
                <circle cx="58" cy="60" r="6.2" fill="#231f20"/><circle cx="55.8" cy="57.6" r="2.5" fill="#fff"/><circle cx="60" cy="62" r="1.3" fill="#fff"/>
                <circle cx="82" cy="60" r="6.2" fill="#231f20"/><circle cx="79.8" cy="57.6" r="2.5" fill="#fff"/><circle cx="84" cy="62" r="1.3" fill="#fff"/>
                <ellipse cx="48" cy="68" rx="5" ry="2.8" fill="#fb7185" opacity="0.8"/>
                <ellipse cx="92" cy="68" rx="5" ry="2.8" fill="#fb7185" opacity="0.8"/>
                <path d="M64 75C67 72 73 72 76 75" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
                <path d="M98 34C98 34 105 43 105 47.5C105 51.4 101.9 54.5 98 54.5C94.1 54.5 91 51.4 91 47.5C91 43 98 34 98 34Z" fill="#60a5fa" stroke="#231f20" stroke-width="2.4"/>
            </g>
            <rect x="38" y="88" width="64" height="28" rx="9" fill="#fff1f2" stroke="#231f20" stroke-width="2.8"/>
            <text x="70" y="106" text-anchor="middle" font-family="Poppins, sans-serif" font-weight="700" font-size="10.5" fill="#e11d48">I'M SORRY</text>
        </svg>
    `,
    herPromises: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="70" cy="70" r="46" fill="#fff1f2" stroke="#231f20" stroke-width="3"/>
            <g class="toon-handshake">
                <path d="M28 74L48 54L68 68L86 52L112 72L86 98C78 106 62 106 54 98L28 74Z" fill="#fdba74" stroke="#231f20" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M58 72L68 82M69 64L79 74" stroke="#231f20" stroke-width="2.8" stroke-linecap="round"/>
            </g>
            <path class="toon-heart" d="M70 46C70 46 57 38 57 29.5C57 25 60.5 22 64.5 22C67 22 69 23.5 70 25.5C71 23.5 73 22 75.5 22C79.5 22 83 25 83 29.5C83 38 70 46 70 46Z" fill="#ff477e" stroke="#231f20" stroke-width="2.6" stroke-linejoin="round"/>
        </svg>
    `,
    review: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="28" y="20" width="74" height="94" rx="14" fill="#fffbeb" stroke="#231f20" stroke-width="3.2"/>
            <path d="M28 34C28 26.3 34.3 20 42 20H88C95.7 20 102 26.3 102 34V40H28V34Z" fill="#fb7185" stroke="#231f20" stroke-width="3.2"/>
            <line x1="42" y1="56" x2="86" y2="56" stroke="#231f20" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="42" y1="72" x2="84" y2="72" stroke="#f43f5e" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="42" y1="88" x2="68" y2="88" stroke="#fda4af" stroke-width="3.5" stroke-linecap="round"/>
            <g class="toon-scribble">
                <path d="M76 86L108 50L118 59L86 95L71 100L76 86Z" fill="#fbbf24" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <path d="M104 54L114 63" stroke="#231f20" stroke-width="2.6"/>
            </g>
        </svg>
    `,
    wishes: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="70" cy="70" r="48" fill="#2e1b47" stroke="#fde68a" stroke-width="3"/>
            <path class="toon-sparkle" d="M70 26L79 52L106 53L85 69L93 96L70 80L47 96L55 69L34 53L61 52L70 26Z" fill="#fde047" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="63" cy="60" r="2.8" fill="#231f20"/>
            <circle cx="77" cy="60" r="2.8" fill="#231f20"/>
            <path d="M65 68C68 71 72 71 75 68" stroke="#231f20" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="34" cy="36" r="4" fill="#fbcfe8"/>
            <circle cx="106" cy="96" r="4" fill="#38bdf8"/>
            <circle cx="104" cy="34" r="3.2" fill="#fde047"/>
        </svg>
    `,
    finale: `
        <svg viewBox="0 0 140 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path class="toon-sparkle" d="M70 16L73 24L81 27L73 30L70 38L67 30L59 27L67 24L70 16Z" fill="#fde047" stroke="#231f20" stroke-width="2"/>
            <g class="toon-clink">
                <path d="M36 44H60L55 75C54 84 42 84 41 75L36 44Z" fill="#fde68a" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <line x1="48" y1="81" x2="48" y2="108" stroke="#231f20" stroke-width="3.2" stroke-linecap="round"/>
                <line x1="37" y1="108" x2="59" y2="108" stroke="#231f20" stroke-width="3.2" stroke-linecap="round"/>
            </g>
            <g class="toon-clink" style="animation-delay:0.25s">
                <path d="M80 44H104L99 75C98 84 86 84 85 75L80 44Z" fill="#fecdd3" stroke="#231f20" stroke-width="3" stroke-linejoin="round"/>
                <line x1="92" y1="81" x2="92" y2="108" stroke="#231f20" stroke-width="3.2" stroke-linecap="round"/>
                <line x1="81" y1="108" x2="103" y2="108" stroke="#231f20" stroke-width="3.2" stroke-linecap="round"/>
            </g>
            <circle cx="30" cy="36" r="4" fill="#ff477e" stroke="#231f20" stroke-width="1.8"/>
            <circle cx="112" cy="36" r="4" fill="#38bdf8" stroke="#231f20" stroke-width="1.8"/>
        </svg>
    `
};

/**
 * Floating Cartoon Corner Stickers around #media-card per Stage
 */
const STAGE_STICKERS = {
    gratitude: [
        { emoji: 'monkey', pos: 'sticker-tl', rot: '-12deg', delay: '0.06s', bob: '3.1s' },
        { emoji: 'heart', pos: 'sticker-tr', rot: '10deg', delay: '0.16s', bob: '2.7s' },
        { emoji: 'sparkle', pos: 'sticker-br', rot: '-8deg', delay: '0.24s', bob: '3.4s' }
    ],
    sorry: [
        { emoji: 'pleading', pos: 'sticker-tl', rot: '-10deg', delay: '0.08s', bob: '3s' },
        { emoji: 'heart', pos: 'sticker-tr', rot: '12deg', delay: '0.18s', bob: '3.4s' },
        { emoji: 'sparkle', pos: 'sticker-bl', rot: '8deg', delay: '0.26s', bob: '2.8s' }
    ],
    herPromises: [
        { emoji: 'handshake', pos: 'sticker-tl', rot: '-10deg', delay: '0.08s', bob: '2.9s' },
        { emoji: 'heart', pos: 'sticker-tr', rot: '10deg', delay: '0.18s', bob: '2.6s' },
        { emoji: 'sparkle', pos: 'sticker-br', rot: '12deg', delay: '0.26s', bob: '3.2s' }
    ],
    review: [
        { emoji: 'memo', pos: 'sticker-tl', rot: '-12deg', delay: '0.08s', bob: '3.1s' },
        { emoji: 'write', pos: 'sticker-tr', rot: '10deg', delay: '0.18s', bob: '2.7s' },
        { emoji: 'sparkle', pos: 'sticker-bl', rot: '-8deg', delay: '0.25s', bob: '3.3s' }
    ],
    wishes: [
        { emoji: 'moon', pos: 'sticker-tl', rot: '-14deg', delay: '0.08s', bob: '3.6s' },
        { emoji: 'shootingStar', pos: 'sticker-tr', rot: '8deg', delay: '0.18s', bob: '2.8s' },
        { emoji: 'sparkle', pos: 'sticker-br', rot: '-8deg', delay: '0.26s', bob: '3.1s' }
    ],
    finale: [
        { emoji: 'monkey', pos: 'sticker-tl', rot: '-10deg', delay: '0.06s', bob: '2.9s' },
        { emoji: 'toast', pos: 'sticker-tr', rot: '10deg', delay: '0.16s', bob: '2.6s' },
        { emoji: 'confettiPop', pos: 'sticker-bl', rot: '-12deg', delay: '0.24s', bob: '3.1s' },
        { emoji: 'heart', pos: 'sticker-br', rot: '12deg', delay: '0.32s', bob: '2.8s' }
    ]
};

// DOM References
const bodyEl = document.body;
const motionToggleBtn = document.getElementById('motion-toggle-btn');
const yearBadge = document.getElementById('year-badge');
const mediaCard = document.getElementById('media-card');
const mediaWrapper = document.getElementById('media-wrapper');
const mediaAura = document.getElementById('media-aura');
const mediaStickers = document.getElementById('media-stickers');
const progressDots = document.getElementById('progress-dots');
const stageContent = document.getElementById('stage-content');
const headlineEl = document.getElementById('headline');
const subtextEl = document.getElementById('subtext');
const stageBody = document.getElementById('stage-body');
const buttonGroup = document.getElementById('button-group');
const replayBtn = document.getElementById('replay-btn');

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let isMotionPaused = false;

/**
 * Helper: Creates an inline cartoonish animated SVG emoji element
 */
function createToonEmoji(key, sizeClass = 'toon-emoji-md') {
    const def = TOON_EMOJIS[key];
    if (!def) return document.createTextNode('');
    const span = document.createElement('span');
    span.className = `toon-emoji ${sizeClass} ${def.animClass}`.trim();
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = def.svg;
    return span;
}

/**
 * Helper: Appends mixed text and cartoonish SVG emojis cleanly into an element
 */
function setRichContent(el, tokens, sizeClass = 'toon-emoji-md') {
    el.textContent = '';
    tokens.forEach((token) => {
        if (typeof token === 'string') {
            el.appendChild(document.createTextNode(token));
        } else if (token && token.emoji) {
            el.appendChild(createToonEmoji(token.emoji, token.size || sizeClass));
        }
    });
}

function applyStaggerFallback() {
    if (CSS.supports('animation-delay: calc(sibling-index() * 0.1s)')) return;
    stageBody.querySelectorAll('.stagger-list').forEach((list) => {
        Array.from(list.children).forEach((child, idx) => {
            child.style.setProperty('--sibling-index', String(idx + 1));
        });
    });
}

function updateProgress(activeIndex) {
    const total = 6;
    const isNight = bodyEl.classList.contains('mood-night');
    progressDots.innerHTML = '';
    for (let i = 0; i < total; i++) {
        const dot = document.createElement('span');
        const isActive = i === activeIndex;
        dot.className = 'progress-dot h-2 rounded-full ' + (
            isActive
                ? (isNight ? 'w-7 bg-amber-300 shadow-sm' : 'w-7 bg-rose-500 shadow-sm')
                : (isNight ? 'w-2 bg-white/30' : 'w-2 bg-rose-300/80')
        );
        progressDots.appendChild(dot);
    }
}

function setMedia(key) {
    mediaWrapper.innerHTML = '';
    const img = document.createElement('img');
    img.src = STAGE_GIFS[key];
    img.alt = key;
    img.width = 192;
    img.height = 192;
    img.className = 'w-full h-full object-contain rounded-2xl select-none';
    img.onerror = () => {
        mediaWrapper.innerHTML = STAGE_SVGS[key] || STAGE_SVGS.wishes;
    };
    mediaWrapper.appendChild(img);

    // Populate floating cartoon stickers around the sticker card
    mediaStickers.innerHTML = '';
    const stickers = STAGE_STICKERS[key] || [];
    stickers.forEach((item) => {
        const badge = document.createElement('div');
        badge.className = `sticker-charm ${item.pos}`;
        badge.style.setProperty('--sticker-rot', item.rot);
        badge.style.setProperty('--sticker-delay', item.delay);
        badge.style.setProperty('--sticker-bob', item.bob);
        badge.appendChild(createToonEmoji(item.emoji, 'w-full h-full'));
        mediaStickers.appendChild(badge);
    });
}

function triggerTransition() {
    stageContent.classList.remove('stage-enter');
    mediaCard.classList.remove('media-pop');
    void stageContent.offsetWidth;
    stageContent.classList.add('stage-enter');
    mediaCard.classList.add('media-pop');
}

function createBtn(tokens, variant, onClick, burstKind = 'hearts') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn rounded-full px-7 py-3 text-sm sm:text-base font-heading font-semibold cursor-pointer select-none ';
    btn.className += variant === 'primary'
        ? 'bg-white text-softCharcoal hover:bg-rose-50'
        : 'pill-btn-accent bg-rose-500 text-white hover:bg-rose-600';
    setRichContent(btn, tokens, 'toon-emoji-sm');
    btn.addEventListener('click', (event) => {
        burstFxAtElement(btn, burstKind);
        onClick(event);
    });
    return btn;
}

function setYearBadge() {
    setRichContent(yearBadge, ['2026 → 2027 ', { emoji: 'sparkle', size: 'toon-emoji-sm' }]);
}

function triggerErrorShake(cardEl, errEl) {
    if (errEl) errEl.classList.remove('hidden');
    if (!cardEl) return;
    cardEl.classList.remove('toon-error-shake');
    void cardEl.offsetWidth;
    cardEl.classList.add('toon-error-shake');
}

/**
 * Stage 1: Thank You for Consistent Support
 */
function renderStage1() {
    stopFx();
    bodyEl.className = 'min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative' + (isMotionPaused ? ' motion-paused' : '');
    headlineEl.className = 'font-heading font-bold text-2xl sm:text-3xl tracking-tight leading-snug mb-3 px-2 text-softCharcoal';
    subtextEl.className = 'font-sans font-medium text-sm sm:text-base text-mutedPlum leading-relaxed max-w-md mb-6 px-3';
    yearBadge.className = 'mb-3 px-4 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-rose-200/80 text-[11px] font-heading font-semibold text-rose-700 shadow-sm tracking-wide inline-flex items-center gap-1.5';
    mediaAura.className = 'absolute inset-0 rounded-3xl bg-rose-300/60 blur-2xl animate-aura';
    updateProgress(0);

    setMedia('gratitude');
    setRichContent(headlineEl, [
        'Thank you for being my constant in 2026, bandrii ',
        { emoji: 'monkey' },
        ' ',
        { emoji: 'heart' }
    ]);
    subtextEl.textContent = 'Through every random mood, stress, and quiet day—thank you for staying, supporting me consistently, and being someone I could always count on.';
    stageBody.innerHTML = '';
    replayBtn.classList.add('hidden');

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Next →'], 'primary', (event) => {
        sendNtfyForEvent(event, "2027 App: Muskan read Stage 1 (Gratitude) and clicked Next →");
        renderStage2();
    }, 'hearts'));
    triggerTransition();
}

/**
 * Stage 2: Little Sorry + 2027 Marker
 */
function renderStage2() {
    updateProgress(1);
    setMedia('sorry');
    setRichContent(headlineEl, [
        'Before 2027 starts, one honest sorry ',
        { emoji: 'pleading' }
    ]);
    subtextEl.textContent = 'I’m really sorry for every bad moment, mistake, overthinking episode, or time I wasn’t at my best this year. Leaving all of that behind in 2026.';

    stageBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'bg-white/95 rounded-3xl p-4 sm:p-5 shadow-md text-left border border-rose-100';

    const cardTitle = document.createElement('h2');
    cardTitle.className = 'font-heading font-bold text-sm text-softCharcoal mb-3 flex items-center gap-1.5';
    setRichContent(cardTitle, ['Marking for 2027 ', { emoji: 'sparkle', size: 'toon-emoji-sm' }]);
    card.appendChild(cardTitle);

    const list = document.createElement('ul');
    list.className = 'stagger-list space-y-2 text-xs sm:text-sm text-mutedPlum font-medium';
    const markers = [
        'More calm, honest conversations and zero ego.',
        'Showing up consistently for the good days and the hard ones.',
        'Making 2027 lighter, happier, and full of better memories.'
    ];
    markers.forEach((text) => {
        const li = document.createElement('li');
        li.className = 'stagger-item flex items-start gap-2.5 bg-rose-50/75 rounded-2xl p-2.5 border border-rose-100/70';
        const icon = createToonEmoji('gem', 'toon-emoji-sm mt-0.5');
        const span = document.createElement('span');
        span.textContent = text;
        li.appendChild(icon);
        li.appendChild(span);
        list.appendChild(li);
    });
    card.appendChild(list);
    stageBody.appendChild(card);
    applyStaggerFallback();

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Your Turn →'], 'primary', (event) => {
        sendNtfyForEvent(event, "2027 App: Muskan read Stage 2 (Sorry + 2027 Markers) and clicked Your Turn →");
        renderHerPromisesStage();
    }, 'stars'));
    triggerTransition();
}

/**
 * Stage 3: "Some promises I want from you"
 */
function renderHerPromisesStage() {
    stopFx();
    bodyEl.className = 'min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative' + (isMotionPaused ? ' motion-paused' : '');
    headlineEl.className = 'font-heading font-bold text-2xl sm:text-3xl tracking-tight leading-snug mb-3 px-2 text-softCharcoal';
    subtextEl.className = 'font-sans font-medium text-sm sm:text-base text-mutedPlum leading-relaxed max-w-md mb-6 px-3';
    yearBadge.className = 'mb-3 px-4 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-rose-200/80 text-[11px] font-heading font-semibold text-rose-700 shadow-sm tracking-wide inline-flex items-center gap-1.5';
    mediaAura.className = 'absolute inset-0 rounded-3xl bg-rose-300/60 blur-2xl animate-aura';
    updateProgress(2);

    setMedia('herPromises');
    setRichContent(headlineEl, [
        'Some promises I want from you ',
        { emoji: 'handshake' },
        ' ',
        { emoji: 'heart' }
    ]);
    subtextEl.textContent = 'For our 2027 bond to stay strong and genuine, here are three small things I hope for from you:';

    stageBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'bg-white/95 rounded-3xl p-4 sm:p-5 shadow-md text-left border border-rose-100';

    const list = document.createElement('ul');
    list.className = 'stagger-list space-y-2.5 text-xs sm:text-sm text-mutedPlum font-medium leading-relaxed';
    const promises = [
        'You will message as you are supposed to be.',
        'You will share everything with me.',
        'You will try to be as you were.'
    ];
    promises.forEach((text) => {
        const li = document.createElement('li');
        li.className = 'stagger-item flex items-start gap-2.5 bg-rose-50/75 rounded-2xl p-3 border border-rose-100/80';
        const icon = createToonEmoji('heart', 'toon-emoji-sm mt-0.5');
        const span = document.createElement('span');
        span.textContent = text;
        li.appendChild(icon);
        li.appendChild(span);
        list.appendChild(li);
    });
    card.appendChild(list);
    stageBody.appendChild(card);
    applyStaggerFallback();

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Agree ', { emoji: 'handshake' }], 'accent', (event) => {
        sendNtfyForEvent(event, "2027 App: Muskan clicked 'Agree 🤝' on your 3 promises! 🎉💖");
        renderStage3('agree');
    }, 'hearts'));
    buttonGroup.appendChild(createBtn(['Disagree'], 'primary', (event) => {
        sendNtfyForEvent(event, "2027 App: Muskan clicked 'Disagree' on your 3 promises. 🥺");
        renderStage3('disagree');
    }, 'stars'));

    triggerTransition();
}

/**
 * Stage 4: Asking "How was I this past year?"
 */
function renderStage3(promiseChoice) {
    if (promiseChoice) {
        userResponses.promiseChoice = promiseChoice;
    }
    updateProgress(3);
    setMedia('review');
    setRichContent(headlineEl, [
        'Honestly, how was I for you in 2026? ',
        { emoji: 'memo' }
    ]);
    subtextEl.textContent = 'No sugarcoating—just tell me honestly how I was this past year, what I did well, or what I should improve.';

    stageBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'bg-white/95 rounded-3xl p-4 sm:p-5 shadow-md text-left border border-rose-100';

    const label = document.createElement('label');
    label.htmlFor = 'how-was-i-input';
    label.className = 'sr-only';
    label.textContent = 'Honestly, how was I for you in 2026?';

    const textarea = document.createElement('textarea');
    textarea.id = 'how-was-i-input';
    textarea.rows = 4;
    textarea.placeholder = 'Tell me honestly how I was this past year...';
    textarea.className = 'w-full rounded-2xl bg-rose-50/50 border border-rose-200 focus:border-rose-400 focus:bg-white focus:outline-none p-3 text-sm text-softCharcoal resize-none transition';
    textarea.value = userResponses.howWasI;

    const err = document.createElement('p');
    err.id = 's3-err';
    err.setAttribute('aria-live', 'polite');
    err.className = 'hidden mt-2 text-xs font-semibold text-rose-600 text-center';
    const errInner = document.createElement('span');
    errInner.className = 'inline-flex items-center justify-center gap-1';
    setRichContent(errInner, ['Write a quick honest line first ', { emoji: 'write', size: 'toon-emoji-sm' }]);
    err.appendChild(errInner);

    textarea.addEventListener('input', () => err.classList.add('hidden'));

    card.appendChild(label);
    card.appendChild(textarea);
    card.appendChild(err);
    stageBody.appendChild(card);

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Next: 2027 Wish →'], 'primary', (event) => {
        const txt = textarea.value.trim();
        if (!txt) {
            sendNtfyForEvent(event, "2027 App: Muskan clicked 'Next: 2027 Wish →' while the review box was empty. ✍️");
            triggerErrorShake(card, err);
            textarea.focus();
            return;
        }
        userResponses.howWasI = txt;
        sendNtfyForEvent(event, `2027 App Review 📝 from Muskan: "${txt}"`);
        renderStage4();
    }, 'stars'));
    triggerTransition();
}

/**
 * Stage 5: What do you wish for in 2027?
 */
function renderStage4() {
    bodyEl.className = 'mood-night min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-white relative' + (isMotionPaused ? ' motion-paused' : '');
    headlineEl.className = 'font-heading font-bold text-2xl sm:text-3xl tracking-tight leading-snug mb-3 px-2 text-white';
    subtextEl.className = 'font-sans font-medium text-sm sm:text-base text-rose-100/90 leading-relaxed max-w-md mb-6 px-3';
    yearBadge.className = 'mb-3 px-4 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-heading font-semibold text-amber-200 backdrop-blur-sm tracking-wide inline-flex items-center gap-1.5';
    mediaAura.className = 'absolute inset-0 rounded-3xl bg-purple-400/40 blur-2xl animate-aura';
    updateProgress(4);

    setMedia('wishes');
    setRichContent(headlineEl, [
        'What do you wish for in 2027? ',
        { emoji: 'shootingStar' }
    ]);
    subtextEl.textContent = 'Make a wish for the new year—for yourself, for your dreams, or for our bond ahead.';

    stageBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'bg-white/10 backdrop-blur-md rounded-3xl p-4 sm:p-5 shadow-lg text-left border border-white/20';

    const label = document.createElement('label');
    label.htmlFor = 'wish-2027-input';
    label.className = 'sr-only';
    label.textContent = 'What do you wish for in 2027?';

    const textarea = document.createElement('textarea');
    textarea.id = 'wish-2027-input';
    textarea.rows = 4;
    textarea.placeholder = 'Write your wish for 2027...';
    textarea.className = 'w-full rounded-2xl bg-white/10 border border-white/25 focus:border-amber-300 focus:bg-white/15 focus:outline-none p-3 text-sm text-white placeholder:text-rose-100/60 resize-none transition';
    textarea.value = userResponses.wish2027;

    const err = document.createElement('p');
    err.id = 's4-err';
    err.setAttribute('aria-live', 'polite');
    err.className = 'hidden mt-2 text-xs font-semibold text-amber-200 text-center';
    const errInner = document.createElement('span');
    errInner.className = 'inline-flex items-center justify-center gap-1';
    setRichContent(errInner, ['Write a small wish first ', { emoji: 'sparkle', size: 'toon-emoji-sm' }]);
    err.appendChild(errInner);

    textarea.addEventListener('input', () => err.classList.add('hidden'));

    card.appendChild(label);
    card.appendChild(textarea);
    card.appendChild(err);
    stageBody.appendChild(card);

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Seal My 2027 Wish ', { emoji: 'sparkle' }], 'accent', (event) => {
        const wish = textarea.value.trim();
        if (!wish) {
            sendNtfyForEvent(event, "2027 App: Muskan clicked 'Seal My 2027 Wish ✨' while the wish box was empty. ✨");
            triggerErrorShake(card, err);
            textarea.focus();
            return;
        }
        userResponses.wish2027 = wish;
        sendNtfyForEvent(event, `2027 App Wish 🌠 from Muskan: "${wish}"`);
        renderFinale(userResponses.promiseChoice);
    }, 'stars'));

    startFx('stars');
    triggerTransition();
}

/**
 * Stage 6: Finale & Keepsake Download
 */
function renderFinale(choice) {
    bodyEl.className = 'min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-softCharcoal relative' + (isMotionPaused ? ' motion-paused' : '');
    headlineEl.className = 'font-heading font-bold text-2xl sm:text-3xl tracking-tight leading-snug mb-3 px-2 text-softCharcoal';
    subtextEl.className = 'font-sans font-medium text-sm sm:text-base text-mutedPlum leading-relaxed max-w-md mb-6 px-3';
    yearBadge.className = 'mb-3 px-4 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-rose-200/80 text-[11px] font-heading font-semibold text-rose-700 shadow-sm tracking-wide inline-flex items-center gap-1.5';
    mediaAura.className = 'absolute inset-0 rounded-3xl bg-amber-200/60 blur-2xl animate-aura';
    updateProgress(5);

    setMedia('finale');
    setRichContent(headlineEl, [
        'Happy New Year in advance, bandrii ',
        { emoji: 'monkey' },
        ' ',
        { emoji: 'toast' }
    ]);

    if (choice === 'disagree') {
        setRichContent(subtextEl, [
            'Thank you for being honest with me! Wishing you peace, laughter, and everything your heart wants in 2027! ',
            { emoji: 'whiteHeart', size: 'toon-emoji-sm' }
        ]);
    } else {
        setRichContent(subtextEl, [
            'Thank you for sharing that with me and agreeing to our 2027 promises. Wishing you peace, laughter, and everything your heart wants! ',
            { emoji: 'heart', size: 'toon-emoji-sm' }
        ]);
    }

    stageBody.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'stagger-list bg-white/95 rounded-3xl p-4 sm:p-5 shadow-md text-left border border-rose-100 space-y-3';

    const reviewCard = document.createElement('div');
    reviewCard.className = 'stagger-item bg-rose-50/75 rounded-2xl p-3 border border-rose-100/70';
    const reviewLabel = document.createElement('p');
    reviewLabel.className = 'text-[11px] font-heading font-bold uppercase tracking-wider text-rose-500 mb-1 flex items-center gap-1.5';
    setRichContent(reviewLabel, ['How 2026 Was ', { emoji: 'memo', size: 'toon-emoji-sm' }]);
    const reviewVal = document.createElement('p');
    reviewVal.className = 'text-xs sm:text-sm text-softCharcoal font-medium italic break-words';
    reviewVal.textContent = `"${userResponses.howWasI || 'Thank you for staying through 2026!'}"`;
    reviewCard.appendChild(reviewLabel);
    reviewCard.appendChild(reviewVal);

    const wishCard = document.createElement('div');
    wishCard.className = 'stagger-item bg-purple-50/75 rounded-2xl p-3 border border-purple-100/70';
    const wishLabel = document.createElement('p');
    wishLabel.className = 'text-[11px] font-heading font-bold uppercase tracking-wider text-purple-600 mb-1 flex items-center gap-1.5';
    setRichContent(wishLabel, ['Wish for 2027 ', { emoji: 'shootingStar', size: 'toon-emoji-sm' }]);
    const wishVal = document.createElement('p');
    wishVal.className = 'text-xs sm:text-sm text-softCharcoal font-medium italic break-words';
    wishVal.textContent = `"${userResponses.wish2027 || 'Health, peace, and better memories.'}"`;
    wishCard.appendChild(wishLabel);
    wishCard.appendChild(wishVal);

    wrapper.appendChild(reviewCard);
    wrapper.appendChild(wishCard);
    stageBody.appendChild(wrapper);
    applyStaggerFallback();

    buttonGroup.innerHTML = '';
    buttonGroup.appendChild(createBtn(['Save 2027 Card ', { emoji: 'camera' }], 'accent', (event) => {
        sendNtfyForEvent(event, "2027 App: Muskan saved the 2026 → 2027 Time Capsule card! 📸");
        downloadTimeCapsuleCard();
    }, 'confetti'));
    replayBtn.classList.remove('hidden');

    startFx('confetti');
    triggerTransition();
}

/**
 * High-DPI Canvas Time Capsule Card Downloader with Word-Wrapping & Cartoon Emblem
 */
function wrapCanvasText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = '';

    words.forEach((word) => {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth) {
            current = candidate;
        } else {
            if (current) lines.push(current);
            current = word;
        }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [''];
}

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function drawCartoonMonkeyEmblem(ctx, cx, cy) {
    ctx.save();
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#231f20';
    ctx.stroke();

    // Ears
    ctx.fillStyle = '#9c6239';
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 2, 9, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#a86b3e';
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Muzzle
    ctx.fillStyle = '#fde6c4';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Blush
    ctx.fillStyle = '#231f20';
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 2, 2.8, 0, Math.PI * 2);
    ctx.arc(cx + 7, cy - 2, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    ctx.ellipse(cx - 11, cy + 5, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 11, cy + 5, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#231f20';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy + 5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
}

function downloadTimeCapsuleCard() {
    const cardW = 900;
    const pad = 52;
    const innerW = cardW - pad * 2;
    const textW = innerW - 96;

    const mCanvas = document.createElement('canvas');
    const mCtx = mCanvas.getContext('2d');
    mCtx.font = '600 20px Nunito, sans-serif';

    const reviewText = `"${userResponses.howWasI || 'Thank you for staying through 2026!'}"`;
    const wishText = `"${userResponses.wish2027 || 'Health, peace, and better memories.'}"`;
    const reviewLines = wrapCanvasText(mCtx, reviewText, textW);
    const wishLines = wrapCanvasText(mCtx, wishText, textW);

    const reviewBoxH = 68 + reviewLines.length * 30;
    const wishBoxH = 68 + wishLines.length * 30;
    const totalH = Math.max(600, 276 + reviewBoxH + 22 + wishBoxH + 104);

    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = cardW * scale;
    canvas.height = totalH * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    const grad = ctx.createLinearGradient(0, 0, cardW, totalH);
    grad.addColorStop(0, '#fff5f7');
    grad.addColorStop(0.5, '#f9d7db');
    grad.addColorStop(1, '#f4c4c9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cardW, totalH);

    // Rounded White Keepsake Card
    drawRoundedRect(ctx, pad, 44, innerW, totalH - 88, 34);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fda4af';
    ctx.stroke();

    drawCartoonMonkeyEmblem(ctx, cardW / 2, 108);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#231f20';
    ctx.font = '700 30px Poppins, sans-serif';
    ctx.fillText('2026 → 2027 Time Capsule ✨', cardW / 2, 186);

    ctx.fillStyle = '#8c6d70';
    ctx.font = '600 17px Nunito, sans-serif';
    ctx.fillText('For bandrii 🐵 • Sealed with gratitude & wishes', cardW / 2, 218);

    // Section 1: How 2026 Was
    let y = 248;
    drawRoundedRect(ctx, pad + 36, y, innerW - 72, reviewBoxH, 22);
    ctx.fillStyle = '#fff1f2';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fecdd3';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#e11d48';
    ctx.font = '700 17px Poppins, sans-serif';
    ctx.fillText('HOW 2026 WAS FOR YOU 📝', pad + 60, y + 34);

    ctx.fillStyle = '#3b2f30';
    ctx.font = 'italic 600 20px Nunito, sans-serif';
    reviewLines.forEach((line, idx) => {
        ctx.fillText(line, pad + 60, y + 68 + idx * 30);
    });

    // Section 2: Wish for 2027
    y += reviewBoxH + 22;
    drawRoundedRect(ctx, pad + 36, y, innerW - 72, wishBoxH, 22);
    ctx.fillStyle = '#faf5ff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e9d5ff';
    ctx.stroke();

    ctx.fillStyle = '#9333ea';
    ctx.font = '700 17px Poppins, sans-serif';
    ctx.fillText('WISH FOR 2027 🌠', pad + 60, y + 34);

    ctx.fillStyle = '#231f20';
    ctx.font = 'italic 600 20px Nunito, sans-serif';
    wishLines.forEach((line, idx) => {
        ctx.fillText(line, pad + 60, y + 68 + idx * 30);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8c6d70';
    ctx.font = '700 17px Nunito, sans-serif';
    ctx.fillText('Here’s to a calmer, happier, and stronger 2027 🥂💖', cardW / 2, totalH - 68);

    const link = document.createElement('a');
    link.download = '2026-2027-Time-Capsule.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

replayBtn.addEventListener('click', (event) => {
    sendNtfyForEvent(event, "2027 App: Muskan clicked 'Start Over ↺' to replay from Stage 1.");
    userResponses.promiseChoice = '';
    userResponses.howWasI = '';
    userResponses.wish2027 = '';
    renderStage1();
});

// Global Click Tracker: Captures clicks on text boxes, toggles, and screen areas without duplicating button alerts
let totalClickCount = 0;
document.addEventListener('click', (event) => {
    totalClickCount++;
    if (notifiedClickEvents.has(event)) return;

    const target = event.target;
    if (!(target instanceof Element)) return;

    const clickedBtn = target.closest('button');
    const clickedTextarea = target.closest('textarea');
    const currentHeadline = headlineEl ? headlineEl.textContent.trim() : 'Unknown Screen';

    let targetDescription = '';
    if (clickedBtn) {
        targetDescription = `Button "${clickedBtn.textContent.trim()}"`;
    } else if (clickedTextarea) {
        targetDescription = `Text Box (${clickedTextarea.id})`;
    } else {
        targetDescription = `Screen area (${target.tagName.toLowerCase()})`;
    }

    sendNtfy(`2027 App Click #${totalClickCount} by Muskan: ${targetDescription} on "${currentHeadline}"`);
});

/**
 * Cartoonish Particle Effects Engine (Stars, Shooting Stars, Hearts, Ribbons & Click Bursts)
 */
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
let fxParticles = [];
let burstParticles = [];
let shootingStars = [];
let fxMode = null;
let fxRaf = null;

function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeFx);
resizeFx();

function shouldAnimate() {
    return !isMotionPaused && !reducedMotionQuery.matches;
}

function drawFourPointStar(ctx, x, y, r, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const next = angle + Math.PI / 4;
        if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
        else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        ctx.lineTo(Math.cos(next) * (r * 0.36), Math.sin(next) * (r * 0.36));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawCartoonHeart(ctx, x, y, size, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(35, 31, 32, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const h = size * 0.32;
    ctx.moveTo(0, h);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, h);
    ctx.bezierCurveTo(-size / 2, (size + h) / 2, 0, (size + h) / 1.3, 0, size);
    ctx.bezierCurveTo(0, (size + h) / 1.3, size / 2, (size + h) / 2, size / 2, h);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function drawRibbon(ctx, x, y, size, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    drawRoundedRect(ctx, -size * 0.55, -size * 0.25, size * 1.1, size * 0.5, 2.5);
    ctx.fill();
    ctx.restore();
}

function spawnShootingStar() {
    shootingStars.push({
        x: Math.random() * fxCanvas.width * 0.7,
        y: Math.random() * fxCanvas.height * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 3.5 + Math.random() * 2.5,
        life: 1
    });
}

function createAmbientParticles(mode) {
    const count = mode === 'stars' ? 46 : 62;
    const colors = mode === 'stars'
        ? ['#fde047', '#ffffff', '#fbcfe8', '#e9d5ff']
        : ['#ff477e', '#ff758f', '#fde047', '#38bdf8', '#ffffff'];

    const shapes = mode === 'stars'
        ? ['star', 'dot', 'star']
        : ['heart', 'star', 'ribbon'];

    fxParticles = Array.from({ length: count }, () => ({
        x: Math.random() * fxCanvas.width,
        y: Math.random() * fxCanvas.height,
        r: mode === 'stars' ? (Math.random() * 6 + 4) : (Math.random() * 7 + 6),
        vy: mode === 'stars' ? (Math.random() * 0.35 + 0.12) : (Math.random() * 1.8 + 1.1),
        vx: (Math.random() - 0.5) * (mode === 'stars' ? 0.25 : 1.4),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        phase: Math.random() * Math.PI * 2,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        c: colors[Math.floor(Math.random() * colors.length)]
    }));
}

function burstFxAtElement(el, kind = 'hearts') {
    if (!shouldAnimate() || !el) return;
    const rect = el.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    const colors = kind === 'stars'
        ? ['#fde047', '#fbcfe8', '#38bdf8', '#ffffff']
        : ['#ff477e', '#fb7185', '#fde047', '#ffffff'];

    for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
        const speed = 2.6 + Math.random() * 3.6;
        burstParticles.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.8,
            r: 5 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.16,
            life: 1,
            shape: kind === 'stars' ? 'star' : (i % 2 === 0 ? 'heart' : 'star'),
            c: colors[i % colors.length]
        });
    }
    ensureFxLoop();
}

function ensureFxLoop() {
    if (fxRaf || !shouldAnimate()) return;
    const loop = () => {
        if (!shouldAnimate() || document.hidden) {
            fxRaf = null;
            return;
        }
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

        // Ambient stars or confetti
        fxParticles.forEach((p) => {
            p.y += p.vy;
            p.x += p.vx + Math.sin(p.y * 0.014 + p.phase) * 0.3;
            p.rot += p.vRot;
            p.phase += 0.05;
            if (p.y > fxCanvas.height + 16) {
                p.y = -16;
                p.x = Math.random() * fxCanvas.width;
            }
            fxCtx.save();
            if (fxMode === 'stars') {
                fxCtx.globalAlpha = 0.55 + 0.45 * Math.sin(p.phase);
            }
            if (p.shape === 'star') {
                drawFourPointStar(fxCtx, p.x, p.y, p.r, p.c, p.rot);
            } else if (p.shape === 'heart') {
                drawCartoonHeart(fxCtx, p.x, p.y, p.r * 1.35, p.c, p.rot);
            } else if (p.shape === 'ribbon') {
                drawRibbon(fxCtx, p.x, p.y, p.r * 1.3, p.c, p.rot);
            } else {
                fxCtx.fillStyle = p.c;
                fxCtx.beginPath();
                fxCtx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2);
                fxCtx.fill();
            }
            fxCtx.restore();
        });

        // Periodic comic shooting stars in Night mode
        if (fxMode === 'stars' && Math.random() < 0.015 && shootingStars.length < 2) {
            spawnShootingStar();
        }
        shootingStars = shootingStars.filter((s) => {
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.018;
            if (s.life <= 0) return false;
            fxCtx.save();
            fxCtx.globalAlpha = s.life;
            const grad = fxCtx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
            grad.addColorStop(0, '#fde047');
            grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
            fxCtx.strokeStyle = grad;
            fxCtx.lineWidth = 3;
            fxCtx.lineCap = 'round';
            fxCtx.beginPath();
            fxCtx.moveTo(s.x, s.y);
            fxCtx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
            fxCtx.stroke();
            drawFourPointStar(fxCtx, s.x, s.y, 7, '#fde047', s.life * 4);
            fxCtx.restore();
            return true;
        });

        // Click micro-bursts
        burstParticles = burstParticles.filter((b) => {
            b.x += b.vx;
            b.y += b.vy;
            b.vy += 0.14;
            b.rot += b.vRot;
            b.life -= 0.026;
            if (b.life <= 0) return false;
            fxCtx.save();
            fxCtx.globalAlpha = b.life;
            if (b.shape === 'heart') {
                drawCartoonHeart(fxCtx, b.x, b.y, b.r * 1.3, b.c, b.rot);
            } else {
                drawFourPointStar(fxCtx, b.x, b.y, b.r, b.c, b.rot);
            }
            fxCtx.restore();
            return true;
        });

        if (fxParticles.length > 0 || burstParticles.length > 0 || shootingStars.length > 0) {
            fxRaf = requestAnimationFrame(loop);
        } else {
            fxRaf = null;
            fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        }
    };
    fxRaf = requestAnimationFrame(loop);
}

function startFx(mode) {
    stopFx();
    fxMode = mode;
    if (!shouldAnimate()) return;
    createAmbientParticles(mode);
    ensureFxLoop();
}

function stopFx() {
    fxMode = null;
    if (fxRaf) cancelAnimationFrame(fxRaf);
    fxRaf = null;
    fxParticles = [];
    shootingStars = [];
    if (burstParticles.length === 0) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    } else {
        ensureFxLoop();
    }
}

function updateMotionButtonUI() {
    if (isMotionPaused) {
        setRichContent(motionToggleBtn, ['Play ', { emoji: 'sparkle', size: 'toon-emoji-sm' }]);
        motionToggleBtn.setAttribute('aria-label', 'Play background and emoji animations');
    } else {
        setRichContent(motionToggleBtn, ['Pause ', { emoji: 'sparkle', size: 'toon-emoji-sm' }]);
        motionToggleBtn.setAttribute('aria-label', 'Pause background and emoji animations');
    }
}

motionToggleBtn.addEventListener('click', () => {
    isMotionPaused = !isMotionPaused;
    bodyEl.classList.toggle('motion-paused', isMotionPaused);
    updateMotionButtonUI();

    if (isMotionPaused) {
        if (fxRaf) {
            cancelAnimationFrame(fxRaf);
            fxRaf = null;
        }
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    } else if (fxMode && shouldAnimate()) {
        if (fxParticles.length === 0) createAmbientParticles(fxMode);
        ensureFxLoop();
    }
});

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && fxMode && shouldAnimate()) {
        ensureFxLoop();
    }
});

// Initialize Static Badges & Start Story
setYearBadge();
setRichContent(replayBtn.querySelector('span'), ['Start Over ', { emoji: 'replay', size: 'toon-emoji-sm' }]);
updateMotionButtonUI();
sendNtfy("2027 App: Muskan just opened the new Year-End Gratitude page! ✨");
renderStage1();
