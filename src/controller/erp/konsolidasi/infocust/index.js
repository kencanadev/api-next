const infoCustModel = require('../../../../models/erp/konsolidasi/infocust/index');

const getListInfoCust = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await infoCustModel.getListInfoCust(ent, params);

    res.json({
      status: true,
      message: 'Get getListInfoCust Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getListInfoCust };
