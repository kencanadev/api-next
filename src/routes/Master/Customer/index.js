const express = require('express');
const router = express.Router();
const historyPeralihanCustomerRoutes = require('./HPSC/index');
const historyMembershipCustomerRoutes = require('./HMCS/index');
const pengajuanAktivasiDanOpenBlacklist = require('./PAOBL/index');
router.use('/history-peralihan', historyPeralihanCustomerRoutes);
router.use('/history-membership-customer', historyMembershipCustomerRoutes);
router.use('/pengajuan_aktivasi_dan_open_blacklist', pengajuanAktivasiDanOpenBlacklist);
module.exports = router;
