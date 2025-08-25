const {
  quPiutang,
  quWarkat,
  quFK8,
  quFO30,
  quFOT30,
  ListSalesman,
  quSales,
  quTanggal,
  quKeluar,
  quKW,
  UpdateFJKeluar,
  UpdateFJOpname,
} = require('../../../../../models/erp/penjualan/PerformaSalesman/TTOF');
const { initializeBranchConnections } = require('../../../../../config/orm');
const { getInfo } = require('../../../../../models/erp/global');

const getListTTOF = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'FO') {
      [data] = await quPiutang(ent, params);
    } else if (params.param1 === 'WO') {
      [data] = await quWarkat(ent, params);
    } else if (params.param1 === 'FK8') {
      [result] = await quFK8(ent, params);
      data = result.map((item) => ({
        ...item,
        jatuh_tempo: item.jatuh_tempo.toString('utf8'),
        nilai_faktur: item.nilai_faktur !== '0.0000' || item.nilai_faktur !== null ? parseFloat(item.nilai_faktur) : 0,
        sisa_piutang: item.sisa_piutang !== '0.0000' || item.sisa_piutang !== null ? parseFloat(item.sisa_piutang) : 0,
      }));
    } else if (params.param1 === 'FO30') {
      const [result] = await quFO30(ent, params);
      data = result.map((item) => ({
        ...item,
        munculkan: item.munculkan.toString('utf8'),
        jatuh_tempo: item.jatuh_tempo.toString('utf8'),
      }));
    } else if (params.param1 === 'FOT30') {
      const [result] = await quFOT30(ent, params);
      data = result.map((item) => ({
        ...item,
        jatuh_tempo: item.jatuh_tempo.toString('utf8'),
        netto_mu: item.netto_mu !== '0.0000' || item.sisa_piutang !== null ? parseFloat(item.netto_mu) : 0,
        sisa_piutang: item.sisa_piutang !== '0.0000' || item.sisa_piutang !== null ? parseFloat(item.sisa_piutang) : 0,
        lunas_mu: item.lunas_mu !== '0.0000' || item.lunas_mu !== null ? parseFloat(item.lunas_mu) : 0,
      }));
    }

    res.json({
      status: true,
      message: 'Get getListTTOP Succes',
      count: 'Jumlah Data : ' + data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListSalesman(ent, params);

    res.json({
      status: true,
      message: 'Get ListSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDaftarKeluar = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'DK') {
      [data] = await quSales(ent, params);
    } else if (params.param1 === 'TK') {
      const [tanggal] = await quTanggal(ent, params);
      console.log(tanggal);
      data = tanggal.map((item) => {
        return {
          ...item,
          tgl_keluar: item.tgl_keluar.toString('utf8'),
        };
      });
    } else if (params.param1 === 'CUST') {
      const [res] = await quKeluar(ent, params);
      const seen = new Set();
      const unique = [];

      for (const item of res) {
        if (!seen.has(item.nama_relasi)) {
          seen.add(item.nama_relasi);
          unique.push({ nama_relasi: item.nama_relasi, tgl_keluar: item.tgl_keluar.toString('utf8') });
        }
      }

      data = unique;
    } else if (params.param1 === 'DATA') {
      const [res] = await quKeluar(ent, params);
      data = res.map((item) => {
        return {
          ...item,
          tgl_keluar: item.tgl_keluar.toString('utf8'),
        };
      });
    } else if (params.param1 === 'DATABAWAH') {
      [data] = await quKW(ent, params);
    }

    res.json({
      status: true,
      message: 'Get DaftarKeluar Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateFJKeluar = async (req, res) => {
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
      const resPost = await UpdateFJKeluar(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update FJ Keluar Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update FJ Keluar Gagal',
      error: error.message,
    });
  }
};

const postUpdateFJOpname = async (req, res) => {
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
      const resPost = await UpdateFJOpname(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update FJ Opname Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update FJ Opname Gagal',
      error: error.message,
    });
  }
};

const getCetakOpnameFaktur = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    let customerCounter = 1;
    let currentKr = null;
    const [data] = await quPiutang(ent, params);
    const customerList = [...new Set(data.map((item) => item.nama_relasi))];
    const formattedData = data.map((item) => {
      let newItem = { ...item };
      newItem.kr = customerList.indexOf(newItem.nama_relasi);
      if (currentKr !== newItem.kr) {
        customerCounter = 1;
      }
      newItem.line_number = customerCounter++;
      currentKr = customerList.indexOf(newItem.nama_relasi);
      return newItem;
    });

    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get CetakOpnameFaktur Success',
      data_NamaEntitas: info[0].nama_divisi,
      count: 'Jumlah Data : ' + data.length,
      data: formattedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListTTOF,
  getListSalesman,
  getDaftarKeluar,
  postUpdateFJKeluar,
  postUpdateFJOpname,
  getCetakOpnameFaktur,
};
