const { getInfo } = require('../../../../../models/erp/global');
const {
  HutangSQL,
  quSupp,
  quAgHtgDagang,
  quAgHtgBG,
  quAgHTGGabung,
  quAgHtgDagangDetail,
  quAgHtgBGDetail,
  quAgHtgGabungDetail,
  quPengakuanHutang,
} = require('../../../../../models/erp/report/Laporan/HUDS');
const moment = require('moment');
const getLaporanHutangUsaha = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let periode =
    params.param1 == 0
      ? `Periode tgl. ${moment(params.param2).format('DD MMMM YYYY')} s/d ${moment(params.param3).format(
          'DD MMMM YYYY',
        )}`
      : `Sampai Dengan tgl. ${moment(params.param3).format('DD MMMM YYYY')}`;
  const supplierCount = {};
  try {
    const [data] = await HutangSQL(ent, params);
    const [info] = await getInfo(ent);
    const dataWithLineNum = data.map((item) => {
      if (!supplierCount[item.kode_supp]) {
        supplierCount[item.kode_supp] = 1;
      } else {
        supplierCount[item.kode_supp]++;
      }

      return {
        ...item,
        line_num: supplierCount[item.kode_supp],
      };
    });
    res.json({
      status: true,
      message: 'Get getLaporanHutangUsaha Succes',
      periode: periode,
      data_NamaEntitas: info[0]?.nama_divisi,
      data_NamaRelasi: data[0]?.nama_relasi,
      data_NoSupp: data[0]?.no_supp,
      data: dataWithLineNum,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDaftarSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quSupp(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanDaftarSupplier Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanRekapitulasiByUmurSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHtgDagang(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanRekapitulasiByUmurSupplier Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanRekapitulasiByUmurWarkat = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHtgBG(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanRekapitulasiByUmurWarkat Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanRekapitulasiByUmurSupplierWarkat = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHTGGabung(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanRekapitulasiByUmurSupplierWarkat Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailHutangSupplierByUmur = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHtgDagangDetail(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanRekapitulasiByUmurSupplierWarkat Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data_NamaRelasi: data[0].nama_relasi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailHutangWarkatByUmur = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHtgBGDetail(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanRekapitulasiByUmurSupplierWarkat Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data_NamaRelasi: data[0]?.nama_relasi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailHutangSupplierWarkatByUmur = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quAgHtgGabungDetail(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get DetailHutangSupplierWarkatByUmur Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data_NamaRelasi: data[0].nama_relasi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDaftarPengakuanHutangSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quPengakuanHutang(ent, params);
    const [info] = await getInfo(ent);
    const supplierCount = {};

    const dataWithLineNum = data.map((item) => {
      if (!supplierCount[item.no_supp]) {
        supplierCount[item.no_supp] = 1;
      } else {
        supplierCount[item.no_supp]++;
      }

      return {
        ...item,
        line_num: supplierCount[item.no_supp],
      };
    });
    res.json({
      status: true,
      message: 'Get LaporanDaftarPengakuanHutangSupplier Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaRelasi: data[0].relasi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
        'DD MMMM YYYY',
      )}`,
      data: dataWithLineNum,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getLaporanHutangUsaha,
  getLaporanDaftarSupplier,
  getLaporanRekapitulasiByUmurSupplier,
  getLaporanRekapitulasiByUmurWarkat,
  getLaporanRekapitulasiByUmurSupplierWarkat,
  getDetailHutangSupplierByUmur,
  getDetailHutangWarkatByUmur,
  getDetailHutangSupplierWarkatByUmur,
  getLaporanDaftarPengakuanHutangSupplier,
};
