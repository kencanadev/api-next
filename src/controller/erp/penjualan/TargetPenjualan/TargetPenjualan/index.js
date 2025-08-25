const { initializeBranchConnections } = require("../../../../../config/orm");
const { ListTargetPenjualan, ViewDataTargetPenjualan, HistoriApprovalTarget, KunciRakerTargetPenjualan } = require("../../../../../models/erp/penjualan/TargetPenjualan/TargetPenjualan");

const getTargetPenjualan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ListTargetPenjualan(ent, params);
    res.json({
      status: true,
      message: "Get List Target Penjualan Succes",
      data: data,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get List Target Penjualan gagal karena waktu proses terlalu lama'
        : 'Get List Target Penjualan Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
}

const getViewDataTargetPenjualan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ViewDataTargetPenjualan(ent, params);
    res.json({
      status: true,
      message: "Get List Target Penjualan Succes",
      data: data,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get List Target Penjualan gagal karena waktu proses terlalu lama'
        : 'Get List Target Penjualan Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
}

const getHistoryApprovalTarget = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await HistoriApprovalTarget(ent, params);
    res.json({
      status: true,
      message: "Get List Target Penjualan Succes",
      data: data,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get List Target Penjualan gagal karena waktu proses terlalu lama'
        : 'Get List Target Penjualan Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
}

const postKunciRakerTargetPenjualan = async (req, res) => {
  const { body } = req;
  const ent = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    const result = await dbEnt.transaction(async (t) => {
      const resPost = await KunciRakerTargetPenjualan(body, dbEnt, t);
      return resPost;
    });

    res.status(200).json({
      status: true,
      message: "Ubah Status Kunci Raker Target Penjualan Berhasil",
    });

  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Kunci Raker Target Penjualan gagal karena waktu proses terlalu lama'
        : 'Kunci Raker Target Penjualan Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
}

module.exports = { 
  getTargetPenjualan,
  getViewDataTargetPenjualan,
  getHistoryApprovalTarget,
  postKunciRakerTargetPenjualan
};