const { initializeBranchConnections } = require("../../../../../config/orm");

const ListHKO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const blnField = params.param3.split(';');
  let conditions = [];
  selectSql = `
    select * from 
        (
        SELECT m.kode_hks_om,m.jabatan,m.kode_sales,m.tahun,m.bulan,m.userid,m.tgl_update,m.keterangan,
            IF(IFNULL(m.jabatan,'')='OM',m.nama,s.nama_sales) AS nama,
            CAST(
            CASE m.bulan
                WHEN 1 THEN 'Januari'
                WHEN 2 THEN 'Februari'
                WHEN 3 THEN 'Maret'
                WHEN 4 THEN 'April'
                WHEN 5 THEN 'Mei'
                WHEN 6 THEN 'Juni'
                WHEN 7 THEN 'Juli'
                WHEN 8 THEN 'Agustus'
                WHEN 9 THEN 'September'
                WHEN 10 THEN 'Oktober'
                WHEN 11 THEN 'November'
                WHEN 12 THEN 'Desember'
            END AS CHAR(10) 
            ) nama_bln
        FROM tb_m_hks_om m
        LEFT OUTER JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
        )a
  `;
  if (params.param1 !== 'all') {
    conditions.push(` nama like ${params.param1}%`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tahun LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`bulan IN (${blnField.map((code) => `${code}`).join(', ')})`);
  }
  if (conditions.length > 0) {
    selectSql += ` WHERE `;
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by tahun`;
  return dbEnt.query(selectSql);
}

const MasterHKO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT m.kode_hks_om,m.jabatan,m.kode_sales,m.tahun,m.bulan,m.userid,m.tgl_update,m.keterangan,
        IF(IFNULL(m.jabatan,'')='OM',m.nama,s.nama_sales) AS nama,
        CAST(
        CASE m.bulan
            WHEN 1 THEN 'Januari'
            WHEN 2 THEN 'Februari'
            WHEN 3 THEN 'Maret'
            WHEN 4 THEN 'April'
            WHEN 5 THEN 'Mei'
            WHEN 6 THEN 'Juni'
            WHEN 7 THEN 'Juli'
            WHEN 8 THEN 'Agustus'
            WHEN 9 THEN 'September'
            WHEN 10 THEN 'Oktober'
            WHEN 11 THEN 'November'
            WHEN 12 THEN 'Desember'
        END AS CHAR(10) 
        ) nama_bln
    FROM tb_m_hks_om m
    LEFT OUTER JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
    where kode_hks_om=:kode_hks_om
  `;
  
  return dbEnt.query(selectSql, {
    replacements: {
      kode_hks_om: params.param1,
    },
  });
}

const DetailHKO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT CAST(@rn:=IFNULL(@rn,0)+1 AS SIGNED) AS id, m.*,
        c.no_cust,if(r.nama_relasi<>'',r.nama_relasi,m.nama_tujuan) as nama_relasi, r.alamat, DAY(m.tgl_hks) AS hari,
        IF(IFNULL(m.file_gambar1,'')='','N','Y') AS tombolIn,
        IF(IFNULL(m.file_gambar2,'')='','N','Y') AS tombolOut,
        CAST(NULL AS CHAR(1)) AS tombolmapIn,
        CAST(NULL AS CHAR(1)) AS tombolmapOut,
        CEIL(TIME_TO_SEC((TIMEDIFF(m.jam_ci, m.jam_co))) / 60) AS lama_kunjung,
        IF(IFNULL(m.koreksisebelum,'') ='', n.koreksi,m.koreksisebelum) 
        AS koreksi_sebelumnya
        
        FROM tb_d_hks_om m
        LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_tujuan
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
        LEFT JOIN (SELECT MAX(tgl_hks) AS max_tgl,nama_tujuan,koreksi,kode_hks_om,id_hks_om  FROM
            tb_d_hks_om 
            WHERE koreksi<>NULL OR koreksi<>''
            GROUP BY nama_tujuan
            ) n ON n.nama_tujuan=m.nama_tujuan AND n.max_tgl<m.tgl_hks
        WHERE m.kode_hks_om=:kode_hks_om
        ORDER BY m.tgl_hks,m.id_hks_om
        ;`;
  
  return dbEnt.query(selectSql, {
    replacements: {
      kode_hks_om: params.param1,
    },
  });
}

const quTanggalHKO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT 
    CAST(NULL AS CHAR(1)) AS id,
    CAST(NULL AS CHAR(10)) AS hari,
    CAST(NULL AS DATE) AS tanggal,
    CAST(NULL AS CHAR(1)) AS libur,
    CAST(NULL AS CHAR(75)) AS keterangan
   `;
  return dbEnt.query(selectSql);
}
const quLiburHKO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_libur where DATE_FORMAT(tgl_libur,'%Y%m') = :th_bl `;
  return dbEnt.query(selectSql, {
    replacements: {
      th_bl: params.param2,
    },
  }
  );
}

const UpdateDetailHKO = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_d_hks_om SET kode_hks_om = ?, id_hks_om = ?, tgl_hks = ?, kode_tujuan = ?, nama_tujuan = ?, tipe_tujuan = ?, jam_ci = ?, lat_ci = ?, long_ci = ?, jam_co = ?, lat_co = ?, long_co = ?, durasi = ?, radius = ?, ket_radius_50_m = ?, hasil_kunjungan = ?, file_gambar1 = ?, file_gambar2 = ?, file_gambar3 = ?, file_gambar4 = ?, catatan = ?, userid = ?, tgl_update = ?, validasi = ?, tgl_validasi = ?, ket_validasi = ?, koreksisebelum = ?, koreksi = ?, tgl_koreksi = ?, tgl_upd_koreksi = ? WHERE kode_hks_om = ? AND tgl_hks = ? and nama_tujuan= ?`;
      const values = [
        body.kode_hks_om,
        body.id_hks_om,
        body.tgl_hks,
        body.kode_tujuan,
        body.nama_tujuan,
        body.tipe_tujuan,
        body.jam_ci,
        body.lat_ci,
        body.long_ci,
        body.jam_co,
        body.lat_co,
        body.long_co,
        body.durasi,
        body.radius,
        body.ket_radius_50_m,
        body.hasil_kunjungan,
        body.file_gambar1,
        body.file_gambar2,
        body.file_gambar3,
        body.file_gambar4,
        body.catatan,
        body.userid,
        body.tgl_update,
        body.validasi,
        body.tgl_validasi,
        body.ket_validasi,
        body.koreksisebelum,
        body.koreksi,
        body.tgl_koreksi,
        body.tgl_upd_koreksi,
        body.Old_kode_hks_om,
        body.Old_tgl_hks,
        body.Old_nama_tujuan,
      ];
      await dbEnt.query(query, {
        replacements: values,
        transaction: t,
      });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}


const UpdateHKO = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_hks_om SET jabatan = ?, kode_sales = ?, tahun = ?, bulan = ?, userid = ?, tgl_update = ?, keterangan = ?, nama = ? WHERE kode_hks_om = ?`;
    const quDeleteDetail = `DELETE FROM tb_d_hks_om WHERE kode_hks_om = ? AND tgl_hks = ? and nama_tujuan= ?`
    const quDetail = `INSERT INTO tb_d_hks_om ( kode_hks_om, id_hks_om, tgl_hks, kode_tujuan, nama_tujuan, tipe_tujuan, jam_ci, lat_ci, long_ci, jam_co, lat_co, long_co, durasi, radius, ket_radius_50_m, hasil_kunjungan, file_gambar1, file_gambar2, file_gambar3, file_gambar4, catatan, userid, tgl_update, validasi, tgl_validasi, ket_validasi, koreksisebelum, koreksi, tgl_koreksi, tgl_upd_koreksi) VALUES (  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const masterValues = [
      body.jabatan,
      body.kode_sales,
      body.tahun,
      body.bulan,
      body.userid,
      body.tgl_update,
      body.keterangan,
      body.nama,
      body.kode_hks_om
    ]
    await dbEnt.query(quMaster, {
      replacements: masterValues,
      transaction: t
    })
    for (const detail of body.detail) {
      const deleteValues = [detail.kode_hks_om, detail.tgl_hks, detail.nama_tujuan];
      await dbEnt.query(quDeleteDetail, {
        replacements: deleteValues,
        transaction: t
      });
    }
    for (const detail of body.detail) {
      const detailValues = [
        detail.kode_hks_om,
        detail.id_hks_om,
        detail.tgl_hks,
        detail.kode_tujuan,
        detail.nama_tujuan,
        detail.tipe_tujuan,
        detail.jam_ci,
        detail.lat_ci,
        detail.long_ci,
        detail.jam_co,
        detail.lat_co,
        detail.long_co,
        detail.durasi,
        detail.radius,
        detail.ket_radius_50_m,
        detail.hasil_kunjungan,
        detail.file_gambar1,
        detail.file_gambar2,
        detail.file_gambar3,
        detail.file_gambar4,
        detail.catatan,
        detail.userid,
        detail.tgl_update,
        detail.validasi,
        detail.tgl_validasi,
        detail.ket_validasi,
        detail.koreksisebelum,
        detail.koreksi,
        detail.tgl_koreksi,
        detail.tgl_upd_koreksi
      ];
      await dbEnt.query(quDetail, {
        replacements: detailValues,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}

const HapusDetailHKO = async (body, dbEnt, t) => {
  try {
    const query = `DELETE FROM tb_d_hks_om WHERE kode_hks_om = ? AND tgl_hks = ? and nama_tujuan= ?`
    const values = [
      body.Old_kode_hks_om,
      body.Old_tgl_hks,
      body.Old_nama_tujuan
    ];
    await dbEnt.query(query, {
      replacements: values,
      transaction: t
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}

module.exports = {
    ListHKO,
    MasterHKO,
    DetailHKO,
    quTanggalHKO,
    quLiburHKO,
    UpdateDetailHKO,
    UpdateHKO,
    HapusDetailHKO,
}