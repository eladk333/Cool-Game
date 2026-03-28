export class BoardRenderer {
    constructor(boardElementId, onMoveAttempt) {
        this.boardEl = document.getElementById(boardElementId);
        this.onMoveAttempt = onMoveAttempt;
        this.selectedSquare = null;
    }

    createBoard() {
        this.boardEl.innerHTML = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const squareEl = document.createElement('div');
                const isLight = (row + col) % 2 === 0;
                squareEl.className = `square ${isLight ? 'light' : 'dark'}`;
                
                const file = String.fromCharCode(97 + col);
                const rank = 8 - row;
                const sqId = file + rank;
                
                squareEl.dataset.square = sqId;
                squareEl.id = sqId;

                squareEl.addEventListener('dragover', (e) => e.preventDefault());
                squareEl.addEventListener('drop', (e) => this.handleDrop(e));
                squareEl.addEventListener('click', () => this.handleSquareClick(sqId));

                this.boardEl.appendChild(squareEl);
            }
        }
    }

    renderPieces(chessInstance) {
        document.querySelectorAll('.square').forEach(sq => {
            sq.innerHTML = ''; // Clear existing pieces
            sq.classList.remove('selected', 'highlight');
        });

        const board = chessInstance.game.board();
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece) {
                    const sqId = String.fromCharCode(97 + c) + (8 - r);
                    const pieceEl = document.createElement('div');
                    pieceEl.className = 'piece';
                    pieceEl.textContent = piece.color === 'w' ? piece.type.toUpperCase() : piece.type; // Replace with your image URLs later
                    pieceEl.dataset.square = sqId;
                    pieceEl.dataset.color = piece.color;
                    pieceEl.draggable = true;
                    
                    pieceEl.addEventListener('dragstart', (e) => this.handleDragStart(e));
                    document.getElementById(sqId).appendChild(pieceEl);
                }
            }
        }
    }

    handleDragStart(e) {
        this.selectedSquare = e.target.dataset.square;
        e.dataTransfer.setData('text/plain', this.selectedSquare);
    }

    handleDrop(e) {
        e.preventDefault();
        const targetSquare = e.currentTarget.dataset.square;
        if (this.selectedSquare && targetSquare) {
            this.onMoveAttempt(this.selectedSquare, targetSquare);
        }
        this.selectedSquare = null;
    }

    handleSquareClick(sqId) {
        if (this.selectedSquare) {
            this.onMoveAttempt(this.selectedSquare, sqId);
            this.selectedSquare = null;
        } else {
            this.selectedSquare = sqId;
            document.getElementById(sqId).classList.add('selected');
        }
    }
}