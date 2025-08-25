const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const ListBOK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT m.*,
CASE WHEN n.kode_fk IS NULL AND k.kode_fk IS NULL THEN 'Terbuka'
     WHEN n.kode_fk IS NOT NULL AND k.kode_fk IS NULL THEN 'Proses'
     ELSE 'Tertutup' END AS st,
#IF(k.kode_fk IS NULL,'Terbuka','Tertutup') AS st,
'N' AS isdel
FROM  tb_m_fk m
LEFT JOIN tb_m_keuangan_master n ON n.kode_fk=m.kode_fk
LEFT JOIN tb_m_keuangan k ON k.kode_fk=m.kode_fk WHERE
tgl_fk between "${params.param1}" and "${params.param2} 23:59:59" AND 
   `;

  if (params.param3 !== 'all') {
    conditions.push(`no_fk LIKE '${params.param3}%' `);
  }
  if (params.param4 !== 'all') {
    conditions.push(`nopol LIKE '${params.param4}%' `);
  }
  if (params.param5 !== 'all') {
    conditions.push(`tujuan LIKE '${params.param5}%' `);
  }
  if (params.param6 !== 'all') {
    conditions.push(`pengemudi LIKE '${params.param6}%' `);
  }
  if (params.param7 !== 'all') {
    conditions.push(`keterangan LIKE '${params.param7}%' `);
  }
  if (params.param8 !== 'all') {
    conditions.push(`m.batal = '${params.param8}' `);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY nopol`;

  return dbEnt.query(selectSql);
};
const SimpanBOKDashboard = async (body, connection) => {
  try {
    const [pUcodeBOK] = await getSp_GenerateUcode(body.entitas, 'BO');
    kodeBOK = pUcodeBOK[0]['@pUcode'];
    const quMFK = `INSERT INTO tb_m_fk ( kode_fk, no_fk, tgl_fk, nopol, tujuan, pengemudi, spbu, liter, nominal, servis, jenis_servis, kmawal, kmakhir, kmjarak, jalan, kenek, parkir, tol, bongkar, mel, lain, rasio, jumlah_mu, keterangan, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() )`;
    const value = [
      kodeBOK,
      body.no_fk,
      body.tgl_fk,
      body.nopol,
      body.tujuan,
      body.pengemudi,
      body.spbu,
      body.liter,
      body.nominal,
      body.servis,
      body.jenis_servis,
      body.kmawal,
      body.kmakhir,
      body.kmjarak,
      body.jalan,
      body.kenek,
      body.parkir,
      body.tol,
      body.bongkar,
      body.mel,
      body.lain,
      body.rasio,
      body.jumlah_mu,
      body.keterangan,
      body.userid,
    ];
    await connection.query(quMFK, value);
    return {
      kodeDokumen: kodeBOK,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data : ' + error.message);
  }
};
const ListJenisServisBOK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select *  from tb_m_servis order by jenis_servis
   `;
  return dbEnt.query(selectSql);
};

const SimpanJenisServisBOK = async (body, connection) => {
  try {
    const quServiceInsert = `INSERT INTO tb_m_servis (jenis_servis, userid, tgl_update) VALUES (?, ?, NOW())`;
    const quServiceUpdate = `UPDATE tb_m_servis SET jenis_servis = ?, userid = ?, tgl_update = NOW() WHERE jenis_servis = ?`;
    const quServiceDelete = `DELETE FROM tb_m_servis WHERE jenis_servis = ?`;
    if (body.proses === 'CREATE') {
      const value = [body.jenis_servis, body.userid];
      const [result] = await connection.query(quServiceInsert, value);
      return result;
    } else if (body.proses === 'UPDATE') {
      const value = [body.new_jenis_servis, body.userid, body.jenis_servis];
      const [result] = await connection.query(quServiceUpdate, value);
      return result;
    } else if (body.proses === 'DELETE') {
      const value = [body.jenis_servis];
      const [result] = await connection.query(quServiceDelete, value);
      return result;
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data : ' + error.message);
  }
};
const UpdateBOKDashboard = async (body, connection) => {
  try {
    const qu = `UPDATE tb_m_fk SET no_fk = ?, tgl_fk = ?, nopol = ?, tujuan = ?, pengemudi = ?, spbu = ?, liter = ?, nominal = ?, servis = ?, jenis_servis = ?, kmawal = ?, kmakhir = ?, kmjarak = ?, jalan = ?, kenek = ?, parkir = ?, tol = ?, bongkar = ?, mel = ?, lain = ?, rasio = ?, jumlah_mu = ?, keterangan = ?, userid = ?, tgl_update = NOW(), batal = ? WHERE kode_fk = ?`;
    const value = [
      body.no_fk,
      body.tgl_fk,
      body.nopol,
      body.tujuan,
      body.pengemudi,
      body.spbu,
      body.liter,
      body.nominal,
      body.servis,
      body.jenis_servis,
      body.kmawal,
      body.kmakhir,
      body.kmjarak,
      body.jalan,
      body.kenek,
      body.parkir,
      body.tol,
      body.bongkar,
      body.mel,
      body.lain,
      body.rasio,
      body.jumlah_mu,
      body.keterangan,
      body.userid,
      body.batal,
      body.kode_fk,
    ];

    const [result] = await connection.query(qu, value);
    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data : ' + error.message);
  }
};

const DialogKendaraanBOK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT a.nopol,a.noranka,a.merek,a.jenis,IFNULL(b.kmawal,0) AS kmawal
FROM tb_m_kendaraan a
LEFT JOIN (
  SELECT nopol,MAX(kmakhir) AS kmawal
  FROM tb_m_fk WHERE tgl_fk>="2022-01-01 00:00:00"
  GROUP BY nopol
) b ON b.nopol=a.nopol where aktif="Y" order by nopol
   `;
  return dbEnt.query(selectSql);
};

const AnalisaBOK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  let quView = ``;
  let quServis = `# Beban Service
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN SERVIS' AS CHAR(35)) AS jenis,
   CAST(m.jenis_servis AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, servis AS nominal
FROM tb_m_fk m WHERE (m.servis>0)  AND
`;
  let quBBM = `# Beban BBM
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN BBM' AS CHAR(35)) AS jenis,
   CAST(m.spbu AS CHAR(50)) AS keterangan, 
   m.liter AS liter, m.nominal AS nominal
FROM tb_m_fk m WHERE (m.nominal>0) AND
`;
  let quJalan = `# Beban Uang Jalan
    SELECT 
      m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
      DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
      m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
      CAST('UANG JALAN SOPIR' AS CHAR(50)) AS keterangan, 
      0.0000 AS liter, m.jalan AS nominal
      FROM tb_m_fk m WHERE (m.jalan>0) AND`;
  let quKenek = `# Beban Kenek 
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('UANG KENEK' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.kenek AS nominal
FROM tb_m_fk m WHERE (m.kenek>0) AND
`;
  let quParkir = `# Beban Parkir
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('PARKIR' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.parkir AS nominal
FROM tb_m_fk m WHERE (m.parkir>0) AND
`;
  let quTol = `# Beban Tol
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('TOL' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.tol AS nominal
FROM tb_m_fk m WHERE (m.tol>0) AND
`;
  let quBongkar = `# Beban Bongkar Muat
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('BONGKAR MUAT' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.bongkar AS nominal
FROM tb_m_fk m WHERE (m.bongkar>0) AND
`;
  let quMel = `# Beban Mel
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('MEL' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.mel AS nominal
FROM tb_m_fk m WHERE (m.mel>0) AND
`;
  let quLain = `# Beban Lainnya
SELECT 
   m.nopol, m.tujuan, m.pengemudi, DATE_FORMAT(m.tgl_fk,'%d-%m-%Y') tgl,
   DAY(m.tgl_fk) tanggal, MONTH(m.tgl_fk) bulan, YEAR(m.tgl_fk) tahun,   
   m.no_fk AS dokumen, CAST('BEBAN LAINNYA' AS CHAR(35)) AS jenis,
   CAST('LAIN-LAIN' AS CHAR(50)) AS keterangan, 
   0.0000 AS liter, m.lain AS nominal
FROM tb_m_fk m WHERE (m.lain>0) AND
`;

  conditions.push(`(m.tgl_fk between "${params.param2}" and "${params.param3} 23:59:59")`);
  if (params.param4 !== 'all') {
    const nopolConditions = params.param4.split(',').map((value) => {
      return `(m.nopol LIKE "%${value.trim()}%")`;
    });
    conditions.push(`(${nopolConditions.join(' OR ')})`);
  }
  if (params.param5 !== 'all') {
    const tujuanConditions = params.param5.split(',').map((value) => {
      return `(m.tujuan LIKE "%${value.trim()}%")`;
    });
    conditions.push(`(${tujuanConditions.join(' OR ')})`);
  }
  if (params.param6 !== 'all') {
    const pengemudiConditions = params.param6.split(',').map((value) => {
      return `(m.pengemudi LIKE "%${value.trim()}%")`;
    });
    conditions.push(`(${pengemudiConditions.join(' OR ')})`);
  }
  if (params.param7 !== 'all') {
    const spbuConditions = params.param7.split(',').map((value) => {
      return `(m.spbu LIKE "%${value.trim()}%")`;
    });
    conditions.push(`(${spbuConditions.join(' OR ')})`);
  }
  if (params.param8 !== 'all') {
    const servisConditions = params.param8.split(',').map((value) => {
      return `(m.jenis_servis LIKE "%${value.trim()}%")`;
    });
    conditions.push(`(${servisConditions.join(' OR ')})`);
  }
  if (conditions.length > 0) {
    quServis += conditions.join(' AND ');
    quBBM += conditions.join(' AND ');
    quJalan += conditions.join(' AND ');
    quKenek += conditions.join(' AND ');
    quParkir += conditions.join(' AND ');
    quTol += conditions.join(' AND ');
    quBongkar += conditions.join(' AND ');
    quMel += conditions.join(' AND ');
    quLain += conditions.join(' AND ');
  } else {
    quView += '1';
  }
  if (params.param1 == 0) {
    quView = ` select * from (( ${quServis} ) union all ( ${quBBM} ) union all ( ${quJalan} ) union all ( ${quKenek} ) union all ( ${quParkir} ) union all ( ${quTol} ) union all ( ${quBongkar} ) union all ( ${quMel} ) union all ( ${quLain} )) a `;
  } else if (params.param1 == 1) {
    quView = quServis;
  } else if (params.param1 == 2) {
    quView = quBBM;
  } else if (params.param1 == 3) {
    quView = ` select * from (( ${quJalan} ) union all ( ${quKenek} ) union all ( ${quParkir} ) union all ( ${quTol} ) union all ( ${quBongkar} ) union all ( ${quMel} )  union all ( ${quLain} )) a `;
  } else if (params.param1 == 4) {
    quView = quJalan;
  } else if (params.param1 == 5) {
    quView = quKenek;
  } else if (params.param1 == 6) {
    quView = quParkir;
  } else if (params.param1 == 7) {
    quView = quTol;
  } else if (params.param1 == 8) {
    quView = quBongkar;
  } else if (params.param1 == 9) {
    quView = quMel;
  } else if (params.param1 == 10) {
    quView = quLain;
  }
  return dbEnt.query(quView);
};
module.exports = {
  ListBOK,
  SimpanBOKDashboard,
  ListJenisServisBOK,
  SimpanJenisServisBOK,
  UpdateBOKDashboard,
  DialogKendaraanBOK,
  AnalisaBOK,
};
