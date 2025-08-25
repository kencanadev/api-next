const { initializeBranchConnections } = require('../../../../config/orm');

const AnalisBeban = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let quView;
  let whereSQL = [];
  const akunCodes = params.param5.split(';');
  const subCodes = params.param6.split(';');
  const kryCodes = params.param7.split(';');

  const whrAun = akunCodes.map((code) => `(a.nama_akun LIKE "%${code}%")`).join(' OR ');
  const whrSub = subCodes.map((code) => `(b.nama_subledger LIKE "%${code}%")`).join(' OR ');
  const whrKry = kryCodes.map((code) => `(b.nama_subledger LIKE "%${code}%")`).join(' OR ');
  let quUsaha = `#Beban Usaha
SELECT a.no_akun, a.nama_akun, IFNULL(b.nama_subledger,'-') AS nama_subledger, IFNULL(c.nama_kry,'-') AS nama_kry, 
  j.nama_jual, d.jumlah_rp,
  DATE_FORMAT(d.tgl_dokumen,'%d-%m-%Y') tgl,
  DAY(d.tgl_dokumen) tanggal, MONTH(d.tgl_dokumen) bulan, YEAR(d.tgl_dokumen) tahun
FROM tb_d_jurnal d
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_subledger b ON b.kode_akun=d.kode_akun AND b.kode_subledger=d.kode_subledger
LEFT JOIN tb_m_kry c ON c.kode_kry=d.kode_kry
LEFT JOIN tb_m_areajual j on j.kode_jual=d.kode_jual
WHERE (a.subtipe="Beban Usaha") AND `;

  let quAdm = `SELECT a.no_akun, a.nama_akun, IFNULL(b.nama_subledger,'-') AS nama_subledger, IFNULL(c.nama_kry,'-') AS nama_kry, 
  j.nama_jual, d.jumlah_rp,
  DATE_FORMAT(d.tgl_dokumen,'%d-%m-%Y') tgl,
  DAY(d.tgl_dokumen) tanggal, MONTH(d.tgl_dokumen) bulan, YEAR(d.tgl_dokumen) tahun
FROM tb_d_jurnal d
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_subledger b ON b.kode_akun=d.kode_akun AND b.kode_subledger=d.kode_subledger
LEFT JOIN tb_m_kry c ON c.kode_kry=d.kode_kry
LEFT JOIN tb_m_areajual j on j.kode_jual=d.kode_jual
WHERE (a.subtipe="Beban Adm dan Umum") AND `;
  let quLain = `#Beban Usaha Lain
SELECT a.no_akun, a.nama_akun, IFNULL(b.nama_subledger,'-') AS nama_subledger, IFNULL(c.nama_kry,'-') AS nama_kry, 
  j.nama_jual, d.jumlah_rp,
  DATE_FORMAT(d.tgl_dokumen,'%d-%m-%Y') tgl,
  DAY(d.tgl_dokumen) tanggal, MONTH(d.tgl_dokumen) bulan, YEAR(d.tgl_dokumen) tahun
FROM tb_d_jurnal d
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_subledger b ON b.kode_akun=d.kode_akun AND b.kode_subledger=d.kode_subledger
LEFT JOIN tb_m_kry c ON c.kode_kry=d.kode_kry
LEFT JOIN tb_m_areajual j on j.kode_jual=d.kode_jual
WHERE (a.subtipe="Beban Usaha Lain") AND `;
  if (params.param3 !== 'all') {
    whereSQL.push(`(d.kode_jual between "%${params.param3}%"`);
  }
  if (params.param5 !== 'all') {
    whereSQL.push(`(${whrAun})`);
  }
  if (params.param6 !== 'all') {
    whereSQL.push(`(${whrSub})`);
  }
  if (params.param7 !== 'all') {
    whereSQL.push(`(${whrKry})`);
  }
  // PARAMETER
  if (params.param1 !== 'all') {
    whereSQL.push(`(d.tgl_dokumen between "${params.param1}"`);
    if (params.param2 !== 'all') {
      whereSQL.push(`"${params.param2} 23:59:59")`);
    } else {
      whereSQL.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59")`);
    }
  }

  if (whereSQL.length > 0) {
    quUsaha += whereSQL.join(' AND ');
    quAdm += whereSQL.join(' AND ');
    quLain += whereSQL.join(' AND ');
  } else {
    quUsaha += '1';
    quAdm += '1';
    quLain += '1';
  }
  if (params.param4 == 0) {
    quView = `select * from (( ${quUsaha} ) union all ( ${quAdm} ) union all ( ${quLain} )) a order by no_akun`;
  } else if (params.param4 == 1) quView = quUsaha;
  else if (params.param4 == 2) quView = quAdm;
  else if (params.param4 == 3) quView = quLain;

  return dbEnt.query(quView);
};

module.exports = {
  AnalisBeban,
};
