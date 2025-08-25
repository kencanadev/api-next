const { initializeBranchConnections } = require('../../../config/orm');
const { AdministrasiPengguna, TambahAdministrasiPengguna } = require('../../../models/erp/sistem/AdministrasiPengguna/administrasiPengguna');

const getAdministrasiPengguna = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AdministrasiPengguna(ent, params);

    res.json({
      status: true,
      message: 'Get AdministrasiPengguna Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postTambahAdministrasiPengguna = async (req, res) => {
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
      const resPost = await TambahAdministrasiPengguna(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Administrasi Pengguna Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Administrasi Pengguna Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getAdministrasiPengguna,
  postTambahAdministrasiPengguna,
};
