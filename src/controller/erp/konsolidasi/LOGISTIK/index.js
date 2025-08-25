const {
  ListPengirimanBarangPabrikDanTonase,
  quTransit,
  quCustomer,
  quTTB,
  quKPI,
  quInOut,
} = require('../../../../models/erp/konsolidasi/LOGISTIK');
const getInfoGudangKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'TRANSIT') {
      [data] = await quTransit(ent, params);
    } else if (params.param1 === 'CUSTOMER') {
      [data] = await quCustomer(ent, params);
    } else if (params.param1 === 'TTB') {
      [data] = await quTTB(ent, params);
    }

    res.json({
      status: true,
      message: 'Get InfoGudangKonsolidasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPengirimanBarangPabrikDanTonase = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPengirimanBarangPabrikDanTonase(ent, params);

    res.json({
      status: true,
      message: 'Get ListPengirimanBarangPabrikDanTonase Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListKonsolidasiHitungRencek = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    const [vtKPI] = await quKPI(ent, params);
    const [vtInOut] = await quInOut(ent, params);

    data = {
      vtKPI: vtKPI,
      vtInOut: vtInOut,
    }
    res.json({
      status: true,
      message: 'Get ListPengirimanBarangPabrikDanTonase Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getListPengirimanBarangPabrikDanTonase,
  getInfoGudangKonsolidasi,
  getListKonsolidasiHitungRencek,
};
