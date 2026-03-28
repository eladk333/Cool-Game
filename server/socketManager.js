import { Chess } from 'chess.js';

export function setupSocketHandlers(io) {
    const games = {};

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('create_room', (mode = 'quick') => {
            const roomId = Math.random().toString(36).substring(2, 6).toUpperCase();
            const hostColor = Math.random() > 0.5 ? 'w' : 'b';

            games[roomId] = {
                mode,
                chess: new Chess(),
                players: { w: hostColor === 'w' ? socket.id : null, b: hostColor === 'b' ? socket.id : null },
                ready: { w: false, b: false },
                chars: { w: 'none', b: 'none' }
            };

            socket.join(roomId);
            socket.emit('room_created', roomId);
        });

        socket.on('join_room', (roomId) => {
            const game = games[roomId];
            if (game && (!game.players.w || !game.players.b)) {
                const joinColor = game.players.w ? 'b' : 'w';
                game.players[joinColor] = socket.id;
                socket.join(roomId);
                io.to(roomId).emit('room_joined', { mode: game.mode, players: game.players });
            } else {
                socket.emit('error', 'Room full or not found');
            }
        });

        socket.on('make_move', ({ roomId, move }) => {
            const game = games[roomId];
            if (!game) return;

            // In a production app, you'd validate the move with custom logic here
            // For now, we trust the client to allow custom abilities to pass through
            socket.to(roomId).emit('state_update', { move });
        });

        socket.on('sync_custom_state', (data) => {
            socket.to(data.roomId).emit('sync_custom_state', data);
        });

        socket.on('disconnect', () => {
            for (const roomId in games) {
                const game = games[roomId];
                if (game.players.w === socket.id || game.players.b === socket.id) {
                    socket.to(roomId).emit('opponent_quit');
                    delete games[roomId];
                    break;
                }
            }
        });
    });
}