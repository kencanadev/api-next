const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { postProsesUangSaku, getListEntitas } = require('../../../controller/erp/penjualan/PerformaSalesman/KUS');
router.post('/proses_uang_saku', authMiddleware, postProsesUangSaku);
router.get('/list_entitas', authMiddleware, getListEntitas);
module.exports = router;
