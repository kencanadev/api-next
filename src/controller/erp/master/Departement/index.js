const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListDepartement,
  DetailDepartement,
  SimpanDepartement,
  UpdateDepartement,
  DeleteDepartement,
} = require('../../../../models/erp/master/Departement');

const getListDepartement = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDepartement(ent, params);

    res.json({
      status: true,
      message: 'Get ListDepartement Sukses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailDepartement = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await DetailDepartement(ent, params.param1);

    res.json({
      status: true,
      message: 'Get DetailDepartement Sukses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanDepartement = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanDepartement(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Create Departement Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Create Departement Gagal',
      error: error.message,
    });
  }
};

const patchUpdateDepartement = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateDepartement(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Departement Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Departement Gagal',
      error: error.message,
    });
  }
};
const postDeleteDepartement = async (req, res) => {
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
      const resPost = await DeleteDepartement(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Delete Departemen Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Delete Departemen Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListDepartement,
  getDetailDepartement,
  postSimpanDepartement,
  patchUpdateDepartement,
  postDeleteDepartement,
};
