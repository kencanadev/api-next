const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getDivisiPenjualan, postSimpanDivisiPenjualan } = require('../../../controller/erp/master/DaftarDivisiPenjualan');

router.get('/list_divisi_penjualan', authMiddleware, getDivisiPenjualan);
router.post('/simpan_divisi_penjualan', authMiddleware, postSimpanDivisiPenjualan);
module.exports = router;