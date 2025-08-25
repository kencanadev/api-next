const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const {
  quDataKbkFBM,
  UpdateKlaimBarangKurangKonsolidasiFBM,
  UpdateKlaimBarangKurangKonsolidasi,
  quDataKbk,
  HistoryBayarKonsolidasiKBK,
  DetailKlaimBarangKurangKonsolidasi,
  DetailKlaimBarangKurangKonsolidasiFaktur,
} = require('../../../../models/erp/konsolidasi/KBK');

const postUpdateKlaimBarangKurangKonsolidasi = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    if (body.tipe === 'FBM') {
      if (body.method === 'GET') {
        await quDataKbkFBM(dbEnt, body).then(([rows]) => {
          const modifiedData = rows.map((item) => ({
            ...item,
            tgl_fbm: item.tgl_fbm === null ? null : item.tgl_fbm.toString(),
          }));

          result = modifiedData;
        });
      } else {
        result = await dbEnt.transaction(async (t) => {
          const resPost = await UpdateKlaimBarangKurangKonsolidasiFBM(body, dbEnt, t);
          return resPost;
        });
      }
    } else {
      if (body.method === 'GET') {
        await quDataKbk(dbEnt, body).then(([rows]) => {
          const modifiedData = rows.map((item) => ({
            ...item,
            tgl_fbm: item.tgl_fbm === null ? null : item.tgl_fbm.toString(),
            tgl_fj: item.tgl_fj === null ? null : item.tgl_fj.toString(),
            jatuh_tempo: item.jatuh_tempo === null ? null : item.jatuh_tempo.toString(),
          }));

          result = modifiedData;
        });
      } else {
        result = await dbEnt.transaction(async (t) => {
          const resPost = await UpdateKlaimBarangKurangKonsolidasi(body, dbEnt, t);
          return resPost;
        });
      }
    }
    res.status(200).json({
      status: true,
      message: `${body.method === 'GET' ? 'Get Data Klaim Barang Kurang Berhasil' : 'Berhasil Menyimpan Data'}`,
      data: result,
    });
  } catch (error) {
    console.error(`Error saving data:', ${error.original ?? error}`);
    //   throw new Error(`Error saving data: ${error.original ?? error}`);
    res.status(500).json({
      status: false,
      message: `${body.method === 'GET' ? 'Get Data Klaim Barang Kurang Gagal' : 'Gagal Menyimpan Data'}`,
      error: error.message,
    });
  }
};

const getHistoryBayarKonsolidasiKBK = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HistoryBayarKonsolidasiKBK(ent, params);

    res.json({
      status: true,
      message: 'Get HistoryBayarKonsolidasiKBK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailKlaimBarangKurangKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  let modiefiedData;
  try {
    if (params.param2 === 'FBM') {
      [data] = await DetailKlaimBarangKurangKonsolidasi(ent, params);
      modiefiedData = data.map((item) => ({
        ...item,
        qty_acc: item.qty_acc === null ? null : parseFloat(item.qty_acc),
      }));
    } else {
      [data] = await DetailKlaimBarangKurangKonsolidasiFaktur(ent, params);
      modiefiedData = data.map((item) => ({
        ...item,
        tgl_update: item.tgl_update === null ? null : item.tgl_update.toString(),
        qty_acc: item.qty_acc === null ? null : parseFloat(item.qty_acc),
      }));
    }

    res.json({
      status: true,
      message: 'Get DetailKlaimBarangKurangKonsolidasi Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  postUpdateKlaimBarangKurangKonsolidasi,
  getHistoryBayarKonsolidasiKBK,
  getDetailKlaimBarangKurangKonsolidasi,
};
