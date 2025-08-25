const { analisaPiutangAR } = require('../../../../models/erp/finance/ANALISAPIUTANG');

const getAnalisaPiutangAR = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await analisaPiutangAR(ent, params);
    const modifiedData = data.map((item) => {
      const modifiedItem = {
        ...item,
        tgl_fj: item.tgl_fj.toString('utf8'),
        tgl_tempo: item.tgl_tempo.toString('utf8'),
      };
      return modifiedItem;
    });
    res.json({
      status: true,
      message: 'Get getAnalisaPiutangAR Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getAnalisaPiutangAR,
};
