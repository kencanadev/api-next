const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getDataReOrderPoint } = require('../../../controller/erp/konsolidasi/ReOrderPoint');
const router = express.Router();

router.get('/generate_data', authMiddleware, getDataReOrderPoint);
module.exports = router;
