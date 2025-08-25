const { initializeBranchConnections } = require('../../../../config/orm');

const getListRekapitulasiSaldo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
  const setAwal = `set @awal="${params.param1}";`;
  const setAkhir = `set @akhir="${params.param2} 23:59:59";`;
  const setaw = `SET @aw=(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY))
				FROM tb_periode
				WHERE periode=udf_getperiode(@akhir));`;
  const setakhir = `SET @ak=(SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@akhir), INTERVAL 23 HOUR),
				INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const setAwalPeriode = `SET @awalperiode = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY))
                      FROM tb_periode
                      WHERE periode=udf_getperiode(@awal));`;
  const setAkhirPeriode = `SET @akhirperiode = (ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@awal),
                       INTERVAL -1 DAY), INTERVAL 23 HOUR),
                       INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const setPeriode = `SET @period=(SELECT udf_getperiode(@awal));`;

  selectSql = `
    SELECT @period,m.*,
	#IFNULL(a.awal,0)+IFNULL(c.mutasi_awal,0)  AS awal,
        IFNULL(a.awal,0)  AS awal,
        IFNULL(b.debet_rp,0) AS debet,
        IFNULL(b.kredit_rp,0) AS kredit,
        IFNULL(b.debet_rp,0)-IFNULL(b.kredit_rp,0) AS Mutasi,
      #  CAST(IFNULL(a.awal,0)+IFNULL(c.mutasi_awal,0)+IFNULL(b.debet_rp,0)-IFNULL(b.kredit_rp,0) AS DECIMAL(18,4))
        CAST(IFNULL(a.awal,0)+IFNULL(c.mutasi_awal,0)AS DECIMAL(18,4))
        AS balance,
        ak.no_akun,
        CONCAT(ak.no_akun," - ",ak.nama_akun) AS namaakun
FROM
(
	SELECT m.kode_subledger,m.no_subledger,m.nama_subledger,m.kode_akun
	FROM tb_m_subledger m
	UNION
	SELECT m.kode_cust,m.no_cust,r.nama_relasi,m.kode_akun_piutang
	FROM tb_m_cust m
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
        #where m.tipe <> "Grup"
	UNION
	SELECT m.kode_cust,m.no_cust,r.nama_relasi,
        (SELECT kode_akun_piutang_bg FROM tb_preferensi)AS kode_akun
	FROM tb_m_cust m
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
	UNION
	SELECT m.kode_supp,m.no_supp,r.nama_relasi,m.kode_akun_hutang
	FROM tb_m_supp m
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
        #where m.tipe <> "Grup"
	UNION
	SELECT m.kode_supp,m.no_supp,r.nama_relasi,
        (SELECT kode_akun_hutang_bg FROM tb_preferensi)AS kode_akun
	FROM tb_m_supp m
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
)m
LEFT OUTER JOIN tb_m_akun ak ON ak.kode_akun=m.kode_akun
LEFT OUTER JOIN
	(SELECT a.kode_akun,a.kode_subledger,
		ROUND(CAST(IFNULL(a.saldo_rp,0)+IFNULL(a.debet_rp,0)-IFNULL(a.kredit_rp,0)
		AS DECIMAL(18,4)),2) AS awal
	 FROM tb_saldo_subgl a
	 WHERE a.periode = @period) a
ON a.kode_akun=m.kode_akun AND a.kode_subledger=m.kode_subledger

LEFT OUTER JOIN
	(SELECT kode_akun,kode_subledger,IFNULL(SUM(debet_rp),0)-
         IFNULL(SUM(kredit_rp),0) AS mutasi_awal
	 FROM tb_d_jurnal
	 WHERE tgl_dokumen BETWEEN @awal AND @akhir
	 GROUP BY kode_akun,kode_subledger) c
ON c.kode_akun=m.kode_akun AND c.kode_subledger=m.kode_subledger


LEFT OUTER JOIN
       (SELECT kode_akun,kode_subledger,
		ROUND(CAST(SUM(IFNULL(debet_rp,0))AS DECIMAL(18,4)),2) AS debet_rp,
		ROUND(CAST(SUM(IFNULL(kredit_rp,0))AS DECIMAL(18,4)),2) AS kredit_rp  
	FROM tb_d_jurnal
        WHERE tgl_dokumen BETWEEN @awal AND @akhir
        GROUP BY kode_akun,kode_subledger) b

#        group by concat(kode_akun,kode_subledger)) b
ON b.kode_akun=m.kode_akun AND b.kode_subledger=m.kode_subledger
${
  params.param4 == 1
    ? `where ak.kode_akun= "${params.param3}"`
    : `where ak.kode_akun="${params.param3}" and (ifnull(a.awal,0)<>0 or ifnull(b.debet_rp,0)<>0 or ifnull(b.kredit_rp,0)<>0)`
} order by ak.no_akun,cast(m.no_subledger as signed)`;

  return dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setAwal))
    .then(() => dbEnt.query(setAkhir))
    .then(() => dbEnt.query(setaw))
    .then(() => dbEnt.query(setakhir))
    .then(() => dbEnt.query(setAwalPeriode))
    .then(() => dbEnt.query(setAkhirPeriode))
    .then(() => dbEnt.query(setPeriode))
    .then(() => dbEnt.query(selectSql));
};
const getBBList = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select  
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
  dp.no_dept,k.no_kerja,p.nama_kry,d.kode_jual
from tb_d_jurnal d 
left outer join tb_m_keuangan m on m.kode_dokumen=d.kode_dokumen
left outer join tb_m_lpb mlpb on mlpb.kode_lpb=d.kode_dokumen
left outer join tb_m_fb mfb on mfb.kode_fb=d.kode_dokumen
left outer join tb_m_mpb rb on rb.kode_mpb=d.kode_dokumen
left outer join tb_m_fj mfj on mfj.kode_fj=d.kode_dokumen
left outer join tb_m_mk mmk on mmk.kode_mk=d.kode_dokumen
left outer join tb_m_lkb mlkb on mlkb.kode_lkb=d.kode_dokumen
left outer join tb_m_lpsb mlpsb on mlpsb.kode_lpsb=d.kode_dokumen
left outer join tb_m_ps mps on mps.kode_ps=d.kode_dokumen
left outer join tb_m_sj sj on sj.kode_sj=d.kode_dokumen
left outer join tb_m_ttb ttb on ttb.kode_ttb=d.kode_dokumen
left outer join tb_m_mb mb on mb.kode_mb=d.kode_dokumen
left outer join tb_m_dept dp on dp.kode_dept=d.kode_dept
left outer join tb_m_kerja k on k.kode_kerja=d.kode_kerja
left outer join tb_m_kry p on p.kode_kry=d.kode_kry

 where kode_akun="${params.param1}" and kode_subledger="${params.param2}" and  d.tgl_dokumen between "${params.param3}" and "${params.param4} 23:59:59"  
 order by d.tgl_dokumen
   `;

  return dbEnt.query(selectSql);
};
const getTotalBB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setColl = `set collation_connection='latin1_general_ci';`;
  const setKodeAkun = `set @kode="${params.param1}";`;
  const setKodeSub = `set @kodesub="${params.param2}";`;

  const selectSql = `select udf_saldoawalsubledger(@kode,@kodesub,"${params.param3}") as saldoawal`;

  return dbEnt
    .query(setColl)
    .then(() => dbEnt.query(setKodeAkun))
    .then(() => dbEnt.query(setKodeSub))
    .then(() => dbEnt.query(selectSql));
};
module.exports = {
  getListRekapitulasiSaldo,
  getBBList,
  getTotalBB,
};
