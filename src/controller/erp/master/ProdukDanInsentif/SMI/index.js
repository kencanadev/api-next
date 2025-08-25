const { initializeBranchConnections } = require('../../../../../config/orm');
const { quJenis, quNilai, quReset, SimpanSMI } = require('../../../../../models/erp/master/ProdukDanInsentif/SMI');

const getListSMI = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quJenis') {
      [data] = await quJenis(ent, params);
    } else if (params.param1 === 'quNilai') {
      [data] = await quNilai(ent, params);
    } else if (params.param1 === 'quReset') {
      [data] = await quReset(ent, params);
    }

    res.json({
      status: true,
      message: 'Get List SMI Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanSMI = async (req, res) => {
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
      const resPost = await SimpanSMI(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Model Insentif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Model Insentif Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListSMI,
  postSimpanSMI,
};
