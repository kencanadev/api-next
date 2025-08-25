const financeLainModel = require('../../../../models/erp/finance/lain_lain/index');

const getListHistoryJurnalTransaksi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await financeLainModel.getListHistoryJurnalTransaksi(ent, params);

    res.json({
      status: true,
      message: 'Get getListHistoryJurnalTransaksi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getListHistoryJurnalTransaksi };
