const { ListDataAutoGenerate } = require("../../../../models/erp/konsolidasi/LAPORANKEUANGAN");

const getListDataAutoGenerate = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDataAutoGenerate(ent, params);

    res.json({
      status: true,
      message: 'Get getListDataAutoGenerate Succes',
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
  getListDataAutoGenerate,
};
