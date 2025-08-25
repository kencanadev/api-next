const { AnalisaHutangAP } = require('../../../../models/erp/finance/ANALISAHUTANGAP');

const getAnalisaHutangAP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaHutangAP(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fb: item.tgl_fb.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get getAnalisaHutangAP Succes',
      count: data.length,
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
  getAnalisaHutangAP,
};
