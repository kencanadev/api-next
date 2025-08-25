const { initializeBranchConnections } = require('../../../../../config/orm');
const { quKategori } = require('../../../../../models/erp/dashboard/STDHARGAJUAL/SHMS');

const postStrukturMarginHargaStandar = async (req, res) => {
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
      const resPost = await quKategori(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: `${
        body.request === 'GET'
          ? 'Ambil Data '
          : body.request === 'POST'
          ? 'Simpan'
          : body.request === 'PATCH'
          ? 'Update'
          : ''
      } Data Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${
        body.request === 'GET'
          ? 'Ambil Data '
          : body.request === 'POST'
          ? 'Simpan'
          : body.request === 'PATCH'
          ? 'Update'
          : ''
      } Data Gagal`,
      error: error.message,
    });
  }
};
module.exports = {
  postStrukturMarginHargaStandar,
};
