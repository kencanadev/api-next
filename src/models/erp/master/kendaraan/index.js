const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

const ListKendaraan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT * FROM tb_m_kendaraan ORDER BY nopol`;
  return dbEnt.query(selectSql);
};

const SimpanKendaraan = async (body, connection) => {
  try {
    const quMaster = `INSERT INTO tb_m_kendaraan ( nopol, merek, jenis, nobpkb, noranka, nomesin, tahun_buat, silinder, warna, nama, alamat, tonase, tgl_stnk, nilai_stnk, tgl_pajak, nilai_pajak, asuransi, no_polis, nama_polis, alamat_polis, tgl_polis, tgl_asuransi, nilai_asuransi, tgl_kir, nilai_kir, dealer, tgl_beli, harga_beli, leasing, no_kontrak, nama_kontrak, alamat_kontrak, tgl_kontrak, tgl_leasing, nilai_um, nilai_angsuran, personal, aktif, armada_kirim, catatan, fileprefix, filegambar, filegambar2, filegambar3, filegambar4, filepdf, filepdf2, userid, tgl_update, tgl_mulai, tgl_akhir, hitungkpi, kapasitas ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const values = [
      body.nopol,
      body.merek,
      body.jenis,
      body.nobpkb,
      body.noranka,
      body.nomesin,
      body.tahun_buat,
      body.silinder,
      body.warna,
      body.nama,
      body.alamat,
      body.tonase,
      body.tgl_stnk,
      body.nilai_stnk,
      body.tgl_pajak,
      body.nilai_pajak,
      body.asuransi,
      body.no_polis,
      body.nama_polis,
      body.alamat_polis,
      body.tgl_polis,
      body.tgl_asuransi,
      body.nilai_asuransi,
      body.tgl_kir,
      body.nilai_kir,
      body.dealer,
      body.tgl_beli,
      body.harga_beli,
      body.leasing,
      body.no_kontrak,
      body.nama_kontrak,
      body.alamat_kontrak,
      body.tgl_kontrak,
      body.tgl_leasing,
      body.nilai_um,
      body.nilai_angsuran,
      body.personal,
      body.aktif,
      body.armada_kirim,
      body.catatan,
      body.fileprefix,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.filepdf,
      body.filepdf2,
      body.userid,
      body.tgl_update,
      body.tgl_mulai,
      body.tgl_akhir,
      body.hitungkpi,
      body.kapasitas,
    ];
    const [result] = await connection.query(quMaster, values);
    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.message}`);
  }
};

const UpdateKendaraan = async (body, connection) => {
  try {
    const quUpdate = `UPDATE tb_m_kendaraan SET nopol = ?, merek = ?, jenis = ?, nobpkb = ?, noranka = ?, nomesin = ?, tahun_buat = ?, silinder = ?, warna = ?, nama = ?, alamat = ?, tonase = ?, tgl_stnk = ?, nilai_stnk = ?, tgl_pajak = ?, nilai_pajak = ?, asuransi = ?, no_polis = ?, nama_polis = ?, alamat_polis = ?, tgl_polis = ?, tgl_asuransi = ?, nilai_asuransi = ?, tgl_kir = ?, nilai_kir = ?, dealer = ?, tgl_beli = ?, harga_beli = ?, leasing = ?, no_kontrak = ?, nama_kontrak = ?, alamat_kontrak = ?, tgl_kontrak = ?, tgl_leasing = ?, nilai_um = ?, nilai_angsuran = ?, personal = ?, aktif = ?, armada_kirim = ?, catatan = ?, fileprefix = ?, filegambar = ?, filegambar2 = ?, filegambar3 = ?, filegambar4 = ?, filepdf = ?, filepdf2 = ?, userid = ?, tgl_update = ?, tgl_mulai = ?, tgl_akhir = ?, hitungkpi = ?, kapasitas = ? WHERE nopol = ?`;
    const values = [
      body.nopol,
      body.merek,
      body.jenis,
      body.nobpkb,
      body.noranka,
      body.nomesin,
      body.tahun_buat,
      body.silinder,
      body.warna,
      body.nama,
      body.alamat,
      body.tonase,
      body.tgl_stnk,
      body.nilai_stnk,
      body.tgl_pajak,
      body.nilai_pajak,
      body.asuransi,
      body.no_polis,
      body.nama_polis,
      body.alamat_polis,
      body.tgl_polis,
      body.tgl_asuransi,
      body.nilai_asuransi,
      body.tgl_kir,
      body.nilai_kir,
      body.dealer,
      body.tgl_beli,
      body.harga_beli,
      body.leasing,
      body.no_kontrak,
      body.nama_kontrak,
      body.alamat_kontrak,
      body.tgl_kontrak,
      body.tgl_leasing,
      body.nilai_um,
      body.nilai_angsuran,
      body.personal,
      body.aktif,
      body.armada_kirim,
      body.catatan,
      body.fileprefix,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.filepdf,
      body.filepdf2,
      body.userid,
      body.tgl_update,
      body.tgl_mulai,
      body.tgl_akhir,
      body.hitungkpi,
      body.kapasitas,
      body.Old_nopol,
    ];
    const [result] = await connection.query(quUpdate, values);
    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListKendaraan,
  SimpanKendaraan,
  UpdateKendaraan,
};
