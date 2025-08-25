const moment = require('moment');
const { dbPoolFasdbs, createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const getListTTb = async (
  ent,
  gagal,
  no_ttb,
  tanggal_awal,
  tanggal_akhir,
  nama_relasi,
  no_reff,
  kode_gudang,
  grp,
  kustom10,
  status,
  alasan,
  limit,
  pilihan_grp,
  jenis,
  pembatalan,
) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let selectSql;
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  if (gagal === 'all') {
    var param0Modified = '';
  } else if (gagal === 'Y') {
    var param0Modified = `IFNULL(t.gagal, '') = "Y" AND`;
  } else if (gagal === 'N') {
    var param0Modified = `IFNULL(t.gagal, '') <> "Y" AND`;
  }

  if (no_ttb === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = no_ttb;
  }

  if (tanggal_awal === 'all') {
    var param2Modified = '2000-01-01';
  } else {
    var param2Modified = tanggal_awal;
  }

  if (tanggal_akhir === 'all') {
    var param3Modified = moment().endOf('month').format('YYYY-MM-DD');
  } else {
    var param3Modified = tanggal_akhir;
  }

  if (nama_relasi === 'all') {
    var param4Modified = '%';
  } else {
    var param4Modified = nama_relasi;
  }

  if (no_reff === 'all') {
    var param5Modified = '%';
  } else {
    var param5Modified = no_reff;
  }

  if (kode_gudang === 'all') {
    var param6Modified = '%';
  } else {
    var param6Modified = kode_gudang;
  }

  if (grp === 'all') {
    var param7Modified = '%';
  } else {
    var param7Modified = grp;
  }

  if (kustom10 === 'all') {
    var param8Modified = '%';
  } else {
    var param8Modified = kustom10;
  }

  if (status === 'all') {
    var param9Modified = '%';
  } else {
    var param9Modified = status;
  }

  if (pilihan_grp === 'all') {
    var param10Modified = '';
  } else if (pilihan_grp === 'Y') {
    var param10Modified = `AND k.grp LIKE '${param7Modified}%'`;
  } else if (pilihan_grp === 'N') {
    var param10Modified = `AND k.grp NOT LIKE '${param7Modified}%'`;
  }
  if (alasan === 'all') {
    var param11Modified = '';
  } else {
    const alasanArray = alasan.split(',');

    const sqlLikeClauses = alasanArray.map((alasan) => `(a.alasan LIKE "%${alasan.trim()}%")`).join(' OR ');

    const finalSqlQuery = `(${sqlLikeClauses})`;

    var param11Modified = `AND ${finalSqlQuery}`;
  }
  if (pembatalan === 'all') {
    var param12Modified = '';
  } else {
    var param12Modified = `AND a.pembatalan = "${pembatalan}"`;
  }
  if (jenis === 'approve') {
    selectSql = `
            SELECT k.grp, a.*, c.nama_relasi, g.nama_gudang, sj.tgl_trxsj AS tgl_sj, sj.nopol AS nopol_sj, t.gagal, t.ket1, t.no_mb, t.user1, t.tgl1, t.ket2, t.cek, t.user2, t.tgl2
            FROM tb_m_ttb a
            LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
            LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
            LEFT JOIN tb_m_sj sj ON sj.no_sj = a.no_reff
            LEFT JOIN (
            SELECT d.kode_ttb, i.grp, i.kustom10 FROM tb_d_ttb d
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
            GROUP BY d.kode_ttb
            ) k ON (k.kode_ttb = a.kode_ttb) 
            LEFT JOIN tb_m_ttb_gagal t ON t.kode_ttb = a.kode_ttb
            WHERE 
            ${param0Modified}
            a.no_TTb LIKE '${param1Modified}%' 
            AND a.tgl_TTb BETWEEN '${param2Modified}' AND '${param3Modified} 23:59:59' 
            AND c.nama_relasi LIKE '${param4Modified}%'
            AND a.no_reff LIKE '${param5Modified}%'
            AND a.kode_gudang LIKE '${param6Modified}%'
            ${param10Modified} 
            AND k.kustom10 LIKE '${param8Modified}%' 
            AND a.status LIKE '${param9Modified}%' 
            ${param11Modified}
            ORDER BY no_TTb DESC
            LIMIT ${limit}`;
  } else {
    selectSql = `
            SELECT k.grp, a.*, c.nama_relasi, g.nama_gudang, sj.tgl_trxsj AS tgl_sj, sj.nopol AS nopol_sj, t.gagal, t.ket1, t.no_mb, t.user1, t.tgl1, t.ket2, t.cek, t.user2, t.tgl2
            FROM tb_m_ttb_master a
            LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
            LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
            LEFT JOIN tb_m_sj sj ON sj.no_sj = a.no_reff
            LEFT JOIN (
            SELECT d.kode_ttb, i.grp, i.kustom10 FROM tb_m_ttb_detail d
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
            GROUP BY d.kode_ttb
            ) k ON (k.kode_ttb = a.kode_ttb) 
            LEFT JOIN tb_m_ttb_gagal t ON t.kode_ttb = a.kode_ttb
            WHERE 
            ${param0Modified}
            a.no_TTb LIKE '${param1Modified}%' 
            AND a.tgl_TTb BETWEEN '${param2Modified}' AND '${param3Modified} 23:59:59' 
            AND c.nama_relasi LIKE '${param4Modified}%'
            AND a.no_reff LIKE '${param5Modified}%'
            AND a.kode_gudang LIKE '${param6Modified}%'
            ${param10Modified} 
            AND k.kustom10 LIKE '${param8Modified}%' 
            AND a.status LIKE '${param9Modified}%' 
            ${param11Modified}
            ${param12Modified}
            ORDER BY no_TTb DESC
            LIMIT ${limit}`;
  }

  return dbEnt.query(selectSql);
};

const getDlgDetailSJItem = async (ent, param1, param2, param3, param4, param5) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql;
  if (param5 === '898') {
    selectSql = `
        SELECT
            a.*,
            f.no_item,
            f.no_item,
            f.grp,
            f.kustom10,
            f.kustom4,
            f.tipe,
            a.qty_std - IFNULL( a.qty_retur, 0 ) AS jml_mak,
            g.no_sj,
            g.tgl_sj,
            g.no_reff,
            g.pengemudi,
            g.nopol,
            g.via,
            g.kode_jual,
            mf.no_fj AS no_faktur,
            mf.tgl_fj AS tgl_faktur,
            mf.lunas_mu,mf.netto_mu,
            g.kode_gudang,
            e.nama_gudang,
            g.keterangan,IFNULL(mf.memo_mu,0) as memo_mu,IFNULL(mf.uang_muka_mu,0) as uang_muka_mu,
        IF
            ( mf.kode_fj <> "", "Y", "N" ) AS status_faktur 
        FROM
            tb_d_sj a
            LEFT JOIN tb_m_sj g ON g.kode_sj = a.kode_sj
            LEFT JOIN tb_m_cust h ON h.kode_cust = g.kode_cust
            LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
            LEFT JOIN tb_d_fj df ON df.kode_sj = a.kode_sj 
            AND df.id_sj = a.id_sj
            LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj 
            LEFT OUTER JOIN tb_m_gudang e ON e.kode_gudang = g.kode_gudang 
        WHERE
        
            f.status <> "Non Aktif" 
            AND f.tipe = "Persediaan" 
            AND g.kode_cust = '${param1}'
            AND f.grp like "%${param2}%" and f.kustom10 like "%${param3}%" and f.kustom4 like "${param4}"
            AND IFNULL( a.qty_retur, 0 ) < a.qty_std 
            AND IFNULL(
                IFNULL( mf.netto_mu, 1 )- IFNULL( mf.uang_muka_mu, 0 )- IFNULL( mf.memo_mu, 0 )- IFNULL( mf.lunas_mu, 0 ),
                1 
            )> 0 
        ORDER BY
            no_sj
    `;
  } else {
    selectSql = `
        SELECT
            a.*,
            f.no_item,
            f.no_item,
            f.grp,
            f.tipe,
            a.qty_std - IFNULL( a.qty_retur, 0 ) AS jml_mak,
            g.no_sj,
            g.tgl_sj,
            g.no_reff,
            g.pengemudi,
            g.nopol,
            g.via,
            g.kode_jual,
            mf.no_fj AS no_faktur,
            mf.tgl_fj AS tgl_faktur,
            mf.lunas_mu,
            mf.netto_mu,IFNULL(mf.memo_mu,0) as memo_mu,IFNULL(mf.uang_muka_mu,0) as uang_muka_mu,
        IF
            ( mf.kode_fj <> "", "Y", "N" ) AS status_faktur 
        FROM
            tb_d_sj a
            LEFT JOIN tb_m_sj g ON g.kode_sj = a.kode_sj
            LEFT JOIN tb_m_cust h ON h.kode_cust = g.kode_cust
            LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
            LEFT JOIN tb_d_fj df ON df.kode_sj = a.kode_sj 
            AND df.id_sj = a.id_sj
            LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj 
        WHERE
            f.STATUS <> "Non Aktif" 
            AND f.tipe = "Persediaan" 
            AND g.kode_cust = '${param1}' 
            AND IFNULL( a.qty_retur, 0 ) < a.qty_std 
            AND IFNULL(
                IFNULL( mf.netto_mu, 1 )- IFNULL( mf.uang_muka_mu, 0 )- IFNULL( mf.memo_mu, 0 )- IFNULL( mf.lunas_mu, 0 ),
                1 
            )> 0 
        HAVING
            LEFT ( kode_do, 2 ) <> "DT" 
        ORDER BY
            no_sj
        `;
  }
  return dbEnt.query(selectSql);
};
const getDlgDetailSJ = async (ent, param1, param2) => {
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param2 === '898') {
    selectSql = `
        SELECT
            a.*,mf.lunas_mu,mf.netto_mu,
            IFNULL( mf.no_fj, "" ) AS no_faktur,
            mf.tgl_fj AS tgl_faktur,
        IF
            ( df.kode_fj <> "", "Y", "N" ) AS status_faktur,
            so.kode_sales,
            s.nama_sales,IFNULL(mf.memo_mu,0),IFNULL(mf.uang_muka_mu,0) 
        FROM
            (
            SELECT
                a.kode_sj kode_dok,
                a.no_sj no_dok,
                b.kode_cust,
                c.kode_relasi,
                DATE ( a.tgl_sj ) tgl_dok,
                c.nama_relasi,
                "" nama_termin,
                "" nama_sales,
                IFNULL( TRIM( a.alamat_kirim ), "" ) AS alamat,
                a.via,
                a.kode_jual,
                a.kode_gudang,
                e.nama_gudang,
                a.keterangan 
            FROM
                tb_m_sj a
                LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
                LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
                LEFT OUTER JOIN ( SELECT kode_sj, SUM( IFNULL( qty_retur, 0 )) retur, SUM( qty_std ) qty FROM tb_d_sj GROUP BY kode_sj ) d ON d.kode_sj = a.kode_sj
                LEFT OUTER JOIN tb_m_gudang e ON e.kode_gudang = a.kode_gudang 
            WHERE
                a.kode_cust LIKE "${param1Modified}%" 
                AND IFNULL( d.retur, 0 ) < d.qty 
                AND IFNULL(
                    (
                    SELECT
                        IFNULL( mf.netto_mu, 0 )- IFNULL( mf.uang_muka_mu, 0 )- IFNULL( mf.memo_mu, 0 )- IFNULL( mf.lunas_mu, 0 ) 
                    FROM
                        tb_d_fj df
                        LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj 
                    WHERE
                        df.kode_sj = a.kode_sj 
                    GROUP BY
                        df.kode_fj 
                    ),
                    1 
                ) > 0 
            ORDER BY
                a.no_sj,
                a.tgl_sj 
            ) a
            LEFT JOIN tb_d_fj df ON df.kode_sj = a.kode_dok
            LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj
            LEFT JOIN tb_m_so so ON so.kode_so = df.kode_so
            LEFT JOIN tb_m_sales s ON s.kode_sales = so.kode_sales 
        GROUP BY
            a.kode_dok
    `;
  } else {
    selectSql = `
        SELECT
            ( SELECT DISTINCT kode_do FROM tb_d_sj WHERE kode_sj = a.kode_dok GROUP BY kode_sj ) AS kode_do,
            a.*,mf.lunas_mu,mf.netto_mu,
            IFNULL( mf.no_fj, "" ) AS no_faktur,
            mf.tgl_fj AS tgl_faktur,
        IF
            ( df.kode_fj <> "", "Y", "N" ) AS status_faktur,
            so.kode_sales,
            s.nama_sales,IFNULL(mf.memo_mu,0),IFNULL(mf.uang_muka_mu,0) 
        FROM
            (
            SELECT
                a.kode_sj kode_dok,
                a.no_sj no_dok,
                b.kode_cust,
                c.kode_relasi,
                DATE ( a.tgl_sj ) tgl_dok,
                c.nama_relasi,
                "" nama_termin,
                "" nama_sales,
                IFNULL( TRIM( a.alamat_kirim ), "" ) AS alamat,
                a.via,
                a.kode_jual,
                a.kode_gudang,
                e.nama_gudang,
                a.keterangan  
            FROM
                tb_m_sj a
                LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
                LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
                LEFT OUTER JOIN ( SELECT kode_sj, SUM( IFNULL( qty_retur, 0 )) retur, SUM( qty_std ) qty FROM tb_d_sj GROUP BY kode_sj ) d ON d.kode_sj = a.kode_sj 
                LEFT OUTER JOIN tb_m_gudang e ON e.kode_gudang = a.kode_gudang 
            WHERE
                a.kode_cust LIKE "${param1}%" 
                AND IFNULL( d.retur, 0 ) < d.qty 
                AND IFNULL(
                    (
                    SELECT
                        IFNULL( mf.netto_mu, 0 )- IFNULL( mf.uang_muka_mu, 0 )- IFNULL( mf.memo_mu, 0 )- IFNULL( mf.lunas_mu, 0 ) 
                    FROM
                        tb_d_fj df
                        LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj 
                    WHERE
                        df.kode_sj = a.kode_sj 
                    GROUP BY
                        df.kode_fj 
                    ),
                    1 
                ) > 0 
            ORDER BY
                a.no_sj,
                a.tgl_sj 
            ) a
            LEFT JOIN tb_d_fj df ON df.kode_sj = a.kode_dok
            LEFT JOIN tb_m_fj mf ON mf.kode_fj = df.kode_fj
            LEFT JOIN tb_m_so so ON so.kode_so = df.kode_so
            LEFT JOIN tb_m_sales s ON s.kode_sales = so.kode_sales 
        GROUP BY
            a.kode_dok 
        HAVING
            LEFT ( kode_do, 2 )<> 'DT'
        `;
  }
  return dbEnt.query(selectSql);
};
const postSimpanTtb = async (body, dbEnt, t) => {
  let kodeTtb;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    const [result] = await getSp_GenerateUcode(body.entitas, 'TB');
    kodeTtb = result[0]['@pUcode'];

    // Delete Master
    const sqlDeleteMaster = `DELETE FROM tb_m_ttb_master WHERE kode_ttb = ?`;
    await dbEnt.query(sqlDeleteMaster, {
      replacements: [body.kode_ttb],
      transaction: t,
    });

    // Delete Detail
    const SqlDeleteDetail = `DELETE FROM tb_m_ttb_detail WHERE kode_ttb = ?`;
    await dbEnt.query(SqlDeleteDetail, {
      replacements: [body.kode_ttb],
      transaction: t,
    });

    // Simpan Header
    const SqlQueryHeader = `
    INSERT INTO tb_m_ttb
    ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi,
    nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual,
    alasan, status_faktur, no_faktur, tgl_faktur, jenis_ttb )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

    const headerValues = [
      kodeTtb,
      body.no_ttb,
      body.tgl_ttb,
      body.tgl_buku,
      body.no_reff,
      body.dokumen,
      body.kode_gudang,
      body.kode_cust,
      body.via,
      body.pengemudi,
      body.nopol,
      body.total_rp,
      body.total_diskon_rp,
      body.total_pajak_rp,
      body.netto_rp,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.kode_jual,
      body.alasan,
      body.status_faktur,
      body.no_faktur,
      body.tgl_faktur,
      body.jenis_ttb,
    ];

    await dbEnt.query(SqlQueryHeader, {
      replacements: headerValues,
      transaction: t,
    });

    // Simpan Detail
    const SqlQueryDetail = `
      INSERT INTO tb_d_ttb
      ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi,
          satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon,
          diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept,
          kode_kerja, hpp, qty_sisa_lkb)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

    for (const detail of body.detailTtb) {
      const detailValues = [
        kodeTtb,
        detail.id_ttb,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,

        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,

        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.keterangan,
        detail.kode_dept,

        detail.kode_kerja,
        detail.hpp,
        detail.qty_sisa_lkb,
      ];

      await dbEnt.query(SqlQueryDetail, {
        replacements: detailValues,
        transaction: t,
      });
    }

    // Simpan Jurnal
    const SqlQueryJurnal = `
      INSERT INTO tb_d_jurnal 
      (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

    for (const jurnal of body.jurnal) {
      const jurnalValues = [
        kodeTtb,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
        jurnal.no_kontrak_um,
      ];

      await dbEnt.query(SqlQueryJurnal, {
        replacements: jurnalValues,
        transaction: t,
      });
    }

    return kodeTtb;
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};
const postSimpanTtbTemp = async (body, dbEnt, t) => {
  let kodeTtb;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    const [result] = await getSp_GenerateUcode(body.entitas, 'TB');
    kodeTtb = result[0]['@pUcode'];

    // Simpan Header
    const SqlQueryHeader = `
    INSERT INTO tb_m_ttb_master
    ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi,
    nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual,
    alasan, status_faktur, no_faktur, tgl_faktur, jenis_ttb )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

    const headerValues = [
      kodeTtb,
      body.no_ttb,
      body.tgl_ttb,
      body.tgl_buku,
      body.no_reff,
      body.dokumen,
      body.kode_gudang,
      body.kode_cust,
      body.via,
      body.pengemudi,
      body.nopol,
      body.total_rp,
      body.total_diskon_rp,
      body.total_pajak_rp,
      body.netto_rp,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.kode_jual,
      body.alasan,
      body.status_faktur,
      body.no_faktur,
      body.tgl_faktur,
      body.jenis_ttb,
    ];

    await dbEnt.query(SqlQueryHeader, {
      replacements: headerValues,
      transaction: t,
    });

    // Simpan Detail
    const SqlQueryDetail = `
      INSERT INTO tb_m_ttb_detail
      ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi,
          satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon,
          diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept,
          kode_kerja, hpp, qty_sisa_lkb)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

    for (const detail of body.detailTtb) {
      const detailValues = [
        kodeTtb,
        detail.id_ttb,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,

        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,

        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.keterangan,
        detail.kode_dept,

        detail.kode_kerja,
        detail.hpp,
        detail.qty_sisa_lkb,
      ];

      await dbEnt.query(SqlQueryDetail, {
        replacements: detailValues,
        transaction: t,
      });
    }

    return kodeTtb;
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};

const getListDetailDokTTB = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param2 === 'approve') {
    selectSql = `
    SELECT
        a.*,
        b.no_item,
        b.nama_cetak,
        b.nama_item 
    FROM
        tb_d_ttb a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item 
    WHERE
        kode_ttb = '${param1}'
    `;
  } else {
    selectSql = `
    SELECT
        a.*,
        b.no_item,
        b.nama_cetak,
         b.nama_item 
    FROM
        tb_m_ttb_detail a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item 
    WHERE
        kode_ttb = '${param1}'
    `;
  }

  return dbEnt.query(selectSql);
};
const getListEditTTB = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param2 === 'approve') {
    selectSql = `
        SELECT
            a.*,
            udf_konversiqty ( a.kode_item, a.sat_std, a.satuan, a.qty_sisa ) AS sisa,
            b.*,
            r.nama_relasi,
            c.catatan AS ket_pajak,
            d.nama_dept,
            e.nama_kerja,
            f.no_item,
            f.grp,
            f.tipe,
            f.kode_akun_persediaan,
            g.no_akun no_persediaan,
            g.nama_akun nama_persediaan,
            g.tipe tipe_persediaan,
            sj.qty_std - IFNULL( sj.qty_retur, 0 ) AS jml_mak,
            gd.nama_gudang,
            msj.no_sj
        FROM
            tb_d_ttb a
            LEFT JOIN tb_m_ttb b ON b.kode_ttb = a.kode_ttb
            LEFT JOIN tb_m_cust s ON s.kode_cust = b.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
            LEFT JOIN tb_m_pajak c ON c.kode_pajak = a.kode_pajak
            LEFT JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
            LEFT JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
            LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
            LEFT JOIN tb_m_akun g ON g.kode_akun = f.kode_akun_persediaan
            LEFT JOIN tb_d_sj sj ON sj.kode_sj = a.kode_sj AND a.kode_item = sj.kode_item AND a.id_sj = sj.id_sj
            LEFT JOIN tb_m_gudang gd ON gd.kode_gudang = b.kode_gudang 
            LEFT JOIN tb_m_sj msj ON msj.kode_sj = a.kode_sj 
            
        WHERE
            b.kode_ttb = '${param1}'
    `;
  } else {
    selectSql = `
        SELECT
            a.*,
            udf_konversiqty ( a.kode_item, a.sat_std, a.satuan, a.qty_sisa ) AS sisa,
            b.*,
            r.nama_relasi,
            c.catatan AS ket_pajak,
            d.nama_dept,
            e.nama_kerja,
            f.no_item,
            f.grp,
            f.tipe,
            f.kode_akun_persediaan,
            g.no_akun no_persediaan,
            g.nama_akun nama_persediaan,
            g.tipe tipe_persediaan,
            sj.qty_std - IFNULL( sj.qty_retur, 0 ) AS jml_mak,
            gd.nama_gudang,
            msj.no_sj
        FROM
            tb_m_ttb_detail a
            LEFT JOIN tb_m_ttb_master b ON b.kode_ttb = a.kode_ttb
            LEFT JOIN tb_m_cust s ON s.kode_cust = b.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
            LEFT JOIN tb_m_pajak c ON c.kode_pajak = a.kode_pajak
            LEFT JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
            LEFT JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
            LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
            LEFT JOIN tb_m_akun g ON g.kode_akun = f.kode_akun_persediaan
            LEFT JOIN tb_d_sj sj ON sj.kode_sj = a.kode_sj AND a.kode_item = sj.kode_item AND a.id_sj = sj.id_sj
            LEFT JOIN tb_m_gudang gd ON gd.kode_gudang = b.kode_gudang 
            LEFT JOIN tb_m_sj msj ON msj.kode_sj = a.kode_sj 
            
        WHERE
            b.kode_ttb = '${param1}'
    `;
  }

  return dbEnt.query(selectSql);
};

const patchEditSimpanTtb = async (body, dbEnt, dbPoolSales) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_m_ttb_detail WHERE kode_ttb = '${body.kode_ttb}'`;
    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }
    // const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_ttb}'`;
    // const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
    // if (!deleteResultJurnal) {
    //     throw new Error("Gagal menghapus detail jurnal");
    // }
    const SqlQueryHeader = `
    UPDATE tb_m_ttb_master SET
    no_ttb = ?, 
    tgl_ttb = ?, 
    tgl_buku = ?, 
    no_reff = ?, 
    dokumen = ?, 
    kode_gudang = ?, 
    kode_cust = ?, 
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
    tgl_update = ?, 
    kode_jual = ?,
    alasan = ?, 
    
    status_faktur = ?, 
    no_faktur = ?, 
    tgl_faktur = ?, 
    jenis_ttb = ?
    WHERE kode_ttb = ?
  `;

    const headerValues = [
      'no_ttb',
      'tgl_ttb',
      'tgl_buku',
      'no_reff',
      'dokumen',
      'kode_gudang',
      'kode_cust',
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
      'kode_jual',
      'alasan',

      'status_faktur',
      'no_faktur',
      'tgl_faktur',
      'jenis_ttb',
      'kode_ttb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      // return body[a] !== undefined ? body[a] : null;
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detailTtb) {
      const SqlQueryDetail = `
            INSERT INTO tb_m_ttb_detail
            ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi,
                satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon,
                diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept,
                kode_kerja, hpp, qty_sisa_lkb)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

      const detailValues = [
        'kode_ttb',
        'id_ttb',
        'kode_sj',
        'id_sj',
        'kode_do',
        'id_do',
        'kode_so',
        'id_so',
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
        'keterangan',
        'kode_dept',

        'kode_kerja',
        'hpp',
        'qty_sisa_lkb',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined && detail[a] !== '' ? detail[a] : null;
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }

    const detailUpdate = `
        UPDATE tb_d_ttb SET
        sat_std = satuan
        WHERE kode_ttb = ?
    `;

    const detailUpdateValues = [body.kode_ttb];

    const detailResultUpdate = await connection.query(detailUpdate, detailUpdateValues);
    // Jika ada data jurnal yang perlu disimpan
    // for (const jurnal of body.jurnal) {
    //     // Query untuk menyimpan detail jurnal
    //     const SqlQueryJurnal = `
    //     INSERT INTO tb_d_jurnal
    //     (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
    //     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    //     `;

    //     // Menyiapkan nilai-nilai untuk detail jurnal
    //     const jurnalValues = [
    //         "kodeTtb",
    //         "id_dokumen",
    //         "dokumen",
    //         "tgl_dokumen",
    //         "kode_akun",
    //         "kode_subledger",
    //         "kurs",
    //         "debet_rp",
    //         "kredit_rp",
    //         "jumlah_rp",
    //         "jumlah_mu",
    //         "catatan",
    //         "no_warkat",
    //         "tgl_valuta",
    //         "persen",
    //         "kode_dept",
    //         "kode_kerja",
    //         "approval",
    //         "posting",
    //         "rekonsiliasi",
    //         "tgl_rekonsil",
    //         "userid",
    //         "tgl_update",
    //         "audit",
    //         "kode_kry",
    //         "kode_jual",
    //         "no_kontrak_um",
    //     ];
    //     // Memetakan nilai-nilai untuk detail jurnal
    //     const jurnalValuesMapped = jurnalValues.map((a) => {
    //         return jurnal[a] !== undefined ? jurnal[a] : null;
    //     });

    //     // Menjalankan query untuk menyimpan detail jurnal
    //     const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

    //     if (!jurnalResult) {
    //         throw new Error("Gagal menyimpan detail jurnal");
    //     }
    // }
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

const getDetailTTBPrint = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const SetSQL = `SET @line_num = 0;`;
  const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            @line_num := @line_num + 1 AS line_num,
            a.*,
            t.no_ttb,
            t.tgl_ttb,
            t.dokumen,
            t.via,
            t.pengemudi,
            t.nopol,
            t.keterangan,
            t.status,
            g.nama_gudang,
            b.no_sj,
            b.tgl_sj,
            c.no_cust,
            d.no_do,
            d.tgl_do,
            r.nama_relasi,
            r.alamat,
            r.alamat2,
            i.grp,
            i.kustom10,
            i.no_item,
            i.nama_item,
            p.nama_divisi,
            p.nama_prsh as nama_entitas,
            p.alamat1 as alamat1_per,
            p.alamat2 as alamat2_per,
            p.alamat3 as alamat3_per 
        FROM
            tb_d_ttb a
            LEFT OUTER JOIN tb_m_ttb t ON t.kode_ttb = a.kode_ttb
            LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = t.kode_gudang
            LEFT OUTER JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = t.kode_cust
            LEFT OUTER JOIN tb_m_do d ON d.kode_do = a.kode_do
            LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item
            LEFT JOIN tb_perusahaan p ON IFNULL( p.kode, "" )<> "" 
        WHERE
            t.kode_ttb = '${param1}' 
        GROUP BY
            a.kode_ttb,
        a.id_ttb 
        ) a
    `;
  return dbEnt.query(SetSQL).then(() => dbEnt.query(selectSql));
};

const getGudangTTB = async (ent, tipe, userid, entitas, kode_user) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let Sql;
  if (tipe === 'gudang_ttb') {
    if (userid !== 'ADMINISTRATOR') {
      if (entitas === '898') {
        Sql = `SELECT DISTINCT kode_gudang,nama_gudang FROM tb_m_gudang
          WHERE aktif="Y"  AND kode_gudang NOT IN (SELECT kode_gudang FROM tb_users_gudang 
           WHERE kode_user= '${kode_user}')
           OR (nama_gudang LIKE "%TTB%" OR nama_gudang LIKE "%LANGSUNG%")
          ORDER BY nama_gudang;`;
      } else {
        Sql = `SELECT DISTINCT kode_gudang,nama_gudang FROM tb_m_gudang
            WHERE aktif="Y" AND jenis="E"
             AND (nama_gudang LIKE "%TTB%" OR nama_gudang LIKE "%LANGSUNG%")
            ORDER BY nama_gudang`;
      }
    } else {
      Sql = `SELECT DISTINCT kode_gudang,nama_gudang FROM tb_m_gudang
          ORDER BY nama_gudang`;
    }
  }

  const selectSql = Sql;
  return dbEnt.query(selectSql);
};

const getEntitasTTB = async (ent, param1) => {
  const dbFas = await dbPoolFasdbs.promise();

  let conditions = [];
  selectSql = `SELECT kodecabang, cabang, keterangan, aktif FROM tb_cabang WHERE pajak = "Y" AND `;

  if (param1 !== 'all') {
    conditions.push(`kodecabang = ${param1}`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  return dbFas.query(selectSql);
};

const getPembatalanTTB = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();
    const SqlQueryHeader = `UPDATE tb_m_ttb_master SET pembatalan = 'Y' WHERE kode_ttb = ?`;

    const headerValues = [body.kode_ttb];
    const headerResult = await connection.query(SqlQueryHeader, headerValues);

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

const getSimpanKetSc = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();
    const SqlQueryHeader = `INSERT INTO tb_m_ttb_gagal(kode_ttb,gagal,ket1,no_mb,user1,tgl1,ket2,cek,user2,tgl2)
                VALUES (?,?,?,?,?,?,?,?,?,?)`;

    const headerValues = ['kode_ttb', 'gagal', 'ket1', 'no_mb', 'user1', 'tgl1', 'ket2', 'cek', 'user2', 'tgl2'];

    const headerValuesMapped = headerValues.map((a) => {
      // return body[a] !== undefined ? body[a] : null;
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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

const getUpdateKetSc = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();
    const SqlQueryHeader = `UPDATE tb_m_ttb_gagal 
            SET gagal = ?, ket1 = ?, no_mb = ?, user1 = ?, tgl1 = ?,
            ket2 = ?, cek = ?, user2 = ?, tgl2 = ?
        WHERE kode_ttb = ?`;

    const headerValues = ['gagal', 'ket1', 'no_mb', 'user1', 'tgl1', 'ket2', 'cek', 'user2', 'tgl2', 'kode_ttb'];

    const headerValuesMapped = headerValues.map((a) => {
      // return body[a] !== undefined ? body[a] : null;
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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

const getTtbGagal = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  const selectSql = `SELECT * FROM tb_m_ttb_gagal WHERE kode_ttb = '${param1}'`;
  return dbEnt.query(selectSql);
};
module.exports = {
  getUpdateKetSc,
  getSimpanKetSc,
  getGudangTTB,
  getListTTb,
  getDlgDetailSJItem,
  getDlgDetailSJ,
  postSimpanTtb,
  getListDetailDokTTB,
  getListEditTTB,
  patchEditSimpanTtb,
  getDetailTTBPrint,
  postSimpanTtbTemp,
  getEntitasTTB,
  getPembatalanTTB,
  getTtbGagal,
};
