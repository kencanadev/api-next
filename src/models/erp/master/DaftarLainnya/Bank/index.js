const { initializeBranchConnections, kcnapiConnection } = require('../../../../../config/orm');
const moment = require('moment');
const quData = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = ` select * from tb_m_bank order by nama_bank`;
  return dbEnt.query(selectSql);
};
const quBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `select a.*,b.no_akun,b.nama_akun 
from tb_m_akun_bank a
left join tb_m_akun b on b.kode_akun=a.kode_akun
##
##WHERE a.aktif = 'Y'
##
order by a.nama_bank,a.no_rekening`;
  return dbEnt.query(selectSql);
};
const SimpanBank = async (body, dbEnt, t) => {
  try {
    const quDeleteDetail = `DELETE FROM tb_m_akun_bank`;
    const quDeleteMaster = `DELETE FROM tb_m_bank`;
    const quMaster = `INSERT INTO tb_m_bank (nama_bank, userid, tgl_update) VALUES (?, ?, ?)`;
    const quDetail = `INSERT INTO tb_m_akun_bank (kode_akun, nama_bank, no_rekening, nama_rekening, aktif, tgl_update, userid, keterangan, saldo_endap, saldo_akhir, tgl_buka_rek, tgl_tutup_rek) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    await dbEnt.query(quDeleteDetail, { transaction: t });
    await dbEnt.query(quDeleteMaster, { transaction: t });
    for (const Master of body.NamaBank) {
      await dbEnt.query(quMaster, {
        replacements: [
          Master.nama_bank,
          Master.userid,
          Master.tgl_update === 'NOW()' ? moment().format('YYYY-MM-DD HH:mm:ss') : Master.tgl_update,
        ],
        transaction: t,
      });
    }
    for (const Detail of body.detailBank) {
      await dbEnt.query(quDetail, {
        replacements: [
          Detail.kode_akun,
          Detail.nama_bank,
          Detail.no_rekening,
          Detail.nama_rekening,
          Detail.aktif,
          Detail.tgl_update === 'NOW()' ? moment().format('YYYY-MM-DD HH:mm:ss') : Detail.tgl_update,
          Detail.userid,
          Detail.keterangan,
          Detail.saldo_endap,
          Detail.saldo_akhir,
          Detail.tgl_buka_rek,
          Detail.tgl_tutup_rek,
        ],
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const quSaldoAkhir = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT * FROM (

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

 WHERE a.account_name IS NOT NULL AND ((a.account_number= :NoRek)) 
 AND  a.valuta <= NOW()
 GROUP BY a.account_number ORDER BY a.valuta

   `;
  return kcnapiConnection.query(selectSql, {
    replacements: {
      NoRek: params.param2,
    },
  });
};
const quBBLstAwal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (case 
    when m.no_dokumen is not null then m.no_dokumen 
    when mlpb.no_lpb is not null then mlpb.no_lpb 
    when mfb.no_fb is not null then mfb.no_fb 
    when rb.no_mpb is not null then rb.no_mpb 
    when mfj.no_fj is not null then mfj.no_fj 
    when mmk.no_mk is not null then mmk.no_mk 
    when mlkb.no_lkb is not null then mlkb.no_lkb 
    when mlpsb.no_lpsb is not null then mlpsb.no_lpsb 
    when mps.no_ps is not null then mps.no_ps 
    when sj.no_sj is not null then sj.no_sj
    when ttb.no_ttb is not null then ttb.no_ttb   
    when mb.no_mb is not null then mb.no_mb  
    else ''  end) as no_dokumen,m.status, 
    cast( if(ifnull(d.catatan,"")<>"",d.catatan,if(ifnull(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) as char(160)) as catatan, 
  d.debet_rp as debet,d.kredit_rp as kredit,
  if(a.tipe='Hutang',sd.no_supp,if(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) as no_subledger,
  if(a.tipe='Hutang',rsd.nama_relasi,if(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) as nama_subledger,
  if(a.tipe='Hutang',concat(sd.no_supp,'-',rsd.nama_relasi),
     if(a.tipe='Piutang',concat(cd.no_cust,'-',rcd.nama_relasi),
        concat(sl.no_subledger,'-',sl.nama_subledger))) as subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
from tb_d_jurnal d 
left join tb_m_keuangan m on m.kode_dokumen=d.kode_dokumen
left join tb_m_lpb mlpb on mlpb.kode_lpb=d.kode_dokumen
left join tb_m_fb mfb on mfb.kode_fb=d.kode_dokumen
left join tb_m_mpb rb on rb.kode_mpb=d.kode_dokumen
left join tb_m_fj mfj on mfj.kode_fj=d.kode_dokumen
left join tb_m_mk mmk on mmk.kode_mk=d.kode_dokumen
left join tb_m_lkb mlkb on mlkb.kode_lkb=d.kode_dokumen
left join tb_m_lpsb mlpsb on mlpsb.kode_lpsb=d.kode_dokumen
left join tb_m_ps mps on mps.kode_ps=d.kode_dokumen
left join tb_m_sj sj on sj.kode_sj=d.kode_dokumen
left join tb_m_ttb ttb on ttb.kode_ttb=d.kode_dokumen
left join tb_m_mb mb on mb.kode_mb=d.kode_dokumen
left join tb_m_dept dp on dp.kode_dept=d.kode_dept
left join tb_m_kerja k on k.kode_kerja=d.kode_kerja
left join tb_m_kry p on p.kode_kry=d.kode_kry
left join tb_m_akun a on a.kode_akun=d.kode_akun
left join tb_m_cust cd on cd.kode_cust=d.kode_subledger
left join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
left join tb_m_supp sd on sd.kode_supp=d.kode_subledger
left join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
left join tb_m_subledger sl on sl.kode_subledger=d.kode_subledger

 WHERE d.kode_akun= :kdAkun AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen
LIMIT 1

`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdAkun: params.param2,
    },
  });
};
const quBBKumulatif = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (case 
    when m.no_dokumen is not null then m.no_dokumen 
    when mlpb.no_lpb is not null then mlpb.no_lpb 
    when mfb.no_fb is not null then mfb.no_fb 
    when rb.no_mpb is not null then rb.no_mpb 
    when mfj.no_fj is not null then mfj.no_fj 
    when mmk.no_mk is not null then mmk.no_mk 
    when mlkb.no_lkb is not null then mlkb.no_lkb 
    when mlpsb.no_lpsb is not null then mlpsb.no_lpsb 
    when mps.no_ps is not null then mps.no_ps 
    when sj.no_sj is not null then sj.no_sj
    when ttb.no_ttb is not null then ttb.no_ttb   
    when mb.no_mb is not null then mb.no_mb  
    else ''  end) as no_dokumen,m.status, 
    cast( if(ifnull(d.catatan,"")<>"",d.catatan,if(ifnull(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) as char(160)) as catatan, 
  d.debet_rp as debet,d.kredit_rp as kredit,
  if(a.tipe='Hutang',sd.no_supp,if(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) as no_subledger,
  if(a.tipe='Hutang',rsd.nama_relasi,if(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) as nama_subledger,
  if(a.tipe='Hutang',concat(sd.no_supp,'-',rsd.nama_relasi),
     if(a.tipe='Piutang',concat(cd.no_cust,'-',rcd.nama_relasi),
        concat(sl.no_subledger,'-',sl.nama_subledger))) as subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
from tb_d_jurnal d 
left join tb_m_keuangan m on m.kode_dokumen=d.kode_dokumen
left join tb_m_lpb mlpb on mlpb.kode_lpb=d.kode_dokumen
left join tb_m_fb mfb on mfb.kode_fb=d.kode_dokumen
left join tb_m_mpb rb on rb.kode_mpb=d.kode_dokumen
left join tb_m_fj mfj on mfj.kode_fj=d.kode_dokumen
left join tb_m_mk mmk on mmk.kode_mk=d.kode_dokumen
left join tb_m_lkb mlkb on mlkb.kode_lkb=d.kode_dokumen
left join tb_m_lpsb mlpsb on mlpsb.kode_lpsb=d.kode_dokumen
left join tb_m_ps mps on mps.kode_ps=d.kode_dokumen
left join tb_m_sj sj on sj.kode_sj=d.kode_dokumen
left join tb_m_ttb ttb on ttb.kode_ttb=d.kode_dokumen
left join tb_m_mb mb on mb.kode_mb=d.kode_dokumen
left join tb_m_dept dp on dp.kode_dept=d.kode_dept
left join tb_m_kerja k on k.kode_kerja=d.kode_kerja
left join tb_m_kry p on p.kode_kry=d.kode_kry
left join tb_m_akun a on a.kode_akun=d.kode_akun
left join tb_m_cust cd on cd.kode_cust=d.kode_subledger
left join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
left join tb_m_supp sd on sd.kode_supp=d.kode_subledger
left join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
left join tb_m_subledger sl on sl.kode_subledger=d.kode_subledger

 WHERE d.kode_akun= :kdAkun AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()  
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdAkun: params.param2,
    },
  });
};
const quBBLstAkhir = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (case 
    when m.no_dokumen is not null then m.no_dokumen 
    when mlpb.no_lpb is not null then mlpb.no_lpb 
    when mfb.no_fb is not null then mfb.no_fb 
    when rb.no_mpb is not null then rb.no_mpb 
    when mfj.no_fj is not null then mfj.no_fj 
    when mmk.no_mk is not null then mmk.no_mk 
    when mlkb.no_lkb is not null then mlkb.no_lkb 
    when mlpsb.no_lpsb is not null then mlpsb.no_lpsb 
    when mps.no_ps is not null then mps.no_ps 
    when sj.no_sj is not null then sj.no_sj
    when ttb.no_ttb is not null then ttb.no_ttb   
    when mb.no_mb is not null then mb.no_mb  
    else ''  end) as no_dokumen,m.status, 
    cast( if(ifnull(d.catatan,"")<>"",d.catatan,if(ifnull(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) as char(160)) as catatan, 
  d.debet_rp as debet,d.kredit_rp as kredit,
  if(a.tipe='Hutang',sd.no_supp,if(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) as no_subledger,
  if(a.tipe='Hutang',rsd.nama_relasi,if(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) as nama_subledger,
  if(a.tipe='Hutang',concat(sd.no_supp,'-',rsd.nama_relasi),
     if(a.tipe='Piutang',concat(cd.no_cust,'-',rcd.nama_relasi),
        concat(sl.no_subledger,'-',sl.nama_subledger))) as subledger,
  dp.no_dept,dp.nama_dept,k.no_kerja, p.nama_kry, d.kode_jual
from tb_d_jurnal d 
left join tb_m_keuangan m on m.kode_dokumen=d.kode_dokumen
left join tb_m_lpb mlpb on mlpb.kode_lpb=d.kode_dokumen
left join tb_m_fb mfb on mfb.kode_fb=d.kode_dokumen
left join tb_m_mpb rb on rb.kode_mpb=d.kode_dokumen
left join tb_m_fj mfj on mfj.kode_fj=d.kode_dokumen
left join tb_m_mk mmk on mmk.kode_mk=d.kode_dokumen
left join tb_m_lkb mlkb on mlkb.kode_lkb=d.kode_dokumen
left join tb_m_lpsb mlpsb on mlpsb.kode_lpsb=d.kode_dokumen
left join tb_m_ps mps on mps.kode_ps=d.kode_dokumen
left join tb_m_sj sj on sj.kode_sj=d.kode_dokumen
left join tb_m_ttb ttb on ttb.kode_ttb=d.kode_dokumen
left join tb_m_mb mb on mb.kode_mb=d.kode_dokumen
left join tb_m_dept dp on dp.kode_dept=d.kode_dept
left join tb_m_kerja k on k.kode_kerja=d.kode_kerja
left join tb_m_kry p on p.kode_kry=d.kode_kry
left join tb_m_akun a on a.kode_akun=d.kode_akun
left join tb_m_cust cd on cd.kode_cust=d.kode_subledger
left join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
left join tb_m_supp sd on sd.kode_supp=d.kode_subledger
left join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
left join tb_m_subledger sl on sl.kode_subledger=d.kode_subledger

 WHERE d.kode_akun= :kdAkun AND  d.tgl_dokumen BETWEEN "2000-01-01" AND NOW()  
# "2023-03-17" AND NOW()
# "2000-01-01" AND NOW()  
 ORDER BY tgl_dokumen
DESC LIMIT 1`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdAkun: params.param2,
    },
  });
};
const quTotalBB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  console.log(params);
  const set1 = `set collation_connection='latin1_general_ci';`;
  const set2 = `set @kode=:kode_akun;`;
  let selectSql = `select udf_saldoawalgl(@kode, :tglawal ) as saldoawal`;
  await dbEnt.query(set1);
  await dbEnt.query(set2, {
    replacements: {
      kode_akun: params.param2,
    },
  });
  return await dbEnt.query(selectSql, {
    replacements: {
      tglawal: params.param3,
    },
  });
};
module.exports = {
  quData,
  quBank,
  SimpanBank,
  quSaldoAkhir,
  quBBLstAwal,
  quBBKumulatif,
  quBBLstAkhir,
  quTotalBB,
};
