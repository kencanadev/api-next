const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const { getListHistory, getSalesman, postPembatalanPeralihan } = require('../../../../controller/erp/master/Customer/HPSC');
const router = express.Router();

router.get('/', authMiddleware, getListHistory);
router.get('/salesman', authMiddleware, getSalesman);
router.post('/pembatalan_peralihan', authMiddleware, postPembatalanPeralihan);
module.exports = router;
