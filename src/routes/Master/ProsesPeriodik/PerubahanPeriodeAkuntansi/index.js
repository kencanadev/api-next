const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const { postProses } = require('../../../../controller/erp/master/ProsesPeriodik/PerubahanPeriodeAkuntansi');
const router = express.Router();
router.post('/proses', authMiddleware, postProses);
module.exports = router;
