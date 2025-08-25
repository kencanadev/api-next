const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/verifyToken');
const { getInfo } = require('../controller/erp/global');
const { postInfo } = require('../controller/erp/sistem/informasiPerusahaan');
const { getSettingApplication } = require('../controller/erp/sistem/settingAplikasi');
const { getAdministrasiPengguna, postTambahAdministrasiPengguna } = require('../controller/erp/sistem/administrasiPengguna');
// Menu Informasi Perusahaan
router.get('/informasi_perusahaan', authMiddleware, getInfo);
router.post('/update_informasi_perusahaan', authMiddleware, postInfo);

// Menu Setting Aplikasi
router.get('/setting_aplikasi', authMiddleware, getSettingApplication);

// User Management
router.get('/list_administrasi_pengguna', authMiddleware, getAdministrasiPengguna);
router.post('/tambah_administrasi_pengguna', authMiddleware, postTambahAdministrasiPengguna);


module.exports = router;