import { BaseEngine } from './baseEngine.js';
import { EpsteinAI } from './characters/epstein.js';
// import { GeorgeAI } from './characters/george.js'; // Add new characters here

self.onmessage = function (e) {
    const { fen, charName, abilities, color, aiType } = e.data;
    
    try {
        let aiInstance;
        switch(charName) {
            case 'epstein': aiInstance = new EpsteinAI(color, fen, abilities); break;
            default: aiInstance = new BaseEngine(color, fen, abilities); break;
        }

        if (aiType === 'random') {
            const moves = aiInstance.generateMoves(fen);
            const randomMove = moves[Math.floor(Math.random() * moves.length)];
            self.postMessage({ success: true, result: { isAbility: !!randomMove?.abilityType, move: randomMove } });
            return;
        }

        const result = aiInstance.calculateBestMove();
        self.postMessage({ success: true, result });
    } catch (err) {
        self.postMessage({ success: false, error: String(err) });
    }
};