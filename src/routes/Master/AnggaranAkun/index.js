const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getDataPendukung, postProsesData } = require('../../../controller/erp/master/AnggaranAkun');
const router = express.Router();
router.get('/data', authMiddleware, getDataPendukung);
router.post('/proses_data', authMiddleware, postProsesData);
module.exports = router;
