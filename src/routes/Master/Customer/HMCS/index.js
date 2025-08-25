const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../../middleware/verifyToken');
const { getListHistoryMembershipCustomer, getWilayah } = require('../../../../controller/erp/master/Customer/HMCS');
router.get('/', authMiddleware, getListHistoryMembershipCustomer);
router.get('/wilayah', authMiddleware, getWilayah)
module.exports = router;
