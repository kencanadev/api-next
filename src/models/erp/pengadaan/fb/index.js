const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

const getListFB = async (ent, param1, param2, param3, param4, param5, param6, param7, param8, param9) => {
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
    var param6Modified = '';
  } else {
    var param6Modified = `AND (
      SELECT 
        db.no_vch 
      FROM 
        tb_d_vch da 
        LEFT JOIN tb_m_vch db ON db.kode_vch = da.kode_vch 
      WHERE 
        da.kode_fb = a.kode_fb 
        AND db.jenis <> 'B' 
      LIMIT 
        1
    ) LIKE '${param6}%'`;
  }
  if (param7 === 'all') {
    var param7Modified = '';
  } else {
    var param7Modified = `AND (
      SELECT 
        da.keterangan 
      FROM 
        tb_d_vch da 
        LEFT JOIN tb_m_vch db ON db.kode_vch = da.kode_vch 
      WHERE 
        da.kode_fb = a.kode_fb 
        AND db.jenis <> 'B' 
      LIMIT 
        1
    ) LIKE '${param7}%'`;
  }
  if (param8 === 'all') {
    var param8Modified = '';
  } else if (param8 === 'Y') {
    var param8Modified = `IFNULL(ppn, "")= "Y" AND`;
  } else if (param8 === 'N') {
    var param8Modified = `IFNULL(ppn, "")= "N" AND`;
  }
  if (param9 === 'all') {
    var param9Modified = '';
  } else {
    var param9Modified = `LIMIT 0,${param9}`;
  }

  const setKodeMu = `SET @mu = (SELECT kode_mu FROM tb_perusahaan LIMIT 1)`;
  const setSqlTanggal = `SET @tanggalfb = CONCAT('${param3Modified}', ' 23:59:59')`;
  const selectSql = `
  SELECT
  a.*,
  (
    SELECT
      db.no_vch
    FROM
      tb_d_vch da
      LEFT JOIN tb_m_vch db ON db.kode_vch = da.kode_vch
    WHERE
      da.kode_fb = a.kode_fb
      AND db.jenis <> 'B'
    LIMIT
      1
  ) AS no_vch,
  (
    SELECT
      da.keterangan
    FROM
      tb_d_vch da
      LEFT JOIN tb_m_vch db ON db.kode_vch = da.kode_vch
    WHERE
      da.kode_fb = a.kode_fb
      AND db.jenis <> 'B'
    LIMIT
      1
  ) AS no_inv
FROM
  (
    SELECT
      f.*,
      udf_statusfaktur(f.kode_fb) st_lunas,
      CAST(
        IF(
          f.kode_mu = @mu,
          FORMAT(f.lunas_mu, 2),
          CONCAT(
            f.kode_mu,
            '; ',
            FORMAT(f.lunas_mu, 2),
            IF(
              f.lunas_pajak > 0,
              FORMAT(f.lunas_pajak, 2),
              ''
            )
          )
        ) AS CHAR(50)
      ) lunas,
      r.nama_relasi,
      r.kode_relasi,
      d.nama_termin,
      l.no_lpb,
      ADDDATE(f.tgl_trxfb,d.hari) AS jatuh_tempo,
      ADDDATE(f.tgl_trxfb,d.tempo) AS mak_by
    FROM
      tb_m_fb f
      LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = f.kode_supp
      LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
      LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = f.kode_termin
      LEFT OUTER JOIN tb_m_lpb l ON l.kode_lpb = f.kode_lpb
  ) a
WHERE
${param8Modified}
  no_fb LIKE '${param1Modified}%'
  AND nama_relasi LIKE '${param4Modified}%'
  AND status LIKE '${param5Modified}%'
  AND tgl_fb BETWEEN "${param2Modified}"
  AND @tanggalfb
  ${param6Modified}${param7Modified}
ORDER BY
  no_fb
${param9Modified}
               `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  // return dbEnt.query(selectSql);
  return dbEnt
    .query(setKodeMu)
    .then(() => dbEnt.query(setSqlTanggal))
    .then(() => dbEnt.query(selectSql));
};

const get_SupplierFB = async (ent, whr) => {
  const SqlWhere = '(kode_supp IN (SELECT DISTINCT kode_supp FROM tb_m_lpb WHERE status="Approval" OR status="Retur"))';

  // Where condition
  let string = whr;
  if (string.trim() != '') {
    if (string.trim().substring(0, 5).toLowerCase() != 'where') {
      string = `where ${whr} `;
    }
  } else {
    string = 'where true ';
  }
  if (SqlWhere.trim() != '') {
    string = string + ' and ' + SqlWhere;
  }

  const SqlSelect = `
    SELECT *
    FROM (  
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
      CONCAT(a.no_supp, "-",b.nama_relasi) AS subledger,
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
    LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
    LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
    LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
    LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
    LEFT JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
    LEFT JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
    LEFT JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli
    ) a
    ${string}
    ORDER BY nama_relasi
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const postSimpanFB = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
    INSERT INTO tb_m_fb
    (
      kode_fb, no_fb, tgl_fb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, 
      kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, 
      total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, 
      memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, 
      total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, 
      kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, 
      userid, tgl_update, kode_lpb, fdo, tgl_trxfb, nota, ppn
    )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `;

    const headerValues = [
      pUcode,
      'no_fb',
      'tgl_fb',
      'tgl_buku',
      'kode_supp',
      'kode_termin',
      'kode_mu',
      'kurs',
      'kurs_pajak',
      'kena_pajak',
      'no_faktur_pajak',
      'total_mu',
      'diskon_dok',
      'diskon_dok_mu',
      'total_diskon_mu',
      'total_pajak_mu',
      'kirim_mu',
      'netto_mu',
      'memo_mu',
      'lunas_mu',
      'memo_pajak',
      'lunas_pajak',
      'total_rp',
      'diskon_dok_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'kirim_rp',
      'netto_rp',
      'total_berat',
      'kode_akun_kirim',
      'kode_akun_diskon_termin',
      'kode_akun_diskon_dok',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'kode_lpb',
      'fdo',
      'tgl_trxfb',
      'nota',
      'ppn',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_d_fb
      (
        kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, 
        kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, 
        kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, 
        pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      const detailValues = [
        pUcode,
        'id_fb',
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
        // detail.kode_kerja !== undefined ? detail.kode_kerja : null,
        //detail.berat (ada field berat unknown)
      ];

      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined ? detail[a] : null;
        }
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail');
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

const get_HeaderFB = async (ent, param1) => {
  const SqlSelect = `
  SELECT  a.*,
  b.no_supp, b.kode_pajak,b.tipe tipe_supp,
  c.nama_relasi AS supplier,
  d.nama_termin, d.tempo, d.hari, d.persen, d.cod, 
        ADDDATE(a.tgl_trxfb,d.hari) AS jatuh_tempo,
        ADDDATE(a.tgl_trxfb,d.tempo) AS mak_byr,
        b.kode_akun_hutang,e.no_akun no_hutang,e.nama_akun nama_hutang, e.tipe tipe_hutang,
        f.no_lpb,f.no_reff no_sj,
        CAST(CASE a.kena_pajak 
                WHEN 'N' THEN 'Tanpa Pajak'
                WHEN 'I' THEN 'Include(I)'
                WHEN 'E' THEN 'Exclude(E)'
             END AS CHAR(12)) pjk
FROM tb_m_fb a
  LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
  LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
        LEFT OUTER JOIN tb_m_lpb f ON f.kode_lpb=a.kode_lpb
  LEFT OUTER JOIN tb_m_termin d ON d.kode_termin=f.kode_termin
        LEFT OUTER JOIN tb_m_akun e ON e.kode_akun=b.kode_akun_hutang
WHERE kode_fb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_DetailFB = async (ent, param1) => {
  const SqlSelect = `
  SELECT	a.*,
	e.no_item,
        udf_berat_item(a.kode_item,0) AS brt,
        CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat,
	f.qty_sisa + IFNULL(a.qty_std,0) AS sisa,
	CONCAT(g.kode_pajak, ' - ', g.catatan) AS catatan_pajak
FROM tb_d_fb a
     LEFT OUTER JOIN tb_m_pajak g ON g.kode_pajak=a.kode_pajak
     LEFT OUTER JOIN tb_m_item e ON e.kode_item=a.kode_item
     LEFT OUTER JOIN tb_d_lpb f ON f.kode_lpb = a.kode_lpb AND f.id_lpb = a.id_lpb
WHERE a.kode_fb = '${param1}'
ORDER BY e.no_item
	  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const patchEditSimpanFB = async (body, dbEnt, dbPoolSales) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_d_fb WHERE kode_fb = '${body.kode_fb}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    const SqlQueryHeader = `
    UPDATE tb_m_fb SET
      no_fb = ?,
      tgl_fb = ?,
      tgl_buku = ?,
      kode_supp = ?,
      kode_termin = ?,
      kode_mu = ?,
      kurs = ?,
      kurs_pajak = ?,
      kena_pajak = ?,
      no_faktur_pajak = ?,
      total_mu = ?,
      diskon_dok = ?,
      diskon_dok_mu = ?,
      total_diskon_mu = ?,
      total_pajak_mu = ?,
      kirim_mu = ?,
      netto_mu = ?,
      memo_mu = ?,
      lunas_mu = ?,
      memo_pajak = ?,
      lunas_pajak = ?,
      total_rp = ?,
      diskon_dok_rp = ?,
      total_diskon_rp = ?,
      total_pajak_rp = ?,
      kirim_rp = ?,
      netto_rp = ?,
      total_berat = ?,
      kode_akun_kirim = ?,
      kode_akun_diskon_termin = ?,
      kode_akun_diskon_dok = ?,
      keterangan = ?,
      status = ?,
      userid = ?,
      tgl_update = ?,
      kode_lpb = ?,
      fdo = ?,
      tgl_trxfb = ?,
      nota = ?,
      ppn = ?
    WHERE kode_fb = ?
  `;

    const headerValues = [
      'no_fb',
      'tgl_fb',
      'tgl_buku',
      'kode_supp',
      'kode_termin',
      'kode_mu',
      'kurs',
      'kurs_pajak',
      'kena_pajak',
      'no_faktur_pajak',
      'total_mu',
      'diskon_dok',
      'diskon_dok_mu',
      'total_diskon_mu',
      'total_pajak_mu',
      'kirim_mu',
      'netto_mu',
      'memo_mu',
      'lunas_mu',
      'memo_pajak',
      'lunas_pajak',
      'total_rp',
      'diskon_dok_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'kirim_rp',
      'netto_rp',
      'total_berat',
      'kode_akun_kirim',
      'kode_akun_diskon_termin',
      'kode_akun_diskon_dok',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'kode_lpb',
      'fdo',
      'tgl_trxfb',
      'nota',
      'ppn',
      'kode_fb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_d_fb
      (
        kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, 
        kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, 
        kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, 
        pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'TMP', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      const detailValues = [
        'kode_fb',
        'id_fb',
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
        // "sat_std",
        'qty_std',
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
      ];

      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }

    const detailUpdate = `
    UPDATE tb_d_fb SET
    sat_std = satuan
    WHERE kode_fb = ?
    `;

    const detailUpdateValues = [body.kode_fb];

    const detailResultUpdate = await connection.query(detailUpdate, detailUpdateValues);

    await connection.commit();
    return [headerResult, detailResultUpdate];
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

const get_DetailFB_Print = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,
  b.no_fb,
  b.tgl_fb,b.tgl_trxfb,  
  b.total_rp,
  b.total_mu,
  b.kirim_mu,
  b.diskon_dok_mu,
  b.lunas_pajak,
  b.total_pajak_mu,
  b.memo_mu,
  b.netto_mu,
  b.total_diskon_rp,
  b.total_pajak_rp,
  b.netto_rp,
  b.kode_supp,
  b.kode_termin,
  b.keterangan,
  d.nama_relasi,
  t.tempo,
  t.nama_termin,
  l.no_lpb,
  k.simbol,
  i.no_item,
  ADDDATE(b.tgl_trxfb,t.tempo) AS jatuh_tempo,
IF(b.kena_pajak='I', b.netto_mu-b.kirim_mu-b.total_pajak_mu,
IF(b.kena_pajak='E', b.total_mu-b.diskon_dok_mu,0)) AS dpp_mu  
FROM tb_d_fb a
LEFT OUTER JOIN tb_m_fb b ON b.kode_fb = a.kode_fb
LEFT OUTER JOIN tb_m_supp c ON c.kode_supp = b.kode_supp
LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = b.kode_termin
LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item
LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = b.kode_mu
LEFT OUTER JOIN tb_m_lpb l ON l.kode_lpb = a.kode_lpb
WHERE b.no_fb = '${param1}'
GROUP BY a.kode_fb,a.id_fb
	  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};
const getHistoryBayarFB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT *,
  IF(st="Warkat" OR st="Tolak" OR st="Memo Debet", 0, bayar) AS nilai_pelunasan  
FROM
(
(
SELECT IF(b.kosong="W","Warkat",IF(b.kosong="T","Tolak",IF(b.kosong="C","Cair",
         IF(TRIM(IFNULL(b.no_warkat,""))<>"","Transfer","Tunai")))) AS st,
       b.no_dokumen,b.tgl_dokumen, b.no_warkat,
       CAST(IF((b.kosong<>"W" AND b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL, NULL, DATE(tgl_valuta)) AS DATETIME) tgl_tempo,
       CAST(IF((b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL,NULL, DATE(tgl_pengakuan)) AS DATETIME) tgl_real,
       b.jumlah_mu nilai_dokumen,
       a.bayar_mu bayar
FROM tb_d_pembayaran a
LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen
LEFT JOIN tb_m_fb d ON d.kode_fb=a.kode_fb
LEFT JOIN tb_m_supp s ON s.kode_supp = d.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
WHERE d.kode_fb = :kode_fb
ORDER BY b.tgl_dokumen
)
UNION ALL     
(
SELECT "Memo Debet" AS st,
       a.no_mpb AS no_dokumen, a.tgl_mpb AS tgl_dokumen, 
       NULL AS no_warkat,
       NULL tgl_tempo,
       NULL tgl_real,
       a.netto_rp nilai_dokumen,
       a.netto_rp bayar
FROM tb_m_mpb a
LEFT JOIN (
  SELECT DISTINCT a.kode_mpb,b.kode_fb 
  FROM tb_d_mpb a
  LEFT JOIN tb_d_fb b ON b.kode_lpb=a.kode_lpb) b ON b.kode_mpb = a.kode_mpb
LEFT JOIN tb_m_fb d ON d.kode_fb = b.kode_fb
LEFT JOIN tb_m_supp s ON s.kode_supp = a.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
WHERE d.kode_fb = :kode_fb
ORDER BY a.tgl_mpb
)
) a
ORDER BY tgl_dokumen DESC
`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_fb: params.param1,
    },
  });
};
module.exports = {
  getListFB,
  get_SupplierFB,
  postSimpanFB,
  get_HeaderFB,
  get_DetailFB,
  patchEditSimpanFB,
  get_DetailFB_Print,
  getHistoryBayarFB,
};
