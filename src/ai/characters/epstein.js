import { BaseEngine, FRONTEND_VALUES } from '../baseEngine.js';

export class EpsteinAI extends BaseEngine {
    constructor(color, fen, abilitiesData) {
        super(color, fen, abilitiesData);
        const earned = this.abilities[this.color]?.earnedPoints || 0;
        const spent = this.abilities[this.color]?.spentPoints || 0;
        this.availablePoints = earned - spent;
    }

    // Inject the custom "Buy Piece" ability into the engine's move tree
    generateMoves(fen) {
        const standardMoves = super.generateMoves(fen);
        const abilityMoves = [];
        
        const enemyColor = this.color === 'w' ? 'b' : 'w';
        const boardState = this.game.board();

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = boardState[r][c];
                if (p && p.color === enemyColor && p.type !== 'k') {
                    const frontendCost = (FRONTEND_VALUES[p.type] || 0) * 3;
                    if (this.availablePoints >= frontendCost) {
                        const sq = String.fromCharCode(97 + c) + (8 - r);
                        abilityMoves.push({
                            abilityType: 'epstein_buy',
                            sq: sq,
                            pieceType: p.type,
                            frontendCost: frontendCost,
                            color: this.color
                        });
                    }
                }
            }
        }
        return [...standardMoves, ...abilityMoves];
    }

    // Epstein values hoarded points highly
    evaluateBoard(game) {
        let score = super.evaluateBoard(game);
        const bankValue = this.availablePoints * 50; 
        return this.color === 'w' ? score + bankValue : score - bankValue;
    }

    scoreMoveForOrdering(game, move) {
        if (move.abilityType === 'epstein_buy') return 500000 + (move.frontendCost * 100);
        return super.scoreMoveForOrdering(game, move);
    }
}