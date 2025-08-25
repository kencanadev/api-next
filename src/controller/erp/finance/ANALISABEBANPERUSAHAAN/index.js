const { AnalisBeban } = require('../../../../models/erp/finance/ANALISABEBAN');

const getAnalisaBebanPerusahaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisBeban(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl: item.tgl.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get AnalisaBebanPerusahaan Succes',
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
  getAnalisaBebanPerusahaan,
};
