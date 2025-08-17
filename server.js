const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
// app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Užtikrinam, kad uploads katalogas egzistuoja
const uploadDir = '/var/www/barino-baruturas.lt/uploads';
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.chmodSync(uploadDir, 0o777);
    console.log('Sukurtas uploads katalogas:', uploadDir);
  }
} catch (err) {
  console.error('Nepavyko sukurti uploads katalogo:', err);
}

app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // max 20MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Tik paveikslėliai leidžiami!'));
  }
});

app.post('/api/upload', upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nepavyko įkelti failo' });
  }
  const url = `/uploads/${req.file.filename}`;
  res.json({ url });
});

// Universalus klaidų gaudytojas, kad visada grąžintų JSON
app.use((err, req, res, next) => {
  if (err) {
    // Multer error
    if (err.name === 'MulterError' || err.message?.includes('Multer')) {
      return res.status(400).json({ error: 'Klaida keliant nuotrauką: ' + err.message });
    }
    // Kitos klaidos
    return res.status(500).json({ error: 'Serverio klaida: ' + err.message });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Serveris paleistas ant ${PORT}`);
}); 