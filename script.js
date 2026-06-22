// ================================
// TIC TAC TOE ULTIMATE
// PART 1
// ================================

// Board Cells
const cells = document.querySelectorAll(".cell");

// UI Elements
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const resetScoreBtn = document.getElementById("resetScoreBtn");

const gameModeSelect = document.getElementById("gameMode");
const difficultySelect = document.getElementById("difficulty");

const xScoreText = document.getElementById("xScore");
const oScoreText = document.getElementById("oScore");
const drawScoreText = document.getElementById("drawScore");

const totalGamesText = document.getElementById("totalGames");
const winRateText = document.getElementById("winRate");

const historyList = document.getElementById("historyList");

const themeBtn = document.getElementById("themeBtn");

// Sounds
const clickSound = document.getElementById("clickSound");
const winSound = document.getElementById("winSound");
const drawSound = document.getElementById("drawSound");

// ================================
// GAME VARIABLES
// ================================

let board = [
    "", "", "",
    "", "", "",
    "", "", ""
];

let currentPlayer = "X";
let gameActive = true;

// Scores
let xScore = Number(localStorage.getItem("xScore")) || 0;
let oScore = Number(localStorage.getItem("oScore")) || 0;
let drawScore = Number(localStorage.getItem("drawScore")) || 0;

// ================================
// WINNING COMBINATIONS
// ================================

const winningConditions = [
    [0,1,2],
    [3,4,5],
    [6,7,8],

    [0,3,6],
    [1,4,7],
    [2,5,8],

    [0,4,8],
    [2,4,6]
];

// ================================
// INITIAL LOAD
// ================================

updateScoreBoard();
updateStatistics();

if(localStorage.getItem("theme") === "light"){
    document.body.classList.add("light");
}

// ================================
// EVENT LISTENERS
// ================================

cells.forEach(cell => {
    cell.addEventListener("click", handleCellClick);
});

restartBtn.addEventListener("click", restartGame);

resetScoreBtn.addEventListener("click", resetScores);

themeBtn.addEventListener("click", toggleTheme);

// ================================
// HANDLE CELL CLICK
// ================================

function handleCellClick(e){

    const index = e.target.dataset.index;

    if(board[index] !== "" || !gameActive){
        return;
    }

    clickSound.play();

    makeMove(index, currentPlayer);

    addHistory(
        `${currentPlayer} played at position ${Number(index)+1}`
    );

    if(
        gameModeSelect.value === "computer" &&
        currentPlayer === "O" &&
        gameActive
    ){
        setTimeout(computerMove, 500);
    }
}

// ================================
// MAKE MOVE
// ================================

function makeMove(index, player){

    board[index] = player;

    cells[index].textContent = player;

    if(player === "X"){
        cells[index].classList.add("x");
    }else{
        cells[index].classList.add("o");
    }

    checkResult();
}

// ================================
// CHECK RESULT
// ================================

function checkResult(){

    let winner = null;
    let winningCells = [];

    for(let condition of winningConditions){

        const a = board[condition[0]];
        const b = board[condition[1]];
        const c = board[condition[2]];

        if(a === "" || b === "" || c === ""){
            continue;
        }

        if(a === b && b === c){

            winner = a;
            winningCells = condition;
            break;
        }
    }

    if(winner){

        gameActive = false;

        statusText.textContent =
            `🎉 Player ${winner} Wins!`;

        statusText.classList.add("winner-text");

        winSound.play();

        winningCells.forEach(index=>{
            cells[index].classList.add("win");
        });

        if(winner === "X"){
            xScore++;
        }else{
            oScore++;
        }

        saveScores();

        updateScoreBoard();

        updateStatistics();

        addHistory(`🏆 Player ${winner} Won`);

        return;
    }

    if(!board.includes("")){

        gameActive = false;

        drawSound.play();

        drawScore++;

        saveScores();

        updateScoreBoard();

        updateStatistics();

        statusText.textContent =
            "🤝 It's a Draw!";

        addHistory("🤝 Match Draw");

        return;
    }

    currentPlayer =
        currentPlayer === "X" ? "O" : "X";

    statusText.textContent =
        `Player ${currentPlayer}'s Turn`;
}

// ================================
// SCOREBOARD
// ================================

function updateScoreBoard(){

    xScoreText.textContent = xScore;
    oScoreText.textContent = oScore;
    drawScoreText.textContent = drawScore;
}

function saveScores(){

    localStorage.setItem("xScore", xScore);
    localStorage.setItem("oScore", oScore);
    localStorage.setItem("drawScore", drawScore);
}

// ================================
// STATISTICS
// ================================

function updateStatistics(){

    const totalGames =
        xScore + oScore + drawScore;

    totalGamesText.textContent =
        totalGames;

    let winRate = 0;

    if(totalGames > 0){

        winRate =
        Math.round(
            (xScore / totalGames) * 100
        );
    }

    winRateText.textContent =
        `${winRate}%`;
}

// ================================
// MOVE HISTORY
// ================================

function addHistory(text){

    const li =
        document.createElement("li");

    li.textContent = text;

    historyList.prepend(li);
}

// ================================
// THEME TOGGLE
// ================================

function toggleTheme(){

    document.body.classList.toggle("light");

    if(
        document.body.classList.contains("light")
    ){
        localStorage.setItem(
            "theme",
            "light"
        );
    }else{
        localStorage.setItem(
            "theme",
            "dark"
        );
    }
}
// ================================
// COMPUTER MOVE
// ================================

function computerMove(){

    if(!gameActive) return;

    const difficulty =
        difficultySelect.value;

    if(difficulty === "easy"){

        randomMove();
        return;
    }

    if(difficulty === "medium"){

        if(Math.random() < 0.5){
            randomMove();
            return;
        }

        bestMove();
        return;
    }

    if(difficulty === "hard"){

        bestMove();
    }
}

// ================================
// RANDOM AI
// ================================

function randomMove(){

    let availableSpots = [];

    board.forEach((cell,index)=>{

        if(cell === ""){
            availableSpots.push(index);
        }
    });

    if(availableSpots.length === 0)
        return;

    const randomIndex =
        availableSpots[
            Math.floor(
                Math.random() *
                availableSpots.length
            )
        ];

    makeMove(randomIndex,"O");

    addHistory(
        `🤖 Computer played at position ${
            randomIndex + 1
        }`
    );
}

// ================================
// UNBEATABLE AI
// ================================

function bestMove(){

    let bestScore = -Infinity;
    let move;

    for(let i = 0; i < board.length; i++){

        if(board[i] === ""){

            board[i] = "O";

            let score =
                minimax(
                    board,
                    0,
                    false
                );

            board[i] = "";

            if(score > bestScore){

                bestScore = score;
                move = i;
            }
        }
    }

    makeMove(move,"O");

    addHistory(
        `🤖 AI played at position ${
            move + 1
        }`
    );
}

// ================================
// MINIMAX ALGORITHM
// ================================

function minimax(
    boardState,
    depth,
    isMaximizing
){

    const result =
        evaluateBoard();

    if(result !== null){

        const scores = {

            O: 10 - depth,
            X: depth - 10,
            draw: 0
        };

        return scores[result];
    }

    if(isMaximizing){

        let bestScore =
            -Infinity;

        for(
            let i = 0;
            i < boardState.length;
            i++
        ){

            if(boardState[i] === ""){

                boardState[i] = "O";

                let score =
                    minimax(
                        boardState,
                        depth + 1,
                        false
                    );

                boardState[i] = "";

                bestScore =
                    Math.max(
                        score,
                        bestScore
                    );
            }
        }

        return bestScore;
    }
    else{

        let bestScore =
            Infinity;

        for(
            let i = 0;
            i < boardState.length;
            i++
        ){

            if(boardState[i] === ""){

                boardState[i] = "X";

                let score =
                    minimax(
                        boardState,
                        depth + 1,
                        true
                    );

                boardState[i] = "";

                bestScore =
                    Math.min(
                        score,
                        bestScore
                    );
            }
        }

        return bestScore;
    }
}

// ================================
// BOARD EVALUATION
// ================================

function evaluateBoard(){

    for(
        let condition
        of winningConditions
    ){

        let a =
            board[condition[0]];

        let b =
            board[condition[1]];

        let c =
            board[condition[2]];

        if(
            a === "" ||
            b === "" ||
            c === ""
        ){
            continue;
        }

        if(a === b && b === c){

            return a;
        }
    }

    if(!board.includes("")){

        return "draw";
    }

    return null;
}

// ================================
// RESTART GAME
// ================================

function restartGame(){

    board = [
        "", "", "",
        "", "", "",
        "", "", ""
    ];

    gameActive = true;

    currentPlayer = "X";

    statusText.textContent =
        "Player X's Turn";

    statusText.classList.remove(
        "winner-text"
    );

    cells.forEach(cell => {

        cell.textContent = "";

        cell.classList.remove(
            "x",
            "o",
            "win"
        );
    });

    addHistory(
        "🔄 New Game Started"
    );
}

// ================================
// RESET SCORES
// ================================

function resetScores(){

    xScore = 0;
    oScore = 0;
    drawScore = 0;

    saveScores();

    updateScoreBoard();

    updateStatistics();

    restartGame();

    historyList.innerHTML = "";

    addHistory(
        "🗑 Scores Reset"
    );
}

// ================================
// MODE CHANGE
// ================================

gameModeSelect.addEventListener(
    "change",
    () => {

        restartGame();

        if(
            gameModeSelect.value ===
            "player"
        ){

            difficultySelect.disabled =
                true;
        }
        else{

            difficultySelect.disabled =
                false;
        }
    }
);

// ================================
// DIFFICULTY CHANGE
// ================================

difficultySelect.addEventListener(
    "change",
    () => {

        restartGame();

        addHistory(
            `⚙ Difficulty changed to ${
                difficultySelect.value
            }`
        );
    }
);

// ================================
// INITIAL HISTORY
// ================================

addHistory(
    "🎮 Welcome to Tic Tac Toe Ultimate"
);