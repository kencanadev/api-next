const moment = require('moment');
const { getInfo } = require('../../../../../models/erp/global');
const {
  quItem,
  rpMutasiPersediaan,
  rpMutasiKlp,
  rpMPperGudang,
} = require('../../../../../models/erp/report/Laporan/LaporanPersediaan');

const reportListPersedian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quItem(ent, params);

    res.json({
      status: true,
      message: 'Get reportListPersedian Succes',
      data: data.map((item, index) => {
        return {
          ...item,
          line_num: index + 1,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const reportMutasiBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [info] = await getInfo(ent);
    if (params.param1 == 0) {
      [data] = await rpMutasiPersediaan(ent, params);
    } else if (params.param1 == 1) {
      [data] = await rpMutasiKlp(ent, params);
    } else if (params.param1 == 2) {
      [data] = await rpMPperGudang(ent, params);
    }

    res.json({
      status: true,
      message: 'Get reportListPersedian Succes',
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode:
        'Periode tgl. ' +
        moment(params.param2, 'YYYY-MM-DD').format('DD MMMM YYYY') +
        ' s/d ' +
        moment(params.param3, 'YYYY-MM-DD').format('DD MMMM YYYY'),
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
  reportListPersedian,
  reportMutasiBarang,
};
