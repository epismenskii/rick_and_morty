;(function () {
    'use strict';

    const PAIRS      = 8;
    const GAME_TIME  = 90;
    const MATCH_PTS  = 100;
    const SPEED_BONUS = 30;

    const QUOTES_MATCH = [
        '"Boom! Big brain, Morty!"',
        '"That\'s what I\'m talking about. Science!"',
        '"Obviously. I\'m the smartest man in the universe."',
        '"Wubba lubba dub dub!"',
        '"You can do anything you want, Morty!"',
        '"And that\'s a match, baby!"',
    ];

    const QUOTES_MISS = [
        '"Oh geez, Rick, I messed up again..."',
        '"That\'s not how this works, Morty. Pay attention."',
        '"Come on, concentrate! It\'s not that hard."',
        '"Wrong! You\'re embarrassing me in front of the council."',
        '"I\'ve seen better memory from a Meeseeks."',
    ];

    const QUOTES_WIN = [
        '"And THAT\'S why you always listen to me, Morty!"',
        '"Boom! Big brain wins again. Bow down."',
        '"Wubba lubba dub dub! We are unstoppable!"',
        '"Science, Morty. It always works. Always."',
    ];

    const QUOTES_LOSE = [
        '"Existence is pain, Morty."',
        '"Nobody exists on purpose. Nobody belongs anywhere."',
        '"Sometimes you eat the portal gun, sometimes the portal gun eats you."',
        '"Wubba lubba dub dub!" — *which actually means I am in great pain*',
    ];

    // DOM refs
    const grid         = document.getElementById('cards-grid');
    const scoreEl      = document.getElementById('score');
    const pairsEl      = document.getElementById('pairs-found');
    const totalEl      = document.getElementById('pairs-total');
    const timerEl      = document.getElementById('timer');
    const quoteEl      = document.getElementById('rick-quote');
    const overlayStart  = document.getElementById('overlay-start');
    const overlayResult = document.getElementById('overlay-result');
    const resultIcon    = document.getElementById('result-icon');
    const resultTitle   = document.getElementById('result-title');
    const resultScore   = document.getElementById('result-score');
    const resultQuote   = document.getElementById('result-quote');

    document.getElementById('btn-start').addEventListener('click', () => {
        clearInterval(autoStartInterval);
        initGame();
    });
    document.getElementById('btn-play-again').addEventListener('click', () => {
        overlayResult.classList.add('hidden');
        initGame();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
        overlayResult.classList.add('hidden');
        initGame();
    });

    // Auto-start countdown
    let autoStartCount = 5;
    const autoCountEl = document.getElementById('auto-start-count');
    const autoStartInterval = setInterval(() => {
        autoStartCount--;
        if (autoCountEl) autoCountEl.textContent = autoStartCount;
        if (autoStartCount <= 0) {
            clearInterval(autoStartInterval);
            initGame();
        }
    }, 1000);

    // State
    let allChars = [];
    let flipped  = [];
    let matched  = 0;
    let score    = 0;
    let timeLeft = GAME_TIME;
    let canFlip  = false;
    let timerInterval = null;
    let lastMatchTime = 0;

    async function fetchChars() {
        if (allChars.length) return;
        const res  = await fetch('../data/characters.json');
        allChars   = await res.json();
    }

    async function initGame() {
        await fetchChars();

        // Pick PAIRS random characters
        const shuffled = [...allChars].sort(() => Math.random() - 0.5);
        const chosen   = shuffled.slice(0, PAIRS);
        const cards    = [...chosen, ...chosen].sort(() => Math.random() - 0.5);

        // Reset state
        flipped   = [];
        matched   = 0;
        score     = 0;
        timeLeft  = GAME_TIME;
        canFlip   = true;
        lastMatchTime = Date.now();

        totalEl.textContent   = PAIRS;
        pairsEl.textContent   = 0;
        scoreEl.textContent   = 0;
        timerEl.textContent   = GAME_TIME;
        timerEl.classList.remove('danger');
        quoteEl.textContent   = '';

        clearInterval(timerInterval);
        timerInterval = setInterval(tickTimer, 1000);

        renderCards(cards);
        overlayStart.classList.add('hidden');
    }

    function renderCards(cards) {
        grid.innerHTML = '';
        cards.forEach((char, i) => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.name = char.name;
            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-back">
                        <div class="card-back-portal"></div>
                    </div>
                    <div class="card-front">
                        <img src="${char.image}" alt="${char.name}" loading="lazy">
                        <div class="card-name">${char.name}</div>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => onCardClick(card));
            grid.appendChild(card);
        });
    }

    function onCardClick(card) {
        if (!canFlip) return;
        if (card.classList.contains('flipped')) return;
        if (card.classList.contains('matched')) return;

        card.classList.add('flipped');
        flipped.push(card);

        if (flipped.length === 2) {
            canFlip = false;
            checkMatch();
        }
    }

    function checkMatch() {
        const [a, b] = flipped;
        if (a.dataset.name === b.dataset.name) {
            // Match!
            const timeSinceLast = (Date.now() - lastMatchTime) / 1000;
            const bonus = timeSinceLast < 3 ? SPEED_BONUS : 0;
            score     += MATCH_PTS + bonus;
            matched   += 1;
            lastMatchTime = Date.now();

            scoreEl.textContent = score;
            pairsEl.textContent = matched;

            setTimeout(() => {
                a.classList.add('matched');
                b.classList.add('matched');
                showQuote(QUOTES_MATCH);
                flipped  = [];
                canFlip  = true;

                if (matched === PAIRS) {
                    endGame(true);
                }
            }, 300);
        } else {
            // No match
            a.classList.add('wrong');
            b.classList.add('wrong');
            showQuote(QUOTES_MISS);

            setTimeout(() => {
                a.classList.remove('flipped', 'wrong');
                b.classList.remove('flipped', 'wrong');
                flipped = [];
                canFlip = true;
            }, 900);
        }
    }

    function tickTimer() {
        timeLeft--;
        timerEl.textContent = timeLeft;

        if (timeLeft <= 15) {
            timerEl.classList.add('danger');
        }

        if (timeLeft <= 0) {
            endGame(false);
        }
    }

    function endGame(won) {
        clearInterval(timerInterval);
        canFlip = false;

        resultScore.textContent = score;
        resultIcon.textContent  = won ? '★' : '☠';
        resultTitle.textContent = won ? 'UNIVERSE SAVED!' : 'GAME OVER';
        resultTitle.style.color = won ? '#ffe600' : '#ff4444';
        resultTitle.style.textShadow = won
            ? '0 0 20px #ffe600, 0 0 40px rgba(255,230,0,0.5)'
            : '0 0 20px #ff4444, 0 0 40px rgba(255,68,68,0.5)';
        resultIcon.style.color = won ? '#ffe600' : '#ff4444';

        const quotes = won ? QUOTES_WIN : QUOTES_LOSE;
        resultQuote.textContent = quotes[Math.floor(Math.random() * quotes.length)];

        overlayResult.classList.remove('hidden');
    }

    function showQuote(pool) {
        quoteEl.style.opacity = '0';
        setTimeout(() => {
            quoteEl.textContent = pool[Math.floor(Math.random() * pool.length)];
            quoteEl.style.opacity = '1';
        }, 200);
    }

    // Show start overlay on load
    overlayStart.classList.remove('hidden');

})();
