const {quPoBreakOut} = require('../../../../../models/erp/konsolidasi/po_outstanding/breakdown_po/index')

const getListPoBreakOut = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    const newData = await quPoBreakOut(ent, params);
      data = newData;
    res.json({
      status: true,
      message: 'Get Po Breakout Konsolidasi Succes',
      data: data ?? [],
    });
  } catch (error) {
    console.log('error',error);
    
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getListPoBreakOut,
};
