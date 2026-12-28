const net = require("net");

const serva = net.createServer();

serva.on("connection", (socket) => {
  let buffer = Buffer.alloc(0);

  console.log("Client connected!");

  socket.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    const headerEndIndex = buffer.indexOf("\r\n\r\n");

    if (headerEndIndex === -1) return;

    const rawHeaders = buffer.subarray(0, headerEndIndex).toString("utf8");
    buffer = buffer.subarray(headerEndIndex + 4);

    const lines = rawHeaders.split("\r\n");
    const [method, path, version] = lines[0].split(" ");

    const headers = {};
    for (let i = 1; i < lines.length; i++) {
      const [key, ...valueParts] = lines[i].split(":");
      headers[key.trim().toLowerCase()] = valueParts.join(":").trim();
    }

    console.log({ method, path, version, headers });

    const body = `You requested ${path}`;
    socket.write(
      `HTTP/1.1 200 OK\r\nContent-Length: ${Buffer.byteLength(body)}\r\nContent-Type: text/plain\r\n\r\n${body}`,
    );
  });

  socket.on("error", (error) => {
    if (error.code === "ECONNRESET") {
      console.log("Client disconnected abruptly");
    } else {
      console.error("Socket error:", error.message);
    }
  });
});

serva.listen(4040, () => {
  console.log("TCP server listening on port 4040");
});
