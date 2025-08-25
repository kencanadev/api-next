const { initializeBranchConnections } = require('../../../../../config/orm');
const moment = require('moment');
const ListKasOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT m.tgl,m.kode_akun,m.nfisik,m.nsistem,m.nselisih,m.napp,m.fileopname,m.alasan,
  a.no_akun,a.nama_akun,
  IF(ROUND(IFNULL(m.nselisih,0),0)=0,'Y','N') AS sok,
  IF(ROUND(IFNULL(m.nselisih,0),0)=ROUND(IFNULL(m.napp,0),0),'Y','N') AS sap,
  IF(IFNULL(m.fileopname,'')='','N','Y') AS sfile,
  CONCAT(DATE_FORMAT(m.tgl,'%Y-%m-%d'),'#',m.kode_akun) AS sparam,
  m.userid,m.tgl_update
FROM tb_cash_count m
LEFT JOIN tb_m_akun a ON a.kode_akun=m.kode_akun WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`m.tgl between "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`m.kode_akun = "${params.param3}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += ' 1 ';
  }
  selectSql += ` ORDER BY m.tgl DESC `;

  return dbEnt.query(selectSql);
};
const UpdateKasOpname = async (body, dbEnt, t) => {
  try {
    const quMA = `UPDATE tb_cash_count SET tgl = ? , kode_akun = ? , k100 = ? , k200 = ? , k500 = ? , k1000 = ? , k2000 = ? , k5000 = ? , k10000 = ? , k20000 = ? , k50000 = ? , k75000 = ? , k100000 = ? , c100 = ? , c200 = ? , c500 = ? , c1000 = ? , c2000 = ? , c5000 = ? , c10000 = ? , c20000 = ? , c50000 = ? , c75000 = ? , c100000 = ? , n100 = ? , n200 = ? , n500 = ? , n1000 = ? , n2000 = ? , n5000 = ? , n10000 = ? , n20000 = ? , n50000 = ? , n75000 = ? , n100000 = ? , nfisik = ? , nsistem = ? , nselisih = ? , napp = ? , alasan = ? , fileopname = ? , userid = ? , tgl_update = NOW() WHERE tgl = ? AND kode_akun = ?;`;
    const valueMaster = [
      body.tgl,
      body.kode_akun,
      body.k100,
      body.k200,
      body.k500,
      body.k1000,
      body.k2000,
      body.k5000,
      body.k10000,
      body.k20000,
      body.k50000,
      body.k75000,
      body.k100000,
      body.c100,
      body.c200,
      body.c500,
      body.c1000,
      body.c2000,
      body.c5000,
      body.c10000,
      body.c20000,
      body.c50000,
      body.c75000,
      body.c100000,
      body.n100,
      body.n200,
      body.n500,
      body.n1000,
      body.n2000,
      body.n5000,
      body.n10000,
      body.n20000,
      body.n50000,
      body.n75000,
      body.n100000,
      body.nfisik,
      body.nsistem,
      body.nselisih,
      body.napp,
      body.alasan,
      body.fileopname,
      body.userid,
      body.Old_tgl,
      body.Old_kode_akun,
    ];
    await dbEnt.query(quMA, {
      replacements: valueMaster,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data:', error);
  }
};
const SimpanKasOpname = async (body, dbEnt, t) => {
  try {
    const quMA = `INSERT INTO tb_cash_count ( tgl, kode_akun, k100, k200, k500, k1000, k2000, k5000, k10000, k20000, k50000, k75000, k100000, c100, c200, c500, c1000, c2000, c5000, c10000, c20000, c50000, c75000, c100000, n100, n200, n500, n1000, n2000, n5000, n10000, n20000, n50000, n75000, n100000, nfisik, nsistem, nselisih, napp, alasan, fileopname, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const valueMaster = [
      body.tgl,
      body.kode_akun,
      body.k100,
      body.k200,
      body.k500,
      body.k1000,
      body.k2000,
      body.k5000,
      body.k10000,
      body.k20000,
      body.k50000,
      body.k75000,
      body.k100000,
      body.c100,
      body.c200,
      body.c500,
      body.c1000,
      body.c2000,
      body.c5000,
      body.c10000,
      body.c20000,
      body.c50000,
      body.c75000,
      body.c100000,
      body.n100,
      body.n200,
      body.n500,
      body.n1000,
      body.n2000,
      body.n5000,
      body.n10000,
      body.n20000,
      body.n50000,
      body.n75000,
      body.n100000,
      body.nfisik,
      body.nsistem,
      body.nselisih,
      body.napp,
      body.alasan,
      body.fileopname,
      body.userid,
      body.tgl_update,
    ];
    await dbEnt.query(quMA, {
      replacements: valueMaster,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const DetailKasOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    SELECT m.*,a.no_akun,a.nama_akun
FROM tb_cash_count m
LEFT JOIN tb_m_akun a on a.kode_akun=m.kode_akun
WHERE m.tgl="${params.param1}" AND m.kode_akun= "${params.param2}"

   `;

  return dbEnt.query(selectSql);
};
module.exports = {
  ListKasOpname,
  SimpanKasOpname,
  DetailKasOpname,
  UpdateKasOpname,
};
