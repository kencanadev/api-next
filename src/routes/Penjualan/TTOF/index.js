const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getListTTOF, getListSalesman, getDaftarKeluar, postUpdateFJKeluar, postUpdateFJOpname, getCetakOpnameFaktur } = require('../../../controller/erp/penjualan/PerformaSalesman/TTOF');
const router = express.Router();

// TTOF
router.get('/list', authMiddleware, getListTTOF);
router.get('/daftar_salesman', authMiddleware, getListSalesman);
router.get('/dokumen_keluar', authMiddleware, getDaftarKeluar);
router.post('/update_fj_keluar', authMiddleware, postUpdateFJKeluar);
router.post('/update_fj_opname', authMiddleware, postUpdateFJOpname);
router.get('/cetak_opname_faktur', authMiddleware, getCetakOpnameFaktur);
module.exports = router;
