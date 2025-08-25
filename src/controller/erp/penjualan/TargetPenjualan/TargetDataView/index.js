const { ListTargetDataViewPenjualan } = require("../../../../../models/erp/penjualan/TargetPenjualan/TargetDataView");

const getListTargetDataViewPenjualan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTargetDataViewPenjualan(ent, params);

    res.json({
      status: true,
      message: 'Get getListTargetDataViewPenjualan Succes',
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
  getListTargetDataViewPenjualan,
};