const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  buRefreshKelompokProdukClick,
  SimpanKelompokProduk,
} = require('../../../../../models/erp/master/DaftarLainnya/KelompokProduk');

const getListKelompokProduk = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buRefreshKelompokProdukClick(ent, params);

    res.json({
      status: true,
      message: 'Get ListKelompokProduk Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanKelompokProduk = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  // throw new Error('tes simpan');

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanKelompokProduk(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Kelompok Produk Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Kelompok Produk Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListKelompokProduk,
  postSimpanKelompokProduk,
};
