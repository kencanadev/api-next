const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListKategori, SimpanKategori, UpdateKategoriSemuaEntitas } = require('../../../../../models/erp/master/DaftarLainnya/Kategori');

const getListKategori = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListKategori(ent, params);

    res.json({
      status: true,
      message: 'Get ListKategori Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanKategori = async (req, res) => {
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
      const resPost = await SimpanKategori(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Kategori Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Kategori Gagal',
      error: error.message,
    });
  }
};

const postUpdateKategoriSemuaEntitas = async (req, res) => {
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
      const resPost = await UpdateKategoriSemuaEntitas(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Semua Entitas Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Semua Entitas Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListKategori,
  postSimpanKategori,
  postUpdateKategoriSemuaEntitas,
};
