const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListTargetDistribusi,
  quMasterDistribusi,
  quDetailDistribusi,
  SimpanTargetDistribusi,
  UpdateDistribusi,
} = require('../../../../../models/erp/master/ProdukDanInsentif/STD');

const getListTargetDistribusi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTargetDistribusi(ent, params);

    res.json({
      status: true,
      message: 'Get List Target Distribusi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};


const getDetailDistribusi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await quMasterDistribusi(ent, params);
    const [detail] = await quDetailDistribusi(ent, params);

    res.json({
      status: true,
      message: 'Get List Target Distribusi Succes',
      data: {
        master: master,
        detail: detail,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanDistribusi = async (req, res) => {
  const body = req.body;
  const ent = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanTargetDistribusi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Create Target Distribusi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Create Target Distribusi Gagal',
      error: error.message,
    });
  }
};
const patchUpdateDistribusi = async (req, res) => {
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
      const resPost = await UpdateDistribusi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Target Distribusi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Target Distribusi Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListTargetDistribusi,
  getDetailDistribusi,
  postSimpanDistribusi,
  patchUpdateDistribusi,
};
