import { init, clear, onKey } from "./term";

init();

// - Spawn random piece
// - Move L-R and rotate
// - Move every 0.5s
// - Once row is complete, clear and drop others
// - End game

// Iterate a game clock
// Pieces
// Game state: pieces w/ coordinates and orientations
// Presentation logic to translate game state to screen

const EMPTY_ROW = [false, false, false, false];
const FIRST_ON = [true, false, false, false];
type PieceKind = "tee" | "bar";
const PIECE_KINDS = ["tee", "bar"];

class Board {
  layout: boolean[][];
  currentPiece:
    | {
        piece: Piece;
      }
    | undefined;

  constructor(width: number, height: number) {
    this.layout = [...Array(height)].map((_) =>
      [...Array(width)].map((_) => false),
    );
  }

  spawnPiece() {
    const randomKind = PIECE_KINDS[
      Math.floor(Math.random() * PIECE_KINDS.length)
    ] as PieceKind;
    const newPiece = new Piece(randomKind, this);
    this.currentPiece = newPiece;
  }

  movePiece() {
    this.currentPiece?.move();
  }

  async printState() {
    // await clear();

    this.layout.forEach((row) =>
      console.log("A ROW:", row.map((c) => (c ? "B" : " ")).join("")),
    );
  }
}

class Piece {
  kind: PieceKind;
  layout: boolean[][];
  location: { x: number; y: number };
  board: Board;

  static layouts = {
    tee: [
      [false, true, false, false],
      [true, true, true, false],
    ],
    bar: [[...FIRST_ON], [...FIRST_ON], [...FIRST_ON], [...FIRST_ON]],
  };

  constructor(kind: PieceKind, board: Board) {
    this.kind = kind;
    this.layout = Piece.layouts[kind];
    const width = board.layout[0].length;
    // Fill piece layout into board
    this.location = {
      x: width / 2 - 2,
      y: 0,
    };
    this.board = board;

    this.drawToBoard();
  }

  drawToBoard() {
    this.layout.forEach((row, y) => {
      row.forEach((cell, x) => {
        this.board.layout[this.location.y + y][this.location.x + x] = cell;
      });
    });
  }

  clearFromBoard() {
    this.layout.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell)
          this.board.layout[this.location.y + y][this.location.x + x] = false;
      });
    });
  }

  move() {
    this.clearFromBoard();
    this.location = {
      ...this.location,
      y: this.location.y + 1,
    };
    this.drawToBoard();
  }
}

const board = new Board(12, 24);

await board.printState();
board.spawnPiece();

const tick = setInterval(async () => {
  // move the piece
  console.log("MOVING!!");
  board.movePiece();

  await board.printState();
  // check stopped/collision
  // if collided
  //  check row fill
  //  empty row if fill
  //  spawn new piece
}, 500);

await onKey(async (key) => {
  console.log(key);
  console.log(key === " ");
  if (key === "c") await clear();
  if (key === "q") process.exit(0);
});
