import express from "express";
import qr from "qr-image";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Output directory for saved QR images
const outputDir = path.join(__dirname, "output");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

// POST /generate — generates QR and returns PNG image
app.post("/generate", (req, res) => {
  const { url, errorCorrection = "M" } = req.body;

  if (!url || typeof url !== "string" || url.trim() === "") {
    return res.status(400).json({ error: "A valid URL is required." });
  }

  const validEC = ["L", "M", "Q", "H"];
  const ec = validEC.includes(errorCorrection) ? errorCorrection : "M";

  try {
    // Save URL to text file
    const urlFilePath = path.join(outputDir, "URL.txt");
    fs.writeFileSync(urlFilePath, url.trim());

    // Generate QR image as PNG buffer
    const qrCode = qr.image(url.trim(), { type: "png", ec_level: ec });

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", 'inline; filename="qr_img.png"');

    qrCode.pipe(res);
  } catch (err) {
    console.error("QR generation error:", err);
    res.status(500).json({ error: "Failed to generate QR code." });
  }
});

// POST /save — saves QR image to disk and returns file path
app.post("/save", (req, res) => {
  const { url, errorCorrection = "M" } = req.body;

  if (!url || typeof url !== "string" || url.trim() === "") {
    return res.status(400).json({ error: "A valid URL is required." });
  }

  const validEC = ["L", "M", "Q", "H"];
  const ec = validEC.includes(errorCorrection) ? errorCorrection : "M";

  const timestamp = Date.now();
  const imgFilePath = path.join(outputDir, `qr_${timestamp}.png`);
  const urlFilePath = path.join(outputDir, "URL.txt");

  try {
    const qrCode = qr.image(url.trim(), { type: "png", ec_level: ec });
    const writeStream = fs.createWriteStream(imgFilePath);
    qrCode.pipe(writeStream);

    writeStream.on("finish", () => {
      fs.writeFileSync(urlFilePath, url.trim());
      res.json({
        message: "QR code saved successfully.",
        imagePath: imgFilePath,
        urlFile: urlFilePath,
      });
    });

    writeStream.on("error", (err) => {
      console.error("Write error:", err);
      res.status(500).json({ error: "Failed to save QR image." });
    });
  } catch (err) {
    console.error("QR generation error:", err);
    res.status(500).json({ error: "Failed to generate QR code." });
  }
});

app.listen(PORT, () => {
  console.log(`QR Generator server running at http://localhost:${PORT}`);
});
