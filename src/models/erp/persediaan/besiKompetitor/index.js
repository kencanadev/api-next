const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

const ListBesiKompetitor = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `SELECT * FROM tb_m_besi_kompetitor WHERE `;

  if (params.param1 !== 'all') {
    conditions.push(`entitas="${params.param1}"`);
  }

  if (params.param2 !== 'all') {
    conditions.push(`tgl_dokumen="${params.param2}"`);
    if (params.param3 !== 'all') {
      conditions.push(`${params.param3}`);
    } else {
      conditions.push(`${moment().format('YYYY-MM-DD')}`);
    }
  }

  if (params.param4 !== 'all') {
    conditions.push(`ukuran_kelompok LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`jenis LIKE '${params.param5}%'`);
  }

  if (params.param6 !== 'all') {
    conditions.push(`merk LIKE '${params.param6}%'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`diameter_toko LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`diameter_real LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`distributor LIKE '${params.param9}%'`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`nama_sales LIKE '${params.param10}%'`);
  }
  if (params.param11 === 'all') {
    conditions.push(`status_dokumen LIKE '%'`);
  } else if (params.param11 === 'Approved') {
    conditions.push(`status_dokumen = 'Approved'`);
  } else if (params.param11 === 'Terbuka') {
    conditions.push(`status_dokumen = 'Terbuka'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
      entitas,
      no_dokumen`;

  return dbEnt.query(selectSql);
};
const getListSalesKantor = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT no_sales AS nip ,nama_sales AS nama_kry, jabatan
FROM tb_m_sales
WHERE nama_sales LIKE "%${params.param1}%"
ORDER BY nama_sales;
   `;
  return dbEnt.query(selectSql);
};

const simpanBesiKompetitor = async (connection, body) => {
  try {
    const quInsert = `INSERT INTO tb_m_besi_kompetitor ( entitas, kode_cust, distributor, ukuran_kelompok, jenis, merk, diameter_toko, diameter_real, berat, harga, kode_sales, nama_sales, userid, tgl_dokumen, tgl_approval, tgl_update, keterangan, status_dokumen, harga1, harga2, harga3, userid_update, userid_app ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [result] = await connection.query(quInsert, [
      body.entitas,
      body.kode_cust,
      body.distributor,
      body.ukuran_kelompok,
      body.jenis,
      body.merk,
      body.diameter_toko,
      body.diameter_real,
      body.berat,
      body.harga,
      body.kode_sales,
      body.nama_sales,
      body.userid,
      body.tgl_dokumen,
      body.tgl_approval,
      body.tgl_update,
      body.keterangan,
      body.status_dokumen,
      body.harga1,
      body.harga2,
      body.harga3,
      body.userid_update,
      body.userid_app,
    ]);
    return result.insertId;
  } catch (error) {
    console.log(error);
    throw new Error(error);
  }
};
const updateBesiKompetitor = async (connection, body) => {
  try {
    const quInsert = `UPDATE tb_m_besi_kompetitor SET entitas = ?, kode_cust = ?, distributor = ?, ukuran_kelompok = ?, jenis = ?, merk = ?, diameter_toko = ?, diameter_real = ?, berat = ?, harga = ?, kode_sales = ?, nama_sales = ?, userid = ?, tgl_dokumen = ?, tgl_approval = ?, tgl_update = ?, keterangan = ?, status_dokumen = ?, harga1 = ?, harga2 = ?, harga3 = ?, userid_update = ?, userid_app = ? WHERE no_dokumen = ?`;
    const [result] = await connection.query(quInsert, [
      body.entitas,
      body.kode_cust,
      body.distributor,
      body.ukuran_kelompok,
      body.jenis,
      body.merk,
      body.diameter_toko,
      body.diameter_real,
      body.berat,
      body.harga,
      body.kode_sales,
      body.nama_sales,
      body.userid,
      body.tgl_dokumen,
      body.tgl_approval,
      body.tgl_update,
      body.keterangan,
      body.status_dokumen,
      body.harga1,
      body.harga2,
      body.harga3,
      body.userid_update,
      body.userid_app,
      body.no_dokumen,
    ]);
    return result;
  } catch (error) {
    console.log(error);
    throw new Error(error);
  }
};
module.exports = {
  ListBesiKompetitor,
  getListSalesKantor,
  simpanBesiKompetitor,
  updateBesiKompetitor,
};
