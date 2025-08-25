const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getEntitasBank, getListBankSemuaEntitas } = require('../../../controller/erp/master/DaftarBankSemuaEntitas');

router.get('/list_entitas_bank', authMiddleware, getEntitasBank);
router.get('/list_bank', authMiddleware, getListBankSemuaEntitas);
module.exports = router;