const net = require("net");

const serva = net.createServer();

serva.on("connection", (socket) => {
  console.log("Client connected!");

  socket.on("data", (chunk) => {
    console.log("--- INCOMING REQUEST ---");
    console.log("chunk:", chunk.toString());
    console.log("chunk:", chunk.length);
  });

  const body = "<h1>Hello from my raw TCP server!</h1>";
  const response =
    "HTTP/1.1 200 OK\r\n" +
    "Content-Type: text/html\r\n" +
    `Content-Length: ${Buffer.byteLength(body)}\r\n` +
    "\r\n" +
    body;

  socket.write(response);
});

serva.listen(4040, () => {
  console.log("TCP server listening on port 4040");
});
