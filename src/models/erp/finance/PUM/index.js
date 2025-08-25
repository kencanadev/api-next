const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { jurnalOtomatisSequlize, getSp_GenerateUcode } = require('../../global');
const ListPembayaranUangMuka = async (ent, params) => {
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
  (
  SELECT
    d.kode_dokumen,
    d.dokumen,
    d.tgl_dokumen,
    ( CASE WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen ELSE '' END ) AS no_dokumen,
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
    (( IFNULL( um.no_ju_approve, 'N' )= 'N' ), 'N', 'Y' ) AS ju_approve,
  IF
    (( IFNULL( um.no_ju_bayar, 'N' )= 'N' ), 'N', 'Y' ) AS ju_bayar,
  IF
    (( IFNULL( um.no_ju_phu, 'N' )= 'N' ), 'N', 'Y' ) AS ju_phu,
    CAST(
    CASE
        um.approval 
        WHEN 'Y' THEN
        'Disetujui' 
        WHEN 'N' THEN
        'Ditolak' 
        WHEN 'K' THEN
        'Koreksi' ELSE 'Baru' 
      END AS CHAR ( 10 )) status_app,
  CASE
      
      WHEN um.total_rp = um.sudah_dibayar_rp THEN
      'Lunas' ELSE 'Belum Lunas' 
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
    LEFT JOIN tb_m_akun ak ON ak.kode_akun = d.kode_akun ## where kode_akun="AK0000000041" and kode_subledger="SS0000001947" and (um.no_kontrak like "%INV 56072023 PO 8902.1112.00003 NON PKP%") and  d.tgl_dokumen between "2023-07-01" and "2023-10-20 23:59:59"
    
  WHERE
    ak.nama_akun LIKE '%Uang Muka Pembelian%' 
    AND IFNULL( um.no_kontrak, '' )<> '' -- d.kode_akun="AK0000000041" -- and (m.kode_um LIKE "%UM0000000004%")
    
  GROUP BY
    m.kode_um ## ORDER BY tgl_dokumen
  UNION ALL
  SELECT
    '' AS kode_dokumen,
    '' AS dokumen,
    '' AS tgl_dokumen,
    '' AS no_dokumen,
    '' AS STATUS,
    '' AS catatan,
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
    (( IFNULL( um.no_ju_approve, 'N' )= 'N' ), 'N', 'Y' ) AS ju_approve,
  IF
    (( IFNULL( um.no_ju_bayar, 'N' )= 'N' ), 'N', 'Y' ) AS ju_bayar,
  IF
    (( IFNULL( um.no_ju_phu, 'N' )= 'N' ), 'N', 'Y' ) AS ju_phu,
    CAST(
    CASE
        um.approval 
        WHEN 'Y' THEN
        'Disetujui' 
        WHEN 'N' THEN
        'Ditolak' 
        WHEN 'K' THEN
        'Koreksi' ELSE 'Baru' 
      END AS CHAR ( 10 )) status_app,
  CASE
      
      WHEN um.total_rp = um.sudah_dibayar_rp THEN
      'Lunas' ELSE 'Belum Lunas' 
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
       um.approval NOT IN ( 'Y' ) 
  ) a 
WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`a.tgl_dok BETWEEN '${params.param1}'`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
    }
  }

  if (params.param3 !== 'all') {
    conditions.push(`a.no_um LIKE '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`a.nama_relasi LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`a.no_kontrak LIKE '${params.param5}%'`);
  }

  if (params.param6 !== 'all') {
    conditions.push(`a.status_lunas = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.approval LIKE "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    if (params.param8 === 'Sisa') {
      conditions.push(`a.sisa_rp > 0`);
    } else if (params.param8 === 'Tidak') {
      conditions.push(`a.sisa_rp <= 0`);
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
    ORDER BY a.no_um DESC;
  `;
  return dbEnt.query(selectSql);
};

const SimpanPembayaranUangMuka = async (body, dbEnt, t) => {
  let kodeUM;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    // Generate kodeUM
    const [result] = await getSp_GenerateUcode(body.entitas, 'UM');
    kodeUM = result[0]['@pUcode'];

    const quMaster = `INSERT INTO tb_m_uang_muka ( kode_um, no_um, kode_supp, no_supp, nama_supplier, no_kontrak, tgl_dok, total_rp, netto_rp, sisa_rp, lunas_rp, sudah_dibayar_rp, belum_dibayar_rp, sudah_diambil_rp, approval, tgl_approval, user_approval, status_dok, tgl_bayar, keterangan, userid, tgl_update, po_pabrik, no_reff, no_ju_approve, no_ju_bayar, no_ju_phu ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quDetail = `INSERT INTO tb_d_uang_muka (kode_um, id_um, diskripsi, satuan, qty, qty_std, sat_std, qty_batal, harga_mu, jumlah_rp, tambahan_um, total_um, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const valueMaster = [
      kodeUM,
      body.no_um,
      body.kode_supp,
      body.no_supp,
      body.nama_supplier,
      body.no_kontrak,
      body.tgl_dok,
      body.total_rp,
      body.netto_rp,
      body.sisa_rp,
      body.lunas_rp,
      body.sudah_dibayar_rp,
      body.belum_dibayar_rp,
      body.sudah_diambil_rp,
      body.approval,
      body.tgl_approval,
      body.user_approval,
      body.status_dok,
      body.tgl_bayar,
      body.keterangan,
      body.userid,
      body.tgl_update,
      body.po_pabrik,
      body.no_reff,
      body.no_ju_approve,
      body.no_ju_bayar,
      body.no_ju_phu,
    ];

    // Execute master query
    await dbEnt.query(quMaster, { replacements: valueMaster, transaction: t });

    // Execute detail queries
    for (const detail of body.detail) {
      const valueDetail = [
        kodeUM,
        detail.id_um,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_std,
        detail.sat_std,
        detail.qty_batal,
        detail.harga_mu,
        detail.jumlah_rp,
        detail.tambahan_um,
        detail.total_um,
        detail.catatan,
      ];

      await dbEnt.query(quDetail, { replacements: valueDetail, transaction: t });
    }

    return { kode_um: kodeUM };
  };

  try {
    // Combine actual execution with timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    // Jika terjadi timeout atau error lainnya, rollback transaction
    await t.rollback();
    console.error('Error saving data:', error);
    throw new Error(`${error.message}`);
  }
};
const MasterDetailPembayaranUangMuka = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const kode_um = params.param1;

  const quMUm = `SELECT 
  a.*,
a.netto_rp-sudah_dibayar_rp AS sisa_um,
CAST(0 AS DECIMAL(18,4))AS bayar_um 
FROM tb_m_uang_muka a
WHERE a.kode_um= :kode_um`;
  const quDUm = `select a.* from tb_d_uang_muka a where a.kode_um = :kode_um `;
  const quKeuanganUM = `SELECT * FROM tb_m_keuangan WHERE kode_dokumen = :kode_um`;
  const [master] = await dbEnt.query(quMUm, {
    replacements: { kode_um },
  });
  const [detail] = await dbEnt.query(quDUm, {
    replacements: { kode_um },
  });
  const [quKeuangan] = await dbEnt.query(quKeuanganUM, {
    replacements: { kode_um },
  });
  const modifiedData = master.map((item) => {
    return {
      ...item,
      tgl_dok: item.tgl_dok === null ? null : moment(item.tgl_dok).format('YYYY-MM-DD HH:mm:ss'),
      tgl_bayar: item.tgl_bayar === null ? null : moment(item.tgl_bayar).format('YYYY-MM-DD HH:mm:ss'),
    };
  });
  return {
    master: modifiedData[0],
    detail: detail,
    keuangan: quKeuangan,
  };
};

const UpdatePembayaranUangMuka = async (body, connection, t) => {
  try {
    const quMaster = `UPDATE tb_m_uang_muka SET no_um = ?, kode_supp = ?, no_supp = ?, nama_supplier = ?, no_kontrak = ?, tgl_dok = ?, total_rp = ?, netto_rp = ?, sisa_rp = ?, lunas_rp = ?, sudah_dibayar_rp = ?, belum_dibayar_rp = ?, sudah_diambil_rp = ?, approval = ?, tgl_approval = ?, user_approval = ?, status_dok = ?, tgl_bayar = ?, keterangan = ?, userid = ?, tgl_update = ?, po_pabrik = ?, no_reff = ?, no_ju_approve = ?, no_ju_bayar = ?, no_ju_phu = ? WHERE kode_um = ?`;
    const quDetail = `INSERT INTO tb_d_uang_muka (kode_um, id_um, diskripsi, satuan, qty, qty_std, sat_std, qty_batal, harga_mu, jumlah_rp, tambahan_um, total_um, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const valueMaster = [
      body.no_um,
      body.kode_supp,
      body.no_supp,
      body.nama_supplier,
      body.no_kontrak,
      body.tgl_dok,
      body.total_rp,
      body.netto_rp,
      body.sisa_rp,
      body.lunas_rp,
      body.sudah_dibayar_rp,
      body.belum_dibayar_rp,
      body.sudah_diambil_rp,
      body.approval,
      body.tgl_approval,
      body.user_approval,
      body.status_dok,
      body.tgl_bayar,
      body.keterangan,
      body.userid,
      body.tgl_update,
      body.po_pabrik,
      body.no_reff,
      body.no_ju_approve,
      body.no_ju_bayar,
      body.no_ju_phu,
      body.kode_um,
    ];
    await connection.query('DELETE FROM tb_d_uang_muka WHERE kode_um = ?', {
      replacements: [body.kode_um],
      transaction: t,
    });
    await connection.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDetail = [
        detail.kode_um,
        detail.id_um,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_std,
        detail.sat_std,
        detail.qty_batal,
        detail.harga_mu,
        detail.jumlah_rp,
        detail.tambahan_um,
        detail.total_um,
        detail.catatan,
      ];
      await connection.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ApprovalPembayaranUangMuka = async (body, dbEnt, t) => {
  try {
    await UpdatePembayaranUangMuka(body, dbEnt, t).then(async () => {
      if (body.proses === 'app' || body.proses === 'bayar') {
        const quKeuangan = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_um, no_kontrak_um ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [uCode] = await getSp_GenerateUcode(body.entitas, 'JU');
        const valueKeuangan = [
          uCode[0]['@pUcode'],
          'JU',
          body.keuangan.no_dokumen,
          body.keuangan.tgl_dokumen,
          body.keuangan.no_warkat,
          body.keuangan.tgl_valuta,
          body.keuangan.kode_cust,
          body.keuangan.kode_akun_debet,
          body.keuangan.kode_supp,
          body.keuangan.kode_akun_kredit,
          body.keuangan.kode_akun_diskon,
          body.keuangan.kurs,
          body.keuangan.debet_rp,
          body.keuangan.kredit_rp,
          body.keuangan.jumlah_rp,
          body.keuangan.jumlah_mu,
          body.keuangan.pajak,
          body.keuangan.kosong,
          body.keuangan.kepada,
          body.keuangan.catatan,
          body.keuangan.status,
          body.keuangan.userid,
          body.keuangan.tgl_update,
          body.keuangan.status_approved,
          body.keuangan.tgl_approved,
          body.keuangan.tgl_pengakuan,
          body.keuangan.no_TTP,
          body.keuangan.tgl_TTP,
          body.keuangan.kode_sales,
          body.keuangan.kode_fk,
          body.keuangan.approval,
          body.keuangan.tgl_setorgiro,
          body.keuangan.faktur,
          body.keuangan.barcode,
          body.keuangan.komplit,
          body.keuangan.validasi1,
          body.keuangan.validasi2,
          body.keuangan.validasi3,
          body.keuangan.validasi_ho2,
          body.keuangan.validasi_ho3,
          body.keuangan.validasi_catatan,
          body.keuangan.tolak_catatan,
          body.keuangan.kode_kry,
          body.keuangan.tgl_trxdokumen,
          body.keuangan.api_id,
          body.keuangan.api_pending,
          body.keuangan.api_catatan,
          body.keuangan.api_norek,
          body.keuangan.kode_aktiva,
          body.keuangan.kode_um,
          body.keuangan.no_kontrak_um,
        ];
        await dbEnt.query(quKeuangan, {
          replacements: valueKeuangan,
          transaction: t,
        });
        await jurnalOtomatisSequlize(body.jurnal, dbEnt, uCode[0]['@pUcode'], t);
      }
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data:  ${error.message}`);
  }
};

const PreparingJurnalUangMuka = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let selectSql;
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (params.param1 == 0) {
    selectSql = `SELECT udf_issubledger(kode_akun) AS isledger, a.* FROM tb_m_akun a WHERE ((nama_akun LIKE "%uang muka pembelian") AND tingkat = 2) AND aktif = "Y"`;
  } else if (params.param1 == 1) {
    selectSql = `SELECT kode_akun, kode_subledger,no_subledger,nama_subledger, 
                  CONCAT(no_subledger,"-",nama_subledger) AS subledger, aktif 
        FROM tb_m_subledger WHERE aktif = "Y" AND no_subledger = "${params.param2}"
        AND kode_akun = "${params.param3}" ;`;
  } else if (params.param1 == 2) {
    selectSql = `SELECT kode_subledger,no_subledger,nama_subledger,  
                  CONCAT(no_subledger,"-",nama_subledger) AS subledger, aktif  
        FROM tb_m_subledger WHERE nama_subledger LIKE "uang muka supplier%";`;
  } else if (params.param1 == 3) {
    selectSql = `SELECT udf_issubledger(kode_akun) AS isledger, 
      a.* FROM tb_m_akun a WHERE ((nama_akun LIKE "%Piutang Lainnya") AND tingkat = 2) AND aktif = "Y";`;
  } else if (params.param1 == 4) {
    selectSql = `SELECT kode_subledger,no_subledger,nama_subledger, 
                  CONCAT(no_subledger,"-",nama_subledger) AS subledger, aktif 
        FROM tb_m_subledger WHERE nama_subledger LIKE "Dept Keuangan";`;
  } else if (params.param1 == 5) {
    selectSql = `SELECT udf_issubledger(kode_akun) AS isledger, 
        a.* FROM tb_m_akun a WHERE ((nama_akun LIKE "%Hutang kantor pusat") AND (subtipe LIKE "%Hutang Lancar Lainnya%") 
        AND tingkat = 2) AND aktif = "Y";`;
  } else if (params.param1 == 6) {
    selectSql = `SELECT udf_issubledger(kode_akun) AS isledger, a.* FROM tb_m_akun a WHERE ((nama_akun LIKE "%Hutang lancar%") AND tingkat = 2) AND aktif = "Y"`;
  }
  return dbEnt.query(selectSql);
};
module.exports = {
  ListPembayaranUangMuka,
  SimpanPembayaranUangMuka,
  MasterDetailPembayaranUangMuka,
  UpdatePembayaranUangMuka,
  ApprovalPembayaranUangMuka,
  PreparingJurnalUangMuka,
};
