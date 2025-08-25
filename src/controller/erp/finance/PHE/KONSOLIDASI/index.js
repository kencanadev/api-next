const {
  ListPHEKonsolidasi,
  ListRPEKonsolidasi,
  CekNoInvPHEKonsolidasi,
} = require('../../../../../models/erp/finance/PHE/konsolidasi');

const getListPHEKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.tab == 0) {
      [data] = await ListRPEKonsolidasi(ent, params);
    } else {
      [data] = await ListPHEKonsolidasi(ent, params);
    }
    res.json({
      status: true,
      message: 'Get ListPHEKonsolidasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekNoInvPHEKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CekNoInvPHEKonsolidasi(ent, params);

    res.json({
      status: true,
      message: 'Get CekNoInvPHEKonsolidasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getListPHEKonsolidasi, CekNoInvPHEKonsolidasi, getCekNoInvPHEKonsolidasi };
