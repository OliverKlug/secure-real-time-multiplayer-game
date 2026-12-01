class Player {
  constructor({ x, y, score, id }) {
    this.x = x;
    this.y = y;
    this.score = score == null ? 0 : score;
    this.id = id;
  }

  movePlayer(dir, speed) {
    if (dir === 'up') this.y -= speed;
    else if (dir === 'down') this.y += speed;
    else if (dir === 'left') this.x -= speed;
    else if (dir === 'right') this.x += speed;
  }

  collision(item) {
    return Math.abs(this.x - item.x) < 30 && Math.abs(this.y - item.y) < 30;
  }

  calculateRank(arr) {
    const ahead = arr.filter((player) => player.score > this.score).length;
    return 'Rank: ' + (ahead + 1) + '/' + arr.length;
  }
}

export default Player;
