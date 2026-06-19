window.addEventListener("DOMContentLoaded", () => {
  const tiles = document.querySelectorAll(".tile");
  const playerDisplay = document.querySelector(".display-player");
  const resetButton = document.querySelector("#reset");
  const announcer = document.querySelector(".announcer");
  const backButton = document.querySelector("#back");

  let board = Array(9).fill("");
  let history = [];

  let currentPlayer = "X";
  let isGameActive = true;

  const HUMAN = "X";
  const CPU = "O";

  let scoreX = parseInt(localStorage.getItem("scoreX")) || 0;
  let scoreO = parseInt(localStorage.getItem("scoreO")) || 0;
  let scoreDraw = parseInt(localStorage.getItem("scoreDraw")) || 0;

  const score1 = document.getElementById("score1");
  const score2 = document.getElementById("score2");
  const score3 = document.getElementById("score3");
  const winningConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  function saveScore() {
    localStorage.setItem("scoreX", scoreX);
    localStorage.setItem("scoreO", scoreO);
    localStorage.setItem("scoreDraw", scoreDraw);
  }

  function updateScoreUI() {
    score1.innerHTML = `
      <img src="./assets/icon-icons.png" alt="Player 1">
      Jugador (${scoreX})
    `;

    score2.innerHTML = `
      <img src="./assets/icon-icons.png" alt="Player 2">
      CPU (${scoreO})
    `;

    score3.innerHTML = `
      <img class="draw" src="./assets/balanza.png" alt="Empate">
      Empate (${scoreDraw})
    `;
  }

  function announce(message) {
    announcer.innerHTML = message;
    announcer.classList.remove("hide");
  }

  function handleResultValidation() {
    const won = winningConditions.some(([a,b,c]) =>
      board[a] &&
      board[a] === board[b] &&
      board[b] === board[c]
    );

    if (won) {
      const winner = currentPlayer;

      if (winner === HUMAN) {
        scoreX++;
      } else {
        scoreO++;
      }

      saveScore();
      updateScoreUI();

      announce(
        `Player <span class="player${currentPlayer}">
        ${currentPlayer}
        </span> Won`
      );

      isGameActive = false;
      return true;
    }

    if (!board.includes("")) {
      announce("Empate");

      scoreDraw++;
      saveScore();
      updateScoreUI();

      isGameActive = false;
      return true;
    }

    return false;
  }

  function changePlayer() {
    currentPlayer = currentPlayer === HUMAN ? CPU : HUMAN;

    playerDisplay.textContent = currentPlayer;

    playerDisplay.classList.remove("playerX", "playerO");
    playerDisplay.classList.add(`player${currentPlayer}`);
  }

  function makeMove(index, player) {
    history.push({ index, player });

    board[index] = player;

    tiles[index].textContent = player;
    tiles[index].classList.add(`player${player}`);
  }

  function cpuMove() {
    if (!isGameActive) return;

    const empty = [];

    board.forEach((cell, index) => {
      if (cell === "") empty.push(index);
    });

    if (!empty.length) return;

    const random = empty[Math.floor(Math.random() * empty.length)];

    makeMove(random, CPU);

    if (handleResultValidation()) return;

    changePlayer();
  }

  function userAction(tile, index) {
    if (!isGameActive || tile.textContent || currentPlayer !== HUMAN) return;

    makeMove(index, HUMAN);

    if (handleResultValidation()) return;

    changePlayer();

    setTimeout(() => {
      cpuMove();
    }, 500);
  }

  function undoMove() {
    if (!history.length) return;

    const moves = history.length >= 2 ? 2 : 1;

    for (let i = 0; i < moves; i++) {
      const last = history.pop();
      if (!last) break;

      board[last.index] = "";

      tiles[last.index].textContent = "";
      tiles[last.index].classList.remove("playerX", "playerO");
    }

    currentPlayer = HUMAN;

    playerDisplay.textContent = HUMAN;
    playerDisplay.className = "display-player playerX";

    announcer.classList.add("hide");

    isGameActive = true;
  }

  function resetBoard() {
    board.fill("");
    history = [];

    currentPlayer = HUMAN;
    isGameActive = true;

    playerDisplay.textContent = HUMAN;
    playerDisplay.className = "display-player playerX";

    announcer.classList.add("hide");

    tiles.forEach(tile => {
      tile.textContent = "";
      tile.classList.remove("playerX", "playerO");
    });
  }

  tiles.forEach((tile, index) => {
    tile.addEventListener("click", () => userAction(tile, index));
  });

  resetButton.addEventListener("click", resetBoard);
  backButton.addEventListener("click", undoMove);

  updateScoreUI();
});

window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("loading").style.display = "none";
  }, 2000);
});