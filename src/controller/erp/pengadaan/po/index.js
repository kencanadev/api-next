const poModels = require('../../../../models/erp/pengadaan/po/index');
const globalModels = require('../../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');
const momentTgl = require('moment');

const { dbPoolSales } = require('../../../../../src/config/database');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

// const dbPools = {
//     99999: dbPool999,
//     911: xdbPool911,
//     100: dbPool100,
//     102: dbPool102,
//     114: dbPool114,
//     103: dbPool103,
//     104: dbPool104,
//     105: dbPool105,
//     106: dbPool106,
//     107: dbPool107,
//     109: dbPool109,
//     110: dbPool110,
//     111: dbPool111,
//     112: dbPool112,
//     113: dbPool113,
//     116: dbPool116,
//     118: dbPool118,
//     119: dbPool119,
//     120: dbPool120,
//     121: dbPool121,
//     122: dbPool122,
//     300: dbPool300,
//     302: dbPool302,
//     303: dbPool303,
//     800: dbPool800,
//     898: dbPool898,
//     999: dbPool999,
//     201: dbPool201,
// };

const getListPO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;
  const param9 = req.query.param9;
  const param10 = req.query.param10;
  const param11 = req.query.param11;
  const param12 = req.query.param12;
  const param13 = req.query.param13;
  const param14 = req.query.param14;
  const param15 = req.query.param15;
  const param16 = req.query.param16;
  const param17 = req.query.param17;
  const param18 = req.query.param18;
  const param19 = req.query.param19;
  const param20 = req.query.param20;
  const param21 = req.query.param21;

  try {
    const [data] = await poModels.getListPO(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
      param9,
      param10,
      param11,
      param12,
      param13,
      param14,
      param15,
      param16,
      param17,
      param18,
      param19,
      param20,
      param21,
    );

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_sp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate4 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate5 = moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate6 =
        item.tgl_sjpabrik !== null ? moment(item.tgl_sjpabrik).format('YYYY-MM-DD HH:mm:ss') : item.tgl_sjpabrik;
      const formattedDate7 =
        item.tgl_sjfax !== null ? moment(item.tgl_sjfax).format('YYYY-MM-DD HH:mm:ss') : item.tgl_sjfax;
      return {
        ...item,
        tgl_sp: formattedDate,
        tgl_berlaku: formattedDate2,
        tgl_kirim: formattedDate3,
        tgl_update: formattedDate4,
        tgl_approval: formattedDate5,
        tgl_sjpabrik: formattedDate6,
        tgl_sjfax: formattedDate7,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPO Success',
      tgl_kahir: moment().endOf('month').format('YYYY-MM-DD'),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPOFilter = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;
  const param9 = req.query.param9;
  const param10 = req.query.param10;
  const param11 = req.query.param11;
  const param12 = req.query.param12;
  const param13 = req.query.param13;
  const param14 = req.query.param14;
  const param15 = req.query.param15;
  const param16 = req.query.param16;
  const param17 = req.query.param17;
  const param18 = req.query.param18;
  const param19 = req.query.param19;
  const param20 = req.query.param20;
  const param21 = req.query.param21;
  const param22 = req.query.param22;

  try {
    const [data] = await poModels.getListPOFilter(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
      param9,
      param10,
      param11,
      param12,
      param13,
      param14,
      param15,
      param16,
      param17,
      param18,
      param19,
      param20,
      param21,
      param22,
    );

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_sp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate4 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate5 = moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate6 =
        item.tgl_sjpabrik !== null ? moment(item.tgl_sjpabrik).format('YYYY-MM-DD HH:mm:ss') : item.tgl_sjpabrik;
      const formattedDate7 =
        item.tgl_sjfax !== null ? moment(item.tgl_sjfax).format('YYYY-MM-DD HH:mm:ss') : item.tgl_sjfax;
      return {
        ...item,
        tgl_sp: formattedDate,
        tgl_berlaku: formattedDate2,
        tgl_kirim: formattedDate3,
        tgl_update: formattedDate4,
        tgl_approval: formattedDate5,
        tgl_sjpabrik: formattedDate6,
        tgl_sjfax: formattedDate7,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPO Success',
      tgl_kahir: moment().endOf('month').format('YYYY-MM-DD'),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPOHeader = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await poModels.getListPOHeader(ent, param1);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_sp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate4 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate5 = moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_sp: formattedDate,
        tgl_berlaku: formattedDate2,
        tgl_kirim: formattedDate3,
        tgl_update: formattedDate4,
        tgl_approval: formattedDate5,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPOHeader Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListMTermin = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await poModels.getListMTermin(ent);
    res.json({
      status: true,
      message: 'Get getListMTermin Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListMAreaBeli = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await poModels.getListMAreaBeli(ent);
    res.json({
      status: true,
      message: 'Get getListMAreaBeli Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListMSupplier = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await poModels.getListMSupplier(ent);
    res.json({
      status: true,
      message: 'Get getListMSupplier Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListMSupplierFilter = async (req, res) => {
  const ent = req.query.entitas;
  const kelas = req.query.param1;
  try {
    const [data] = await poModels.getListMSupplierFilter(ent, kelas);
    res.json({
      status: true,
      message: 'Get getListMSupplierFilter Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const get_DlgDetailPO = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await poModels.get_DlgDetailPO(param.entitas, param.where);

    res.json({
      status: true,
      message: 'Get get_DlgDetailPO success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getMGrup = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await poModels.getMGrup(ent);
    res.json({
      status: true,
      message: 'Get getMGrup Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMPpnAtasNama = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await poModels.getMPpnAtasNama(ent);
    res.json({
      status: true,
      message: 'Get getMPpnAtasNama Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDaftarPp = async (req, res) => {
  // const ent = req.query.entitas;
  // const tgl = req.query.tgl;
  try {
    const param = JSON.parse(atob(req.query.cmd));
    const [data] = await poModels.getListDaftarPp(param.entitas, param.where);
    res.json({
      status: true,
      message: 'Get getListDaftarPp Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDaftarPpFilter = async (req, res) => {
  // const ent = req.query.entitas;
  // const tgl = req.query.tgl;
  try {
    // const param = JSON.parse(atob(req.query.cmd));
    const [data] = await poModels.getListDaftarPpFilter(
      req.query.entitas,
      req.query.produksi,
      req.query.tgl,
      req.query.tipe,
    );
    res.json({
      status: true,
      message: 'Get getListDaftarPpFilter Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDlgDetailPp = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await poModels.getDlgDetailPp(param.entitas, param.where);

    const modifiedData = data.map((item) => {
      const formattedTglButuh = moment(item.tgl_butuh).format('YYYY-MM-DD HH:mm:ss');
      const formattedTglPp = moment(item.tgl_pp).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_butuh: formattedTglButuh,
        tgl_pp: formattedTglPp,
      };
    });

    res.json({
      status: true,
      message: 'Get getDlgDetailPp success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getDlgDetailPpItem = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await poModels.getDlgDetailPpItem(param.entitas, param.where);

    const modifiedData = data.map((item) => {
      const formattedTglButuh = moment(item.tgl_butuh).format('YYYY-MM-DD HH:mm:ss');
      const formattedTglPp = moment(item.tgl_pp).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_butuh: formattedTglButuh,
        tgl_pp: formattedTglPp,
      };
    });

    res.json({
      status: true,
      message: 'Get getDlgDetailPpItem success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getDlgDetailPpItemFilter = async (req, res) => {
  try {
    // Decode Base64
    // Masukkan request parameter
    const [data] = await poModels.getDlgDetailPpItemFilter(
      req.query.entitas,
      req.query.produksi,
      req.query.tgl,
      req.query.kategori,
      req.query.kelompok,
      req.query.merk,
      req.query.tipe,
    );

    const modifiedData = data.map((item) => {
      const formattedTglButuh = moment(item.tgl_butuh).format('YYYY-MM-DD HH:mm:ss');
      const formattedTglPp = moment(item.tgl_pp).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_butuh: formattedTglButuh,
        tgl_pp: formattedTglPp,
      };
    });

    res.json({
      status: true,
      message: 'Get getDlgDetailPpItemFilter success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const postSimpanPo = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult, kode_sp;
    try {
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'SP');

      const pUcode = result[0]['@pUcode'];
      kode_sp = pUcode;
      // Simpan data header
      headerResult = await poModels.postSimpanPo(body, dbEnt, dbPoolSales, pUcode);
      dbPoolSales;
      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Detail PO Success',
      kode_sp: kode_sp,
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};

const getHargaPembelianItemTerakhir = async (req, res) => {
  const ent = req.query.entitas;
  const kode_item = req.query.kode_item;
  try {
    const [data] = await poModels.getHargaPembelianItemTerakhir(ent, kode_item);

    const modifiedData = data.map((item) => {
      const formattedTanggal = moment(item.tgl).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl: formattedTanggal,
      };
    });
    res.json({
      status: true,
      message: 'Get getHargaPembelianItemTerakhir Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaPembelianPerSupp = async (req, res) => {
  const ent = req.query.entitas;
  const kode_item = req.query.kode_item;
  const kode_relasi = req.query.kode_relasi;
  const jenis = req.query.jenis;
  try {
    const [data] = await poModels.getHargaPembelianPerSupp(ent, kode_item, kode_relasi, jenis);
    res.json({
      status: true,
      message: 'Get getHargaPembelianPerSupp Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaPembelianPoSupp = async (req, res) => {
  const ent = req.query.entitas;
  const kode_item = req.query.kode_item;
  const kode_supp = req.query.kode_supp;
  try {
    const [data] = await poModels.getHargaPembelianPoSupp(ent, kode_item, kode_supp);
    res.json({
      status: true,
      message: 'Get getHargaPembelianPoSupp Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaPembelianPerItem = async (req, res) => {
  const ent = req.query.entitas;
  const kode_item = req.query.kode_item;
  try {
    const [data] = await poModels.getHargaPembelianPerItem(ent, kode_item);
    res.json({
      status: true,
      message: 'Get getHargaPembelianPerItem Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListEditPo = async (req, res) => {
  const ent = req.query.entitas;
  const kode_sp = req.query.kode_sp;
  try {
    const [data] = await poModels.getListEditPo(ent, kode_sp);
    res.json({
      status: true,
      message: 'Get getListEditPo Success',
      no_sp: data[0].no_sp,
      tgl_sp: moment(data[0].tgl_sp).format('YYYY-MM-DD HH:mm:ss'),
      kode_supp: data[0].kode_supp,
      nama_relasi: data[0].nama_relasi,
      tgl_berlaku: moment(data[0].tgl_berlaku).format('YYYY-MM-DD HH:mm:ss'),
      tgl_kirim: moment(data[0].tgl_kirim).format('YYYY-MM-DD HH:mm:ss'),
      alamat_kirim: data[0].alamat_kirim,
      via: data[0].via,
      fob: data[0].fob,
      kode_termin: data[0].kode_termin,
      nama_termin: data[0].nama_termin,
      kurs: data[0].kurs,
      kurs_pajak: data[0].kurs_pajak,
      kena_pajak: data[0].kena_pajak,
      total_mu: data[0].total_mu,
      diskon_dok: data[0].diskon_dok,
      diskon_dok_mu: data[0].diskon_dok_mu,
      total_pajak_mu: data[0].total_pajak_mu,
      netto_mu: data[0].netto_mu,
      kirim_rp: data[0].kirim_rp,
      total_berat: data[0].total_berat,
      keterangan: data[0].keterangan,
      kode_beli: data[0].kode_beli,
      approval: data[0].approval,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDataListEditPO = async (req, res) => {
  const ent = req.query.entitas;
  const kode_sp = req.query.kode_sp;
  try {
    const [master] = await poModels.getListMasterEditPO(ent, kode_sp);
    const [data] = await poModels.getListEditPo(ent, kode_sp);
    res.json({
      status: true,
      message: 'Get getDataListEditPO Success',
      ...master[0],
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const patchEditSimpanPo = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await poModels.patchEditSimpanPo(body, dbEnt, dbPoolSales);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Edit Simpan Header Detail PO Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const patchEditSimpanPoPembatalan = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await poModels.patchEditSimpanPoPembatalan(body, dbEnt, dbPoolSales);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Edit Simpan Header Detail PO Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getListCetakTtd = async (req, res) => {
  const ent = req.query.entitas;
  const kode_sp = req.query.kode_sp;
  try {
    const [data] = await poModels.getListCetakTtd(ent, kode_sp);
    res.json({
      status: true,
      message: 'Get getListCetakTtd Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanCetakTtd = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      // Simpan data header
      headerResult = await poModels.postSimpanCetakTtd(body, dbEnt, dbPoolSales);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Cetak TTD Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};

const patchUpdateCetakTtd = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      // Simpan data header
      headerResult = await poModels.patchUpdateCetakTtd(body, dbEnt, dbPoolSales);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Update NIP2 pada Header Cetak TTD Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};

const getListDetailDok = async (req, res) => {
  const ent = req.query.entitas;
  const kode_sp = req.query.kode_sp;
  try {
    const [data] = await poModels.getListDetailDok(ent, kode_sp);
    res.json({
      status: true,
      message: 'Get getListDetailDok Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailPoPrint = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await poModels.getDetailPoPrint(req.query.entitas, req.query.kode_sp);
    

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_blk).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate4 = moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate5 = moment(item.tgl_pp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate6 = moment(item.tgl_butuh).format('YYYY-MM-DD HH:mm:ss');
      const nama_termin = item.nama_termin ? item.nama_termin.toString('utf8') : '';

      const jumlah_mu = item.jumlah_mu % 1 >= 0.5 ? Math.ceil(item.jumlah_mu) : Math.floor(item.jumlah_mu);
      const harga_mu = item.harga_mu % 1 >= 0.5 ? Math.ceil(item.harga_mu) : Math.floor(item.harga_mu);
      const pot_mu = item.pot_mu % 1 >= 0.5 ? Math.ceil(item.pot_mu) : Math.floor(item.pot_mu);

      return {
        ...item,
        tgl_berlaku: formattedDate,
        tgl_sp: formattedDate2,
        tgl_blk: formattedDate3,
        tgl_kirim: formattedDate4,
        tgl_pp: formattedDate5,
        tgl_butuh: formattedDate6,
        nama_termin: nama_termin,
        jumlah_mu: jumlah_mu,
        harga_mu: harga_mu,
        pot_mu: pot_mu,
        qty:
          item.qty != null
            ? item.qty % 1 !== 0
              ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.qty.toLocaleString('en-US')
            : null, // Default value if null or undefined
        fpo_kg:
          item.fpo_kg != null
            ? item.fpo_kg % 1 !== 0
              ? item.fpo_kg.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })
              : item.fpo_kg.toLocaleString('en-US')
            : null, // Default value if null or undefined
        fpo_diameter:
          item.fpo_diameter != null
            ? item.fpo_diameter % 1 !== 0
              ? item.fpo_diameter.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })
              : item.fpo_diameter.toLocaleString('en-US')
            : null, // Default value if null or undefined
      };
    });

    momentTgl.locale('id');

    
    
    const sub_jumlah = modifiedData.reduce((total, item) => total + item.jumlah_mu, 0);
    // console.log('tes', sub_jumlah);
    res.json({
      status: true,
      message: 'Get getDetailPoPrint success',
      entitas: req.query.entitas,
      nama_entitas: data[0].nama_divisi,
      nama_cabang: data[0].nama_cabang,
      alamat_cabang: data[0].alamat_cabang,
      alamat2_cabang: data[0].alamat2_cabang,
      alamat3_cabang: data[0].alamat3_cabang,
      tgl_sp: moment(data[0].tgl_sp).format('YYYY-MM-DD HH:mm:ss'),
      tgl_barang_produksi: momentTgl(data[0].tgl_sp).format('DD MMMM YYYY'),
      no_sp: data[0].no_sp,
      no_fpb: data[0].no_fpb,
      nama_termin: data[0].nama_termin.toString('utf8'),
      fob: data[0].fob,
      nama_relasi: data[0].nama_relasi,
      alamat_relasi: data[0].alamat_relasi,
      alias_nama: data[0].alias_nama,
      alias_alamat: data[0].alias_alamat,
      // sub_jumlah: data[0].jumlah_mu % 1 >= 0.5 ? Math.ceil(data[0].jumlah_mu) : Math.floor(data[0].jumlah_mu),
      sub_jumlah: sub_jumlah,
      potongan: data[0].diskon_dok_mu % 1 >= 0.5 ? Math.ceil(data[0].diskon_dok_mu) : Math.floor(data[0].diskon_dok_mu),
      dpp: data[0].dpp_mu % 1 >= 0.5 ? Math.ceil(data[0].dpp_mu) : Math.floor(data[0].dpp_mu),
      pajak: data[0].pajak_mu % 1 >= 0.5 ? Math.ceil(data[0].pajak_mu) : Math.floor(data[0].pajak_mu),
      biaya_kirim: data[0].kirim_mu % 1 >= 0.5 ? Math.ceil(data[0].kirim_mu) : Math.floor(data[0].kirim_mu),
      jumlah_bersih: data[0].netto_mu % 1 >= 0.5 ? Math.ceil(data[0].netto_mu) : Math.floor(data[0].netto_mu),
      catatan: data[0].keterangan,

      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getDaftarPoPrint = async (req, res) => {
  try {
    let totalNetMu = 0;
    // Masukkan request parameter
    const [data] = await poModels.getDaftarPoPrint(req.query.entitas, req.query.tgl_awal, req.query.tgl_akhir);
    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sp).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate4 = moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate6 = moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss');

      totalNetMu += parseFloat(item.netto_mu);

      return {
        ...item,
        tgl_berlaku: formattedDate,
        tgl_sp: formattedDate2,
        tgl_update: formattedDate3,
        tgl_kirim: formattedDate4,
        tgl_approval: formattedDate6,
      };
    });

    momentTgl.locale('id');

    res.json({
      status: true,
      message: 'Get getDaftarPoPrint success',
      total: totalNetMu,
      nama_entitas: data[0].nama_entitas,
      tgl_awal: momentTgl(req.query.tgl_awal).format('DD MMMM YYYY'),
      tgl_akhir: momentTgl(req.query.tgl_akhir).format('DD MMMM YYYY'),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const postPembatalanPO = async (req, res) => {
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
      const resPost = await poModels.PembatalanPO(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Pembatalan PO Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Pembatalan PO Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListPO,
  getListPOHeader,
  getListMTermin,
  getListMAreaBeli,
  getListMSupplier,
  get_DlgDetailPO,
  getMGrup,
  getMPpnAtasNama,
  getListDaftarPp,
  getDlgDetailPp,
  getDlgDetailPpItem,
  postSimpanPo,
  getHargaPembelianItemTerakhir,
  getHargaPembelianPerSupp,
  getHargaPembelianPoSupp,
  getHargaPembelianPerItem,
  getListEditPo,
  patchEditSimpanPo,
  getListCetakTtd,
  postSimpanCetakTtd,
  patchUpdateCetakTtd,
  getListDetailDok,
  getDetailPoPrint,
  getDaftarPoPrint,
  getListMSupplierFilter,
  getDlgDetailPpItemFilter,
  getListDaftarPpFilter,
  getListPOFilter,
  postPembatalanPO,
  patchEditSimpanPoPembatalan,
  getDataListEditPO
};
