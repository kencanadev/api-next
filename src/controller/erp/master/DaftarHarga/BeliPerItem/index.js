const { initializeBranchConnections } = require('../../../../../config/orm');
const { DaftarHargaBeliPerItem, SimpanHargaBeliPerItem } = require('../../../../../models/erp/master/DaftarHarga/BeliPerItem');

const getDaftarHargaBeliPerItem = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DaftarHargaBeliPerItem(ent, params);

    res.json({
      status: true,
      message: 'Get Daftar Harga Beli PerItem Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanHargaBeliPerItem = async (req, res) => {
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
      const resPost = await SimpanHargaBeliPerItem(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Harga Beli Per Item Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Harga Beli Per Item Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getDaftarHargaBeliPerItem,
  postSimpanHargaBeliPerItem,
};
