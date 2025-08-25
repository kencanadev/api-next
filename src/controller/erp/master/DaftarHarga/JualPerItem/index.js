const { initializeBranchConnections } = require('../../../../../config/orm');
const { HargaJualPerItem, SimpanHargaJualPerItem } = require('../../../../../models/erp/master/DaftarHarga/JualPerItem');

const getHargaJualPerItem = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HargaJualPerItem(ent, params);

    res.json({
      status: true,
      message: 'Get Harga Jual Per Item Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanHargaJualPerItem = async (req, res) => {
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
      const resPost = await SimpanHargaJualPerItem(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Harga Jual Per Item Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Harga Jual Per Item Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getHargaJualPerItem,
  postSimpanHargaJualPerItem,
};
