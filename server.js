// Custom Next.js server for cPanel "Setup Node.js App" (Phusion Passenger).
// Passenger starts this file and provides the port via process.env.PORT.
// Use it as the Application startup file in cPanel; build the app locally
// with `npm run build` first and upload the production `.next` output.
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const port = parseInt(process.env.PORT, 10) || 3000;
const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, () => {
    console.log(`Random Free Pokémon ready on port ${port}`);
  });
});
