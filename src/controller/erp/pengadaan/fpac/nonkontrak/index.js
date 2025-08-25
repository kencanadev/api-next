const { createBranchDBPools } = require('../../../../../config/fasdbs');
const { exportPusat, exportCabangBeli } = require('../../../../../models/erp/pengadaan/fpac');
const {
  ListFPACNonKontrak,
  ListFJFPAC,
  ListDetailFJFPAC,
  DataEntitasPembeli,
} = require('../../../../../models/erp/pengadaan/fpac/nonkontrak/index');
const getListFPACNonKontrak = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListFPACNonKontrak(ent, params);

    res.json({
      status: true,
      message: 'Get getListFPACNonKontrak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListFJFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListFJFPAC(ent, params);

    res.json({
      status: true,
      message: 'Get getListFJFPAC Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailFJFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDetailFJFPAC(ent, params);

    res.json({
      status: true,
      message: 'Get ListDetailFJFPAC Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDataEntitasPembeli = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DataEntitasPembeli(ent, params);

    res.json({
      status: true,
      message: 'Get getDataEntitasPembeli Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postApprovalFPACNonKontrak = async (req, res) => {
  let connectionPusat;
  let connectionPembeli;
  const { body } = req;
  let entitasPusat = body.entitas_pusat;
  let entitasPembeli = body.entitas_pembeli;
  try {
    const dbPools = await createBranchDBPools();
    const dbEntPembeli = dbPools.pools[entitasPembeli];
    const dbEntPusat = dbPools.pools[entitasPusat];
    const entGagal = !dbEntPembeli
      ? entitasPembeli
      : !dbEntPusat
      ? entitasPusat
      : null;
    if (!dbEntPusat || !dbEntPembeli) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connectionPembeli = await dbEntPembeli.getConnection();
    connectionPusat = await dbEntPusat.getConnection();
    await connectionPembeli.query('START TRANSACTION');
    await connectionPusat.query('START TRANSACTION');
    //   ExportPusat
    const resultPusat = await exportPusat(body, connectionPusat);
    //   Export Cabang Beli
    const resultBeli = await exportCabangBeli(body, connectionPembeli);

    await connectionPembeli.query('COMMIT');
    await connectionPusat.query('COMMIT');
    // Mengirimkan response sukses

    const data = {
      pusat: resultPusat,
      cabangBeli: resultBeli,
    };
    res.status(200).json({
      status: true,
      message: 'Approval FPAC Non Kontrak Berhasil',
      data: data,
    });
  } catch (error) {
    if (connectionPusat || connectionPembeli) {
      await connectionPembeli.rollback();
      await connectionPusat.rollback();
    }
    console.error(error.message);
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Approval FPAC Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connectionPusat || connectionPembeli) {
      connectionPembeli.release();
      connectionPusat.release();
    }
  }
};
module.exports = {
  getListFPACNonKontrak,
  getListFJFPAC,
  getListDetailFJFPAC,
  getDataEntitasPembeli,
  postApprovalFPACNonKontrak
};
