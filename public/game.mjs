import Player from './Player.mjs';

const socket = io();
const canvas = document.getElementById('game-window');
const context = canvas.getContext('2d');

const keys = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  a: 'left',
  s: 'down',
  d: 'right'
};

document.addEventListener('keydown', function (event) {
  const dir = keys[event.key];
  if (!dir) return;
  event.preventDefault();
  socket.emit('move', dir);
});

socket.on('state', function (state) {
  const players = state.players.map(function (raw) {
    return new Player(raw);
  });
  const self = players.find(function (player) {
    return player.id === state.selfId;
  });

  context.fillStyle = '#111';
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = '#f5d76e';
  context.beginPath();
  context.arc(state.item.x, state.item.y, 10, 0, Math.PI * 2);
  context.fill();

  players.forEach(function (player) {
    context.fillStyle = player.id === state.selfId ? '#4cc9f0' : '#f72585';
    context.fillRect(player.x - 10, player.y - 10, 20, 20);
  });

  context.fillStyle = '#fff';
  context.font = '16px sans-serif';
  context.fillText(self ? self.calculateRank(players) : '', 16, 28);
});
