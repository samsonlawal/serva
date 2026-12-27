# serva

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](#license)
[![Node.js](https://img.shields.io/badge/node.js-raw%20net%20sockets-22c55e.svg)](#prerequisites)
[![Dependencies](https://img.shields.io/badge/dependencies-0-lightgrey.svg)](#prerequisites)

An HTTP/1.1 server built from scratch in Node.js directly on top of raw TCP sockets (`net`), without `http.createServer()`, Express, or any external dependencies.

**serva** is a ground-up exploration of how HTTP works on the wire request framing, headers, `Content-Length`, persistent connections, streaming, and routing.

---

## Table of Contents

- [Current State](#current-state)
- [How HTTP Works on Raw TCP](#how-http-works-on-raw-tcp)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Files](#project-files)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Current State

Right now, [`serva.js`](./serva.js) implements the initial raw TCP listener and HTTP response framing:

- Opens a `net.createServer()` TCP server listening on port `4040`.
- Logs incoming raw HTTP request chunks (`Buffer` size and UTF-8 text) as browsers or `curl` connect.
- Formats and writes a valid `HTTP/1.1 200 OK` response with `Content-Type: text/html`, exact byte-accurate `Content-Length` via `Buffer.byteLength()`, and `\r\n\r\n` header/body separation.

---

## How HTTP Works on Raw TCP

HTTP/1.1 is a structured text-and-bytes protocol layered directly over a TCP byte stream:

```text
Client (Browser / curl)                       serva (net.createServer on :4040)
         │                                                  │
         ├─────── TCP Connect ─────────────────────────────▶│
         │                                                  │
         ├─────── GET / HTTP/1.1\r\nHost: ...\r\n\r\n ─────▶│  Log raw request chunk
         │                                                  │
         │◀────── HTTP/1.1 200 OK\r\n                       │
         │        Content-Type: text/html\r\n               │  Calculate Content-Length
         │        Content-Length: 38\r\n\r\n                │  & write response bytes
         │        <h1>Hello from my raw TCP server!</h1> ───┘
```

---

## Prerequisites

- **Node.js** (v18+ recommended)
- Zero external packages (`net` is built into Node.js)

---

## Quick Start

1. **Clone the repository**

   ```bash
   git clone https://github.com/samsonlawal/serva.git
   cd serva
   ```

2. **Start the server**

   ```bash
   node serva.js
   ```

   Expected output:

   ```text
   TCP server listening on port 4040
   ```

3. **Send a test request**

   Open `http://localhost:4040` in your browser, or run `curl`:

   ```bash
   curl -i http://localhost:4040
   ```

   Expected response:

   ```http
   HTTP/1.1 200 OK
   Content-Type: text/html
   Content-Length: 38

   <h1>Hello from my raw TCP server!</h1>
   ```

---

## Project Files

| File | Purpose |
| :--- | :--- |
| [`serva.js`](./serva.js) | Raw `net` TCP server on port `4040` handling connections, request logging, and HTTP/1.1 response serialization. |

<!-- ---

## Roadmap

- [ ] Buffer incoming TCP chunks until `\r\n\r\n` and parse request line + headers
- [ ] Reusable response builder and `(method, path)` routing (`404` / `400` handling)
- [ ] Request body parsing via `Content-Length` (and `Transfer-Encoding: chunked`)
- [ ] Persistent HTTP/1.1 `Keep-Alive` connection reuse
- [ ] Static file streaming with MIME types and path-traversal protection
- [ ] Express-style `req` / `res` wrappers and middleware pipeline

--- -->

<!-- ## Contributing

Contributions, issues, and feature requests are welcome:

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request -->

---

## License

Distributed under the **MIT License**.

```text
MIT License

Copyright (c) 2026 Samson Lawal

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
