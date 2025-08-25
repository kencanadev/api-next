const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const { getCheckData, postProses, getAkun, getPrepareData } = require('../../../../controller/erp/master/ProsesPeriodik/TutupTahun');
const router = express.Router();
router.get('/check_data', authMiddleware, getCheckData);
router.post('/proses', authMiddleware, postProses);
router.get('/akun', authMiddleware, getAkun);
router.get('/prepare_data', authMiddleware, getPrepareData);
module.exports = router;
