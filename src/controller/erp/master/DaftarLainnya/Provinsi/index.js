const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListProvinsi, ListKota, SimpanProvinsiKota } = require('../../../../../models/erp/master/DaftarLainnya/Provinsi');

const getListProvinsi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Provinsi] = await ListProvinsi(ent, params);
    const [Kota] = await ListKota(ent, params);

    res.json({
      status: true,
      message: 'Get ListProvinsi Succes',
      data: {
        Provinsi,
        Kota,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanProvinsiKota = async (req, res) => {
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
      const resPost = await SimpanProvinsiKota(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Provinsi Kota Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Provinsi Kota Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListProvinsi,
  postSimpanProvinsiKota,
};
