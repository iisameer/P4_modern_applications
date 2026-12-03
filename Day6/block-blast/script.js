const SIZE = 8;
const SHAPES = [
  [[0, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 0]],
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 1], [1, 1], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[0, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 1], [0, 2], [1, 0], [1, 1]]
];
const COLORS = ["#ad93f3", "#7edacb", "#f7b487", "#ee91b3", "#83baf3"];
const boardElement = document.querySelector("#board");
const piecesElement = document.querySelector("#pieces");
const scoreElement = document.querySelector("#score");
const countElement = document.querySelector("#piece-count");
const statusElement = document.querySelector("#status");
const cells = [];

let board;
let pieces;
let selected;
let score;
let gameOver;

for (let row = 0; row < SIZE; row++) {
  for (let col = 0; col < SIZE; col++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.row = row;
    cell.dataset.col = col;
    boardElement.append(cell);
    cells.push(cell);
  }
}

function makePieces() {
  return Array.from({ length: 3 }, () => ({
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  }));
}

function newGame() {
  board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  pieces = makePieces();
  selected = 0;
  score = 0;
  gameOver = false;
  statusElement.textContent = "Piece selected. Choose a square to place it.";
  render();
}

function canPlace(piece, row, col) {
  return piece.shape.every(([dr, dc]) =>
    row + dr < SIZE && col + dc < SIZE && !board[row + dr][col + dc]
  );
}

function hasMove(piece) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (canPlace(piece, row, col)) return true;
    }
  }
  return false;
}

function placePiece(index, row, col) {
  const piece = pieces[index];
  if (gameOver || !piece) return;
  if (!canPlace(piece, row, col)) {
    statusElement.textContent = "That piece doesn't fit there. Try another square.";
    return;
  }

  for (const [dr, dc] of piece.shape) board[row + dr][col + dc] = piece.color;
  score += piece.shape.length;
  const rows = [];
  const cols = [];
  for (let i = 0; i < SIZE; i++) {
    if (board[i].every(Boolean)) rows.push(i);
    if (board.every((line) => line[i])) cols.push(i);
  }
  for (const r of rows) board[r].fill(null);
  for (const c of cols) for (const line of board) line[c] = null;
  const cleared = rows.length + cols.length;
  score += cleared * 10;

  pieces[index] = null;
  if (pieces.every((item) => item === null)) pieces = makePieces();
  selected = pieces.findIndex((item) => item !== null);
  gameOver = !pieces.some((item) => item && hasMove(item));
  statusElement.textContent = gameOver
    ? "No more moves! Start a new game to play again."
    : cleared
      ? `${cleared} ${cleared === 1 ? "line" : "lines"} cleared! Keep going.`
      : "Nice move! Choose your next spot.";
  render();
}

function renderBoard() {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const cell = cells[row * SIZE + col];
      const color = board[row][col];
      cell.className = color ? "cell filled" : "cell";
      cell.style.setProperty("--block-color", color || "transparent");
      cell.setAttribute("aria-label", `Row ${row + 1}, column ${col + 1}, ${color ? "occupied" : "empty"}`);
      cell.disabled = gameOver;
    }
  }
}

function renderPieces() {
  piecesElement.replaceChildren();
  pieces.forEach((piece, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `piece${index === selected && piece ? " selected" : ""}`;
    button.dataset.index = index;
    button.disabled = !piece || gameOver;
    button.draggable = Boolean(piece) && !gameOver;
    button.setAttribute("aria-label", piece ? `Piece ${index + 1}, ${piece.shape.length} blocks` : `Piece ${index + 1}, used`);
    button.setAttribute("aria-pressed", String(index === selected && Boolean(piece)));
    if (piece) {
      const grid = document.createElement("span");
      grid.className = "piece-grid";
      const height = Math.max(...piece.shape.map(([row]) => row)) + 1;
      const width = Math.max(...piece.shape.map(([, col]) => col)) + 1;
      grid.style.gridTemplateColumns = `repeat(${width}, 20px)`;
      for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
          const block = document.createElement("span");
          block.className = piece.shape.some(([r, c]) => r === row && c === col) ? "mini-cell filled" : "mini-cell";
          block.style.setProperty("--block-color", piece.color);
          grid.append(block);
        }
      }
      button.append(grid);
    }
    piecesElement.append(button);
  });
  countElement.textContent = `${pieces.filter(Boolean).length} LEFT`;
}

function render() {
  scoreElement.textContent = score;
  renderBoard();
  renderPieces();
}

function preview(row, col) {
  renderBoard();
  const piece = pieces[selected];
  if (!piece || gameOver) return;
  const valid = canPlace(piece, row, col);
  for (const [dr, dc] of piece.shape) {
    if (row + dr < SIZE && col + dc < SIZE) {
      cells[(row + dr) * SIZE + col + dc].classList.add(valid ? "preview" : "invalid");
    }
  }
}

piecesElement.addEventListener("click", (event) => {
  const button = event.target.closest(".piece");
  if (!button || button.disabled) return;
  selected = Number(button.dataset.index);
  statusElement.textContent = "Piece selected. Choose a square to place it.";
  renderPieces();
});

piecesElement.addEventListener("dragstart", (event) => {
  const button = event.target.closest(".piece");
  if (!button || button.disabled) return;
  selected = Number(button.dataset.index);
  event.dataTransfer.setData("text/plain", String(selected));
  event.dataTransfer.effectAllowed = "move";
  for (const item of piecesElement.querySelectorAll(".piece")) {
    const isSelected = Number(item.dataset.index) === selected;
    item.classList.toggle("selected", isSelected);
    item.setAttribute("aria-pressed", String(isSelected));
  }
});

boardElement.addEventListener("click", (event) => {
  const cell = event.target.closest(".cell");
  if (cell) placePiece(selected, Number(cell.dataset.row), Number(cell.dataset.col));
});

boardElement.addEventListener("mouseover", (event) => {
  const cell = event.target.closest(".cell");
  if (cell) preview(Number(cell.dataset.row), Number(cell.dataset.col));
});
boardElement.addEventListener("mouseleave", renderBoard);
boardElement.addEventListener("dragover", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  preview(Number(cell.dataset.row), Number(cell.dataset.col));
});
boardElement.addEventListener("drop", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell) return;
  event.preventDefault();
  const data = event.dataTransfer.getData("text/plain");
  if (!/^[0-2]$/.test(data)) return;
  placePiece(Number(data), Number(cell.dataset.row), Number(cell.dataset.col));
  renderBoard();
});
document.querySelector("#restart").addEventListener("click", newGame);

newGame();
