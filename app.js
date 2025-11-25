let SIZE = 50;
let UPDATE_RATE = 300;
let GAME_WIDTH = null;
const RANDOM_RATIO = 0.3;

const cells = [];
let intervalId = null;
let runningStatus = false;

let mouseDownStatus = false;
let mouseButtonStatus = 0;

const game = document.getElementById("game-contents");

game.addEventListener("mousedown", function (e) {
  mouseDownStatus = true;
  mouseButtonStatus = e.button;
});

document.addEventListener("mouseup", function (e) {
  mouseDownStatus = false;
});

game.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});

function init_board() {
  const width = parseFloat(getComputedStyle(game).width);
  GAME_WIDTH = width;
  const boxSize = width / SIZE;

  for (let i = 0; i < SIZE; i++) {
    const row = document.createElement("div");
    row.className = "d-flex";

    cells[i] = [];

    for (let j = 0; j < SIZE; j++) {
      const element = document.createElement("div");
      element.dataset.i = i;
      element.dataset.j = j;
      element.className = `cell bg-dark`;
      element.style.width = `${boxSize}px`;
      element.style.height = `${boxSize}px`;

      cells[i][j] = { state: false, element: element };

      row.appendChild(element);

      element.addEventListener("click", function (e) {
        update_cell(element, e.button);
      });

      element.addEventListener("mouseenter", function (e) {
        if (mouseDownStatus) update_cell(element, mouseButtonStatus);
      });
    }

    game.appendChild(row);
  }
}

function update_cell(element, button) {
  const x = parseInt(element.dataset.i);
  const y = parseInt(element.dataset.j);

  // Left click
  if (button == 0) {
    cells[x][y].state = true;
    element.className = `cell bg-light`;
  }

  // Right click
  if (button == 2) {
    cells[x][y].state = false;
    element.className = `cell bg-dark`;
  }
}

function update() {
  console.log("tick");
  // Update dimensions
  const width = parseFloat(getComputedStyle(game).width);
  if (width != GAME_WIDTH) {
    const boxSize = width / SIZE;

    for (let i = 0; i < SIZE; i++) {
      for (let j = 0; j < SIZE; j++) {
        cells[i][j].element.style.width = `${boxSize}px`;
        cells[i][j].element.style.height = `${boxSize}px`;
      }
    }
  }

  // Compute game
  const cells_next = [];
  for (let i = 0; i < SIZE; i++) {
    cells_next[i] = [];

    for (let j = 0; j < SIZE; j++) {
      // Compute neighbors
      let neighbors = 0;
      if (i > 0 && j > 0 && cells[i - 1][j - 1].state) neighbors++;
      if (i > 0 && cells[i - 1][j].state) neighbors++;
      if (i > 0 && j < SIZE - 1 && cells[i - 1][j + 1].state) neighbors++;

      if (i < SIZE - 1 && j > 0 && cells[i + 1][j - 1].state) neighbors++;
      if (i < SIZE - 1 && cells[i + 1][j].state) neighbors++;
      if (i < SIZE - 1 && j < SIZE - 1 && cells[i + 1][j + 1].state)
        neighbors++;

      if (j > 0 && cells[i][j - 1].state) neighbors++;
      if (j < SIZE - 1 && cells[i][j + 1].state) neighbors++;

      // Get last state
      cells_next[i][j] = cells[i][j].state;

      // Resurrect
      if (!cells[i][j].state && neighbors == 3) cells_next[i][j] = true;

      // Underpopulate
      if (cells[i][j].state && neighbors < 2) cells_next[i][j] = false;

      // Live, 2 or 3 neighbors

      // Overpopulate
      if (cells[i][j].state && neighbors > 3) cells_next[i][j] = false;
    }
  }

  // Update cells
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      cells[i][j].state = cells_next[i][j];
    }
  }

  // Paint board
  paint_board();
}

function paint_board() {
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      if (cells[i][j].state) {
        cells[i][j].element.className = `cell bg-light`;
      } else {
        cells[i][j].element.className = `cell bg-dark`;
      }
    }
  }
}

function randomize_board() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      cells[i][j].state = Math.random() < RANDOM_RATIO;
    }
  }
  paint_board();
}

function clear_board() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      cells[i][j].state = false;
    }
  }
  paint_board();
}

const toggleBtn = document.getElementById("toggleBtn");

toggleBtn.addEventListener("click", function () {
  if (intervalId) {
    // ---- Currently running → pause it ----
    clearInterval(intervalId);
    intervalId = null;

    toggleBtn.textContent = "Start";
    toggleBtn.classList.remove("btn-danger");
    toggleBtn.classList.add("btn-success");
  } else {
    // ---- Currently stopped → start it ----
    intervalId = setInterval(update, UPDATE_RATE);

    toggleBtn.textContent = "Pause";
    toggleBtn.classList.remove("btn-success");
    toggleBtn.classList.add("btn-danger");
  }
});

document.getElementById("randomBtn").addEventListener("click", function () {
  randomize_board();

  toggleBtn.textContent = "Start";
  toggleBtn.classList.remove("btn-danger");
  toggleBtn.classList.add("btn-success");
});

document.getElementById("clearBtn").addEventListener("click", function () {
  clear_board();

  toggleBtn.textContent = "Start";
  toggleBtn.classList.remove("btn-danger");
  toggleBtn.classList.add("btn-success");
});

// Call functions

init_board();
randomize_board();
