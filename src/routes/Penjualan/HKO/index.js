const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getListHKO, getDetailHKO, patchUpdateHKO, patchUpdateDetailHKO, postHapusDetailHKO } = require('../../../controller/erp/penjualan/PerformaSalesman/HKO');
const router = express.Router();

// HKO
router.get('/list_hko', authMiddleware, getListHKO);
router.get('/detail_hko', authMiddleware, getDetailHKO);
router.patch('/update_hko', authMiddleware, patchUpdateHKO);
router.patch('/update_detail_hko', authMiddleware, patchUpdateDetailHKO);
router.post('/hapus_detail_hko', authMiddleware, postHapusDetailHKO);
module.exports = router;
