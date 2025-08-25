const { createBranchDBPools } = require('../../../../config/fasdbs');
const {
  ListBesiKompetitor,
  getListSalesKantor,
  simpanBesiKompetitor,
  updateBesiKompetitor,
} = require('../../../../models/erp/persediaan/besiKompetitor');

const getListBesiKompetitor = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListBesiKompetitor(ent, params);

    res.json({
      status: true,
      message: 'Get getListBesiKompetitor Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListSalesKantorBSKMpt = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await getListSalesKantor(ent, params);

    res.json({
      status: true,
      message: 'Get getListSalesKantorBSKMpt Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanBesiKompetitor = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas_login;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    const entGagal = !dbEnt ? entitas : null;
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const result = await simpanBesiKompetitor(connection, body);

    await connection.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'Simpan Berhasil',
      ID_BesiKompetitor: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const patchUpdateBesiKompetitor = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas_login;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    const entGagal = !dbEnt ? entitas : null;
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const result = await updateBesiKompetitor(connection, body);

    await connection.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'Update Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  getListBesiKompetitor,
  getListSalesKantorBSKMpt,
  postSimpanBesiKompetitor,
  patchUpdateBesiKompetitor,
};
