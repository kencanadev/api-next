const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  quData,
  quBank,
  SimpanBank,
  quBBLstAwal,
  quBBKumulatif,
  quTotalBB,
  quBBLstAkhir,
  quSaldoAkhir,
} = require('../../../../../models/erp/master/DaftarLainnya/Bank');

const getListBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [NamaBank] = await quData(ent, params);
    const [detailBank] = await quBank(ent, params);
    res.json({
      status: true,
      message: 'Get ListBank Succes',
      data: {
        NamaBank,
        detailBank,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanBank = async (req, res) => {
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
      const resPost = await SimpanBank(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Bank Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Bank Gagal',
      error: error.message,
    });
  }
};
const getUpdateInformasiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quSaldoAkhir') {
      [data] = await quSaldoAkhir(ent, params);
    } else if (params.param1 === 'quBBLstAwal') {
      [data] = await quBBLstAwal(ent, params);
    } else if (params.param1 === 'quBBKumulatif') {
      [data] = await quBBKumulatif(ent, params);
    } else if (params.param1 === 'quTotalBB') {
      [data] = await quTotalBB(ent, params);
    } else if (params.param1 === 'quBBLstAkhir') {
      [data] = await quBBLstAkhir(ent, params);
    }

    res.json({
      status: true,
      message: 'Get UpdateInformasiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListBank,
  postSimpanBank,
  getUpdateInformasiBank,
};
