const { ListAnalisaMutasiPersediaan } = require("../../../../models/erp/persediaan/AnalisaMutasiPersediaan");

const getListAnalisaMutasiPersediaan = async (req, res) => {
   const ent = req.query.entitas;
   const params = req.query;
   try {
    const [data] = await ListAnalisaMutasiPersediaan(ent, params);

    res.json({
      status: true,
      message: 'Get getListAnalisaMutasiPersediaan Success',
      data: data,
    });
   } catch (error) {
    return res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
   }
}

module.exports = { 
    getListAnalisaMutasiPersediaan,
 };