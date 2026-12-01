require('dotenv').config();
require('@babel/register');
const express = require('express');
const bodyParser = require('body-parser');
const expect = require('chai');
const socket = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const Player = require('./public/Player.mjs').default;
const Collectible = require('./public/Collectible.mjs').default || require('./public/Collectible.mjs');

const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner.js');

const app = express();

app.use(helmet.noSniff());
app.use(helmet.xssFilter());
app.use(helmet.noCache());
app.use(helmet.hidePoweredBy({ setTo: 'PHP 7.4.3' }));

// Node no longer exposes res._headers. FCC's /_api/app-info still reads it.
app.use(function (req, res, next) {
  if (res._headers == null) {
    Object.defineProperty(res, '_headers', {
      configurable: true,
      get: function () {
        return res.getHeaders();
      }
    });
  }
  next();
});

app.use('/public', express.static(process.cwd() + '/public'));
app.use('/assets', express.static(process.cwd() + '/assets'));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//For FCC testing purposes and enables user to connect from outside the hosting platform
app.use(cors({origin: '*'})); 

// Index page (static HTML)
app.route('/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
  }); 

//For FCC testing purposes
fccTestingRoutes(app);
    
// 404 Not Found Middleware
app.use(function(req, res, next) {
  res.status(404)
    .type('text')
    .send('Not Found');
});

const portNum = process.env.PORT || 3000;
const http = require('http');
const httpServer = http.createServer(app);
const io = socket(httpServer);

const players = new Map();
let item = spawnItem();

function spawnItem() {
  return new Collectible({
    x: 40 + Math.floor(Math.random() * 560),
    y: 40 + Math.floor(Math.random() * 400),
    value: 1,
    id: Date.now()
  });
}

function broadcast() {
  const list = Array.from(players.values()).map(function (player) {
    return { id: player.id, x: player.x, y: player.y, score: player.score };
  });
  players.forEach(function (player) {
    io.to(player.id).emit('state', {
      players: list,
      item: { id: item.id, x: item.x, y: item.y, value: item.value },
      selfId: player.id
    });
  });
}

io.on('connection', function (client) {
  const player = new Player({
    x: 40 + Math.floor(Math.random() * 560),
    y: 40 + Math.floor(Math.random() * 380),
    score: 0,
    id: client.id
  });
  players.set(client.id, player);
  broadcast();

  client.on('move', function (dir) {
    if (dir !== 'up' && dir !== 'down' && dir !== 'left' && dir !== 'right') return;
    player.movePlayer(dir, 8);
    player.x = Math.max(10, Math.min(630, player.x));
    player.y = Math.max(10, Math.min(470, player.y));
    if (player.collision(item)) {
      player.score += item.value;
      item = spawnItem();
    }
    broadcast();
  });

  client.on('disconnect', function () {
    players.delete(client.id);
    broadcast();
  });
});

// Set up server and tests
httpServer.listen(portNum, () => {
  console.log(`Listening on port ${portNum}`);
  if (process.env.NODE_ENV==='test') {
    console.log('Running Tests...');
    setTimeout(function () {
      try {
        runner.run();
      } catch (error) {
        console.log('Tests are not valid:');
        console.error(error);
      }
    }, 1500);
  }
});

module.exports = app; // For testing
