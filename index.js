require('dotenv').config(); // Import Environment Variabel
const PORT = process.env.PORT || 4001; // Port Express
const express = require('express');
const app = express();
const erpRoutes = require('./src/routes/index'); // import login dalam routers
const sistemRoutes = require('./src/routes/sistemRoutes'); // import login dalam routers
const dashboardRoutes = require('./src/routes/dashboardRoutes'); // import login dalam routers
// const middlewareLogRequest = require('./src/middleware/log'); // import log dalam middleware
const jwt = require('jsonwebtoken'); // Json Web Token
const cors = require('cors');
const multer = require('multer');
const ftp = require('ftp');
const fs = require('fs');
const fsPromises = require('fs').promises;
const authMiddleware = require('./src/middleware/verifyToken');
const { postUploadImages } = require('./src/controller/erp/global');
const loggerRequest = require('./src/middleware/Logger');
const path = require('path');
// Middleware
// app.use(middlewareLogRequest);
// Mengijinkan Request Body untuk POST menggunakan Middleware

// ============================= Menambahkan Middleware untuk CORS ======================================
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // Atur '' jika ingin mengizinkan request dari semua domain, atau ganti dengan domain yang diizinkan.
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  // res.setHeader('Cache-Control', 'max-age=3600, public');
  // res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
// ============================= Parser ======================================
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(loggerRequest);
// Grouping routers
// ============================= Grouping routers ======================================

app.use('/erp', erpRoutes);
app.use('/erp/sistems', sistemRoutes);
app.use('/erp/dashboards', dashboardRoutes);
// ============================= IMAGE ======================================
app.use('/upload', express.static('upload'));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'upload');
  },
  filename: (req, file, cb) => {
    // const { nama_file_image, ets } = req.body;
    // const ext = file.originalname.split(".").pop();
    const fileName = file.originalname;
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });

app.post(
  '/upload',
  upload.fields([
    { name: 'myimage', maxCount: 10 },
    { name: 'myzip', maxCount: 1 },
  ]),
  (req, res) => {
    try {
      if (!req.files || (!req.files['myimage'] && !req.files['myzip'])) {
        return res.status(400).json({ message: 'No file uploaded.' });
      }

      let uploadedFiles = [];
      if (req.files['myimage']) {
        req.files['myimage'].forEach((file) => {
          const { path: imagePath } = file;
          uploadedFiles.push({ type: 'image', path: imagePath });
        });
      }

      if (req.files['myzip']) {
        const { path: zipPath } = req.files['myzip'][0];
        uploadedFiles.push({ type: 'zip', path: zipPath });
      }

      const { ets, nama_file_image, nama_file_zip, id_dokumen, dokumen, kode_dokumen } = req.body;

      const client = new ftp();

      client.on('ready', () => {
        if (Array.isArray(nama_file_image)) {
          // Jika nama_file_image adalah array
          const uploadPromises = nama_file_image.map((namaFile, index) => {
            const { path: filePath } = uploadedFiles[index]; // Ambil path dari uploadedFiles sesuai indeks
            let remotePath = `/Images/${ets}/${namaFile}`;
            let originalFileName;

            originalFileName = req.files['myimage'][index].originalname;

            return new Promise((resolve, reject) => {
              // Upload file ke server FTP
              client.put(filePath, remotePath, (err) => {
                if (err) {
                  client.end();
                  reject(err);
                  return;
                }

                // Hapus file dari folder lokal setelah berhasil diunggah ke FTP
                fs.unlink(filePath, (unlinkErr) => {
                  if (unlinkErr) {
                    console.error('Error deleting file:', unlinkErr);
                    // Tidak menghentikan proses jika gagal menghapus file
                  }

                  resolve({
                    remotePath,
                    fileoriginal: originalFileName,
                  }); // Mengirim remotePath dan fileoriginal
                });
              });
            });
          });

          Promise.all(uploadPromises)
            .then((uploadedFilesInfo) => {
              // Kirim respons ke klien setelah semua file diunggah ke FTP
              res.json({
                status: true,
                message: 'Images uploaded to FTP server successfully.',
                ets: ets,
                filesinfo: uploadedFilesInfo,
                nama_file_image: nama_file_image,
                id_dokumen: id_dokumen,
                dokumen: dokumen,
                kode_dokumen: kode_dokumen,
              });
            })
            .catch((error) => {
              res.status(500).json({
                status: false,
                message: 'Error uploading images',
                error: error.message,
              });
            });
        } else {
          let originalFileName;

          originalFileName = req.files['myimage'][0].originalname;
          // Jika nama_file_image adalah string tunggal
          uploadedFiles.forEach((uploadedFile) => {
            const { type, path: filePath } = uploadedFile;
            let remotePath;
            if (type === 'image') {
              remotePath = `/Images/${ets}/${nama_file_image}`;
            } else if (type === 'zip') {
              remotePath = `/Images/${ets}/${nama_file_zip}`;
            }

            // Upload file ke server FTP
            client.put(filePath, remotePath, (err) => {
              if (err) {
                client.end();
                throw err;
              }

              // Hapus file dari folder lokal setelah berhasil diunggah ke FTP
              fs.unlink(filePath, (unlinkErr) => {
                if (unlinkErr) {
                  console.error('Error deleting file:', unlinkErr);
                  // Tidak menghentikan proses jika gagal menghapus file
                }

                // Kirim respons ke klien setelah file diunggah ke FTP
                res.json({
                  status: true,
                  message: `${type === 'image' ? 'Image' : 'Zip'} uploaded to FTP server successfully.`,
                  path: remotePath,
                  ets: ets,
                  filesinfo: originalFileName,
                  nama_file_image: nama_file_image,
                  nama_file_zip: nama_file_zip,
                  nama_file_image: nama_file_image,
                  id_dokumen: id_dokumen,
                  dokumen: dokumen,
                  kode_dokumen: kode_dokumen,
                });
              });
            });
          });
        }
      });

      client.connect({
        host: '10.10.1.115',
        user: 'fasdbs',
        password: 'password@1',
      });
    } catch (error) {
      res.status(500).json({
        status: false,
        message: 'Server Error',
        serverMessage: error.message,
      });
      // winston.error(`Error : ${error.message}`);
    }
  },
);
// ============================= IMAGE ======================================
// New Image
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, 'upload/'); // Adjust upload directory as needed
//   },
//   filename: (req, file, cb) => {
//     cb(null, `${file.originalname}`);
//   },
// });
// const upload = multer({
//   storage,
//   limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
// });
// app.post(
//   '/upload',
//   upload.fields([
//     { name: 'myimage', maxCount: 10 },
//     { name: 'myzip', maxCount: 1 },
//   ]),
//   postUploadImages,
// );

// ============================ Logger =====================================
async function getAllLogFiles(dir) {
  const files = [];
  const items = await fsPromises.readdir(dir, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      const subFiles = await getAllLogFiles(fullPath);
      files.push(...subFiles);
    } else if (item.name.endsWith('.log')) {
      files.push({
        name: item.name,
        date: item.name.replace('.log', ''),
        path: fullPath,
      });
    }
  }

  return files;
}

// Endpoint untuk daftar semua file log
app.get('/logs/files', authMiddleware, async (req, res) => {
  try {
    const logDir = path.join(__dirname, 'src/middleware', 'logs');
    const logFiles = await getAllLogFiles(logDir);

    const rootFiles = [];
    const yearMap = {};

    for (const file of logFiles) {
      const relativePath = path.relative(logDir, file.path);
      const pathParts = relativePath.split(path.sep);

      if (pathParts.length === 1) {
        rootFiles.push({ name: file.name, date: file.date });
      } else if (pathParts.length === 3) {
        const [year, monthDir] = pathParts;
        if (!yearMap[year]) {
          yearMap[year] = { year, months: [] };
        }
        let monthGroup = yearMap[year].months.find((m) => m.month === monthDir);
        if (!monthGroup) {
          monthGroup = { month: monthDir, dates: [] };
          yearMap[year].months.push(monthGroup);
        }
        monthGroup.dates.push({ name: file.name, date: file.date });
      }
    }

    rootFiles.sort((a, b) => a.date.localeCompare(b.date));

    const groupedFiles = Object.values(yearMap).map((yearGroup) => {
      yearGroup.months.forEach((monthGroup) => {
        monthGroup.dates.sort((a, b) => a.date.localeCompare(b.date));
      });
      yearGroup.months.sort((a, b) => {
        const monthNumA = a.month.split('_')[0];
        const monthNumB = b.month.split('_')[0];
        return monthNumA.localeCompare(monthNumB);
      });
      return yearGroup;
    });

    groupedFiles.sort((a, b) => a.year.localeCompare(b.year));

    const finalFiles = [...groupedFiles, ...rootFiles];

    res.json({ status: true, files: finalFiles });
  } catch (err) {
    res.status(500).json({
      status: false,
      message: 'Error reading log files',
      error: err.message,
    });
  }
});

// Endpoint untuk membaca isi log berdasarkan tanggal
// app.get('/logs/:date', authMiddleware, async (req, res) => {
//   try {
//     const { date } = req.params;
//     const logDir = path.join(__dirname, 'src/middleware', 'logs');
//     const logFiles = await getAllLogFiles(logDir);
//     const logFile = logFiles.find((file) => file.date === date);

//     if (!logFile) {
//       return res.status(404).json({ status: false, message: 'Log file not found' });
//     }

//     const data = await fsPromises.readFile(logFile.path, 'utf-8');
//     const logs = data
//       .trim()
//       .split('\n')
//       .filter((line) => line)
//       .map((line) => JSON.parse(line))
//       .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)); // Urutkan dari terbaru

//     res.json({ status: true, logs });
//   } catch (err) {
//     res.status(500).json({
//       status: false,
//       message: 'Error reading log file',
//       error: err.message,
//     });
//   }
// });
app.get('/logs/:date', authMiddleware, async (req, res) => {
  try {
    const { date } = req.params;
    const logDir = path.join(__dirname, 'src/middleware', 'logs');
    const logFiles = await getAllLogFiles(logDir);
    const logFile = logFiles.find((file) => file.date === date);

    if (!logFile) {
      return res.status(404).json({ status: false, message: 'Log file not found' });
    }

    const data = await fsPromises.readFile(logFile.path, 'utf-8');
    const logs = data
      .trim()
      .split('\n')
      .filter((line) => line)
      .map((line, i) => {
        try {
          return JSON.parse(line); // log baru
        } catch {
          return line; // log lama (biarkan frontend handle)
        }
      });

    res.json({ status: true, logs });
  } catch (err) {
    res.status(500).json({
      status: false,
      message: 'Error reading log file',
      error: err.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server berhasil dijalankan di port ${PORT}`);
});
