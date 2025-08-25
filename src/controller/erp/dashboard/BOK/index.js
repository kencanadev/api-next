const { createBranchDBPools } = require('../../../../config/fasdbs');
const {
  ListBOK,
  SimpanBOKDashboard,
  ListJenisServisBOK,
  SimpanJenisServisBOK,
  UpdateBOKDashboard,DialogKendaraanBOK,
  AnalisaBOK
} = require('../../../../models/erp/dashboard/BOK');

const getListBOKDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListBOK(ent, params);

    res.json({
      status: true,
      message: 'Get getListBOKDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanBOKDashboard = async (req, res) => {
  let connection;
  const { body } = req;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[body.entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostSimpanBOKDashboard = await SimpanBOKDashboard(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Simpan BOK Berhasil',
      data: resultpostSimpanBOKDashboard,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Simpan BOK Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};
const postSimpanJenisServisBOK = async (req, res) => {
  let connection;
  const { body } = req;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[body.entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostSimpanJenisServisBOK = await SimpanJenisServisBOK(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Simpan Jenis Servis Berhasil',
      data: resultpostSimpanJenisServisBOK,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Simpan Jenis Servis Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};
const getListJenisServisBOK = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListJenisServisBOK(ent, params);
    res.json({
      status: true,
      message: 'Get getListJenisServisBOK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdateBOKDashboard = async (req, res) => {
  let connection;
  const { body } = req;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[body.entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpatchUpdateBOKDashboard = await UpdateBOKDashboard(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Ubah BOK Berhasil',
      data: resultpatchUpdateBOKDashboard,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Ubah BOK Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};

const getDialogKendaraanBOK = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query.params;

  try {
    const [data] = await DialogKendaraanBOK(ent, params);

    res.json({
      status: true,
      message: 'Get getDialogKendaraanBOK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getAnalisaBOK = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaBOK(ent, params);
    const modifiedData = data.map((item) => ({
      ...item,
      tgl: item.tgl.toString('utf8'),
    }));
    res.json({
      status: true,
      message: 'Get getAnalisaBOK Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListBOKDashboard,
  postSimpanBOKDashboard,
  getListJenisServisBOK,
  postSimpanJenisServisBOK,
  patchUpdateBOKDashboard,
  getDialogKendaraanBOK,
  getAnalisaBOK
};
