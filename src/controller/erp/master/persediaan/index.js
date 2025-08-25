const { createBranchDBPools } = require('../../../../config/fasdbs');
const { getInfo } = require('../../../../models/erp/global');
const MasterPersediaanModel = require('../../../../models/erp/master/persediaan/index');
const moment = require('moment');

const getListPersediaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await MasterPersediaanModel.getListPersediaan(ent, params);

    res.json({
      status: true,
      message: 'Get getListPersediaan Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterDetailPersediaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await MasterPersediaanModel.getMaster(ent, params);
    const [catatan] = await MasterPersediaanModel.getCatatan(ent, params);
    const [paket] = await MasterPersediaanModel.getPaket(ent, params);
    const [alternatif] = await MasterPersediaanModel.getAlternatif(ent, params);
    const [diskon] = await MasterPersediaanModel.getDiskon(ent, params);
    const data = {
      master: master,
      catatan: catatan,
      paket: paket,
      alternatif: alternatif,
      diskon: diskon,
    };

    res.json({
      status: true,
      message: 'Get getMasterDetailPersediaan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanPersediaan = async (req, res) => {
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

    const resultPostSimpanPersediaan = await MasterPersediaanModel.postSimpanPersediaan(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Simpan Persediaan Berhasil',
      data: resultPostSimpanPersediaan,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Simpan Persediaan Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};

const patchUpdatePersediaan = async (req, res) => {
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

    const result = await MasterPersediaanModel.patchUpdatePersediaan(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Update Persediaan Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Update Persediaan Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};

const getReportKartuStok = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;

  let Variable17;

  try {
    const [stokAwal] = await MasterPersediaanModel.getStokAwal(ent, param1, param2, param3, param4, param5);
    const [info] = await getInfo(ent);
    const [data] = await MasterPersediaanModel.getReportKartuStok(
      ent,
      param1,
      moment(param2, 'DD-MM-YYYY').format('YYYY-MM-DD'),
      param5,
    );
    Variable17 = stokAwal[0].awal;
    let Variabel16 = stokAwal[0].awal;
    const modifiedData = data.map((item, index) => {
      const penerimaanValue = item.penerimaan
        ? parseFloat(item.penerimaan) % 1 !== 0
          ? parseFloat(item.penerimaan).toFixed(2)
          : parseFloat(item.penerimaan)
        : 0;

      const penguranganValue = item.pengurangan
        ? parseFloat(item.pengurangan) % 1 !== 0
          ? parseFloat(item.pengurangan).toFixed(2)
          : parseFloat(item.pengurangan)
        : 0;
      // const penerimaan
      Variabel16 = parseFloat(Variabel16) + parseFloat(penerimaanValue) - parseFloat(penguranganValue);

      return {
        ...item,
        stok: Variabel16,
        penerimaan: parseFloat(penerimaanValue),
        pengurangan: parseFloat(penguranganValue),
      };
    });

    const sumFunction = (data, key) => {
      return data.reduce((sum, item) => {
        // Menghilangkan koma dari string dan mengubahnya menjadi angka
        const number = parseFloat(item[key].replace(/,/g, ''));
        return sum + number;
      }, 0);
    };

    const totalNilaiPenambahan = sumFunction(data, 'penerimaan');
    const totalNilaiPengurangan = sumFunction(data, 'pengurangan');
    const newStok = {
      kode_item: '',
      tgl: '',
      no_bukti: '',
      dokumen: '',
      keterangan: 'Persedian Awal',
      penerimaan: '',
      pengurangan: '',
      stok: Variable17,
    };
    const mergeData = [newStok, ...modifiedData];

    res.json({
      status: true,
      message: 'Get getReportKartuStok Succes',
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode:
        'Periode tgl. ' +
        moment(param1, 'YYYY-MM-DD').format('DD MMMM YYYY') +
        ' s/d ' +
        moment(param2, 'DD-MM-YYYY').format('DD MMMM YYYY'),
      data_NoBarang: stokAwal[0].no_item,
      data_NamaBarang: stokAwal[0].nama_item,
      data_Kategori: stokAwal[0].jenis,
      data_PersedianAkhir: 'Persediaan Sampai Dengan ' + moment(param2, 'DD-MM-YYYY').format('DD MMMM YYYY'),
      data_TotalPenambahan: totalNilaiPenambahan,
      data_TotalPengurangan: totalNilaiPengurangan,
      data: mergeData.map((item, index) => {
        return {
          ...item,
          line_number: index + 1,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const generateNoBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await MasterPersediaanModel.generateNoBarang(ent, params);
    if (data.length > 0) {
      let S = data[0].strnum.trim(); // Mengakses data dengan benar
      let C = '';

      for (let n = 0; n < S.length; n++) {
        const char = S[S.length - 1 - n];
        if (char >= '0' && char <= '9') {
          C = char + C;
        } else {
          break;
        }
      }

      if (C !== '') {
        S = S.slice(0, S.length - C.length);
        const newC = (parseInt(C) + 1).toString().padStart(C.length, '0');
        C = newC;
      } else {
        C = '0001';
      }

      const newNoCust = S + C; // Simpan nilai no_cust baru

      // Lakukan sesuatu dengan nilai S + C, misalnya menyimpan ke database atau digunakan lebih lanjut

      res.json({
        status: true,
        message: 'Get generateNoCustomer Success',
        data: newNoCust, // Kembalikan nilai no_cust baru dalam respon JSON
      });
    } else {
      res.json({
        status: false,
        message: 'No data found',
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHistoryPersediaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await MasterPersediaanModel.getHistoryPersediaan(ent, params);

    res.json({
      status: true,
      message: 'Get getHistoryPersediaan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListPersediaan,
  getMasterDetailPersediaan,
  postSimpanPersediaan,
  patchUpdatePersediaan,
  getReportKartuStok,
  generateNoBarang,
  getHistoryPersediaan,
};
