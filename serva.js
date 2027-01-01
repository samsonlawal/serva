const net = require("net");
const fs = require("fs");
const indexHtml = fs.readFileSync("index.html", "utf8");

const serva = net.createServer();

const STATUS_TEXT = {
  200: "OK",
  400: "Bad Request",
  404: "Not Found",
  500: "Internal Server Error",
};

const htmlBody = `<h1>This is an html page.</h1>`;
const jsonBody = JSON.stringify({ message: "this is json" });

const body = {
  "/": htmlBody,
  "/json": jsonBody,
};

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

    const ReqcontentLength = Number(headers["content-length"] || 0);
    const totalLength = headerEndIndex + 4 + ReqcontentLength;

    const requestBody = buffer.subarray(buffer, totalLength).toString("utf-8");
    let connection = headers.connection;
    console.log({
      method,
      path,
      version,
      requestBody,
      // headers,
      connection,
    });
    let responseBody;
    let statusCode;
    let contentType;
    let contentLength;

    // if (statusCode === 404) return;
    buffer = buffer.subarray(totalLength);

    if (method === "GET" && path === "/") {
      responseBody = indexHtml;
      statusCode = 200;
      contentType = "text/html";
      contentLength = Buffer.byteLength(responseBody);
    } else if (method === "GET" && path === "/ping") {
      responseBody = JSON.stringify({
        status: "ok",
        server: "serva",
        timestamp: new Date().toISOString(),
        message: "pong",
      });
      statusCode = 200;
      contentType = "application/json";
      contentLength = Buffer.byteLength(responseBody);
    } else if (method === "GET" && path === "/json") {
      responseBody = JSON.stringify({
        status: "ok",
        server: "serva",
        timestamp: new Date().toISOString(),
      });
      statusCode = 200;
      contentType = "application/json";
      contentLength = Buffer.byteLength(responseBody);
    } else if (method === "POST" && path === "/echo") {
      try {
        const parsedData = JSON.parse(requestBody);
        responseBody = JSON.stringify({
          received: true,
          method,
          path,
          data: parsedData,
        });
        statusCode = 200;
        contentType = "application/json";
        contentLength = Buffer.byteLength(responseBody);
      } catch (err) {
        responseBody = JSON.stringify({
          error: "Invalid JSON body",
        });
        statusCode = 400;
        contentType = "application/json";
        contentLength = Buffer.byteLength(responseBody);
      }
    } else if (method === "POST" && path === "/post") {
      try {
        const parsedData = JSON.parse(requestBody);
        responseBody = JSON.stringify({
          received: true,
          method,
          path,
          data: parsedData,
        });
        statusCode = 200;
        contentType = "application/json";
        contentLength = Buffer.byteLength(responseBody);
      } catch (err) {
        responseBody = JSON.stringify({
          error: "Invalid JSON body",
        });
        statusCode = 400;
        contentType = "application/json";
        contentLength = Buffer.byteLength(responseBody);
      }
    } else {
      responseBody = `Cannot ${method} ${path}`;
      statusCode = 404;
      contentType = "text/plain";
      contentLength = Buffer.byteLength(responseBody);
    }

    socket.write(
      `HTTP/1.1 ${statusCode} ${STATUS_TEXT[statusCode]}\r\nContent-Length: ${contentLength}\r\nContent-Type: ${contentType}\r\n\r\n${responseBody}`,
    );

    if (
      version === "HTTP/1.0" ||
      headers["connection"] !== "keep-alive" ||
      statusCode === 404
    ) {
      socket.end("yollo");
    }
  });

  socket.on("error", (error) => {
    if (error.code === "ECONNRESET") {
      console.log("Client disconnected abruptly");
    } else {
      console.error("Socket error:", error.message);
    }
  });

  socket.on("end", (what) => {
    console.log(what);
  });
});

serva.listen(4040, () => {
  console.log("TCP server listening on port 4040");
});
