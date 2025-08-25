const { initializeBranchConnections } = require('../../../../../config/orm');
const { getInfo } = require('../../../../../models/erp/global');
const {
  ListHKS,
  MasterHKS,
  DetailHKS,
  quTanggalHKS,
  ListRKS,
  OrderPenjualan,
  OrderPenjualanDetail,
  FakturOutstanding,
  TargetRealisasi,
  HistoryHasilKunjunganSalesman,
  SimpanHKS,
  UpdateDetailHKS,
  UpdateHKS,
  ReportHKS,
  DetailReportHKS,
} = require('../../../../../models/erp/penjualan/PerformaSalesman/HKS');
const moment = require('moment');

const getListHKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListHKS(ent, params);

    res.json({
      status: true,
      message: 'Get ListHKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailHKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Master] = await MasterHKS(ent, params);
    const [Detail] = await DetailHKS(ent, params);
    const [Tanggal] = await quTanggalHKS(ent);
    const data = {
      Master: Master[0] ?? null,
      Detail: Detail,
      Tanggal: Tanggal,
    };
    res.json({
      status: true,
      message: 'Get DetailHKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListRKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListRKS(ent, params);

    res.json({
      status: true,
      message: 'Get ListRKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getInfoDetailHKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data = [];
  try {
    const [OrderPenjualanRes] = await OrderPenjualan(ent, params);
    const OrderPenjuanalanWithDetail = await Promise.all(
      OrderPenjualanRes.map(async (item) => {
        const [OrderPenjualanDetailRes] = await OrderPenjualanDetail(ent, {
          param1: item.kode_so,
        });
        return {
          ...item,
          tanggal: item.tanggal.toString('utf8'),
          detail: OrderPenjualanDetailRes,
        };
      }),
    );
    const [FakturOutstandingRes] = await FakturOutstanding(ent, params);
    const [TargetRealisasiRes] = await TargetRealisasi(ent, params);
    data = {
      OrderPenjualan: OrderPenjuanalanWithDetail,
      FakturOutstanding: FakturOutstandingRes,
      TargetRealisasi: TargetRealisasiRes,
    };
    res.json({
      status: true,
      message: 'Get InfoDetailHKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHistoryHasilKunjunganSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HistoryHasilKunjunganSalesman(ent, params);

    res.json({
      status: true,
      message: 'Get HistoryHasilKunjunganSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanHKS = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanHKS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan HKS Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan HKS Gagal',
      error: error.message,
    });
  }
};

const postUpdateDetailHKS = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateDetailHKS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Detail HKS Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Detail HKS Gagal',
      error: error.message,
    });
  }
};

const postUpdateHKS = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateHKS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update HKS Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update HKS Gagal',
      error: error.message,
    });
  }
};

const getReportHKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ReportHKS(ent, params.param1);
    const [info] = await getInfo(ent);
    const periode = data[0]?.nama_bln || ''; //if data not found, set to empty string
    const nama_sales = data[0]?.nama_sales || ''; //if data not found, set to empty string

    res.json({
      status: true,
      message: 'Get ReportRKS Success',
      data_NamaEntitas: info[0].nama_divisi,
      data_periode: periode,
      data_namaSales: nama_sales,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const getDetailReportHKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailReportHKS(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get DetailReportRKS Success',
      data_NamaEntitas: info[0].nama_divisi,
      total: data.length,
      data_Periode:
        moment(params.param1, 'YYYY-MM-DD').format('DD MMMM YYYY') +
        ' s/d ' +
        moment(params.param2, 'YYYY-MM-DD').format('DD MMMM YYYY'),
      data: data,

    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}
module.exports = {
  getListHKS,
  getDetailHKS,
  getListRKS,
  getInfoDetailHKS,
  getHistoryHasilKunjunganSalesman,
  postSimpanHKS,
  postUpdateDetailHKS,
  postUpdateHKS,
  getReportHKS,
  getDetailReportHKS,
};
