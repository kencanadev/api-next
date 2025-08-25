const { dbPoolFasdbs } = require("../../../../config/fasdbs");
const { initializeBranchConnections, kcnapiConnection } = require("../../../../config/orm");

const quSaldoAkhir = `SELECT * FROM (
    SELECT a.*, udf_saldoakhir(a.valuta, a.account_number) AS balance FROM (
    SELECT  MAX(a.id) AS id,
        a.account_number,
        b.account_name,
        b.entitas,
        b.bank_name,
            MAX(a.valuta) AS valuta
        FROM mutasi a
        LEFT JOIN cabang b ON b.account_number = a.account_number
    WHERE a.valuta <= NOW() AND b.bank_name = 'BCA'
    GROUP BY a.account_number
    ORDER BY a.valuta
    )a

    UNION ALL

    SELECT a.*, b.balance FROM (
    SELECT  MAX(a.id) AS id,
        a.account_number,
        b.account_name,
        b.entitas,
        b.bank_name,
            MAX(a.valuta) AS valuta
        FROM mutasi a
        LEFT JOIN cabang b ON b.account_number = a.account_number
    WHERE a.valuta <= NOW() AND b.bank_name <> 'BCA'
            AND IFNULL(a.dokumen,'') NOT IN ('AUTO','DEL','CLOSE','BATAL')
    GROUP BY a.account_number
    ORDER BY a.valuta
    ) a LEFT JOIN mutasi b ON b.valuta = a.valuta AND b.id = a.id


    )a
    WHERE a.account_name IS NOT NULL AND ((a.account_number IN (:no_rekening))) 
    AND  a.valuta <= NOW()
    GROUP BY a.account_number ORDER BY a.valuta`;

const quBBLstAwal = ` SELECT  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (CASE 
    WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen 
    WHEN mlpb.no_lpb IS NOT NULL THEN mlpb.no_lpb 
    WHEN mfb.no_fb IS NOT NULL THEN mfb.no_fb 
    WHEN rb.no_mpb IS NOT NULL THEN rb.no_mpb 
    WHEN mfj.no_fj IS NOT NULL THEN mfj.no_fj 
    WHEN mmk.no_mk IS NOT NULL THEN mmk.no_mk 
    WHEN mlkb.no_lkb IS NOT NULL THEN mlkb.no_lkb 
    WHEN mlpsb.no_lpsb IS NOT NULL THEN mlpsb.no_lpsb 
    WHEN mps.no_ps IS NOT NULL THEN mps.no_ps 
    WHEN sj.no_sj IS NOT NULL THEN sj.no_sj
    WHEN ttb.no_ttb IS NOT NULL THEN ttb.no_ttb   
    WHEN mb.no_mb IS NOT NULL THEN mb.no_mb  
    ELSE ''  END) AS no_dokumen,m.status, 
    CAST( IF(IFNULL(d.catatan,"")<>"",d.catatan,IF(IFNULL(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) AS CHAR(160)) AS catatan, 
  d.debet_rp AS debet,d.kredit_rp AS kredit,
  IF(a.tipe='Hutang',sd.no_supp,IF(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) AS no_subledger,
  IF(a.tipe='Hutang',rsd.nama_relasi,IF(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) AS nama_subledger,
  IF(a.tipe='Hutang',CONCAT(sd.no_supp,'-',rsd.nama_relasi),
     IF(a.tipe='Piutang',CONCAT(cd.no_cust,'-',rcd.nama_relasi),
        CONCAT(sl.no_subledger,'-',sl.nama_subledger))) AS subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
FROM tb_d_jurnal d 
LEFT JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
LEFT JOIN tb_m_lpb mlpb ON mlpb.kode_lpb=d.kode_dokumen
LEFT JOIN tb_m_fb mfb ON mfb.kode_fb=d.kode_dokumen
LEFT JOIN tb_m_mpb rb ON rb.kode_mpb=d.kode_dokumen
LEFT JOIN tb_m_fj mfj ON mfj.kode_fj=d.kode_dokumen
LEFT JOIN tb_m_mk mmk ON mmk.kode_mk=d.kode_dokumen
LEFT JOIN tb_m_lkb mlkb ON mlkb.kode_lkb=d.kode_dokumen
LEFT JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb=d.kode_dokumen
LEFT JOIN tb_m_ps mps ON mps.kode_ps=d.kode_dokumen
LEFT JOIN tb_m_sj sj ON sj.kode_sj=d.kode_dokumen
LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb=d.kode_dokumen
LEFT JOIN tb_m_mb mb ON mb.kode_mb=d.kode_dokumen
LEFT JOIN tb_m_dept dp ON dp.kode_dept=d.kode_dept
LEFT JOIN tb_m_kerja k ON k.kode_kerja=d.kode_kerja
LEFT JOIN tb_m_kry p ON p.kode_kry=d.kode_kry
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_cust cd ON cd.kode_cust=d.kode_subledger
LEFT JOIN tb_m_relasi rcd ON rcd.kode_relasi=cd.kode_relasi
LEFT JOIN tb_m_supp sd ON sd.kode_supp=d.kode_subledger
LEFT JOIN tb_m_relasi rsd ON rsd.kode_relasi=sd.kode_relasi
LEFT JOIN tb_m_subledger sl ON sl.kode_subledger=d.kode_subledger

#g akan bisa di pake IN karena harus pake limit 1;
 WHERE d.kode_akun =? AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen
LIMIT 1`;

const quBBLstAkhir = `SELECT  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (CASE 
    WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen 
    WHEN mlpb.no_lpb IS NOT NULL THEN mlpb.no_lpb 
    WHEN mfb.no_fb IS NOT NULL THEN mfb.no_fb 
    WHEN rb.no_mpb IS NOT NULL THEN rb.no_mpb 
    WHEN mfj.no_fj IS NOT NULL THEN mfj.no_fj 
    WHEN mmk.no_mk IS NOT NULL THEN mmk.no_mk 
    WHEN mlkb.no_lkb IS NOT NULL THEN mlkb.no_lkb 
    WHEN mlpsb.no_lpsb IS NOT NULL THEN mlpsb.no_lpsb 
    WHEN mps.no_ps IS NOT NULL THEN mps.no_ps 
    WHEN sj.no_sj IS NOT NULL THEN sj.no_sj
    WHEN ttb.no_ttb IS NOT NULL THEN ttb.no_ttb   
    WHEN mb.no_mb IS NOT NULL THEN mb.no_mb  
    ELSE ''  END) AS no_dokumen,m.status, 
    CAST( IF(IFNULL(d.catatan,"")<>"",d.catatan,IF(IFNULL(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) AS CHAR(160)) AS catatan, 
  d.debet_rp AS debet,d.kredit_rp AS kredit,
  IF(a.tipe='Hutang',sd.no_supp,IF(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) AS no_subledger,
  IF(a.tipe='Hutang',rsd.nama_relasi,IF(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) AS nama_subledger,
  IF(a.tipe='Hutang',CONCAT(sd.no_supp,'-',rsd.nama_relasi),
     IF(a.tipe='Piutang',CONCAT(cd.no_cust,'-',rcd.nama_relasi),
        CONCAT(sl.no_subledger,'-',sl.nama_subledger))) AS subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
FROM tb_d_jurnal d 
LEFT JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
LEFT JOIN tb_m_lpb mlpb ON mlpb.kode_lpb=d.kode_dokumen
LEFT JOIN tb_m_fb mfb ON mfb.kode_fb=d.kode_dokumen
LEFT JOIN tb_m_mpb rb ON rb.kode_mpb=d.kode_dokumen
LEFT JOIN tb_m_fj mfj ON mfj.kode_fj=d.kode_dokumen
LEFT JOIN tb_m_mk mmk ON mmk.kode_mk=d.kode_dokumen
LEFT JOIN tb_m_lkb mlkb ON mlkb.kode_lkb=d.kode_dokumen
LEFT JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb=d.kode_dokumen
LEFT JOIN tb_m_ps mps ON mps.kode_ps=d.kode_dokumen
LEFT JOIN tb_m_sj sj ON sj.kode_sj=d.kode_dokumen
LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb=d.kode_dokumen
LEFT JOIN tb_m_mb mb ON mb.kode_mb=d.kode_dokumen
LEFT JOIN tb_m_dept dp ON dp.kode_dept=d.kode_dept
LEFT JOIN tb_m_kerja k ON k.kode_kerja=d.kode_kerja
LEFT JOIN tb_m_kry p ON p.kode_kry=d.kode_kry
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_cust cd ON cd.kode_cust=d.kode_subledger
LEFT JOIN tb_m_relasi rcd ON rcd.kode_relasi=cd.kode_relasi
LEFT JOIN tb_m_supp sd ON sd.kode_supp=d.kode_subledger
LEFT JOIN tb_m_relasi rsd ON rsd.kode_relasi=sd.kode_relasi
LEFT JOIN tb_m_subledger sl ON sl.kode_subledger=d.kode_subledger

 WHERE d.kode_akun=? AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen
DESC LIMIT 1`;
const setCollation = `set collation_connection='latin1_general_ci';`
const setKodeAkun = `set @kode=?;`
const quTotalBB = `SELECT udf_saldoawalgl(@kode,?) AS saldoawal`;

const quBBLstKumulatif = `SELECT  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (CASE 
    WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen 
    WHEN mlpb.no_lpb IS NOT NULL THEN mlpb.no_lpb 
    WHEN mfb.no_fb IS NOT NULL THEN mfb.no_fb 
    WHEN rb.no_mpb IS NOT NULL THEN rb.no_mpb 
    WHEN mfj.no_fj IS NOT NULL THEN mfj.no_fj 
    WHEN mmk.no_mk IS NOT NULL THEN mmk.no_mk 
    WHEN mlkb.no_lkb IS NOT NULL THEN mlkb.no_lkb 
    WHEN mlpsb.no_lpsb IS NOT NULL THEN mlpsb.no_lpsb 
    WHEN mps.no_ps IS NOT NULL THEN mps.no_ps 
    WHEN sj.no_sj IS NOT NULL THEN sj.no_sj
    WHEN ttb.no_ttb IS NOT NULL THEN ttb.no_ttb   
    WHEN mb.no_mb IS NOT NULL THEN mb.no_mb  
    ELSE ''  END) AS no_dokumen,m.status, 
    CAST( IF(IFNULL(d.catatan,"")<>"",d.catatan,IF(IFNULL(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) AS CHAR(160)) AS catatan, 
  d.debet_rp AS debet,d.kredit_rp AS kredit,
  IF(a.tipe='Hutang',sd.no_supp,IF(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) AS no_subledger,
  IF(a.tipe='Hutang',rsd.nama_relasi,IF(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) AS nama_subledger,
  IF(a.tipe='Hutang',CONCAT(sd.no_supp,'-',rsd.nama_relasi),
     IF(a.tipe='Piutang',CONCAT(cd.no_cust,'-',rcd.nama_relasi),
        CONCAT(sl.no_subledger,'-',sl.nama_subledger))) AS subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
FROM tb_d_jurnal d 
LEFT JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
LEFT JOIN tb_m_lpb mlpb ON mlpb.kode_lpb=d.kode_dokumen
LEFT JOIN tb_m_fb mfb ON mfb.kode_fb=d.kode_dokumen
LEFT JOIN tb_m_mpb rb ON rb.kode_mpb=d.kode_dokumen
LEFT JOIN tb_m_fj mfj ON mfj.kode_fj=d.kode_dokumen
LEFT JOIN tb_m_mk mmk ON mmk.kode_mk=d.kode_dokumen
LEFT JOIN tb_m_lkb mlkb ON mlkb.kode_lkb=d.kode_dokumen
LEFT JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb=d.kode_dokumen
LEFT JOIN tb_m_ps mps ON mps.kode_ps=d.kode_dokumen
LEFT JOIN tb_m_sj sj ON sj.kode_sj=d.kode_dokumen
LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb=d.kode_dokumen
LEFT JOIN tb_m_mb mb ON mb.kode_mb=d.kode_dokumen
LEFT JOIN tb_m_dept dp ON dp.kode_dept=d.kode_dept
LEFT JOIN tb_m_kerja k ON k.kode_kerja=d.kode_kerja
LEFT JOIN tb_m_kry p ON p.kode_kry=d.kode_kry
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_cust cd ON cd.kode_cust=d.kode_subledger
LEFT JOIN tb_m_relasi rcd ON rcd.kode_relasi=cd.kode_relasi
LEFT JOIN tb_m_supp sd ON sd.kode_supp=d.kode_subledger
LEFT JOIN tb_m_relasi rsd ON rsd.kode_relasi=sd.kode_relasi
LEFT JOIN tb_m_subledger sl ON sl.kode_subledger=d.kode_subledger

 WHERE d.kode_akun=? AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen`;

function processJournalEntries(quBBKumulatif, saldoAwal) {
  let DB = 0, KR = 0, cDB = 0, cKR = 0;
  let Kumulatif = Number(saldoAwal);
  const vtJurnal = [];

  for (const entry of quBBKumulatif) {
    const debet = Number(entry.debet) || 0;
    const kredit = Number(entry.kredit) || 0;

    // Simulate My2VT
    const jurnalEntry = {};
    for (const [key, value] of Object.entries(entry)) {
      const val = value ?? null;
      jurnalEntry[key] = (typeof val === 'number' && isNaN(val)) ? 0 : val;
    }

    DB += debet;
    KR += kredit;

    if (debet > 0) cDB++;
    if (kredit > 0) cKR++;

    Kumulatif += debet - kredit;
    jurnalEntry.balance = Kumulatif;

    // logProgress?.(`Cek Kumulatif ${ventitas} - ${Kumulatif.toFixed(2)}...`);

    jurnalEntry.ID = 1;
    vtJurnal.push(jurnalEntry);
  }

  return {
    vtJurnal,
    totals: {
      DB,
      KR,
      cDB,
      cKR,
      finalBalance: Kumulatif
    }
  };
}



const ListEntitasBank = async (ent, params) => {
    const dbFas = await dbPoolFasdbs.promise();
    const setUserId = `SET @userid=IFNULL('${params.param1}',"%%");`
    selectSql = `SELECT 
        kodecabang,cabang,IF(IFNULL(alias,"")="",cabang,alias) AS alias,keterangan,
        mysqldatabase,mysqlserver,mysqlport,mysqluser,mysqlpassword,
        aktif,IF(aktif="N","Non Aktif","Aktif") ak,tampil,pajak,kpi,wilayah
        FROM tb_cabang
        WHERE aktif="Y"
        AND IF(EXISTS(SELECT kodecabang FROM tb_cabang_user WHERE userid=@userid), 
                kodecabang IN (SELECT kodecabang FROM tb_cabang_user WHERE userid LIKE @userid),TRUE)
        AND kodecabang REGEXP '^(1|3|898)' 
        ORDER BY kodecabang`;
        await dbFas.query(setUserId);
    return dbFas.query(selectSql);
}

const ListBank = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    let quRekBank = `SELECT * FROM tb_m_akun_bank `;
    const kodecabang = params.param1.split(';');
    let conditions = [];

    if (params.param2 !== 'all') {
        conditions.push(`nama_bank like '${params.param2}%'`);
    }
    if (params.param3 !== 'all') {
        conditions.push(`nama_rekening like '${params.param3}%'`);
    }
    if (params.param4 !== 'all') {
        conditions.push(`keterangan like '${params.param4}%'`);
    }
    if (params.param5 !== 'all' || params.param6 !== 'all') {
        conditions.push(`tgl_buka_rek between "${params.param5}" and "${params.param6} 23:59:59"`)
    }
    if (params.param7 !== 'all' || params.param8 !== 'all') {
        conditions.push(`tgl_tutup_rek between "${params.param7}" and "${params.param8} 23:59:59"`)
    }
    if (params.param9 !== 'all') {
        conditions.push(`aktif = '${params.param9}'`)
    }
    
    if (conditions.length > 0) {
        quRekBank += ` WHERE `;
        quRekBank += conditions.join(' AND ');
    }
    let rekening = [];
    let data;
    // if (await kodecabang) {
        
    // }
    data = await kodecabang.map(async (item) => {
        const dbEnt = dbPools.pools[item];
        if (!dbEnt) {
            throw new Error("Invalid 'ent' Value");
        }
        const [data] = await dbEnt.query(quRekBank);
        // console.log('data', data);
        const result = data.map((subdata) => {
            return {...subdata, entitas: item};
        })
        rekening.push(...result);
    });
    
    await Promise.all(data);
    const dbKCNAPI = kcnapiConnection;

    let no = 1;
    if (rekening.length === 0) {
        return [];
    }
    const [saldoAkhir] = await dbKCNAPI.query(quSaldoAkhir, {replacements: {no_rekening: rekening.map((item) => item.no_rekening)}});
    const dataSaldo = await rekening.map(async (item) => {
        const dbEnt = dbPools.pools[item.entitas];
        if (!dbEnt) {
            throw new Error("Invalid 'ent' Value");
        }

        const saldoAkhirItem = saldoAkhir.find((saldo) => saldo.account_number === item.no_rekening);
        if(saldoAkhirItem) {
            item.saldo_akhir = Math.round(saldoAkhirItem.balance);
        }

        const [BBLstAwal] = await dbEnt.query(quBBLstAwal, {replacements: [item.kode_akun]});
        if (BBLstAwal.length > 0) {
            item.tgl_buka_rek = BBLstAwal[0].tgl_dokumen;   
        }
        await dbEnt.query(setCollation);
        await dbEnt.query(setKodeAkun, {replacements: [item.kode_akun]});
        const [totalBB] = await dbEnt.query(quTotalBB, {replacements: [item.tgl_buka_rek]});
        const [BBlstKumulatif] = await dbEnt.query(quBBLstKumulatif, {replacements: [item.kode_akun]});
        const jurnalsData = processJournalEntries(BBlstKumulatif, totalBB[0].saldoawal);
        if (parseFloat(jurnalsData.finalBalance) === 0) {
            const [BBLstAkhir] = await dbEnt.query(quBBLstAkhir, {replacements: [item.kode_akun]});
            if (BBLstAkhir.length > 0) {
                item.tgl_tutup_rek = BBLstAkhir[0].tgl_dokumen;
            }
        }
    })
    await Promise.all(dataSaldo);
    return rekening;

    

}

module.exports = {
    ListEntitasBank,
    ListBank
}