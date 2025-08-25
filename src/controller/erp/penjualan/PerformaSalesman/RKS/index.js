const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  RKS,
  DetailRKS,
  ListCustomer,
  SimpanRKS,
  UpdateRKS,
  ListCopyRKS,
  ReportRKS,
} = require('../../../../../models/erp/penjualan/PerformaSalesman/RKS');
const moment = require('moment');
const getRKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await RKS(ent, params);

    res.json({
      status: true,
      message: 'Get getRks Succes',
      length: data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailRKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await DetailRKS(ent, params);

    res.json({
      status: true,
      message: 'Get DetailRKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get ListCustomer Succes',
      data: data.map((item) => {
        return {
          ...item,
          alamat_kirim1: item.alamat_kirim1.toString('utf8'),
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

const postSimpanRKS = async (req, res) => {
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
      const resPost = await SimpanRKS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan RKS Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan RKS Gagal',
      error: error.message,
    });
  }
};

const postUpdateRKS = async (req, res) => {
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
      const resPost = await UpdateRKS(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update RKS Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update RKS Gagal',
      error: error.message,
    });
  }
};

const getListCopyRKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await ListCopyRKS(ent, params);

    res.json({
      status: true,
      message: 'Get ListCopyRKS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportRKS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  function getMingguKeKalender(tanggalStr) {
    const tanggal = new Date(tanggalStr); // format: "2025-01-06"
    const tahun = tanggal.getFullYear();
    const bulan = tanggal.getMonth(); // 0 = Januari
    const tanggalHariIni = tanggal.getDate();

    // Tanggal 1 di bulan tersebut
    const tanggalSatu = new Date(tahun, bulan, 1);
    const dayOfWeekTanggalSatu = tanggalSatu.getDay(); // 0 = Minggu

    // Hitung offset: berapa hari "tanggal 1" dari Minggu
    // Misal: kalau tanggal 1 adalah Rabu (3), maka offset = 3
    const offset = dayOfWeekTanggalSatu;

    // Hitung minggu keberapa
    const totalHari = offset + tanggalHariIni;
    const mingguKe = Math.ceil(totalHari / 7);

    return mingguKe;
  }

  function groupByHari(data) {
    // Mapping indeks hari JS ke nama hari
    const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    // Siapkan struktur awal
    const result = {
      Minggu: [],
      Senin: [],
      Selasa: [],
      Rabu: [],
      Kamis: [],
      Jumat: [],
      Sabtu: [],
    };

    data.forEach((item) => {
      const tanggal = new Date(item.tanggal);
      const hariIndex = tanggal.getDay();
      const nama = item.nama_relasi;
      const tgl = tanggal.getDate();
      const mingguKe = Math.ceil(tgl / 7); // Minggu ke-1 sampai ke-6
      const keyMinggu = `minggu${getMingguKeKalender(moment(item.tanggal).format('YYYY-MM-DD'))}`;

      // Cek apakah relasi sudah ada di list hari tersebut
      const sudahAda = result[namaHari[hariIndex]].find((d) => d.nama_relasi === nama);

      if (!sudahAda) {
        // Tambah objek baru
        const obj = {
          nama_relasi: nama,
          minggu1: false,
          minggu2: false,
          minggu3: false,
          minggu4: false,
          minggu5: false,
          minggu6: false,
          hari: namaHari[hariIndex],
        };
        obj[keyMinggu] = true;
        result[namaHari[hariIndex]].push(obj);
      } else {
        // Update minggu jika relasi sudah ada
        sudahAda[keyMinggu] = true;
      }
    });

    return result;
  }

  try {
    const data = await DetailRKS(ent, params);

    const dataReport = groupByHari(data.detail);
    function getNamaBulan(bulan) {
      const namaBulan = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
      ];

      // bulan: angka 1–12
      return namaBulan[bulan - 1] || 'Bulan tidak valid';
    }

    const temp = {
      report: dataReport,
      salesman: data.master.salesman,
      entitas: ent,
      periode: `Periode ${getNamaBulan(data.master.bulan)} ${data.master.tahun}`,
    };

    res.json({
      status: true,
      message: 'Get Report Succes',
      data: temp,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getRKS,
  getDetailRKS,
  getListCustomer,
  postSimpanRKS,
  postUpdateRKS,
  getListCopyRKS,
  getReportRKS,
};
