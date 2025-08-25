const { initializeBranchConnections } = require('../../../../../config/orm');
const { quSet, quParam1, SimpanSPI } = require('../../../../../models/erp/master/ProdukDanInsentif/SPI');

const getListSPI = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quSet') {
      [data] = await quSet(ent, params);
    } else if (params.param1 === 'PARAM1') {
      [data] = await quParam1(ent, params);
    }

    res.json({
      status: true,
      message: 'Get List SPI Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanSPI = async (req, res) => {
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
      const resPost = await SimpanSPI(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Pendapatan Insentif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Pendapatan Insentif Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListSPI,
  postSimpanSPI,
};
