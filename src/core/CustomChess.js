import { Chess } from 'chess.js';

export class CustomChess {
    constructor(fen) {
        this.game = new Chess(fen);
        this.abilities = {
            w: { earnedPoints: 0, spentPoints: 0, walls: [] },
            b: { earnedPoints: 0, spentPoints: 0, walls: [] }
        };
    }

    load(fen) {
        return this.game.load(fen);
    }

    fen() {
        return this.game.fen();
    }

    turn() {
        return this.game.turn();
    }

    // A safe move generator that respects physical walls built by Trump
    getLegalMovesFiltered() {
        const allWalls = [...this.abilities.w.walls, ...this.abilities.b.walls];
        const moves = this.game.moves({ verbose: true });
        
        if (allWalls.length === 0) return moves;

        return moves.filter(m => !allWalls.includes(m.from) && !this.isBlockedByWall(m.from, m.to, allWalls));
    }

    isBlockedByWall(fromSq, toSq, allWalls) {
        if (allWalls.includes(toSq)) return true;
        const from = this.sqToCoords(fromSq);
        const to = this.sqToCoords(toSq);
        const piece = this.game.get(fromSq);
        
        if (!piece || piece.type === 'n') return false; // Knights jump walls

        const dc = to.c === from.c ? 0 : Math.sign(to.c - from.c);
        const dr = to.r === from.r ? 0 : Math.sign(to.r - from.r);
        let currC = from.c + dc;
        let currR = from.r + dr;
        let steps = 0;

        while ((currC !== to.c || currR !== to.r) && steps < 10) {
            if (allWalls.includes(this.coordsToSq(currC, currR))) return true;
            currC += dc;
            currR += dr;
            steps++;
        }
        return false;
    }

    sqToCoords(sq) {
        return { c: sq.charCodeAt(0) - 97, r: parseInt(sq[1]) };
    }

    coordsToSq(c, r) {
        if (c < 0 || c > 7 || r < 1 || r > 8) return null;
        return String.fromCharCode(97 + c) + r;
    }
}