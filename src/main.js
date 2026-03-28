import { CustomChess } from './core/CustomChess.js';
import { BoardRenderer } from './ui/boardRenderer.js';

const gameState = new CustomChess();
let aiWorker = null;

const charSelections = { w: 'none', b: 'epstein' };
const aiTypes = { w: 'human', b: 'minimax' };

function initializeGame() {
    const renderer = new BoardRenderer('board', attemptMove);
    renderer.createBoard();
    renderer.renderPieces(gameState);

    // Initialize Web Worker for AI
    aiWorker = new Worker(new URL('./ai/aiWorker.js', import.meta.url), { type: 'module' });
    
    aiWorker.onmessage = (e) => {
        if (e.data.success) {
            const { isAbility, move } = e.data.result;
            if (isAbility) {
                // Execute ability logic (e.g., Epstein Buy)
                console.log("AI used ability:", move);
                // Handle ability state update here...
            } else {
                gameState.game.move({ from: move.from, to: move.to, promotion: 'q' });
                renderer.renderPieces(gameState);
                checkTurn();
            }
        }
    };

    document.getElementById('start-btn').addEventListener('click', () => {
        document.getElementById('status').textContent = "Game Started!";
        checkTurn();
    });
}

function attemptMove(from, to) {
    if (aiTypes[gameState.turn()] !== 'human') return; // Not human's turn

    const move = gameState.game.move({ from, to, promotion: 'q' });
    if (move) {
        const renderer = new BoardRenderer('board', attemptMove);
        renderer.renderPieces(gameState);
        checkTurn();
    }
}

function checkTurn() {
    const color = gameState.turn();
    if (aiTypes[color] !== 'human') {
        document.getElementById('status').textContent = `AI is thinking...`;
        aiWorker.postMessage({
            fen: gameState.fen(),
            charName: charSelections[color],
            abilities: gameState.abilities,
            color: color,
            aiType: aiTypes[color]
        });
    } else {
        document.getElementById('status').textContent = `Your turn!`;
    }
}

initializeGame();