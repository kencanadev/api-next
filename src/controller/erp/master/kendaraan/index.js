const { createBranchDBPools } = require('../../../../config/fasdbs');
const { ListKendaraan, SimpanKendaraan, UpdateKendaraan } = require('../../../../models/erp/master/kendaraan');

const getListKendaraan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query.params;

  try {
    const [data] = await ListKendaraan(ent, params);

    res.json({
      status: true,
      message: 'Get getListKendaraan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanKendaraan = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostSimpanKendaraan = await SimpanKendaraan(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Simpan Persediaan Berhasil',
      data: resultpostSimpanKendaraan,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Simpan Kendaraan Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};
const patchUpdateKendaraan = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostUpdateKendaraan = await UpdateKendaraan(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Update Kendaraan Berhasil',
      data: resultpostUpdateKendaraan,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Update Kendaraan Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  getListKendaraan,
  postSimpanKendaraan,
  patchUpdateKendaraan,
};
