const { initializeBranchConnections } = require('../../../../../config/orm');
const { HargaEkspedisi, SimpanHargaEkspedisi } = require('../../../../../models/erp/master/DaftarHarga/HargaEkspedisi');

const getHargaEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HargaEkspedisi(ent, params);

    res.json({
      status: true,
      message: 'Get Harga Ekspedisi Succes',
      data: data.map((item, index) => {
        return {
          ...item,
          id: index + 1,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanHargaEkspedisi = async (req, res) => {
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
      const resPost = await SimpanHargaEkspedisi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Ekspedisi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Ekspedisi Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getHargaEkspedisi,
  postSimpanHargaEkspedisi,
};
