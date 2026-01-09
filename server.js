const board = [
  { name: "GO", type: "go" },
  { name: "ঝিকরগাছা", price: 60, rent: 10 },
  { name: "কেশবপুর", price: 60, rent: 10 },
  { name: "আয়কর", type: "tax", amount: 200 },
  { name: "মনিরামপুর", price: 100, rent: 20 },
  { name: "জেল", type: "jail" },
  { name: "চাঁচড়া", price: 120, rent: 25 },
  { name: "খাজুরা", price: 140, rent: 30 },
  { name: "চান্স", type: "chance" },
  { name: "বেনাপোল", price: 200, rent: 40 }
];

let players = [];
let turn = 0;

io.on("connection", socket => {

  socket.on("joinGame", name => {
    players.push({
      id: socket.id,
      name,
      money: 1500,
      position: 0,
      properties: []
    });
    io.emit("update", players);
  });

  socket.on("rollDice", () => {
    let player = players[turn];
    if (player.id !== socket.id) return;

    const dice = Math.floor(Math.random() * 6) + 1;
    player.position = (player.position + dice) % board.length;

    if (player.position === 0) player.money += 200;

    const cell = board[player.position];

    // TAX
    if (cell.type === "tax") {
      player.money -= cell.amount;
    }

    // PROPERTY
    if (cell.price) {
      if (!cell.owner) {
        io.to(socket.id).emit("buyOption", cell);
      } else if (cell.owner !== player.id) {
        player.money -= cell.rent;
        const owner = players.find(p => p.id === cell.owner);
        owner.money += cell.rent;
      }
    }

    turn = (turn + 1) % players.length;
    io.emit("update", players);
  });

  socket.on("buyProperty", index => {
    const cell = board[index];
    const player = players.find(p => p.id === socket.id);

    if (player.money >= cell.price && !cell.owner) {
      player.money -= cell.price;
      cell.owner = player.id;
      player.properties.push(cell.name);
    }

    io.emit("update", players);
  });

});
