/* =========================================================
   OX ULTIMATE
   CLEAN FINAL JAVASCRIPT
   9TH CELL FIX
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const menuScreen = document.getElementById("menu-screen");
    const gameScreen = document.getElementById("game-screen");
    const settingsScreen = document.getElementById("settingsScreen");

    const friendModeBtn = document.getElementById("friendModeBtn");
    const computerModeBtn = document.getElementById("computerModeBtn");
    const settingsBtn = document.getElementById("settingsBtn");

    const backToMenuBtn = document.getElementById("backToMenuBtn");
    const backToMenuGameBtn = document.getElementById("backToMenuGameBtn");

    const restartBtn = document.getElementById("restartBtn");

    const cells = document.querySelectorAll(".cell");
    const boardElement = document.querySelector(".board");

    const statusText = document.getElementById("status");

    const xScoreText = document.getElementById("xScore");
    const oScoreText = document.getElementById("oScore");
    const drawScoreText = document.getElementById("drawScore");

    /* =====================================================
       SOUNDS
    ===================================================== */

    const clickSound = document.getElementById("clickSound");
    const winSound = document.getElementById("winSound");
    const drawSound = document.getElementById("drawSound");
    const restartSound = document.getElementById("restartSound");

    /* =====================================================
       SETTINGS
    ===================================================== */

    const soundToggle = document.getElementById("soundToggle");
    const effectsToggle = document.getElementById("effectsToggle");

    let soundEnabled =
        localStorage.getItem("xoSoundEnabled") !== "false";

    let effectsEnabled =
        localStorage.getItem("xoEffectsEnabled") !== "false";

    /* =====================================================
       GAME STATE
    ===================================================== */

    let board = ["", "", "", "", "", "", "", "", ""];

    let currentPlayer = "X";

    let gameOver = false;

    let gameMode = "friend";

    let xScore = 0;
    let oScore = 0;
    let drawScore = 0;

    /* =====================================================
       WINNING COMBINATIONS
    ===================================================== */

    const winningCombinations = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],

        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],

        [0, 4, 8],
        [2, 4, 6]
    ];

    /* =====================================================
       SCREEN MANAGEMENT
    ===================================================== */

    function showScreen(screen) {

        if (menuScreen) {
            menuScreen.style.display = "none";
        }

        if (gameScreen) {
            gameScreen.style.display = "none";
        }

        if (settingsScreen) {
            settingsScreen.style.display = "none";
        }

        if (screen) {
            screen.style.display = "flex";
        }

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
    }

    /* =====================================================
       SOUND
    ===================================================== */

    function playSound(sound) {

        if (!soundEnabled || !sound) {
            return;
        }

        sound.currentTime = 0;

        sound.play().catch(() => {});
    }

    /* =====================================================
       SETTINGS DISPLAY
    ===================================================== */

    function updateSettingsButtons() {

        if (soundToggle) {

            soundToggle.textContent =
                soundEnabled ? "ON" : "OFF";

            soundToggle.classList.toggle(
                "off",
                !soundEnabled
            );
        }

        if (effectsToggle) {

            effectsToggle.textContent =
                effectsEnabled ? "ON" : "OFF";

            effectsToggle.classList.toggle(
                "off",
                !effectsEnabled
            );
        }
    }

    /* =====================================================
       FRIEND MODE
    ===================================================== */

    if (friendModeBtn) {

        friendModeBtn.addEventListener("click", () => {

            gameMode = "friend";

            resetBoard();

            showScreen(gameScreen);
        });
    }

    /* =====================================================
       COMPUTER MODE
    ===================================================== */

    if (computerModeBtn) {

        computerModeBtn.addEventListener("click", () => {

            gameMode = "computer";

            resetBoard();

            showScreen(gameScreen);
        });
    }

    /* =====================================================
       SETTINGS
    ===================================================== */

    if (settingsBtn) {

        settingsBtn.addEventListener("click", () => {

            updateSettingsButtons();

            showScreen(settingsScreen);
        });
    }

    /* =====================================================
       BACK TO MENU — SETTINGS
    ===================================================== */

    if (backToMenuBtn) {

        backToMenuBtn.addEventListener("click", () => {

            showScreen(menuScreen);
        });
    }

    /* =====================================================
       BACK TO MENU — GAME
    ===================================================== */

    if (backToMenuGameBtn) {

        backToMenuGameBtn.addEventListener("click", () => {

            showScreen(menuScreen);
        });
    }

    /* =====================================================
       SOUND TOGGLE
    ===================================================== */

    if (soundToggle) {

        soundToggle.addEventListener("click", () => {

            soundEnabled = !soundEnabled;

            localStorage.setItem(
                "xoSoundEnabled",
                soundEnabled
            );

            updateSettingsButtons();
        });
    }

    /* =====================================================
       EFFECTS TOGGLE
    ===================================================== */

    if (effectsToggle) {

        effectsToggle.addEventListener("click", () => {

            effectsEnabled = !effectsEnabled;

            localStorage.setItem(
                "xoEffectsEnabled",
                effectsEnabled
            );

            updateSettingsButtons();
        });
    }

    /* =====================================================
       🔥 BOARD CLICK SYSTEM
       
       IMPORTANT:
       The clicked cell's DATA-INDEX is used.
       This removes dependence on DOM order.
    ===================================================== */

    if (boardElement) {

        boardElement.addEventListener("click", (event) => {

            const clickedCell =
                event.target.closest(".cell");

            if (!clickedCell) {
                return;
            }

            const index =
                Number(clickedCell.dataset.index);

            if (
                !Number.isInteger(index) ||
                index < 0 ||
                index > 8
            ) {
                console.error(
                    "Invalid board cell:",
                    clickedCell
                );

                return;
            }

            handleCellClick(index);
        });
    }

    /* =====================================================
       HANDLE CELL CLICK
    ===================================================== */

    function handleCellClick(index) {

        if (gameOver) {
            return;
        }

        if (board[index] !== "") {
            return;
        }

        if (
            gameMode === "computer" &&
            currentPlayer !== "X"
        ) {
            return;
        }

        makeMove(index, currentPlayer);

        const result = checkGameResult();

        if (result) {

            finishGame(result);

            return;
        }

        switchPlayer();

        /* Computer turn */

        if (
            gameMode === "computer" &&
            currentPlayer === "O" &&
            !gameOver
        ) {

            setTimeout(() => {

                computerMove();

            }, 350);
        }
    }

    /* =====================================================
       MAKE MOVE
    ===================================================== */

    function makeMove(index, player) {

        if (board[index] !== "") {
            return false;
        }

        board[index] = player;

        /*
           Find the cell by DATA-INDEX.
           This is the important fix.
        */

        const cell =
            document.querySelector(
                `.cell[data-index="${index}"]`
            );

        if (!cell) {

            console.error(
                `Cell with data-index="${index}" was not found.`
            );

            return false;
        }

        cell.textContent = player;

        cell.classList.remove(
            "x",
            "o"
        );

        cell.classList.add(
            player.toLowerCase()
        );

        playSound(clickSound);

        return true;
    }

    /* =====================================================
       SWITCH PLAYER
    ===================================================== */

    function switchPlayer() {

        currentPlayer =
            currentPlayer === "X"
                ? "O"
                : "X";

        if (statusText) {

            statusText.textContent =
                `Player ${currentPlayer}'s Turn`;
        }
    }

    /* =====================================================
       CHECK WINNER
    ===================================================== */

    function checkWinner() {

        for (
            const combination
            of winningCombinations
        ) {

            const [a, b, c] =
                combination;

            if (
                board[a] !== "" &&
                board[a] === board[b] &&
                board[a] === board[c]
            ) {

                return combination;
            }
        }

        return null;
    }

    /* =====================================================
       CHECK DRAW
    ===================================================== */

    function checkDraw() {

        return board
            .slice(0, 9)
            .every(
                value => value !== ""
            );
    }

    /* =====================================================
       CHECK GAME RESULT
    ===================================================== */

    function checkGameResult() {

        const winningCombination =
            checkWinner();

        if (winningCombination) {

            return {
                type: "win",

                combination:
                    winningCombination,

                player:
                    board[
                        winningCombination[0]
                    ]
            };
        }

        if (checkDraw()) {

            return {
                type: "draw"
            };
        }

        return null;
    }

    /* =====================================================
       FINISH GAME
    ===================================================== */

    function finishGame(result) {

        gameOver = true;

        /* WIN */

        if (result.type === "win") {

            highlightWinner(
                result.combination
            );

            if (result.player === "X") {

                xScore++;

                if (xScoreText) {
                    xScoreText.textContent =
                        xScore;
                }

            } else {

                oScore++;

                if (oScoreText) {
                    oScoreText.textContent =
                        oScore;
                }
            }

            if (statusText) {

                statusText.textContent =
                    `🌌 Cosmic Victory! Player ${result.player} Wins!`;
            }

            playSound(winSound);

            celebrateGalaxy();

            return;
        }

        /* DRAW */

        if (result.type === "draw") {

            drawScore++;

            if (drawScoreText) {

                drawScoreText.textContent =
                    drawScore;
            }

            if (statusText) {

                statusText.textContent =
                    "✨ The Galaxy Ends in a Draw!";
            }

            playSound(drawSound);
        }
    }

    /* =====================================================
       HIGHLIGHT WINNER
    ===================================================== */

    function highlightWinner(combination) {

        combination.forEach(index => {

            const cell =
                document.querySelector(
                    `.cell[data-index="${index}"]`
                );

            if (cell) {

                cell.classList.add(
                    "winner"
                );
            }
        });
    }

    /* =====================================================
       RESTART GAME
    ===================================================== */

    if (restartBtn) {

        restartBtn.addEventListener(
            "click",
            () => {

                playSound(
                    restartSound
                );

                resetBoard();
            }
        );
    }

    /* =====================================================
       RESET BOARD
    ===================================================== */

    function resetBoard() {

        board = [
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            "",
            ""
        ];

        currentPlayer = "X";

        gameOver = false;

        cells.forEach(cell => {

            cell.textContent = "";

            cell.classList.remove(
                "x",
                "o",
                "winner"
            );
        });

        if (statusText) {

            statusText.textContent =
                "Player X's Turn";
        }
    }

    /* =====================================================
       COMPUTER AI
    ===================================================== */

    function computerMove() {

        if (gameOver) {
            return;
        }

        if (currentPlayer !== "O") {
            return;
        }

        let move = -1;

        /* 1. Try to win */

        move =
            findWinningMove("O");

        /* 2. Block X */

        if (move === -1) {

            move =
                findWinningMove("X");
        }

        /* 3. Center */

        if (
            move === -1 &&
            board[4] === ""
        ) {

            move = 4;
        }

        /* 4. Corners */

        if (move === -1) {

            const corners = [
                0,
                2,
                6,
                8
            ];

            const availableCorners =
                corners.filter(
                    index =>
                        board[index] === ""
                );

            if (
                availableCorners.length > 0
            ) {

                move =
                    availableCorners[
                        Math.floor(
                            Math.random() *
                            availableCorners.length
                        )
                    ];
            }
        }

        /* 5. Any remaining cell */

        if (move === -1) {

            const available =
                board
                    .slice(0, 9)
                    .map(
                        (value, index) =>
                            value === ""
                                ? index
                                : -1
                    )
                    .filter(
                        index =>
                            index !== -1
                    );

            if (
                available.length > 0
            ) {

                move =
                    available[
                        Math.floor(
                            Math.random() *
                            available.length
                        )
                    ];
            }
        }

        if (move !== -1) {

            makeMove(
                move,
                "O"
            );

            const result =
                checkGameResult();

            if (result) {

                finishGame(result);

                return;
            }

            switchPlayer();
        }
    }

    /* =====================================================
       FIND WINNING MOVE
    ===================================================== */

    function findWinningMove(player) {

        for (
            const combination
            of winningCombinations
        ) {

            const [a, b, c] =
                combination;

            const values = [
                board[a],
                board[b],
                board[c]
            ];

            const playerCount =
                values.filter(
                    value =>
                        value === player
                ).length;

            const emptyCount =
                values.filter(
                    value =>
                        value === ""
                ).length;

            if (
                playerCount === 2 &&
                emptyCount === 1
            ) {

                if (board[a] === "") {
                    return a;
                }

                if (board[b] === "") {
                    return b;
                }

                if (board[c] === "") {
                    return c;
                }
            }
        }

        return -1;
    }

    /* =====================================================
       GALAXY BACKGROUND
    ===================================================== */

    const starsContainer =
        document.getElementById("stars");

    function createStars() {

        if (!starsContainer) {
            return;
        }

        starsContainer.innerHTML = "";

        for (
            let i = 0;
            i < 120;
            i++
        ) {

            const star =
                document.createElement(
                    "div"
                );

            star.classList.add(
                "star"
            );

            if (
                Math.random() > 0.85
            ) {

                star.classList.add(
                    "big"
                );
            }

            star.style.left =
                `${Math.random() * 100}%`;

            star.style.top =
                `${Math.random() * 100}%`;

            star.style.animationDuration =
                `${2 + Math.random() * 4}s`;

            star.style.animationDelay =
                `${Math.random() * 5}s`;

            starsContainer.appendChild(
                star
            );
        }
    }

    /* =====================================================
       SHOOTING STAR
    ===================================================== */

    function createShootingStar() {

        if (!effectsEnabled) {
            return;
        }

        const star =
            document.createElement(
                "div"
            );

        star.className =
            "shooting-star";

        star.style.top =
            `${Math.random() * 35}%`;

        star.style.left =
            `${70 + Math.random() * 30}%`;

        document.body.appendChild(
            star
        );

        setTimeout(
            () => {
                star.remove();
            },
            1500
        );
    }

    /* =====================================================
       GALAXY CELEBRATION
    ===================================================== */

    function celebrateGalaxy() {

        if (!effectsEnabled) {
            return;
        }

        for (
            let i = 0;
            i < 8;
            i++
        ) {

            setTimeout(
                () => {

                    if (effectsEnabled) {

                        createShootingStar();
                    }

                },
                i * 250
            );
        }
    }

    /* =====================================================
       INITIAL STATE
    ===================================================== */

    if (gameScreen) {
        gameScreen.style.display = "none";
    }

    if (settingsScreen) {
        settingsScreen.style.display = "none";
    }

    if (menuScreen) {
        menuScreen.style.display = "flex";
    }

    createStars();

    updateSettingsButtons();

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    console.log(
        "🌌 OX Ultimate — 9 CELL FIX BUILD loaded!"
    );

});