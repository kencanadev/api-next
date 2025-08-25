const { initializeBranchConnections } = require('../../../../../config/orm');
const moment = require('moment');
const ListDaftarBuktiTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT 
  a.kode_dokumen,a.no_ttp,a.tgl_ttp,r.nama_relasi,s.nama_sales,
  a.jml_bayar,
  a.filegambar_ttp,
  a.filegambar_scan,
  IFNULL(t.filegambar,'') AS filegambar_ttd,
  IFNULL(u.filegambar,'') AS filegambar_kuasa,
  a.userid_scan,a.tgl_scan,a.ttd,a.catatan,
  IF(IFNULL(a.filegambar_scan,'')='','N','Y') AS tombol,
  IF(IFNULL(a.filegambar_ttp,'')='','N','Y') AS tombol_ttp,
  IF(IFNULL(t.filegambar,'')='','N','Y') AS tombol_ttd,
  c.kode_cust
FROM tb_m_keuangan_mbl a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_sales
LEFT JOIN (
SELECT DISTINCT kode_dokumen,filegambar FROM tb_images
WHERE dokumen='CS' AND id_dokumen=4
) t ON t.kode_dokumen=c.kode_cust
LEFT JOIN (
SELECT DISTINCT kode_dokumen,filegambar FROM tb_images
WHERE dokumen='CS' AND id_dokumen=5
) u ON u.kode_dokumen=c.kode_cust
 WHERE NOT(app_batal="Y" or batal="Y") AND
   `;
  if (params.param1 !== 'all') {
    conditions.push(`a.filegambar_scan = '${params.param1}'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`a.no_ttp LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.tgl_ttp between '${params.param3}'`);
    if (params.param4 !== 'all') {
      conditions.push(`'${params.param4} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
    }
  }

  if (params.param5 !== 'all') {
    conditions.push(`r.nama_relasi like  '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`s.nama_sales like  '${params.param6}%'`);
  }

  if (params.param7 !== 'all') {
    conditions.push(`a.tgl_scan between '${params.param7}'`);
    if (params.param8 !== 'all') {
      conditions.push(`${params.param8} 23:59:59'`);
    } else {
      conditions.push(`${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.userid_scan LIKE '${params.param9}%'`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`a.proses LIKE '${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`IF(IFNULL(a.filegambar_ttp,"")="","N","Y") like "${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`IF(IFNULL(a.filegambar_scan,"")="","N","Y") like  "${params.param12}"`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`IFNULL(a.ttd,"X") like "${params.param13}"`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by no_ttp`;
  return dbEnt.query(selectSql);
};
const UpdateDaftarTTP = async (body, connection, t) => {
  try {
    const quUpdate = `UPDATE tb_m_keuangan_mbl SET filegambar_scan = ?, userid_scan = ?, tgl_scan = ?, ttd = ?, catatan = ? WHERE kode_dokumen = ?`;
    const valueUpdate = [
      body.filegambar_scan,
      body.userid_scan,
      body.tgl_scan,
      body.ttd,
      body.catatan,
      body.kode_dokumen,
    ];
    await connection.query(quUpdate, {
      replacements: valueUpdate,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListDaftarBuktiTTP,
  UpdateDaftarTTP,
};
