const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListKasOpname, SimpanKasOpname,DetailKasOpname, UpdateKasOpname } = require('../../../../../models/erp/finance/lain_lain/KASOP');

const getListKasOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListKasOpname(ent, params);

    res.json({
      status: true,
      message: 'Get getListKasOpname Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanKasOpname = async (req, res) => {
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
      const resPost = await SimpanKasOpname(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Kas Opname Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Kas Opname Gagal',
      error: error.message,
    });
  }
};
const patchUpdateKasOpname = async (req, res) => {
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
      const resPost = await UpdateKasOpname(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Kas Opname Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Kas Opname Gagal',
      error: error.message,
    });
  }
};

const getDetailKasOpname= async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;

    try {
        const [data] = await DetailKasOpname(ent, params);

        res.json({
            status: true,
            message: "Get getDetailKasOpname Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
  getListKasOpname,
  postSimpanKasOpname,
  getDetailKasOpname,
  patchUpdateKasOpname
};
