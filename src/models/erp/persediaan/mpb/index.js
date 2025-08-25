const moment = require('moment');
const {
  dbPool,
  dbPool999,
  xdbPool911,
  dbPoolSales,
  dbPoolFasdbs,
  dbPool100,
  dbPool114,
  dbPool102,
  dbPool103,
  dbPool104,
  dbPool105,
  dbPool106,
  dbPool107,
  dbPool109,
  dbPool110,
  dbPool111,
  dbPool112,
  dbPool113,
  dbPool116,
  dbPool118,
  dbPool119,
  dbPool120,
  dbPool121,
  dbPool122,
  dbPool300,
  dbPool301,
  dbPool302,
  dbPool303,
  dbPool800,
  dbPool898,
  dbPoolHris,
  dbPool201,
} = require('../../../../config/database');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

// const dbPools = {
//   99999: dbPool999,
//   911: xdbPool911,
//   100: dbPool100,
//   102: dbPool102,
//   114: dbPool114,
//   103: dbPool103,
//   104: dbPool104,
//   105: dbPool105,
//   106: dbPool106,
//   107: dbPool107,
//   109: dbPool109,
//   110: dbPool110,
//   111: dbPool111,
//   112: dbPool112,
//   113: dbPool113,
//   116: dbPool116,
//   118: dbPool118,
//   119: dbPool119,
//   120: dbPool120,
//   121: dbPool121,
//   122: dbPool122,
//   300: dbPool300,
//   301: dbPool301,
//   302: dbPool302,
//   303: dbPool303,
//   800: dbPool800,
//   898: dbPool898,
//   999: dbPool999,
//   201: dbPool201,
// };

const getListMPB = async (ent, param1, param2, param3, param4, param5, param6) => {
  const currentDate = new Date().toISOString().slice(0, 10);
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }
  if (param2 === 'all') {
    var param2Modified = '2000-01-01';
  } else {
    var param2Modified = param2;
  }
  if (param3 === 'all') {
    var param3Modified = currentDate;
  } else {
    var param3Modified = param3;
  }
  if (param4 === 'all') {
    var param4Modified = '%';
  } else {
    var param4Modified = param4;
  }
  if (param5 === 'all') {
    var param5Modified = '%';
  } else {
    var param5Modified = param5;
  }
  if (param6 === 'all') {
    var param6Modified = '%';
  } else {
    var param6Modified = param6;
  }

  const setSqlTanggal = `SET @tanggalmpb = CONCAT(?, ' 23:59:59')`;
  const selectSql = `
    SELECT 
    a.*, 
    b.nama_gudang, 
    d.nama_relasi AS nama_supp 
  FROM 
    tb_m_mpb a 
    LEFT OUTER JOIN tb_m_gudang b ON b.kode_gudang = a.kode_gudang 
    LEFT OUTER JOIN tb_m_supp c ON c.kode_supp = a.kode_supp 
    LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
  WHERE 
    no_mpb LIKE ? 
    AND tgl_mpb BETWEEN ? 
    AND @tanggalmpb 
    AND d.nama_relasi LIKE ?
    AND a.kode_gudang LIKE ?  
    AND status LIKE ?
  ORDER BY 
    no_mpb 
             `;

  const paramstgl = [param3Modified];

  const params = [
    `${param1Modified}%`,
    param2Modified,
    `${param4Modified}%`,
    `${param5Modified}%`,
    `${param6Modified}%`,
  ];

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  // return dbEnt.query(selectSql);
  return dbEnt
    .query(setSqlTanggal, { replacements: paramstgl })
    .then(() => dbEnt.query(selectSql, { replacements: params }));
};

const get_ListBarangMPB = async (ent, whr, hvg) => {
  // Where condition
  const SqlWhere =
    '(a.qty_std-IFNULL(a.qty_retur,0))>0 AND b.status<>"Terbuka" AND b.status<>"Approval" AND i.status="Terbuka"';
  let strWhere = whr;
  if (strWhere.trim() != '') {
    if (strWhere.trim().substring(0, 5).toLowerCase() != 'where') {
      strWhere = `where ${whr} `;
    }
  } else {
    strWhere = 'where true ';
  }
  if (SqlWhere.trim() != '') {
    strWhere = strWhere + ' and ' + SqlWhere;
  }

  // Having condition
  const SqlHaving = '';
  let strHaving = hvg;
  if (strHaving.trim() != '') {
    if (strHaving.trim().substring(0, 6).toLowerCase() != 'having') {
      strHaving = `having ${hvg} `;
    }
  } else {
    strHaving = 'having true ';
  }
  if (SqlHaving.trim() != '') {
    strHaving = strHaving + ' and ' + SqlHaving;
  }

  const SqlSelect = `
      SELECT 
      CAST(IFNULL(h.kode_fb,a.kode_lpb) AS CHAR(12)) kode_dok,
      CAST(IFNULL(h.id_fb,a.id_lpb) AS CHAR(6)) id_dok,
      a.kode_sp,a.id_sp,a.kode_pp,a.id_pp,a.kode_item,a.diskripsi,a.satuan,a.sat_std,
      IFNULL(h.qty,a.qty) qty,
      a.kode_mu,a.kurs,a.kurs_pajak,a.pajak,
      CAST(IFNULL(h.harga_mu,a.harga_mu) AS DECIMAL(18,4)) harga_mu,
      CAST(IFNULL(h.diskon,a.diskon) AS CHAR(25)) diskon,
      CAST(IFNULL(h.diskon_mu,a.diskon_mu) AS DECIMAL(18,4)) diskon_mu,
      CAST(IFNULL(h.potongan_mu,a.potongan_mu) AS DECIMAL(18,4)) potongan_mu,
      CAST(IFNULL(h.kode_pajak,a.kode_pajak) AS CHAR(1)) kode_pajak,
      CAST(IFNULL(h.include,a.include) AS CHAR(1)) include,
      CAST(IFNULL(h.pajak_mu,a.pajak_mu) AS DECIMAL(18,4)) pajak_mu,
      CAST(IFNULL(h.jumlah_mu,a.jumlah_mu) AS DECIMAL(18,4)) jumlah_mu,
      CAST(IFNULL(h.jumlah_rp,a.jumlah_rp) AS DECIMAL(18,4)) jumlah_rp,
      CAST(IFNULL(h.ket,a.ket) AS CHAR(50)) ket,
      CAST(IFNULL(h.kode_dept,a.kode_dept) AS CHAR(12)) kode_dept,
      CAST(IFNULL(h.kode_kerja,a.kode_kerja) AS CHAR(12)) kode_kerja,
      CAST(IFNULL(i.no_fb,b.no_lpb) AS CHAR(36)) no_dok,
      CAST(IFNULL(i.tgl_fb,b.tgl_lpb) AS DATETIME) tgl_dok,
      CAST(b.no_reff AS CHAR(30)) no_sj,
      CAST(b.tgl_sj AS DATETIME) tgl_sj,
      c.catatan AS ket_pajak,
      f.no_item,f.grp,f.tipe,f.berat brt,f.kode_akun_persediaan,
      g.kena_pajak,
      b.status,
      a.kode_lpb, a.id_lpb
    FROM tb_d_lpb a
    LEFT JOIN tb_m_lpb b ON b.kode_lpb = a.kode_lpb
    LEFT JOIN tb_m_pajak c ON c.kode_pajak = a.kode_pajak
    LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
    LEFT JOIN tb_m_sp g ON g.kode_sp = a.kode_sp
    LEFT JOIN tb_d_fb h ON h.kode_lpb=a.kode_lpb AND h.id_lpb=a.id_lpb
    LEFT JOIN tb_m_fb i ON i.kode_fb=h.kode_fb 
    ${strWhere}
    ${strHaving}
    ORDER BY diskripsi
  `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return dbEnt.query(SqlSelect);
};

const getMasterMpb = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,
       c.nama_relasi nama_supp,
       b.tipe tipe_supp,
       b.no_supp,
       b.kode_pajak,
       b.kode_mu,
       b.kode_akun_hutang,
       d.nama_gudang,
       e.no_akun no_hutang,
       e.nama_akun nama_hutang,
       e.tipe tipe_hutang,
       g.nilai AS pajak,
       g.kode_akun_pajakbeli,
       h.no_akun no_pajakbeli,
       h.nama_akun nama_pajakbeli,
       h.tipe tipe_pajakbeli  
FROM tb_m_mpb a
     LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
     LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
     LEFT OUTER JOIN tb_m_gudang d ON d.kode_gudang=a.kode_gudang
     LEFT OUTER JOIN tb_m_akun e ON e.kode_akun=b.kode_akun_hutang
     LEFT OUTER JOIN tb_m_pajak g ON g.kode_pajak = b.kode_pajak
     LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = g.kode_akun_pajakbeli
WHERE a.kode_mpb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return dbEnt.query(SqlSelect);
};

const getDetailMpb = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,
       b.no_item,CAST(0 AS DECIMAL(18,4)) brt, CAST(b.berat*a.qty_std AS DECIMAL(18,4)) berat,
       CAST(IF(LEFT(a.kode_lpb,2)='pb',d.no_lpb,f.no_fb) AS CHAR(35)) no_dok,
       CAST(IF(LEFT(a.kode_lpb,2)='pb',d.no_reff,g.no_reff) AS CHAR(35)) no_sj,
       CAST(IF(LEFT(a.kode_lpb,2)='pb',d.tgl_sj,g.tgl_sj) AS DATETIME) tgl_sj,
       b.kode_akun_persediaan
FROM tb_d_mpb a
     LEFT OUTER JOIN tb_m_item b ON a.kode_item = b.kode_item
     LEFT OUTER JOIN tb_d_lpb c ON c.kode_lpb=a.kode_lpb AND c.id_lpb=a.id_lpb
     LEFT OUTER JOIN tb_m_lpb d ON d.kode_lpb=c.kode_lpb
     LEFT OUTER JOIN tb_d_fb e ON e.kode_fb=a.kode_lpb AND e.id_fb=a.id_lpb
     LEFT OUTER JOIN tb_m_fb f ON f.kode_fb=e.kode_fb
     LEFT OUTER JOIN tb_m_lpb g ON g.kode_lpb=e.kode_lpb
WHERE kode_mpb = '${param1}'
    `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(SqlSelect);
};

const getListSuppMpb = async (ent, kode_supp) => {
  const SqlSelect = `
  SELECT  
       a.kelas,
       a.kode_supp,
       a.kode_mu,
       a.no_supp,
       a.kode_termin,
       a.diskon_def,
       a.kode_pajak,
       a.catatan,
       a.aktif,
       a.tipe,
       CONCAT(no_supp, '-',nama_relasi) AS subledger,
       b.nama_relasi,
       b.alamat,b.alamat2,b.kota,
       c.nama_termin,
       c.hari,
       c.persen,
       c.tempo,
       c.cod,
       d.kurs,
       d.kurs_pajak,
       e.nilai AS nilai_pajak,
       a.kode_akun_hutang,
       f.no_akun no_hutang,
       f.nama_akun nama_hutang,
       f.tipe tipe_hutang,
       a.kode_akun_beban,
       g.no_akun no_beban,
       g.nama_akun nama_beban,
       g.tipe tipe_beban,
       a.beban_dikirim,
       a.beban_diambil,
       e.kode_akun_pajakbeli,
       h.no_akun no_pajakbeli,
       h.nama_akun nama_pajakbeli,
       h.tipe tipe_pajakbeli
FROM tb_m_supp a
     LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
     LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
     LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
     LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
     LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
     LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
     LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli
 WHERE a.kode_supp IN (SELECT DISTINCT a.kode_supp     
 FROM tb_m_lpb a 
  LEFT OUTER JOIN tb_m_fb b ON b.kode_supp = a.kode_supp     
  WHERE a.status <> "Terbuka" AND b.status = "Terbuka") 
 ORDER BY b.nama_relasi
    `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(SqlSelect);
};

const getKodeSupp = async (ent) => {
  const SqlSelect = `
  SELECT DISTINCT a.kode_supp     
  FROM tb_m_lpb a  
  LEFT OUTER JOIN tb_m_fb b ON b.kode_supp = a.kode_supp     
  WHERE a.status <> "Terbuka" AND b.status = "Terbuka"
    `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(SqlSelect);
};

const postSimpanMPB = async (body, dbEnt, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
      INSERT INTO tb_m_mpb
      (kode_mpb, no_mpb, tgl_mpb, kode_gudang, kode_supp, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const headerValues = [
      pUcode,
      'no_mpb',
      'tgl_mpb',
      'kode_gudang',
      'kode_supp',
      'via',
      'pengemudi',
      'nopol',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_d_mpb
      (kode_mpb, id_mpb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      const detailValues = [
        pUcode,
        'id_mpb',
        'kode_lpb',
        'id_lpb',
        'kode_sp',
        'id_sp',
        'kode_pp',
        'id_pp',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
        'diskon',
        'diskon_mu',
        'potongan_mu',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah_mu',
        'jumlah_rp',
        'ket',
        'kode_dept',
        'kode_kerja',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined ? detail[a] : null;
        }
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }

    for (const detail_jurnal of body.detail_jurnal) {
      const SqlQueryDetailJurnal = `
      INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const detailJurnalValues = [
        pUcode,
        'id_dokumen',
        'dokumen',
        'tgl_dokumen',
        'kode_akun',
        'kode_subledger',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'catatan',
        'no_warkat',
        'tgl_valuta',
        'persen',
        'kode_dept',
        'kode_kerja',
        'approval',
        'posting',
        'rekonsiliasi',
        'tgl_rekonsil',
        'userid',
        'tgl_update',
        'audit',
        'kode_kry',
        'kode_jual',
        'no_kontrak_um',
      ];

      const detailJurnalValuesMapped = detailJurnalValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail_jurnal[a] !== undefined ? detail_jurnal[a] : null;
        }
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailJurnalResult = await connection.query(SqlQueryDetailJurnal, detailJurnalValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailJurnalResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }

    await connection.commit();
    return headerResult;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const patchEditSimpanMPB = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_d_mpb WHERE kode_mpb = '${body.kode_mpb}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete Asli Jurnal
    const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_mpb}'`;

    const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);

    if (!deleteResultJurnal) {
      throw new Error('Gagal menghapus detail jurnal');
    }

    const SqlQueryHeader = `
    UPDATE tb_m_mpb 
    SET
        no_mpb = ?, 
        tgl_mpb = ?, 
        kode_gudang = ?, 
        kode_supp = ?, 
        via = ?, 
        pengemudi = ?, 
        nopol = ?, 
        total_rp = ?, 
        total_diskon_rp = ?, 
        total_pajak_rp = ?, 
        netto_rp = ?, 
        keterangan = ?, 
        status = ?, 
        userid = ?, 
        tgl_update = ?
    WHERE kode_mpb = ?
`;

    const headerValues = [
      'no_mpb',
      'tgl_mpb',
      'kode_gudang',
      'kode_supp',
      'via',
      'pengemudi',
      'nopol',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'kode_mpb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_d_mpb
      (id_mpb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, kode_mpb)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      const detailValues = [
        'id_mpb',
        'kode_lpb',
        'id_lpb',
        'kode_sp',
        'id_sp',
        'kode_pp',
        'id_pp',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
        'diskon',
        'diskon_mu',
        'potongan_mu',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah_mu',
        'jumlah_rp',
        'ket',
        'kode_dept',
        'kode_kerja',
        'kode_mpb',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }

    for (const detail_jurnal of body.detail_jurnal) {
      const SqlQueryDetailJurnal = `
      INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const detailJurnalValues = [
        'kode_dokumen',
        'id_dokumen',
        'dokumen',
        'tgl_dokumen',
        'kode_akun',
        'kode_subledger',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'catatan',
        'no_warkat',
        'tgl_valuta',
        'persen',
        'kode_dept',
        'kode_kerja',
        'approval',
        'posting',
        'rekonsiliasi',
        'tgl_rekonsil',
        'userid',
        'tgl_update',
        'audit',
        'kode_kry',
        'kode_jual',
        'no_kontrak_um',
      ];

      const detailJurnalValuesMapped = detailJurnalValues.map((a) => {
        return detail_jurnal[a] !== undefined ? detail_jurnal[a] : null;
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailJurnalResult = await connection.query(SqlQueryDetailJurnal, detailJurnalValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailJurnalResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const getListMPBDLG = async (ent, param1, param2, param3, param4, param5, param6) => {
  // param1 = kode_supp
  // param2 = kode_gudang
  // param3 = nama kategori
  // param4 = kategori atau non kategori
  // param5 = kustom10
  // param6 = kustom4
  const currentDate = moment().format('YYYY-MM-DD');

  let conditions = [];
  selectSql = `
    SELECT
      CAST(
      IFNULL( h.kode_fb, a.kode_lpb ) AS CHAR ( 12 )) kode_dok,
      CAST(
      IFNULL( h.id_fb, a.id_lpb ) AS CHAR ( 6 )) id_dok,
      a.kode_sp,
      a.id_sp,
      a.kode_pp,
      a.id_pp,
      a.kode_item,
      a.diskripsi,
      a.satuan,
      a.sat_std,
      IFNULL( h.qty, a.qty ) qty,
      a.kode_mu,
      a.kurs,
      a.kurs_pajak,
      a.pajak,
      CAST(
      IFNULL( h.harga_mu, a.harga_mu ) AS DECIMAL ( 18, 4 )) harga_mu,
      CAST(
      IFNULL( h.diskon, a.diskon ) AS CHAR ( 25 )) diskon,
      CAST(
      IFNULL( h.diskon_mu, a.diskon_mu ) AS DECIMAL ( 18, 4 )) diskon_mu,
      CAST(
      IFNULL( h.potongan_mu, a.potongan_mu ) AS DECIMAL ( 18, 4 )) potongan_mu,
      CAST(
      IFNULL( h.kode_pajak, a.kode_pajak ) AS CHAR ( 1 )) kode_pajak,
      CAST(
      IFNULL( h.include, a.include ) AS CHAR ( 1 )) include,
      CAST(
      IFNULL( h.pajak_mu, a.pajak_mu ) AS DECIMAL ( 18, 4 )) pajak_mu,
      CAST(
      IFNULL( h.jumlah_mu, a.jumlah_mu ) AS DECIMAL ( 18, 4 )) jumlah_mu,
      CAST(
      IFNULL( h.jumlah_rp, a.jumlah_rp ) AS DECIMAL ( 18, 4 )) jumlah_rp,
      CAST(
      IFNULL( h.ket, a.ket ) AS CHAR ( 50 )) ket,
      CAST(
      IFNULL( h.kode_dept, a.kode_dept ) AS CHAR ( 12 )) kode_dept,
      CAST(
      IFNULL( h.kode_kerja, a.kode_kerja ) AS CHAR ( 12 )) kode_kerja,
      CAST(
      IFNULL( i.no_fb, b.no_lpb ) AS CHAR ( 36 )) no_dok,
      CAST( IFNULL( i.tgl_fb, b.tgl_lpb ) AS DATETIME ) tgl_dok,
      CAST(
      b.no_reff AS CHAR ( 30 )) no_sj,
      CAST( b.tgl_sj AS DATETIME ) tgl_sj,
      c.catatan AS ket_pajak,
      f.no_item,
      f.grp,
      f.tipe,
      f.berat brt,
      f.kode_akun_persediaan,
      g.kena_pajak,
      b.status,
      a.kode_lpb,
      a.id_lpb 
    FROM
      tb_d_lpb a
      LEFT OUTER JOIN tb_m_lpb b ON b.kode_lpb = a.kode_lpb
      LEFT OUTER JOIN tb_m_pajak c ON c.kode_pajak = a.kode_pajak
      LEFT OUTER JOIN tb_m_item f ON f.kode_item = a.kode_item
      LEFT OUTER JOIN tb_m_sp g ON g.kode_sp = a.kode_sp
      LEFT OUTER JOIN tb_d_fb h ON h.kode_lpb = a.kode_lpb 
      AND h.id_lpb = a.id_lpb
      LEFT OUTER JOIN tb_m_fb i ON i.kode_fb = h.kode_fb 
    WHERE 
    (
      a.qty_std - IFNULL( a.qty_retur, 0 ))> 0 
      AND b.status <> "Terbuka" 
      AND b.status <> "Approval" 
      AND b.kode_supp = "${param1}" 
      AND b.kode_gudang = "${param2}" 
      AND i.status = "Terbuka" 
       `;
  if (param3 !== 'all') {
    conditions.push(`AND f.grp like '${param3}%'`);
  } else {
    conditions.push(`AND f.grp like '%%'`);
  }
  if (param4 !== 'all') {
    conditions.push(`f.kustom10 like '${param4}%'`);
  }
  if (param5 !== 'all') {
    conditions.push(`f.kustom4 like '${param5}%'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
    HAVING
      tgl_dok <= "${currentDate} 23:59:59" 
    ORDER BY
      diskripsi
    `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(selectSql);
};
module.exports = {
  getListMPB,
  get_ListBarangMPB,
  getMasterMpb,
  getDetailMpb,
  getListSuppMpb,
  getKodeSupp,
  postSimpanMPB,
  patchEditSimpanMPB,
  getListMPBDLG,
};
