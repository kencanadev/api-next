const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const getListJurnalUmum = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT
        *
        FROM
        tb_m_keuangan
        WHERE (dokumen = "JU"
            OR dokumen = "LR")
        AND 
   `;
  if (param1 !== 'all') {
    conditions.push(`no_dokumen LIKE "${param1}"`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param2}" AND "${param3} 23:59:59"`);
  }
  if (param4 !== 'all') {
    conditions.push(`catatan LIKE '${param4}%'`);
  }
  if (param5 !== 'all') {
    conditions.push(`tgl_trxdokumen BETWEEN "${param5}" AND "${param6} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  selectSql += `
            ORDER BY no_dokumen;`;
  return dbEnt.query(selectSql);
};

const getListNoKontrakUm = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            d.kode_dokumen,
            d.dokumen,
            d.tgl_dokumen,
            ( CASE WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen ELSE "" END ) AS no_dokumen,
            m.STATUS,
            CAST(
            IF
                (
                    IFNULL( d.catatan, "" )<> "",
                    d.catatan,
                IF
                    (
                        IFNULL( m.catatan, "" )<> "",
                        m.catatan,
                    udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS catatan,
            um.kode_um,
            um.tgl_dok,
            um.no_um,
            um.nama_supplier AS nama_relasi,
            um.no_kontrak,
            um.total_rp,
            um.userid,
            um.approval,
            um.no_ju_approve,
            um.no_ju_bayar,
            um.no_ju_phu,
            um.kode_supp,
            um.no_supp,
        IF
            (( IFNULL( um.no_ju_approve, "N" )= "N" ), "N", "Y" ) AS ju_approve,
        IF
            (( IFNULL( um.no_ju_bayar, "N" )= "N" ), "N", "Y" ) AS ju_bayar,
        IF
            (( IFNULL( um.no_ju_phu, "N" )= "N" ), "N", "Y" ) AS ju_phu,
            CAST(
            CASE
                    um.approval 
                    WHEN "Y" THEN
                    "Disetujui" 
                    WHEN "N" THEN
                    "Ditolak" 
                    WHEN "K" THEN
                    "Koreksi" ELSE "Baru" 
                END AS CHAR ( 10 )) status_app,
        CASE
                
                WHEN um.total_rp = um.sudah_dibayar_rp THEN
                "Lunas" ELSE "Belum Lunas" 
            END AS status_lunas,
            um.sudah_dibayar_rp,
            ( um.total_rp - um.sudah_dibayar_rp ) AS belum_dibayar_rp,
            SUM( d.kredit_rp ) AS sudah_diambil_rp,## (um.sudah_dibayar_rp - IFNULL(um.sudah_diambil_rp,0)) AS sisa_rp,
            (
            um.sudah_dibayar_rp - SUM( d.kredit_rp )) AS sisa_rp,
            um.po_pabrik,
            um.status_dok 
        FROM
            tb_d_jurnal d
            LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
            LEFT OUTER JOIN tb_m_uang_muka um ON um.kode_um = m.kode_um
            LEFT JOIN tb_m_akun ak ON ak.kode_akun = d.kode_akun ## where kode_akun="AK0000000041" and kode_subledger="SS0000001947" and
    ## (um.no_kontrak like "%INV 56072023 PO 8902.1112.00003 NON PKP%") and
    ## d.tgl_dokumen between "2023-07-01" and "2023-10-20 23:59:59"
            
        WHERE
            ak.nama_akun LIKE "%Uang Muka Pembelian%" 
            AND IFNULL( um.no_kontrak, "" )<> "" ##-- d.kode_akun="AK0000000041" -- and (m.kode_um LIKE "%UM0000000004%")
            
        GROUP BY
            m.kode_um ## ORDER BY tgl_dokumen
        UNION ALL
        SELECT
            "" AS kode_dokumen,
            "" AS dokumen,
            "" AS tgl_dokumen,
            "" AS no_dokumen,
            "" AS STATUS,
            "" AS catatan,
            um.kode_um,
            um.tgl_dok,
            um.no_um,
            um.nama_supplier AS nama_relasi,
            um.no_kontrak,
            um.total_rp,
            um.userid,
            um.approval,
            um.no_ju_approve,
            um.no_ju_bayar,
            um.no_ju_phu,
            um.kode_supp,
            um.no_supp,
        IF
            (( IFNULL( um.no_ju_approve, "N" )= "N" ), "N", "Y" ) AS ju_approve,
        IF
            (( IFNULL( um.no_ju_bayar, "N" )= "N" ), "N", "Y" ) AS ju_bayar,
        IF
            (( IFNULL( um.no_ju_phu, "N" )= "N" ), "N", "Y" ) AS ju_phu,
            CAST(
            CASE
                    um.approval 
                    WHEN "Y" THEN
                    "Disetujui" 
                    WHEN "N" THEN
                    "Ditolak" 
                    WHEN "K" THEN
                    "Koreksi" ELSE "Baru" 
                END AS CHAR ( 10 )) status_app,
        CASE
                
                WHEN um.total_rp = um.sudah_dibayar_rp THEN
                "Lunas" ELSE "Belum Lunas" 
            END AS status_lunas,
            um.sudah_dibayar_rp,
            ( um.total_rp - um.sudah_dibayar_rp ) AS belum_dibayar_rp,
            0 AS sudah_diambil_rp,
            0 AS sisa_rp,
            um.po_pabrik,
            um.status_dok 
        FROM
            tb_m_uang_muka um 
        WHERE
            um.approval NOT IN ( "Y", "K" ) 
        ) a 
    WHERE
        a.sisa_rp > 0 
        AND a.no_supp = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const postSimpanJurnalUmum = async (body, dbEnt, t) => {
  let kodeJu;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    const [result] = await getSp_GenerateUcode(body.entitas, 'JU');
    kodeJu = result[0]['@pUcode'];

    // Header
    const SqlQueryHeader = `
        INSERT INTO tb_m_keuangan (
        kode_dokumen,
        dokumen,
        no_dokumen,
        tgl_dokumen,
        no_warkat,
        tgl_valuta,
        kode_cust,
        kode_akun_debet,
        kode_supp,
        kode_akun_kredit,
        kode_akun_diskon,
        kurs,
        debet_rp,
        kredit_rp,
        jumlah_rp,
        jumlah_mu,
        pajak,
        kosong,
        kepada,
        catatan,
        status,
        userid,
        tgl_update,
        status_approved,
        tgl_approved,
        tgl_pengakuan,
        no_TTP,
        tgl_TTP,
        kode_sales,
        kode_fk,
        approval,
        tgl_setorgiro,
        faktur,
        barcode,
        komplit,
        validasi1,
        validasi2,
        validasi3,
        validasi_ho2,
        validasi_ho3,
        validasi_catatan,
        tolak_catatan,
        kode_kry,
        tgl_trxdokumen,
        api_id,
        api_pending,
        api_catatan,
        api_norek,
        kode_aktiva,
        kode_um,
        no_kontrak_um,
        kode_rps
    )
    VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )
    `;

    const headerValues = [
      kodeJu,
      body.dokumen,
      body.no_dokumen,
      body.tgl_dokumen,
      body.no_warkat,
      body.tgl_valuta,
      body.kode_cust,
      body.kode_akun_debet,
      body.kode_supp,
      body.kode_akun_kredit,
      body.kode_akun_diskon,
      body.kurs,
      body.debet_rp,
      body.kredit_rp,
      body.jumlah_rp,
      body.jumlah_mu,
      body.pajak,
      body.kosong,
      body.kepada,
      body.catatan,
      body.status,
      body.userid,
      body.tgl_update,
      body.status_approved,
      body.tgl_approved,
      body.tgl_pengakuan,
      body.no_TTP,
      body.tgl_TTP,
      body.kode_sales,
      body.kode_fk,
      body.approval,
      body.tgl_setorgiro,
      body.faktur,
      body.barcode,
      body.komplit,
      body.validasi1,
      body.validasi2,
      body.validasi3,
      body.validasi_ho2,
      body.validasi_ho3,
      body.validasi_catatan,
      body.tolak_catatan,
      body.kode_kry,
      body.tgl_trxdokumen,
      body.api_id,
      body.api_pending,
      body.api_catatan,
      body.api_norek,
      body.kode_aktiva,
      body.kode_um,
      body.no_kontrak_um,
      body.kode_rps,
    ];

    await dbEnt.query(SqlQueryHeader, { replacements: headerValues, transaction: t });

    // Jurnal
    const SqlQueryJurnal = `
      INSERT INTO tb_d_jurnal
      (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

    for (const jurnal of body.jurnal) {
      const jurnalValues = [
        kodeJu,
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

      await dbEnt.query(SqlQueryJurnal, { replacements: jurnalValues, transaction: t });
    }

    return kodeJu;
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

const getMasterJurnalUmum = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_m_keuangan 
    WHERE
        kode_dokumen = "${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getJurnalUmum = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select m.*,
   a.no_akun as no_akun, a.nama_akun as nama_akun, a.tipe, 
   if(a.tipe='Kas', a.kode_mu, (select kode_mu from tb_perusahaan)) as kode_mu,
   k.no_kerja, l.nama_dept, p.nama_kry,
   if(a.tipe='Hutang',sd.no_supp,if(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) as no_subledger,
   if(a.tipe='Hutang',rsd.nama_relasi,if(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) as nama_subledger,
   if(a.tipe='Hutang',concat(sd.no_supp,'-',rsd.nama_relasi),
      if(a.tipe='Piutang',concat(cd.no_cust,'-',rcd.nama_relasi),
         concat(sl.no_subledger,'-',sl.nama_subledger))) as subledger,
   udf_issubledger(m.kode_akun) as isledger, keu.no_kontrak_um AS no_kontrak_um_keu
from tb_d_jurnal m
left outer join tb_m_akun a on a.kode_akun=m.kode_akun
left outer join tb_m_cust cd on cd.kode_cust=m.kode_subledger
left outer join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
left outer join tb_m_supp sd on sd.kode_supp=m.kode_subledger
left outer join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
left outer join tb_m_subledger sl on sl.kode_subledger=m.kode_subledger
left outer join tb_m_kerja k on k.kode_kerja=m.kode_kerja
left outer join tb_m_dept l on l.kode_dept=m.kode_dept
left outer join tb_m_kry p on p.kode_kry=m.kode_kry
LEFT OUTER JOIN tb_m_keuangan keu ON keu.kode_dokumen=m.kode_dokumen
where 
        m.kode_dokumen = '${param1}'
   `;
  console.log('dbEnt.query(selectSql) :', await dbEnt.query(selectSql));
  return dbEnt.query(selectSql);
};
const patchUpdateJurnalUmum = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    //     // Delete detail jurnal SJ berdasarkan kode SJ
    const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_dokumen}'`;
    const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
    if (!deleteResultJurnal) {
      throw new Error('Gagal menghapus detail jurnal');
    }

    // Update header Jurnal Umum
    const SqlQueryHeader = `
        UPDATE tb_m_keuangan 
        SET dokumen = ?,
        no_dokumen = ?,
        tgl_dokumen = ?,
        no_warkat = ?,
        tgl_valuta = ?,
        kode_cust = ?,
        kode_akun_debet = ?,
        kode_supp = ?,
        kode_akun_kredit = ?,
        kode_akun_diskon = ?,
        kurs = ?,
        debet_rp = ?,
        kredit_rp = ?,
        jumlah_rp = ?,
        jumlah_mu = ?,
        pajak = ?,
        kosong = ?,
        kepada = ?,
        catatan = ?,
        status = ?,
        userid = ?,
        tgl_update = ?,
        status_approved = ?,
        tgl_approved = ?,
        tgl_pengakuan = ?,
        no_TTP = ?,
        tgl_TTP = ?,
        kode_sales = ?,
        kode_fk = ?,
        approval = ?,
        tgl_setorgiro = ?,
        faktur = ?,
        barcode = ?,
        komplit = ?,
        validasi1 = ?,
        validasi2 = ?,
        validasi3 = ?,
        validasi_ho2 = ?,
        validasi_ho3 = ?,
        validasi_catatan = ?,
        tolak_catatan = ?,
        kode_kry = ?,
        tgl_trxdokumen = ?,
        api_id = ?,
        api_pending = ?,
        api_catatan = ?,
        api_norek = ?,
        kode_aktiva = ?,
        kode_um = ?,
        no_kontrak_um = ? 
        WHERE
            kode_dokumen = ?
    `;

    const headerValues = [
      'dokumen',
      'no_dokumen',
      'tgl_dokumen',
      'no_warkat',
      'tgl_valuta',
      'kode_cust',
      'kode_akun_debet',
      'kode_supp',
      'kode_akun_kredit',
      'kode_akun_diskon',
      'kurs',
      'debet_rp',
      'kredit_rp',
      'jumlah_rp',
      'jumlah_mu',
      'pajak',
      'kosong',
      'kepada',
      'catatan',
      'status',
      'userid',
      'tgl_update',
      'status_approved',
      'tgl_approved',
      'tgl_pengakuan',
      'no_TTP',
      'tgl_TTP',
      'kode_sales',
      'kode_fk',
      'approval',
      'tgl_setorgiro',
      'faktur',
      'barcode',
      'komplit',
      'validasi1',
      'validasi2',
      'validasi3',
      'validasi_ho2',
      'validasi_ho3',
      'validasi_catatan',
      'tolak_catatan',
      'kode_kry',
      'tgl_trxdokumen',
      'api_id',
      'api_pending',
      'api_catatan',
      'api_norek',
      'kode_aktiva',
      'kode_um',
      'no_kontrak_um',
      'kode_dokumen',
    ]; // Memetakan nilai-nilai untuk header Jurnal Umum
    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (headerResult.affectedRows === 0) {
      throw new Error('Gagal memperbarui header Jurnal Umum');
    }

    // Jika ada data jurnal yang perlu disimpan
    for (const jurnal of body.jurnal) {
      // Query untuk menyimpan detail jurnal
      const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

      // Menyiapkan nilai-nilai untuk detail jurnal
      const jurnalValues = [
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
      // Memetakan nilai-nilai untuk detail jurnal
      const jurnalValuesMapped = jurnalValues.map((a) => {
        return jurnal[a] !== undefined ? jurnal[a] : null;
      });

      // Menjalankan query untuk menyimpan detail jurnal
      const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

      if (!jurnalResult) {
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }
    await connection.commit();
    return {
      success: true,
      message: 'Data Jurnal Umum berhasil diperbarui.',
      headerResult,
    };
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
module.exports = {
  getListJurnalUmum,
  getListNoKontrakUm,
  postSimpanJurnalUmum,
  patchUpdateJurnalUmum,
  getMasterJurnalUmum,
  getJurnalUmum,
};
