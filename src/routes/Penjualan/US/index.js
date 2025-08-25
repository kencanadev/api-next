const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getVariable, getListUangSaku, getPrepareData } = require('../../../controller/erp/penjualan/PerformaSalesman/US');

router.get('/variabel', authMiddleware, getVariable);
router.get('/list', authMiddleware, getListUangSaku);
router.get('/prepare_data', authMiddleware, getPrepareData);
module.exports = router;
