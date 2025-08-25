const { initializeBranchConnections } = require("../../../config/orm");
const { Info } = require("../../../models/erp/sistem/informasiPerusahaan");

const postInfo = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await Info(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Informasi Perusahaan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Informasi Perusahaan Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  postInfo,
};
