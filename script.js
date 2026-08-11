// ============================================================
// OX ULTIMATE
// CLEAN JAVASCRIPT BUILD
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================================
    // ELEMENTS
    // ========================================================

    const menuScreen =
        document.getElementById("menu-screen");

    const gameScreen =
        document.getElementById("game-screen");

    const settingsScreen =
        document.getElementById("settingsScreen");


    const friendModeBtn =
        document.getElementById("friendModeBtn");

    const computerModeBtn =
        document.getElementById("computerModeBtn");

    const settingsBtn =
        document.getElementById("settingsBtn");

    const backToMenuBtn =
        document.getElementById("backToMenuBtn");

    const backToMenuGameBtn =
        document.getElementById("backToMenuGameBtn");

    const restartBtn =
        document.getElementById("restartBtn");


    const soundToggle =
        document.getElementById("soundToggle");

    const effectsToggle =
        document.getElementById("effectsToggle");


    const statusText =
        document.getElementById("status");


    const cells =
        document.querySelectorAll(".cell");


    const xScoreText =
        document.getElementById("xScore");

    const oScoreText =
        document.getElementById("oScore");

    const drawScoreText =
        document.getElementById("drawScore");


    // ========================================================
    // SOUNDS
    // ========================================================

    const clickSound =
        document.getElementById("clickSound");

    const winSound =
        document.getElementById("winSound");

    const drawSound =
        document.getElementById("drawSound");

    const restartSound =
        document.getElementById("restartSound");


    // ========================================================
    // SAFETY CHECK
    // ========================================================

    if (cells.length !== 9) {

        console.error(
            "OX Ultimate requires exactly 9 cells."
        );

        return;
    }


    // ========================================================
    // GAME STATE
    // ========================================================

    // IMPORTANT:
    // EXACTLY 9 positions.
    //
    // 0 1 2
    // 3 4 5
    // 6 7 8

    let board = [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
    ];


    let currentPlayer = "X";

    let gameOver = false;

    let gameMode = "friend";


    let xScore = 0;

    let oScore = 0;

    let drawScore = 0;


    // ========================================================
    // SETTINGS
    // ========================================================

    let soundEnabled =
        localStorage.getItem(
            "oxSoundEnabled"
        ) !== "false";


    let effectsEnabled =
        localStorage.getItem(
            "oxEffectsEnabled"
        ) !== "false";


    // ========================================================
    // WINNING COMBINATIONS
    // ========================================================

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


    // ========================================================
    // SCREEN MANAGEMENT
    // ========================================================

    function showScreen(screen) {

        menuScreen.classList.add("hidden");

        gameScreen.classList.add("hidden");

        settingsScreen.classList.add("hidden");


        screen.classList.remove("hidden");
    }


    // ========================================================
    // SOUND
    // ========================================================

    function playSound(sound) {

        if (
            !soundEnabled ||
            !sound
        ) {
            return;
        }


        sound.currentTime = 0;


        sound.play().catch(() => {
            // Audio can be blocked by browser.
        });
    }


    // ========================================================
    // SETTINGS DISPLAY
    // ========================================================

    function updateSettingsButtons() {

        soundToggle.textContent =
            soundEnabled
                ? "ON"
                : "OFF";


        effectsToggle.textContent =
            effectsEnabled
                ? "ON"
                : "OFF";


        soundToggle.classList.toggle(
            "off",
            !soundEnabled
        );


        effectsToggle.classList.toggle(
            "off",
            !effectsEnabled
        );
    }


    // ========================================================
    // SETTINGS EVENTS
    // ========================================================

    soundToggle.addEventListener(
        "click",
        () => {

            soundEnabled =
                !soundEnabled;


            localStorage.setItem(
                "oxSoundEnabled",
                soundEnabled
            );


            updateSettingsButtons();
        }
    );


    effectsToggle.addEventListener(
        "click",
        () => {

            effectsEnabled =
                !effectsEnabled;


            localStorage.setItem(
                "oxEffectsEnabled",
                effectsEnabled
            );


            updateSettingsButtons();
        }
    );


    // ========================================================
    // MENU — FRIEND
    // ========================================================

    friendModeBtn.addEventListener(
        "click",
        () => {

            gameMode = "friend";

            showScreen(gameScreen);

            resetBoard();

            scrollGamePage();
        }
    );


    // ========================================================
    // MENU — COMPUTER
    // ========================================================

    computerModeBtn.addEventListener(
        "click",
        () => {

            gameMode = "computer";

            showScreen(gameScreen);

            resetBoard();

            scrollGamePage();
        }
    );


    // ========================================================
    // SETTINGS
    // ========================================================

    settingsBtn.addEventListener(
        "click",
        () => {

            updateSettingsButtons();

            showScreen(settingsScreen);
        }
    );


    // ========================================================
    // BACK TO MENU
    // ========================================================

    backToMenuBtn.addEventListener(
        "click",
        () => {

            showScreen(menuScreen);
        }
    );


    backToMenuGameBtn.addEventListener(
        "click",
        () => {

            showScreen(menuScreen);
        }
    );


    // ========================================================
    // GAME PAGE SCROLL
    // ========================================================

    function scrollGamePage() {

        setTimeout(() => {

            window.scrollTo({
                top: 130,
                behavior: "smooth"
            });

        }, 120);
    }


    // ========================================================
    // CELL EVENTS
    // ========================================================

    cells.forEach(
        (cell) => {

            cell.addEventListener(
                "click",
                () => {

                    const index =
                        Number(
                            cell.dataset.index
                        );


                    handleCellClick(index);
                }
            );
        }
    );


    // ========================================================
    // HANDLE CELL CLICK
    // ========================================================

    function handleCellClick(index) {

        if (gameOver) {
            return;
        }


        if (
            index < 0 ||
            index > 8
        ) {
            return;
        }


        if (
            board[index] !== ""
        ) {
            return;
        }


        // In computer mode,
        // human controls X.

        if (
            gameMode === "computer" &&
            currentPlayer !== "X"
        ) {
            return;
        }


        makeMove(
            index,
            currentPlayer
        );


        const result =
            checkGameResult();


        if (result) {

            finishGame(result);

            return;
        }


        switchPlayer();


        // Computer turn

        if (
            gameMode === "computer" &&
            currentPlayer === "O" &&
            !gameOver
        ) {

            setTimeout(
                computerMove,
                400
            );
        }
    }


    // ========================================================
    // MAKE MOVE
    // ========================================================

    function makeMove(
        index,
        player
    ) {

        if (
            index < 0 ||
            index > 8
        ) {
            return false;
        }


        if (
            board[index] !== ""
        ) {
            return false;
        }


        // Put X/O into the actual
        // board array.

        board[index] = player;


        // Put X/O into the actual
        // HTML cell.

        cells[index].textContent =
            player;


        cells[index].classList.remove(
            "x",
            "o"
        );


        cells[index].classList.add(
            player.toLowerCase()
        );


        playSound(clickSound);


        return true;
    }


    // ========================================================
    // SWITCH PLAYER
    // ========================================================

    function switchPlayer() {

        currentPlayer =
            currentPlayer === "X"
                ? "O"
                : "X";


        statusText.textContent =
            `Player ${currentPlayer}'s Turn`;
    }


    // ========================================================
    // CHECK WINNER
    // ========================================================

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
                board[b] === board[c]
            ) {

                return combination;
            }
        }


        return null;
    }


    // ========================================================
    // CHECK DRAW
    // ========================================================

    function checkDraw() {

        // There are exactly 9
        // positions in board.

        return board.every(
            (value) =>
                value !== ""
        );
    }


    // ========================================================
    // CHECK GAME RESULT
    // ========================================================

    function checkGameResult() {

        const combination =
            checkWinner();


        if (combination) {

            return {

                type: "win",

                combination:
                    combination,

                player:
                    board[
                        combination[0]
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


    // ========================================================
    // FINISH GAME
    // ========================================================

    function finishGame(result) {

        gameOver = true;


        if (
            result.type === "win"
        ) {

            highlightWinner(
                result.combination
            );


            if (
                result.player === "X"
            ) {

                xScore++;


                xScoreText.textContent =
                    xScore;

            } else {

                oScore++;


                oScoreText.textContent =
                    oScore;
            }


            statusText.textContent =
                `🌟 Player ${result.player} Wins!`;


            playSound(winSound);


            celebrateGalaxy();


            return;
        }


        if (
            result.type === "draw"
        ) {

            drawScore++;


            drawScoreText.textContent =
                drawScore;


            statusText.textContent =
                "✨ The Galaxy Ends in a Draw!";


            playSound(drawSound);
        }
    }


    // ========================================================
    // HIGHLIGHT WINNER
    // ========================================================

    function highlightWinner(
        combination
    ) {

        combination.forEach(
            (index) => {

                cells[index]
                    .classList.add(
                        "winner"
                    );
            }
        );
    }


    // ========================================================
    // RESET BOARD
    // ========================================================

    function resetBoard() {

        // EXACTLY 9 empty positions.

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


        cells.forEach(
            (cell) => {

                cell.textContent = "";


                cell.classList.remove(
                    "x",
                    "o",
                    "winner"
                );
            }
        );


        statusText.textContent =
            "Player X's Turn";
    }


    // ========================================================
    // RESTART
    // ========================================================

    restartBtn.addEventListener(
        "click",
        () => {

            playSound(
                restartSound
            );


            resetBoard();
        }
    );


    // ========================================================
    // COMPUTER MOVE
    // ========================================================

    function computerMove() {

        if (gameOver) {
            return;
        }


        if (
            currentPlayer !== "O"
        ) {
            return;
        }


        let move =
            findWinningMove("O");


        // Block X.

        if (
            move === -1
        ) {

            move =
                findWinningMove("X");
        }


        // Center.

        if (
            move === -1 &&
            board[4] === ""
        ) {

            move = 4;
        }


        // Corner.

        if (
            move === -1
        ) {

            const corners = [
                0,
                2,
                6,
                8
            ];


            const availableCorners =
                corners.filter(
                    (index) =>
                        board[index] === ""
                );


            if (
                availableCorners.length
                > 0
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


        // Any remaining cell.

        if (
            move === -1
        ) {

            const available =
                board
                    .map(
                        (
                            value,
                            index
                        ) => {

                            return value === ""
                                ? index
                                : -1;
                        }
                    )
                    .filter(
                        (index) =>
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


        if (
            move !== -1
        ) {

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


    // ========================================================
    // FIND WINNING MOVE
    // ========================================================

    function findWinningMove(
        player
    ) {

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
                    (value) =>
                        value === player
                ).length;


            const emptyCount =
                values.filter(
                    (value) =>
                        value === ""
                ).length;


            if (
                playerCount === 2 &&
                emptyCount === 1
            ) {

                if (
                    board[a] === ""
                ) {
                    return a;
                }


                if (
                    board[b] === ""
                ) {
                    return b;
                }


                if (
                    board[c] === ""
                ) {
                    return c;
                }
            }
        }


        return -1;
    }


    // ========================================================
    // GALAXY STARS
    // ========================================================

    const starsContainer =
        document.getElementById(
            "stars"
        );


    function createStars() {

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


            star.style.animationDelay =
                `${Math.random() * 5}s`;


            star.style.animationDuration =
                `${2 + Math.random() * 4}s`;


            starsContainer.appendChild(
                star
            );
        }
    }


    // ========================================================
    // SHOOTING STAR
    // ========================================================

    function createShootingStar() {

        if (
            !effectsEnabled
        ) {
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


    // ========================================================
    // GALAXY CELEBRATION
    // ========================================================

    function celebrateGalaxy() {

        if (
            !effectsEnabled
        ) {
            return;
        }


        for (
            let i = 0;
            i < 8;
            i++
        ) {

            setTimeout(
                () => {

                    createShootingStar();

                },
                i * 220
            );
        }
    }


    // ========================================================
    // INITIALIZE
    // ========================================================

    createStars();

    updateSettingsButtons();

    showScreen(
        menuScreen
    );


    console.log(
        "🌌 OX Ultimate — CLEAN 9-CELL BUILD loaded successfully!"
    );

});