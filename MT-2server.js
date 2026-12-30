const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;
const viewsFolder = path.join(__dirname, "views");

app.use(express.static(path.join(__dirname, "public")));

function serveHtmlFile(res, fileName) {
  const filePath = path.join(viewsFolder, fileName);

  fs.readFile(filePath, "utf8", (error, html) => {
    if (error) {
      console.error(`Could not read ${filePath}:`, error);
      res.status(500).send("Internal Server Error");
      return;
    }

    res.status(200).type("text/html").send(html);
  });
}

app.get("/", (req, res) => {
  serveHtmlFile(res, "index.html");
});

app.get("/about", (req, res) => {
  serveHtmlFile(res, "about.html");
});

app.get("/contact", (req, res) => {
  serveHtmlFile(res, "contact.html");
});

app.use((req, res) => {
  res.status(404).send("404 - Page Not Found");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

