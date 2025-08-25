const PerfomaSalesmanRoutes = require('./PerformaSalesman/index');
const RencanaKunjunganSalesmanRoutes = require('./RKS/index');
const HasilKunjunganSalesmanRoutes = require('./HKS/index');
const TandaTerimaDanOpnameFaktur = require('./TTOF/index');
const HasilKunjunganOMSPV = require('./HKO/index');
const ApprovalKomisiSalesmanRoutes = require('./AKS/index');
const MonitorRKS = require('./MonitorRKS/index');
const KUSRoutes = require('./KUS/index');
const USRoutes = require('./US/index');
const MPPRoutes = require('./MPP/index');
const TargetPenjualanRoutes = require('./TargetPenjualan/index');

const express = require('express');
const router = express.Router();

router.use('/performa-salesman', PerfomaSalesmanRoutes);
router.use('/rks', RencanaKunjunganSalesmanRoutes);
router.use('/hks', HasilKunjunganSalesmanRoutes);
router.use('/ttof', TandaTerimaDanOpnameFaktur);
router.use('/hko', HasilKunjunganOMSPV);
router.use('/monitor-rks-hks', MonitorRKS);
router.use('/approval-komisi-salesman', ApprovalKomisiSalesmanRoutes);
router.use('/konsolidasi_uang_saku', KUSRoutes);
router.use('/uang_saku', USRoutes);
router.use('/mpp', MPPRoutes);
router.use('/target-penjualan', TargetPenjualanRoutes);
module.exports = router;
