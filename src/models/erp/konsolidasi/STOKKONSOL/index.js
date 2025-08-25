const { parseHTML } = require('cheerio');
const { initializeBranchConnections } = require('../../../../config/orm');
const {
  whereStrSQL,
  whereStr,
  ansiReplaceText,
  vtLocate,
  applyIndexFieldNames,
  getDayOfWeek,
  extractMonth,
  extractDay,
} = require('../../../../lib');
const { param } = require('../../../../routes/Konsolidasi/Stok/StokKonsolidasiRoutes');
const { quData: reffData } = require('../../dashboard/DSSTOK');
const moment = require('moment');
const RefreshRekap = async (ent, params) => {
  console.log(ent);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
  const periode = `SET @periode=udf_getperiode(@tanggal);`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  const akhir = `SET @akhir=(SELECT @tanggal);`;
  const gudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
  let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
  selectSql = `SELECT #a.*,
        a.kode_item, a.no_item, a.nama_item, a.grp, a.kustom2, a.kustom3, a.kustom4,
        a.kustom5, a.kustom6, a.kustom7, a.kustom8, a.kustom9, a.kustom10,
        a.satuan,IFNULL(a.tebal,0) AS diameter,a.panjang, 
        CAST(
          udf_berat_item(a.kode_item,-1)
        AS DECIMAL(16,2)) AS berat,  
        a.tipe, a.status, a.reorder, a.keterangan,
        a.stok_pabrik, 
	a.stok_internal, 
	a.stok_ekternal, 
	a.stok_cabang
      
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom2,i.kustom3,i.kustom4,
        i.kustom5, i.kustom6, i.kustom7, i.kustom8, i.kustom9, i.kustom10,
        i.satuan,i.berat,i.tebal,i.panjang,i.tipe,i.status,i.reorder, CAST(i.keterangan AS CHAR(255)) AS keterangan,
        
        IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='P'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	AS stok_pabrik, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='I'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)    
	AS stok_internal, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND a.kode_gudang=@gudang
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS stok_ekternal, 
		
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='C'
                AND a.periode=@periode),0)
                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                - IFNULL(sj.sjc,0)    
	AS stok_cabang
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS pbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe,   
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS kbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS tbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ps BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mpbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND m.kode_tujuan=@gudang,IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbnc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a WHERE `;
  if (params.param3 !== 'all') {
    conditions.push('(' + whereStrSQL(params.param3, 'no_item') + ' or ' + whereStrSQL(params.param3, 'kustom2') + ')');
  }
  if (params.param4 !== 'all') {
    conditions.push(
      '(' + whereStrSQL(params.param4, 'nama_item') + ' or ' + whereStrSQL(params.param4, 'kustom3') + ')',
    );
  }
  if (params.param5 !== 'all') {
    conditions.push(`grp='${params.param5}'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`kustom10='${params.param6}'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom4='${params.param7}'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom9='${params.param8}'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kustom8='${params.param9}'`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`kustom7='${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`kustom6='${params.param11}'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`kustom5='${params.param12}'`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`ROUND(IFNULL(tebal,0),1)='${params.param13}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY grp,no_item,nama_item`;
  return dbEnt
    .query(Collation_Connection)
    .then(() => dbEnt.query(SQL_WARNINGS))
    .then(() =>
      dbEnt.query(tanggal, {
        replacements: {
          tanggal: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(periode))
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(gudang))
    .then(() => dbEnt.query(selectSql));
};
const queryPabrik = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }

    let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
    const tanggal1 = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
    const nama_item1 = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_item,'')),'%'),'%%');`;
    const no_item1 = `SET @no_item = IFNULL(CONCAT('%',TRIM(IFNULL(:no_item,'')),'%'),'%%');`;
    const kategori1 = `SET @kategori = IFNULL(CONCAT('%',TRIM(IFNULL(:kategori,'')),'%'),'%%');`;
    const kelompok1 = `SET @kelompok = IFNULL(CONCAT('%',TRIM(IFNULL(:kelompok,'')),'%'),'%%');`;
    const kustom41 = `SET @kustom4 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom4,'')),'%'),'%%');`;
    const kustom91 = `SET @kustom9 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom9,'')),'%'),'%%');`;
    const kustom81 = `SET @kustom8 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom8,'')),'%'),'%%');`;
    const kustom71 = `SET @kustom7 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom7,'')),'%'),'%%');`;
    const kustom61 = `SET @kustom6 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom6,'')),'%'),'%%');`;
    const kustom51 = `SET @kustom5 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom5,'')),'%'),'%%');`;
    const nama_item2 = `SET @nama_item = IF(@no_item<>'%%' AND @nama_item='%%','',@nama_item);`;
    const no_item2 = `SET @no_item = IF(@nama_item<>'%%' AND @no_item='%%','',@no_item);`;
    const kategori2 = `SET @kategori = IF(@kategori<>'%%' AND @kategori='%%','',@kategori);`;
    const kelompok2 = `SET @kelompok = IF(@kelompok<>'%%' AND @kelompok='%%','',@kelompok);`;
    const kustom42 = `SET @kustom4 = IF(@kustom4<>'%%' AND @kustom4='%%','',@kustom4);`;
    const kustom92 = `SET @kustom9 = IF(@kustom9<>'%%' AND @kustom9='%%','',@kustom9);`;
    const kustom82 = `SET @kustom8 = IF(@kustom8<>'%%' AND @kustom8='%%','',@kustom8);`;
    const kustom72 = `SET @kustom7 = IF(@kustom7<>'%%' AND @kustom7='%%','',@kustom7);`;
    const kustom62 = `SET @kustom6 = IF(@kustom6<>'%%' AND @kustom6='%%','',@kustom6);`;
    const kustom52 = `SET @kustom5 = IF(@kustom5<>'%%' AND @kustom5='%%','',@kustom5);`;
    selectSql = `
        SELECT no_reff AS no_kontrak,no_item,nama_item AS diskripsi,kode_item,
  SUM(qty_masuk) AS qty_masuk,
  SUM(qty_keluar) AS qty_keluar,
  SUM(qty_sisa) AS qty_sisa
FROM (
#=====================================================================
# LPB IN Pusat
SELECT no_reff,no_item,nama_item,kode_item,
  SUM(IFNULL(qty_masuk,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (
SELECT DISTINCT a.no_lpb,a.no_reff,i.no_item,i.nama_item,b.kode_item,
  IFNULL(b.qty_std,0) AS qty_masuk,
  0 AS qty_keluar, 
  IFNULL(b.qty_std,0) AS qty_sisa 
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=b.kode_lpb AND c.id_lpb=b.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE a.kontrak='Y' 
  #AND ((f.transaksi='K' AND c.kode_fdo IS NOT NULL) OR a.fdo='P')
  AND a.tgl_lpb <= @tanggal AND DATE_FORMAT(a.tgl_lpb,'%Y%m') >= '202005'
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
) a
GROUP BY no_reff,kode_item
UNION ALL
# SJ OUT Pusat
SELECT IFNULL(dps.no_kontrak,c.reff_dokumen) AS no_reff,
       i.no_item,i.nama_item,b.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(b.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0))*-1 AS qty_sisa 
FROM tb_m_sj a
LEFT JOIN tb_d_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_fdo c ON c.no_fdo=a.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_d_fdo cd ON cd.kode_fdo=c.kode_fdo AND cd.kode_item=b.kode_item
LEFT JOIN tb_d_ps dps ON dps.kode_ps=cd.kode_lpb AND dps.id_ps=cd.id_lpb
WHERE IFNULL(a.fdo,'')<>'' AND c.transaksi='K'
  AND a.tgl_sj <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY c.reff_dokumen,b.kode_item
UNION ALL
# SJ OUT Pusat MANUAL
SELECT a.no_kontrak AS no_reff,i.no_item,i.nama_item,a.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE IFNULL(a.no_kontrak,'')<>'' 
  AND b.tgl_sj <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #AND (b.pengemudi<>'AUTO FPAC')
  #DIAMETER#
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MPB OUT Pusat 
SELECT a.no_reff,a.no_item,a.nama_item,a.kode_item,
  a.qty_masuk, 
 SUM(a.qty_keluar) AS qty_keluar, 
 SUM(a.qty_sisa)AS qty_sisa 
 FROM (
SELECT DISTINCT a.no_reff,i.no_item,i.nama_item,d.kode_item,
  0 AS qty_masuk, 
   IFNULL(d.qty_std,0)AS qty_keluar,
  IFNULL(d.qty_std,0)*-1 AS qty_sisa 
  ##SUM(IFNULL(d.qty_std,0)) AS qty_keluar, 
  ##SUM(IFNULL(d.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_mpb d
LEFT JOIN tb_m_mpb b ON b.kode_mpb=d.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_m_lpb a ON a.kode_lpb=d.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=d.kode_lpb AND c.id_lpb=d.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
WHERE a.kontrak='Y' AND ((f.transaksi='K' AND c.kode_fdo IS NOT NULL) OR a.fdo='P') 
  AND b.tgl_mpb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
##GROUP BY a.no_reff,d.kode_item
)a GROUP BY a.no_reff,a.kode_item
UNION ALL
# TTB IN Pusat
SELECT e.reff_dokumen AS no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa 
FROM tb_m_ttb a
LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb
#LEFT JOIN tb_d_sj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj
LEFT JOIN tb_m_sj d ON d.kode_sj=b.kode_sj
LEFT JOIN tb_m_fdo e ON e.no_fdo=d.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(d.fdo,'')<>'' AND e.transaksi='K'
  AND a.tgl_ttb <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY e.reff_dokumen,b.kode_item
UNION ALL
# PS Kontrak Pusat
SELECT b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(b.no_kontrak,'')<>'' AND a.tgl_ps <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# Tabel Temporary
SELECT 
  a.no_kontrak AS no_kontrak,
  i.no_item,
  i.nama_item AS diskripsi,
  a.kode_item,
  0 AS qty_masuk, 
  a.qty AS qty_keluar, 
  IFNULL(SUM(a.qty*-1),0) AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE TRUE
  #DIA#METER#
GROUP BY a.no_kontrak, a.kode_item
UNION ALL
# MB OUT Pusat
SELECT no_reff,no_item,nama_item,kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(qty_keluar,0)) AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (  
SELECT DISTINCT a.no_mb,b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  IFNULL(b.qty_std,0) AS qty_keluar, 
  IFNULL(b.qty_std,0)*-1 AS qty_sisa
FROM tb_m_mb a
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak
WHERE ((a.kontrak='Y' AND a.ekspedisi='N') OR (a.jenis_kirim='KL' AND a.ekspedisi='Y'))
  AND (IFNULL(b.no_kontrak,'')<>'') 
  AND (IFNULL(p.fdo,'')<>'')
  AND a.tgl_mb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
) a
GROUP BY no_reff,kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0`;
    if (params.param16 !== 'all') {
      selectSql = ansiReplaceText(selectSql, '#DIAMETER#', 'AND ROUND(IFNULL(i.tebal,0),1)=' + params.param16);
    }
    await dbEnt
      .query(tanggal1, {
        replacements: {
          tanggal: params.param3 === 'all' ? '' : params.param3,
        },
      })
      .then(() =>
        dbEnt.query(nama_item1, {
          replacements: {
            nama_item: params.param6 === 'all' ? '' : params.param6,
          },
        }),
      )
      .then(() =>
        dbEnt.query(no_item1, {
          replacements: {
            no_item: params.param5 === 'all' ? '' : params.param5,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kategori1, {
          replacements: {
            kategori: params.param7 === 'all' ? '' : params.param7,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kelompok1, {
          replacements: {
            kelompok: params.param8 === 'all' ? '' : params.param8,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom41, {
          replacements: {
            kustom4: params.param9 === 'all' ? '' : params.param9,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom91, {
          replacements: {
            kustom9: params.param10 === 'all' ? '' : params.param10,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom81, {
          replacements: {
            kustom8: params.param11 === 'all' ? '' : params.param11,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom71, {
          replacements: {
            kustom7: params.param12 === 'all' ? '' : params.param12,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom61, {
          replacements: {
            kustom6: params.param13 === 'all' ? '' : params.param13,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom51, {
          replacements: {
            kustom5: params.param14 === 'all' ? '' : params.param14,
          },
        }),
      )
      .then(() => dbEnt.query(nama_item2))
      .then(() => dbEnt.query(no_item2))
      .then(() => dbEnt.query(kategori2))
      .then(() => dbEnt.query(kelompok2))
      .then(() => dbEnt.query(kustom42))
      .then(() => dbEnt.query(kustom92))
      .then(() => dbEnt.query(kustom82))
      .then(() => dbEnt.query(kustom72))
      .then(() => dbEnt.query(kustom62))
      .then(() => dbEnt.query(kustom52));
    return dbEnt.query(selectSql);
  } catch (error) {
    console.error('Error GET data:', error);
    throw new Error(`Error GET data: ${error ?? error.original}`);
  }
};
const queryPabrikCabang = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }

    let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
    const tanggal1 = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
    const nama_item1 = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_item,'')),'%'),'%%');`;
    const no_item1 = `SET @no_item = IFNULL(CONCAT('%',TRIM(IFNULL(:no_item,'')),'%'),'%%');`;
    const kategori1 = `SET @kategori = IFNULL(CONCAT('%',TRIM(IFNULL(:kategori,'')),'%'),'%%');`;
    const kelompok1 = `SET @kelompok = IFNULL(CONCAT('%',TRIM(IFNULL(:kelompok,'')),'%'),'%%');`;
    const kustom41 = `SET @kustom4 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom4,'')),'%'),'%%');`;
    const kustom91 = `SET @kustom9 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom9,'')),'%'),'%%');`;
    const kustom81 = `SET @kustom8 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom8,'')),'%'),'%%');`;
    const kustom71 = `SET @kustom7 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom7,'')),'%'),'%%');`;
    const kustom61 = `SET @kustom6 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom6,'')),'%'),'%%');`;
    const kustom51 = `SET @kustom5 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom5,'')),'%'),'%%');`;
    const nama_item2 = `SET @nama_item = IF(@no_item<>'%%' AND @nama_item='%%','',@nama_item);`;
    const no_item2 = `SET @no_item = IF(@nama_item<>'%%' AND @no_item='%%','',@no_item);`;
    const kategori2 = `SET @kategori = IF(@kategori<>'%%' AND @kategori='%%','',@kategori);`;
    const kelompok2 = `SET @kelompok = IF(@kelompok<>'%%' AND @kelompok='%%','',@kelompok);`;
    const kustom42 = `SET @kustom4 = IF(@kustom4<>'%%' AND @kustom4='%%','',@kustom4);`;
    const kustom92 = `SET @kustom9 = IF(@kustom9<>'%%' AND @kustom9='%%','',@kustom9);`;
    const kustom82 = `SET @kustom8 = IF(@kustom8<>'%%' AND @kustom8='%%','',@kustom8);`;
    const kustom72 = `SET @kustom7 = IF(@kustom7<>'%%' AND @kustom7='%%','',@kustom7);`;
    const kustom62 = `SET @kustom6 = IF(@kustom6<>'%%' AND @kustom6='%%','',@kustom6);`;
    const kustom52 = `SET @kustom5 = IF(@kustom5<>'%%' AND @kustom5='%%','',@kustom5);`;
    selectSql = `SELECT no_reff AS no_kontrak,no_item,nama_item AS diskripsi,kode_item,
  SUM(qty_masuk) AS qty_masuk,
  SUM(qty_keluar) AS qty_keluar,
  SUM(qty_sisa) AS qty_sisa
FROM (
#=====================================================================
# LPB IN Cabang
SELECT a.no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa 
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE a.kontrak='Y' 
  AND (IFNULL(a.fdo,'')<>'' OR 
      (IFNULL(b.kode_fpac,'')<>'' AND DATE_FORMAT(a.tgl_lpb,'%Y%m') >= '202005')) 
  AND g.jenis='P'
  AND a.tgl_lpb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY a.no_reff,b.kode_item
UNION ALL
# MB Masuk MANUAL
SELECT db.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,   
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa   
FROM tb_m_mb a 
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb 
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item 
LEFT JOIN tb_m_mb mb ON mb.no_mb=b.no_mbref
LEFT JOIN tb_d_mb db ON db.kode_mb=mb.kode_mb AND db.kode_item=b.kode_item
#LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak
LEFT JOIN (SELECT DISTINCT no_reff FROM tb_m_lpb ) p ON p.no_reff=b.no_kontrak
WHERE mb.kontrak='Y' AND IFNULL(a.no_reff,'')<>'' AND IFNULL(b.no_mbref,'')<>'' 
  AND a.kode_tujuan=mb.kode_gudang 
  AND a.tgl_mb <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5) 
  #DIAMETER# 
GROUP BY db.no_kontrak,b.kode_item
UNION ALL
# SJ OUT Cabang MANUAL
SELECT a.no_kontrak AS no_reff,i.no_item,i.nama_item,a.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_gudang
WHERE IFNULL(a.no_kontrak,'')<>'' AND g.jenis='P'
  AND b.tgl_sj <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item) 
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MB OUT Cabang
SELECT no_reff,no_item,nama_item,kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(qty_keluar,0)) AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (  
SELECT DISTINCT a.no_mb,b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  IFNULL(b.qty_std,0) AS qty_keluar, 
  IFNULL(b.qty_std,0)*-1 AS qty_sisa
FROM tb_m_mb a
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE a.kontrak='Y' AND IFNULL(b.no_kontrak,'')<>'' 
  AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND IFNULL(b.no_mbref,'')='' 
  AND a.tgl_mb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
 -- AND g.nama_gudang LIKE 'GD. SUMBER DAYA STEEL'
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
) a
GROUP BY no_reff,kode_item
UNION ALL
# MPB OUT Cabang
SELECT p.no_reff AS no_reff,i.no_item,i.nama_item,b.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(b.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0))*-1 AS qty_sisa 
FROM tb_m_mpb a
LEFT JOIN tb_d_mpb b ON b.kode_mpb=a.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_lpb p ON p.kode_lpb=b.kode_lpb
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE p.kontrak='Y' AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND a.tgl_mpb <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY p.no_reff,b.kode_item
UNION ALL
#ttb in
SELECT c.no_kontrak AS no_reff,i.no_item,d.diskripsi, i.kode_item,  
       SUM(IFNULL(d.qty_std,0)) AS qty_masuk, 
       0 AS qty_keluar, 
       SUM(IFNULL(d.qty_std,0)) AS qty_sisa 
    FROM tb_d_ttb d
    LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                LEFT JOIN tb_d_sj c ON c.kode_sj=d.kode_sj AND c.id_sj=d.id_sj
                LEFT JOIN tb_m_sj e ON e.kode_sj=c.kode_sj
                LEFT JOIN tb_m_fdo f ON f.no_fdo=e.fdo  
                LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
                LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
WHERE (m.tgl_ttb <= @tanggal )
AND i.nama_item LIKE @nama_item
GROUP BY no_kontrak,d.kode_item
UNION ALL
# PS Kontrak Cabang
SELECT b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(b.no_kontrak,'')<>'' AND a.tgl_ps <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item) 
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #DIAMETER#
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# Tabel Temporary
SELECT 
  a.no_kontrak AS no_reff,
  i.no_item,
  i.nama_item,
  a.kode_item,
  0 AS qty_masuk, 
  a.qty AS qty_keluar, 
  IFNULL(SUM(a.qty*-1),0) AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE TRUE
  #DIAMETER#
GROUP BY a.no_kontrak, a.kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0`;
    if (params.param16 !== 'all') {
      selectSql = ansiReplaceText(selectSql, '#DIAMETER#', 'AND ROUND(IFNULL(i.tebal,0),1)=' + params.param16);
    }
    await dbEnt
      .query(tanggal1, {
        replacements: {
          tanggal: params.param3 === 'all' ? '' : params.param3,
        },
      })
      .then(() =>
        dbEnt.query(nama_item1, {
          replacements: {
            nama_item: params.param6 === 'all' ? '' : params.param6,
          },
        }),
      )
      .then(() =>
        dbEnt.query(no_item1, {
          replacements: {
            no_item: params.param5 === 'all' ? '' : params.param5,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kategori1, {
          replacements: {
            kategori: params.param7 === 'all' ? '' : params.param7,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kelompok1, {
          replacements: {
            kelompok: params.param8 === 'all' ? '' : params.param8,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom41, {
          replacements: {
            kustom4: params.param9 === 'all' ? '' : params.param9,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom91, {
          replacements: {
            kustom9: params.param10 === 'all' ? '' : params.param10,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom81, {
          replacements: {
            kustom8: params.param11 === 'all' ? '' : params.param11,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom71, {
          replacements: {
            kustom7: params.param12 === 'all' ? '' : params.param12,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom61, {
          replacements: {
            kustom6: params.param13 === 'all' ? '' : params.param13,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom51, {
          replacements: {
            kustom5: params.param14 === 'all' ? '' : params.param14,
          },
        }),
      )
      .then(() => dbEnt.query(nama_item2))
      .then(() => dbEnt.query(no_item2))
      .then(() => dbEnt.query(kategori2))
      .then(() => dbEnt.query(kelompok2))
      .then(() => dbEnt.query(kustom42))
      .then(() => dbEnt.query(kustom92))
      .then(() => dbEnt.query(kustom82))
      .then(() => dbEnt.query(kustom72))
      .then(() => dbEnt.query(kustom62))
      .then(() => dbEnt.query(kustom52));
    return dbEnt.query(selectSql);
  } catch (error) {
    console.error('Error GET data:', error);
    throw new Error(`Error GET data: ${error ?? error.original}`);
  }
};
const queryUDFHPPPabrik = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const query = `SELECT IFNULL(udf_hpp_pabrik(
            (SELECT kode_item FROM tb_m_item WHERE nama_item = :nama_item LIMIT 1),
            NOW()
          ), 0) AS hpp`;
    return dbEnt.query(query, {
      replacements: {
        nama_item: params.param1,
      },
    });
  } catch (error) {
    console.error('Error GET data:', error);
    throw new Error(`Error GET data: ${error ?? error.original}`);
  }
};
const RefreshPabrik = async (ent, params, chEntitas) => {
  try {
    let pabrikData = [];
    let tempData = [];
    let supplierData = [];
    const [dataPusat] = await queryPabrik(ent[0], params);

    if (dataPusat.length > 0) {
      for (const row of dataPusat) {
        const [quData] = await reffData(ent[0], {
          param1: params.param3,
          param2: row.no_item,
          param3: row.diskripsi,
          param4: row.no_kontrak,
        });
        const record = {
          kodegrup: quData[0]?.kodegrup ?? '',
          supplier: quData[0]?.supplier ?? '',
          no_kontrak: row.no_kontrak ?? '',
          nama_item: row.diskripsi ?? '',
          diameter: quData[0]?.diameter ?? 0,
          panjang: quData[0]?.panjang ?? 0,
          berat: quData[0]?.berat ?? 0,
          harga: quData[0]?.harga ?? 0,
          tanggal: quData[0]?.tanggal ?? null,
          umur: quData[0]?.umur ?? 0,
          kode_supp: quData[0]?.kode_supp ?? '',
          nama_supp: quData[0]?.nama_supp ?? '',
        };
        record.stok = row.qty_sisa;
        record.tonase = Math.round(parseFloat(parseFloat(record.berat)) * record.stok);
        record.total_btg = record.stok;
        record.total_tonase = record.tonase;
        if (params.param17 == 1) {
          record.stok = record.tonase;
        }
        [ent[0]].forEach((entitas, index) => {
          record[`st_${entitas}`] = 0;
          record[`co_${entitas}`] = ['#FF0000', '#00FF00'][index % 2];
        });

        if (record.tanggal) {
          pabrikData.push(record);
        }
      }
    }
    const fldList = pabrikData.length > 0 ? Object.keys(pabrikData[0]) : [];
    for (const field of fldList) {
      if (field.startsWith('st_') || field.startsWith('co_')) {
        for (const record of pabrikData) {
          delete record[field];
        }
        for (const record of tempData) {
          delete record[field];
        }
      }
    }
    if (chEntitas.length > 0) {
      for (const entitas of chEntitas) {
        const [dataCabang] = await queryPabrikCabang(entitas, params);
        if (dataCabang.length > 0) {
          for (const row of dataCabang) {
            let record = vtLocate(pabrikData, 'no_kontrak;nama_item', [row.no_kontrak, row.diskripsi]);
            if (!record) {
              const [quData] = await reffData(ent[0], {
                param1: params.param3,
                param2: row.no_item,
                param3: row.diskripsi,
                param4: row.no_kontrak,
              });
              record = {
                kodegrup: quData[0]?.kodegrup ?? '',
                supplier: quData[0]?.supplier ?? '',
                no_kontrak: row.no_kontrak ?? '',
                nama_item: row.diskripsi ?? '',
                diameter: quData[0]?.diameter ?? 0,
                panjang: quData[0]?.panjang ?? 0,
                berat: quData[0]?.berat ?? 0,
                harga: quData[0]?.harga ?? 0,
                tanggal: quData[0]?.tanggal ?? null,
                umur: quData[0]?.umur ?? 0,
                kode_supp: quData[0]?.kode_supp ?? '',
                nama_supp: quData[0]?.nama_supp ?? '',
                stok: 0,
                tonase: 0,
                total_btg: 0,
                total_tonase: 0,
              };
              chEntitas.forEach((e, index) => {
                record[`st_${e}`] = 0;
                record[`co_${e}`] = ['#FF0000', '#00FF00'][index % 2];
              });
              pabrikData.push(record);
            }
            if (params.param17 == 0) {
              record[`st_${entitas}`] = row.qty_sisa ?? 0;
            } else {
              record[`st_${entitas}`] = Math.round(parseFloat(row.berat) * row.qty_sisa) ?? 0;
            }
            record.total_btg += row.qty_sisa;
            record.total_tonase = Math.round(parseFloat(row.berat) * record.total_btg);
          }
        }
      }
    }

    const tempMap = new Map();
    for (const record of pabrikData) {
      const key = record.nama_item;
      if (!tempMap.has(key)) {
        tempMap.set(key, {
          supplier: '',
          no_kontrak: '0',
          nama_item: record.nama_item,
          diameter: record.diameter,
          panjang: record.panjang,
          berat: parseFloat(record.berat),
          tonase: 0,
          stok: 0,
          total_btg: 0,
          total_tonase: 0,
          ...Object.fromEntries(chEntitas.map((e) => [`st_${e}`, 0])),
          ...Object.fromEntries(chEntitas.map((e, i) => [`co_${e}`, ['#FF0000', '#00FF00'][i % 2]])),
        });
      }
      const tempRecord = tempMap.get(key);
      tempRecord.tonase += record.tonase;
      tempRecord.stok += record.stok;
      tempRecord.total_btg += record.total_btg;
      tempRecord.total_tonase = Math.round(tempRecord.berat * tempRecord.total_btg);

      chEntitas.forEach((e) => {
        tempRecord[`st_${e}`] += record[`st_${e}`] ?? 0;
      });
    }
    tempData.push(...tempMap.values());
    // Hitung harga rata-rata (mensimulasikan udf_hpp_pabrik)
    for (const record of tempData) {
      if (record.stok > 0) {
        const [hppResult] = await queryUDFHPPPabrik(ent[0], {
          param1: record.nama_item,
        });
        record.harga = Math.ceil(hppResult[0].hpp);
      } else {
        record.harga = 0;
      }
    }

    // Hitung total
    const totals = {
      supplier: '',
      no_kontrak: '1',
      nama_item: 'T O T A L',
      tonase: tempData.reduce((sum, r) => sum + r.tonase, 0),
      stok: tempData.reduce((sum, r) => sum + r.stok, 0),
      total_btg: tempData.reduce((sum, r) => sum + r.total_btg, 0),
      total_tonase: tempData.reduce((sum, r) => sum + r.total_tonase, 0),
      ...Object.fromEntries(chEntitas.map((e) => [`st_${e}`, tempData.reduce((sum, r) => sum + r[`st_${e}`], 0)])),
    };
    tempData.push(totals);
    // Breakdown per supplier
    const supplierList = [...new Set(pabrikData.map((r) => r.kode_supp))];
    const supplierMap = new Map();
    for (const record of pabrikData) {
      const key = record.nama_item;
      if (!supplierMap.has(key)) {
        supplierMap.set(key, {
          nama_item: record.nama_item,
          diameter: record.diameter,
          panjang: record.panjang,
          total_btg: 0,
          total_tonase: 0,
          ...Object.fromEntries(supplierList.map((s) => [`sp_${s}`, 0])),
          ...Object.fromEntries(supplierList.map((s) => [`kg_${s}`, 0])),
        });
      }

      const suppRecord = supplierMap.get(key);
      suppRecord[`sp_${record.kode_supp}`] += record.total_btg;
      suppRecord[`kg_${record.kode_supp}`] += record.total_tonase;
      suppRecord.total_btg += record.total_btg;
      suppRecord.total_tonase += record.total_tonase;
    }

    supplierData.push(...supplierMap.values());
    pabrikData = applyIndexFieldNames(pabrikData, 'supplier;nama_item;no_kontrak');
    tempData = applyIndexFieldNames(tempData, 'no_kontrak;nama_item');
    let filteredPabrikData = pabrikData;
    if (params.param4 !== 'all') {
      filteredPabrikData = filteredPabrikData.filter((r) => r.supplier.includes(params.param4));
    }
    if (params.param15 !== 'all') {
      filteredPabrikData = filteredPabrikData.filter((r) => r.kodegrup.includes(params.param15));
    }
    return {
      pabrik: filteredPabrikData,
      temp: tempData,
      supplier: supplierData,
    };
  } catch (error) {
    console.error('Error GET data:', error);
    throw new Error(`Error GET data: ${error ?? error.original}`);
  }
};

const namaBulan = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const buTahunClick = async (ent, params, chEntitas) => {
  try {
    const tanggalData = [];
    const dataStok = [];

    // Iterasi melalui setiap hari di tahun
    let pos = 0;
    const tgl = moment().year(params.param18).startOf('year').toDate();
    const akhirTahun = moment().year(params.param18).endOf('year').toDate();

    while (tgl <= akhirTahun) {
      if (getDayOfWeek(tgl) == params.param19) {
        pos += 1;
        tanggalData.push({
          id: pos,
          tanggal: new Date(tgl),
          bulanstr: namaBulan[extractMonth(tgl)],
          tanggalstr: extractDay(tgl).toString(),
        });
        for (const record of dataStok) {
          record[`fh_${pos}`] = 0;
        }
      }
      tgl.setDate(tgl.getDate() + 1);
    }
    for (const tanggalRecord of tanggalData) {
      console.log(`Memproses Minggu ke ${tanggalRecord.id} ...`);
      const stokHarian = await RefreshPabrik(
        ent,
        {
          ...params,
          param3: moment(tanggalRecord.tanggal).format('YYYY-MM-DD'),
        },
        chEntitas,
      );

      // Perbarui dataStok dengan total_tonase dari tempData
      for (const tempRecord of stokHarian.temp) {
        if (tempRecord.nama_item !== 'T O T A L') {
          let stokRecord = dataStok.find((r) => r.nama_item === tempRecord.nama_item);
          if (!stokRecord) {
            stokRecord = { nama_item: tempRecord.nama_item };
            for (let i = 1; i <= pos; i++) {
              stokRecord[`fh_${i}`] = 0;
            }
            dataStok.push(stokRecord);
          }
          stokRecord[`fh_${tanggalRecord.id}`] = tempRecord.total_tonase;
        }
      }
    }

    return {
      tanggal: tanggalData,
      data: dataStok,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error ?? error.original}`);
  }
};
const quRefreshData = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
    const periode = `SET @periode=udf_getperiode(@tanggal);`;
    const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
    const akhir = `SET @akhir=(SELECT @tanggal);`;
    const gudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
    selectSql = `SELECT #a.*,
        a.kode_item, a.no_item, a.nama_item, a.grp, a.kustom2, a.kustom3, a.kustom4,
        a.kustom5, a.kustom6, a.kustom7, a.kustom8, a.kustom9, a.kustom10,
        a.satuan,IFNULL(a.tebal,0) AS diameter,a.panjang, 
        CAST(
          udf_berat_item(a.kode_item,-1)
        AS DECIMAL(16,2)) AS berat,  
        a.tipe, a.status, a.reorder, a.keterangan,
        a.stok_pabrik, 
	a.stok_internal, 
	a.stok_ekternal, 
	a.stok_cabang
      
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom2,i.kustom3,i.kustom4,
        i.kustom5, i.kustom6, i.kustom7, i.kustom8, i.kustom9, i.kustom10,
        i.satuan,i.berat,i.tebal,i.panjang,i.tipe,i.status,i.reorder, CAST(i.keterangan AS CHAR(255)) AS keterangan,
        
        IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='P'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	AS stok_pabrik, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='I'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)    
	AS stok_internal, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND a.kode_gudang=@gudang
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS stok_ekternal, 
		
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='C'
                AND a.periode=@periode),0)
                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                - IFNULL(sj.sjc,0)    
	AS stok_cabang
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS pbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe,   
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS kbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS tbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ps BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mpbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND m.kode_tujuan=@gudang,IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbnc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a WHERE `;
    if (params.param3 !== 'all') {
      conditions.push(
        '(' + whereStrSQL(params.param3, 'no_item') + ' or ' + whereStrSQL(params.param3, 'kustom2') + ')',
      );
    }
    if (params.param4 !== 'all') {
      conditions.push(
        '(' + whereStrSQL(params.param4, 'nama_item') + ' or ' + whereStrSQL(params.param4, 'kustom3') + ')',
      );
    }
    if (params.param5 !== 'all') {
      conditions.push(`grp='${params.param5}'`);
    }
    if (params.param6 !== 'all') {
      conditions.push(`kustom10='${params.param6}'`);
    }
    if (params.param7 !== 'all') {
      conditions.push(`kustom4='${params.param7}'`);
    }
    if (params.param8 !== 'all') {
      conditions.push(`kustom9='${params.param8}'`);
    }
    if (params.param9 !== 'all') {
      conditions.push(`kustom8='${params.param9}'`);
    }
    if (params.param10 !== 'all') {
      conditions.push(`kustom7='${params.param10}'`);
    }
    if (params.param11 !== 'all') {
      conditions.push(`kustom6='${params.param11}'`);
    }
    if (params.param12 !== 'all') {
      conditions.push(`kustom5='${params.param12}'`);
    }
    if (params.param13 !== 'all') {
      conditions.push(`ROUND(IFNULL(tebal,0),1)='${params.param13}'`);
    }
    if (conditions.length > 0) {
      selectSql += conditions.join(' AND ');
    } else {
      selectSql += '1';
    }
    selectSql += ` ORDER BY grp,no_item,nama_item`;
    return dbEnt
      .query(Collation_Connection)
      .then(() => dbEnt.query(SQL_WARNINGS))
      .then(() =>
        dbEnt.query(tanggal, {
          replacements: {
            tanggal: params.param2,
          },
        }),
      )
      .then(() => dbEnt.query(periode))
      .then(() => dbEnt.query(awal))
      .then(() => dbEnt.query(akhir))
      .then(() => dbEnt.query(gudang))
      .then(() => dbEnt.query(selectSql));
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quRefreshDataEksternal = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
    const periode = `SET @periode=udf_getperiode(@tanggal);`;
    const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
    const akhir = `SET @akhir=(SELECT @tanggal);`;
    const gudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
    selectSql = `SELECT #a.*,
        a.kode_item, a.no_item, a.nama_item, a.grp, a.kustom2, a.kustom3, a.kustom4,
        a.kustom5, a.kustom6, a.kustom7, a.kustom8, a.kustom9, a.kustom10,
        a.satuan,IFNULL(a.tebal,0) AS diameter,a.panjang, 
        CAST(
          udf_berat_item(a.kode_item,-1)
        AS DECIMAL(16,2)) AS berat,  
        a.tipe, a.status, a.reorder, a.keterangan,
        a.stok_pabrik, 
	a.stok_internal, 
	a.stok_ekternal, 
	a.stok_cabang
      
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom2,i.kustom3,i.kustom4,
        i.kustom5, i.kustom6, i.kustom7, i.kustom8, i.kustom9, i.kustom10,
        i.satuan,i.berat,i.tebal,i.panjang,i.tipe,i.status,i.reorder, CAST(i.keterangan AS CHAR(255)) AS keterangan,
        
        IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='P'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	AS stok_pabrik, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='I'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)    
	AS stok_internal, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND a.kode_gudang=@gudang
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS stok_ekternal, 
		
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='C'
                AND a.periode=@periode),0)
                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                - IFNULL(sj.sjc,0)    
	AS stok_cabang
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS pbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe,   
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS kbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS tbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ps BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mpbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND m.kode_tujuan=@gudang,IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbnc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a WHERE `;
    if (params.param3 !== 'all') {
      conditions.push(
        '(' + whereStrSQL(params.param3, 'no_item') + ' or ' + whereStrSQL(params.param3, 'kustom2') + ')',
      );
    }
    if (params.param4 !== 'all') {
      conditions.push(
        '(' + whereStrSQL(params.param4, 'nama_item') + ' or ' + whereStrSQL(params.param4, 'kustom3') + ')',
      );
    }
    if (params.param5 !== 'all') {
      conditions.push(`grp='${params.param5}'`);
    }
    if (params.param6 !== 'all') {
      conditions.push(`kustom10='${params.param6}'`);
    }
    if (params.param7 !== 'all') {
      conditions.push(`kustom4='${params.param7}'`);
    }
    if (params.param8 !== 'all') {
      conditions.push(`kustom9='${params.param8}'`);
    }
    if (params.param9 !== 'all') {
      conditions.push(`kustom8='${params.param9}'`);
    }
    if (params.param10 !== 'all') {
      conditions.push(`kustom7='${params.param10}'`);
    }
    if (params.param11 !== 'all') {
      conditions.push(`kustom6='${params.param11}'`);
    }
    if (params.param12 !== 'all') {
      conditions.push(`kustom5='${params.param12}'`);
    }
    if (params.param13 !== 'all') {
      conditions.push(`ROUND(IFNULL(tebal,0),1)='${params.param13}'`);
    }
    if (conditions.length > 0) {
      selectSql += conditions.join(' AND ');
    } else {
      selectSql += '1';
    }
    selectSql += ` ORDER BY grp,no_item,nama_item`;
    return dbEnt
      .query(Collation_Connection)
      .then(() => dbEnt.query(SQL_WARNINGS))
      .then(() =>
        dbEnt.query(tanggal, {
          replacements: {
            tanggal: params.param2,
          },
        }),
      )
      .then(() => dbEnt.query(periode))
      .then(() => dbEnt.query(awal))
      .then(() => dbEnt.query(akhir))
      .then(() => dbEnt.query(gudang))
      .then(() => dbEnt.query(selectSql));
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const refreshInternal = async (ent, params, chEntitas) => {
  try {
    const colorList = ['#FF0000', '#00FF00'];
    let internalData = [];
    const [StokRows] = await quRefreshData(ent[0], params);
    if (StokRows.length > 0) {
      for (const row of StokRows) {
        const record = {
          no_item: row.no_item,
          nama_item: row.nama_item,
          diameter: row.diameter,
          berat: row.berat,
          stok_internal: row.stok_internal,
          qty_total: 0,
          tonase_total: 0,
        };

        // Tambahkan kolom dinamis
        record[`qu_${ent[0]}`] = params.param14 == 0 ? row.stok_internal : row.stok_internal * row.berat;
        record[`bu_${ent[0]}`] = row.stok_internal;
        record[`co_${ent[0]}`] = colorList[0];
        chEntitas.forEach((entitas, index) => {
          record[`qu_${entitas}`] = 0;
          record[`bu_${entitas}`] = 0;
          record[`co_${entitas}`] = colorList[(index % colorList.length) + 1] || colorList[0];
        });

        record.qty_total = row.stok_internal;
        record.tonase_total = row.stok_internal * row.berat;

        internalData.push(record);
      }
    }
    if (chEntitas.length > 0) {
      for (const entitas of chEntitas) {
        const [cabangRows] = await quRefreshData(entitas, params);
        for (const row of cabangRows) {
          let record = internalData.find((r) => r.nama_item === row.nama_item);
          if (!record) {
            record = {
              no_item: row.no_item,
              nama_item: row.nama_item,
              diameter: row.diameter,
              berat: row.berat,
              stok_internal: 0,
              qty_total: 0,
              tonase_total: 0,
              [`qu_${entitas}`]: 0,
              [`bu_${entitas}`]: 0,
              [`co_${entitas}`]: colorList[0],
            };
            chEntitas.forEach((e, index) => {
              record[`qu_${e}`] = 0;
              record[`bu_${e}`] = 0;
              record[`co_${e}`] = colorList[(index % colorList.length) + 1] || colorList[0];
            });
            internalData.push(record);
          }

          record[`qu_${entitas}`] = params.param14 == 0 ? row.stok_internal : row.stok_internal * row.berat;
          record[`bu_${entitas}`] = row.stok_internal;

          // Perbarui total
          record.qty_total = record[`qu_${entitas}`];
          chEntitas.forEach((e) => {
            record.qty_total += record[`bu_${e}`] || 0;
          });
          record.tonase_total = record.qty_total * parseFloat(record.berat);
        }
      }
    }
    internalData = applyIndexFieldNames(internalData, 'nama_item');
    return internalData;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const refreshEksternal = async (ent, params, chEntitas) => {
  try {
    const colorList = ['#FF0000', '#00FF00'];
    let ekternalData = [];
    const [StokRows] = await quRefreshDataEksternal(ent[0], params);
    if (StokRows.length > 0) {
      for (const row of StokRows) {
        console.log('row : ', row);
        const record = {
          no_item: row.no_item,
          nama_item: row.nama_item,
          diameter: row.diameter,
          berat: row.berat,
          stok_ekternal: row.stok_ekternal,
          qty_total: 0,
          tonase_total: 0,
        };
        if (params.param14 == 0) {
          record['qu_' + ent[0]] = row.stok_ekternal;
        } else {
          record['qu_' + ent[0]] = row.stok_ekternal * parseFloat(row.berat);
        }
        record['bu_' + ent[0]] = row.stok_ekternal;

        record.qty_total = row.stok_ekternal;
        record.tonase_total = row.stok_ekternal * parseFloat(row.berat);

        record['co_' + ent[0]] = colorList[0];
        chEntitas.forEach((entitas, index) => {
          record[`qu_${entitas}`] = 0;
          record[`bu_${entitas}`] = 0;
          record[`co_${entitas}`] = colorList[(index % colorList.length) + 1] || colorList[0];
        });

        ekternalData.push(record);
      }
    }
    if (chEntitas.length > 0) {
      for (const entitas of chEntitas) {
        const [cabangRows] = await quRefreshDataEksternal(entitas, params);
        for (const row of cabangRows) {
          let record = ekternalData.find((r) => r.nama_item === row.nama_item);

          if (!record) {
            record = {
              no_item: row.no_item,
              nama_item: row.nama_item,
              diameter: row.diameter,
              berat: row.berat,
              stok_ekternal: 0,
              qty_total: 0,
              tonase_total: 0,
              [`qu_${entitas}`]: 0,
              [`bu_${entitas}`]: 0,
              [`co_${entitas}`]: colorList[0],
            };
            chEntitas.forEach((e, index) => {
              record[`qu_${e}`] = 0;
              record[`bu_${e}`] = 0;

              const colorIndex = (index + 1) % colorList.length;
              record[`co_${e}`] = colorList[colorIndex];
            });

            ekternalData.push(record);
          }

          record[`qu_${entitas}`] +=
            params.param14 == 0 ? row.stok_ekternal : row.stok_ekternal * parseFloat(row.berat);

          record[`bu_${entitas}`] += row.stok_ekternal;
          chEntitas.forEach((e) => {
            record.qty_total += record[`bu_${e}`] || 0;
          });
          record.tonase_total = record.qty_total * parseFloat(record.berat);
        }
      }
    }
    ekternalData = applyIndexFieldNames(ekternalData, 'nama_item');
    return ekternalData;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const buRefreshStokClick = async (ent, params, nameQuery, where) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (nameQuery === 'quStok') {
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const rating = `SET @rating= '3';`;
    const cabang = `SET @cabang= 'N';`;
    const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
    const periode = `SET @periode=udf_getperiode(@tanggal);`;
    const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
           FROM tb_periode WHERE periode=@periode);`;
    const akhir = `SET @akhir=(SELECT @tanggal);`;
    const awalku = `SET @awalku=ADDDATE(ADDDATE(DATE(LAST_DAY(@akhir)), INTERVAL -1 MONTH), INTERVAL 1 DAY);`;
    const awal1 = `SET @awal1=ADDDATE(DATE(@awalku), INTERVAL -1 MONTH); `;
    const akhir1 = `SET @akhir1=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -1 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
    const awal2 = `SET @awal2=ADDDATE(DATE(@awalku), INTERVAL -2 MONTH); `;
    const akhir2 = `SET @akhir2=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -2 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
    const awal3 = `SET @awal3=ADDDATE(DATE(@awalku), INTERVAL -3 MONTH); `;
    const akhir3 = `SET @akhir3=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -3 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
    const harikerja = `SET @harikerja=udf_harikerja(@akhir1, @awal3);`;
    const tgl_jual_awal = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
    const tgl_jual_akhir = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
    const harisekarang = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal);`;

    await dbEnt.query(Collation_Connection);
    await dbEnt.query(SQL_WARNINGS);
    await dbEnt.query(rating);
    await dbEnt.query(cabang);
    await dbEnt.query(tanggal, {
      replacements: {
        tanggal: params.param1 + ' ' + moment().format('HH:mm:ss'),
      },
    });
    await dbEnt.query(periode);
    await dbEnt.query(awal);
    await dbEnt.query(akhir);
    await dbEnt.query(awalku);
    await dbEnt.query(awal1);
    await dbEnt.query(akhir1);
    await dbEnt.query(awal2);
    await dbEnt.query(akhir2);
    await dbEnt.query(awal3);
    await dbEnt.query(akhir3);
    await dbEnt.query(harikerja);
    await dbEnt.query(tgl_jual_awal);
    await dbEnt.query(tgl_jual_akhir);
    await dbEnt.query(harisekarang);
    selectSql = `SELECT #a.*,
        a.kode_item, a.no_item, a.nama_item, a.grp, a.kustom2, a.kustom3, a.kustom4,
        a.kustom5, a.kustom6, a.kustom7, a.kustom8, a.kustom9, a.kustom10,
        a.satuan, a.berat, a.tipe, a.status, a.reorder, a.keterangan,
        a.rating, a.estimasipo,
        a.stokstd_in, 
        a.stokstd_pab, 
        a.stok_pabrik, 
	a.stok_internal, 
	a.stok_ekternal, 
	a.stok_cabang, 
	a.po, a.sotl, a.sol,
#	a.jual_internal,
#	a.jual_ekternal,
#	a.jual_cabang,        
#	a.rata_internal,
#	a.rata_ekternal,
#	a.rata_cabang,
#	a.rata_pabrik,
	a.jual_sekarang_in,
	a.jual_sekarang_out,
	a.jual_sekarang_cab,	
	a.rata_sekarang_in,
	a.rata_sekarang_out,
	a.rata_sekarang_cab,
	a.rata_sekarang_pab,
	a.hari, a.cabang,
	a.buffer_in, a.buffer_out,a.buffer_pab,
        a.minimal, a.minimal_out, a.minimal_pab,	
	a.bufmax_in, a.bufmax_out,a.bufmax_pab,
        a.maksimal, a.maksimal_out, a.maksimal_pab,

   IF((
      IFNULL(a.stok_internal,0)<IFNULL(a.minimal,0) OR
      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<IFNULL(a.minimal_pab,0) OR

      IFNULL(a.stok_internal,0)<(IFNULL(a.rata_sekarang_in,0)*IFNULL(a.buffer_in,0)) OR
      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<(IFNULL(a.rata_sekarang_pab,0)*IFNULL(a.buffer_pab,0)) 
      ) ,0,1) AS remind,
 
#      AND a.rating>=@rating,0,1) AS remind,      
         
#      udf_tglkontrak(a.kode_item,
#                     IFNULL(a.stok_pabrik,0)-IFNULL(a.minimal,0),                
#                     IFNULL(a.rata_sekarang_in,0)+IFNULL(a.rata_sekarang_out,0)+IF(@cabang='Y',IFNULL(a.rata_sekarang_cab,0),0),                       
#                     IFNULL(a.buffer_pab,0),
#                     IFNULL(a.reorder,0)
#                     ) AS kontrak,
       CAST(NULL AS CHAR(50)) AS kontrak,
    
#      udf_tglkontrak_pabrik(a.kode_item,
#                     IFNULL(a.stok_pabrik,0)-IFNULL(a.minimal,0),               
#                     IFNULL(a.rata_sekarang_in,0)+IFNULL(a.rata_sekarang_out,0)+IF(@cabang='Y',IFNULL(a.rata_sekarang_cab,0),0),
#                     IFNULL(a.buffer_pab,0),
#                     IFNULL(a.reorder,0),                     
#                     IFNULL(a.estimasipo,0)
#                     ) AS tgl_kontrak 
       CAST(NULL AS DATE) AS tgl_kontrak 
      
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom2,i.kustom3,i.kustom4,
        i.kustom5, i.kustom6, i.kustom7, i.kustom8, i.kustom9, i.kustom10,
        i.satuan,i.berat,i.tipe,i.status,i.reorder, CAST(i.keterangan AS CHAR(255)) AS keterangan,
        i.rating, IF(IFNULL(i.estimasipo,0)=0,50,IFNULL(i.estimasipo,0)) AS estimasipo, 
        i.stokstd_in, 
        i.stokstd_pab,
        
        IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='P'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	AS stok_pabrik, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='I'		
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)    
	AS stok_internal, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E'
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS stok_ekternal, 
		
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='C'
                AND a.periode=@periode),0)
                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                - IFNULL(sj.sjc,0)    
	AS stok_cabang, 

	IFNULL(sp.pesan,0) AS po,
        IFNULL(so.tdk_langsung,0) AS sotl,
        IFNULL(so.langsung,0) AS sol,

	IFNULL(pak.juali,0) AS jual_sekarang_in,
	IFNULL(pak.juale,0) AS jual_sekarang_out,
	IFNULL(pak.jualc,0) AS jual_sekarang_cab,	
	CEIL(IFNULL(pak.juali,0)/@harisekarang) AS rata_sekarang_in,
	CEIL(IFNULL(pak.juale,0)/@harisekarang) AS rata_sekarang_out,
	CEIL(IFNULL(pak.jualc,0)/@harisekarang) AS rata_sekarang_cab,
	CEIL(IFNULL(pak.jualp,0)/@harisekarang) AS rata_sekarang_pab,

        IFNULL(@harisekarang,1) AS hari,
        IFNULL(@cabang,'N') AS cabang,
        
        IFNULL(i.buffer_in,0) AS buffer_in, 
        IFNULL(i.buffer_out,0) AS buffer_out,
        IFNULL(i.buffer_pab,0) AS buffer_pab, 
#        i.minimal, 
        CEIL(CEIL(IFNULL(pak.juali,0)/@harisekarang)*
             IFNULL(i.buffer_in,0))+IFNULL(so.tdk_langsung,0) AS minimal,
         
#         i.minimal_out,
        CEIL((CEIL(IFNULL(pak.juale,0)/@harisekarang)+IF(@cabang='Y',CEIL(IFNULL(pak.jualc,0)/@harisekarang),0))*
             IFNULL(i.buffer_out,0)) AS minimal_out,
             
#         minimal_pab,    
        CEIL((CEIL(IFNULL(pak.juali,0)/@harisekarang)+CEIL(IFNULL(pak.juale,0)/@harisekarang))*
             IFNULL(i.buffer_pab,0))+IFNULL(so.langsung,0) AS minimal_pab,

        IFNULL(i.bufmax_in,0) AS bufmax_in, 
        IFNULL(i.bufmax_out,0) AS bufmax_out,
        IFNULL(i.bufmax_pab,0) AS bufmax_pab, 
#        i.maksimal, 
        CEIL(CEIL(IFNULL(pak.juali,0)/@harisekarang)*
             IFNULL(i.bufmax_in,0)) AS maksimal,
         
#         i.maksimal_out,
        CEIL((CEIL(IFNULL(pak.juale,0)/@harisekarang)+IF(@cabang='Y',CEIL(IFNULL(pak.jualc,0)/@harisekarang),0))*
             IFNULL(i.bufmax_out,0)) AS maksimal_out,
             
#         i.maksimal_pab,    
        CEIL((CEIL(IFNULL(pak.juali,0)/@harisekarang)+CEIL(IFNULL(pak.juale,0)/@harisekarang))*
             IFNULL(i.bufmax_pab,0)) AS maksimal_pab

FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS pbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS psbe,   
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS kbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS tbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ps BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mpbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbnc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item

# Penjualan 3 bulan
#LEFT OUTER JOIN
#(SELECT d.kode_item,
#        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
#        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale,
#        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS jualc,
#        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS jualp
#		FROM tb_d_fj d
#		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
#		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
#		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
#         WHERE (m.tgl_fj BETWEEN @awal3 AND @akhir1) 
#         GROUP BY d.kode_item) ptiga
#ON ptiga.kode_item=i.kode_item

# Penjualan tahun lalu 
#LEFT OUTER JOIN
#(SELECT d.kode_item,
#       SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
#       SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale,
#       SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS jualc
#		FROM tb_d_fj d
#		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
#		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
#		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
#         WHERE YEAR(m.tgl_fj)=YEAR(@akhir1)-1 AND MONTH(m.tgl_fj)=MONTH(@akhir1)+1 
#         GROUP BY d.kode_item) ptl
#ON ptl.kode_item=i.kode_item

# Penjualan Aktual 
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS jualc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS jualp
 FROM tb_d_fj d
 LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
 LEFT JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
 LEFT JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
#WHERE (m.tgl_fj BETWEEN @awalku AND NOW()) 
 WHERE (m.tgl_fj BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) AND (s.internal<>'Y')
 GROUP BY d.kode_item) pak
ON pak.kode_item=i.kode_item

# Order Penjualan Outstanding
LEFT JOIN
(SELECT d.kode_item,IFNULL(SUM(CONVERT(IFNULL(d.qty_sisa,0)-IFNULL(d.qty_batal,0),DECIMAL(18,4))),0) q,
   SUM(CONVERT(IF(m.cara_kirim='KG' OR m.cara_kirim='AG',IFNULL(d.qty_sisa,0)-IFNULL(d.qty_batal,0),0),DECIMAL(18,4))) tdk_langsung,
   SUM(CONVERT(IF(m.cara_kirim='KP' OR m.cara_kirim='AP',IFNULL(d.qty_sisa,0)-IFNULL(d.qty_batal,0),0),DECIMAL(18,4))) langsung
 FROM tb_d_so d 
 LEFT JOIN tb_m_so m ON m.kode_so = d.kode_so 
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
 WHERE (IFNULL(d.qty_sisa,0)-IFNULL(d.qty_batal,0))>0 AND
   s.internal<>'Y' AND m.approval<>'3' AND m.status<>'Tertutup' AND m.tgl_so<=NOW() #AND m.approval = 1 
 GROUP BY d.kode_item) so
ON so.kode_item=i.kode_item

# Permintaan Pembelian Outstanding
LEFT OUTER JOIN
(SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_pp d
 LEFT OUTER JOIN tb_m_pp m ON m.kode_pp = d.kode_pp
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.tgl_pp<=@akhir       
 GROUP BY d.kode_item) pp
ON pp.kode_item=i.kode_item

# Order Pembelian Outstanding
LEFT OUTER JOIN (
 SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_sp d       
 LEFT OUTER JOIN tb_m_sp m ON m.kode_sp=d.kode_sp       
 LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item  
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.kirim_langsung<>"Y" AND m.tgl_sp<=@akhir       
 GROUP BY d.kode_item) sp 
ON sp.kode_item=i.kode_item

) a 

#WHERE minimal>0  AND (stok_aktual+pesan+orderpo)<minimal
#WHERE grp='BESI'
#ORDER BY grp,no_item,nama_item `;
    selectSql += '\n WHERE ' + where;
    selectSql += ' ORDER BY grp,no_item,nama_item';
    return dbEnt.query(selectSql);
  } else if (nameQuery === 'quGetKontrak') {
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const cabang = `SET @cabang= 'N';`;
    await dbEnt.query(Collation_Connection);
    await dbEnt.query(SQL_WARNINGS);
    await dbEnt.query(cabang);
    selectSql = `SELECT
   IF((
      IFNULL(:stok_internal,0)<IFNULL(:minimal,0) OR
      IFNULL(:stok_pabrik,0)<IFNULL(:minimal_pab,0) OR
      IFNULL(:stok_pabrik,0)<((IFNULL(:rata_sekarang_in,0)+IFNULL(:rata_sekarang_out,0))*IFNULL(:buffer_pab,0)) 
      ) ,0,1) AS remind,     
         
      udf_getkontrak_keterangan(i.kode_item,
                     IFNULL(:StokAkhir ,0),                
                     IFNULL(:Penjualan,0),                       
                     IFNULL(:Buffer,0),
                     IFNULL(:StokMinimal,0),
                     IFNULL(:Reorder,0),
                     IFNULL(:HariProduksi,0)
                     ) AS kontrak                                          
FROM tb_m_item i
WHERE i.kode_item=:kode_item 
LIMIT 1
;     
`;
    return dbEnt.query(selectSql, {
      replacements: {
        stok_internal: params.param1,
        minimal: params.param2,
        stok_pabrik: params.param3,
        minimal_pab: params.param4,
        stok_pabrik: params.param5,
        rata_sekarang_in: params.param6,
        rata_sekarang_out: params.param7,
        buffer_pab: params.param8,
        StokAkhir: params.param9,
        Penjualan: params.param10,
        Buffer: params.param11,
        StokMinimal: params.param12,
        Reorder: params.param13,
        HariProduksi: params.param14,
        kode_item: params.param15,
      },
    });
  } else if (nameQuery === 'quGetTanggal') {
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const cabang = `SET @cabang= 'N';`;
    await dbEnt.query(Collation_Connection);
    await dbEnt.query(SQL_WARNINGS);
    await dbEnt.query(cabang);
    selectSql = `SELECT
      udf_getkontrak_tanggal(i.kode_item,
                     IFNULL(:StokAkhir ,0),                
                     IFNULL(:Penjualan,0),                       
                     IFNULL(:Buffer,0),
                     IFNULL(:StokMinimal,0),
                     IFNULL(:Reorder,0),                 
                     IFNULL(IF(IFNULL(:HariProduksi,0)=0,50,IFNULL(:HariProduksi,0)),0)
                     ) AS tgl_kontrak                                            
FROM tb_m_item i
WHERE i.kode_item=:kode_item 
LIMIT 1
;    `;
    return dbEnt.query(selectSql, {
      replacements: {
        StokAkhir: params.param1,
        Penjualan: params.param2,
        Buffer: params.param3,
        StokMinimal: params.param4,
        Reorder: params.param5,
        HariProduksi: params.param6,
        kode_item: params.param7,
      },
    });
  } else if (nameQuery === 'getCatatanItem') {
    return dbEnt.query(
      `SELECT * FROM tb_d_catatan WHERE DATE(tgl)>=ADDDATE(CURDATE(), INTERVAL -15 DAY) AND kode_item= :kode_item ORDER BY tgl DESC`,
      {
        replacements: {
          kode_item: params.param1,
        },
      },
    );
  }
};
const AnaliasStokKonsol = async (ent, params, chEntitas) => {
  try {
    const colorList = ['#FF0000', '#00FF00'];
    let vtStok = [];
    let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
    let whereString = '';
    if (params.param2 !== 'all') {
      conditions.push(`(no_item LIKE '${params.param2}%' or kustom2 LIKE '${params.param2}%')`);
    }
    if (params.param3 !== 'all') {
      conditions.push(`(nama_item LIKE '${params.param3}%' or kustom3 LIKE '${params.param3}%')`);
    }

    if (params.param4 !== 'all') {
      conditions.push(`grp = '${params.param4}'`);
    }
    if (params.param5 !== 'all') {
      conditions.push(`kustom10 = '${params.param5}'`);
    }
    if (params.param6 !== 'all') {
      conditions.push(`kustom4 = '${params.param6}'`);
    }
    if (params.param7 !== 'all') {
      conditions.push(`kustom9 = '${params.param7}'`);
    }
    if (params.param8 !== 'all') {
      conditions.push(`kustom8 = '${params.param8}'`);
    }
    if (params.param9 !== 'all') {
      conditions.push(`kustom7 = '${params.param9}'`);
    }
    if (params.param10 !== 'all') {
      conditions.push(`kustom6 = '${params.param10}'`);
    }
    if (params.param11 !== 'all') {
      conditions.push(`kustom5 = '${params.param11}'`);
    }
    if (conditions.length > 0) {
      whereString = conditions.join(' AND ');
    }

    const [quStokRes] = await buRefreshStokClick(ent[0], params, 'quStok', whereString);
    if (quStokRes.length > 0) {
      for (const row of quStokRes) {
        const newRecord = {
          ...row,
        };
        newRecord.remind = 1;
        newRecord.kontrak = '';
        newRecord.tgl_kontrak = '';
        newRecord.jual_sekarang_in = 0;
        newRecord.jual_sekarang_out = 0;
        newRecord.jual_sekarang_cab = 0;
        newRecord.rata_sekarang_in = 0;
        newRecord.rata_sekarang_out = 0;
        newRecord.rata_sekarang_cab = 0;
        newRecord.rata_sekarang_pab = 0;
        newRecord.total_jual = row.rata_sekarang_in + row.rata_sekarang_out;
        newRecord.total_stok = row.stok_pabrik + row.stok_internal + row.stok_cabang;
        [ent[0]].forEach((entitas, index) => {
          newRecord[`st_${entitas}`] = 0;
          newRecord[`co_${entitas}`] = ['#FF0000', '#00FF00'][index % 2];
        });
        vtStok.push(newRecord);
      }
    }
    if (chEntitas.length > 0) {
      for (const entitas of chEntitas) {
        const [quStokCabangRes] = await buRefreshStokClick(entitas, params, 'quStok', whereString);
        if (quStokCabangRes.length > 0) {
          for (const row of quStokCabangRes) {
            const existing = vtLocate(vtStok, 'nama_item', [row.nama_item]);
            console.log('existing : ', existing);
            if (!existing) {
              const newRecord = {
                ...row,
                kode_item: '',
                remind: 1,
                kontrak: '',
                tgl_kontrak: '',
                stok_pabrik: 0,
                stok_cabang: row.stok_pabrik,
                po: 0,
              };
              let h = 0;
              for (let j = 1; j < chEntitas.length; j++) {
                if (chEntitas[j].checked) {
                  if (h === 2) h = 0;
                  record[`co_${chEntitas[j]}`] = colorList[h] || '';
                  h += 1;
                }
              }
              vtStok.push(newRecord);
            } else {
              existing.rata_sekarang_in += row.rata_sekarang_in;
              existing.rata_sekarang_out += row.rata_sekarang_out;
              existing.stok_internal += row.stok_internal;
              existing.stok_cabang += row.stok_pabrik;
            }
            existing.total_jual = existing.rata_sekarang_in + existing.rata_sekarang_out;
            existing.total_stok = existing.stok_pabrik + existing.stok_internal + existing.stok_cabang;

            existing[`ji_${entitas}`] = row.rata_sekarang_in || 0;
            existing[`je_${entitas}`] = row.rata_sekarang_out || 0;
            existing[`ti_${entitas}`] = row.stokstd_in || 0;
            existing[`tp_${entitas}`] = row.stokstd_pab || 0;
            existing[`mi_${entitas}`] = row.minimal || 0;
            existing[`mp_${entitas}`] = row.minimal_pab || 0;
            existing[`ai_${entitas}`] = row.maksimal || 0;
            existing[`ap_${entitas}`] = row.maksimal_pab || 0;
            existing[`si_${entitas}`] = row.stok_internal || 0;
            existing[`se_${entitas}`] = row.stok_ekternal || 0;
            existing[`sp_${entitas}`] = row.stok_pabrik || 0;
          }
        }
      }
    }

    if (vtStok.length > 0) {
      for (const row of vtStok) {
        row.minimal = row.rata_sekarang_in * row.buffer_in + parseFloat(row.sotl);
        row.minimal_out =
          row.cabang === 'N'
            ? row.rata_sekarang_out * row.buffer_out
            : (row.rata_sekarang_out + row.rata_sekarang_cab) * row.buffer_out;
        row.minimal_pab = (row.rata_sekarang_in + row.rata_sekarang_out) * row.buffer_pab + parseFloat(row.sol);
        row.maksimal = row.rata_sekarang_in * row.bufmax_in;
        row.maksimal_out =
          row.cabang === 'N'
            ? row.rata_sekarang_out * row.bufmax_out
            : (row.rata_sekarang_out + row.rata_sekarang_cab) * row.bufmax_out;
        row.maksimal_pab = (row.rata_sekarang_in + row.rata_sekarang_out) * row.bufmax_pab;
        const stokAkhir = row.stok_pabrik + row.stok_internal + row.stok_cabang - row.minimal_pab;
        const penjualan = row.rata_sekarang_in + row.rata_sekarang_out;
        const [quGetKontrak] = await buRefreshStokClick(
          ent[0],
          {
            param1: row.stok_internal,
            param2: row.minimal,
            param3: row.stok_pabrik,
            param4: row.minimal_pab,
            param5: row.stok_pabrik,
            param6: row.rata_sekarang_in,
            param7: row.rata_sekarang_out,
            param8: row.buffer_pab,
            param9: stokAkhir,
            param10: penjualan,
            param11: row.buffer_pab,
            param12: row.minimal_pab,
            param13: row.reorder,
            param14: row.estimasipo,
            param15: row.kode_item,
          },
          'quGetKontrak',
          '',
        );
        if (quGetKontrak.length > 0) {
          row.remind = quGetKontrak[0].remind;
          row.kontrak = quGetKontrak[0].kontrak;
          if (!row.kontrak || row.kontrak.startsWith('SA=')) {
            row.tgl_kontrak = '';
          } else {
            const [quGetTanggal] = await buRefreshStokClick(
              ent[0],
              {
                param1: row.stok_pabrik + row.stok_internal + row.stok_cabang - row.minimal_pab, // StokAkhir ,
                param2: row.rata_sekarang_in + row.rata_sekarang_out, // Penjualan ,
                param3: row.buffer_pab, // Buffer ,
                param4: row.minimal_pab, // StokMinimal ,
                param5: row.reorder, // Reorder ,
                param6: row.estimasipo, // HariProduksi ,
                param7: row.kode_item, // kode_item ,
              },
              'quGetTanggal',
              '',
            );
            row.tgl_kontrak = quGetTanggal[0].tgl_kontrak;
          }
        }
      }
    }
    return vtStok;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error ?? error.original}`);
  }
};

const buRefreshRekapMBClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();

  let selectSql = `SELECT DISTINCT
  b.no_mb,b.status,IF(g.nama_gudang LIKE '%TRANSIT%','Gudang','Langsungan') AS kiriman,
  ## DATE_FORMAT(IFNULL(b.tgl_valuta,b.tgl_mb),"%d-%m-%Y") AS tanggal,
  IFNULL(b.tgl_valuta,b.tgl_mb) AS tanggal,
  DAY(IFNULL(b.tgl_valuta,b.tgl_mb)) AS tgl, 
  (CASE 
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=1 THEN "JAN"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=2 THEN "FEB"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=3 THEN "MAR"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=4 THEN "APR"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=5 THEN "MEI"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=6 THEN "JUN"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=7 THEN "JUL"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=8 THEN "AUG"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=9 THEN "SEP"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=10 THEN "OKT"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=11 THEN "NOP"
   WHEN MONTH(IFNULL(b.tgl_valuta,b.tgl_mb))=12 THEN "DES"
   END) AS bln,
   b.via AS ekspedisi,
   IFNULL((SELECT nama_divisi FROM tb_perusahaan LIMIT 1),"") AS entitas,
   b.nopol,i.nama_item,
   IFNULL(a.no_refkontrak,a.no_kontrak) AS no_kontrak,
   IFNULL(a.no_refkontrak,a.no_kontrak) AS noref,
   a.qty_std AS qty,
   r.nama_relasi AS supplier,a.nota,
   IF(IFNULL(dm.qty_pabrik_real,0) = 0 AND IFNULL(dm.qty_pabrik_split,0) = 0,NULL,mm.no_fbm ) AS no_ba,  
   dm.qty_pabrik_real AS qty_ba,dm.qty_pabrik_split AS qty_fj,
   IF(IFNULL(dm.qty_pabrik_split,0) = 0,NULL,IF(IFNULL(dm.qty_pabrik_real,0) = 0 AND dm.qty_pabrik_split = 0,NULL,fm.no_fj) ) AS no_fj,
   IF(IFNULL(dm.qty_pabrik_split,0) = 0,NULL,IF(IFNULL(dm.qty_pabrik_real,0) = 0 AND dm.qty_pabrik_split = 0,NULL,DATE_FORMAT(fm.tgl_fj,"%d-%m-%Y")) ) AS tgl_fj,
   
   dm.hasil_timbang,
   IF(IFNULL(dm.hasil_timbang,0)>0,
   IFNULL(dm.hasil_timbang,0)-
   (IFNULL(dm.qty_sj,0)*
     ROUND(IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
          (IFNULL(i.tebal,0)-0.1)*(IFNULL(tebal,0)-0.1)*0.006165 * IFNULL(i.panjang,0),
           i.berat + 0.1)
     ,2)),0) AS selisih_timbang,
   dm.qty_pabrik_hois,

   ma.no_rpeba, da.qty_pabrik_real AS qty_klaim, da.qty_pabrik_acc AS qty_acc,da.harga_pusat AS harga,
   
   ## IF(da.qty_pabrik_acc>dm.qty_pabrik_split,"Acc semua",
   ##	IF(da.qty_pabrik_acc<dm.qty_pabrik_split,"Acc sebagian",
   ##		IF(da.qty_pabrik_acc = 0,"Ditolak", NULL)
   ##	   )
   ##   ) AS status_ba,

   IF(da.qty_pabrik_acc > dm.qty_pabrik_split,"Acc semua",
	IF(da.qty_pabrik_acc < dm.qty_pabrik_split AND da.qty_pabrik_acc > 0,"Acc sebagian",
		IF(da.qty_pabrik_acc < dm.qty_pabrik_split AND da.qty_pabrik_acc = 0,"Ditolak", NULL)
	   )
      ) AS status_ba,
      
   ## IF(da.qty_pabrik_real=da.qty_pabrik_acc,"Acc semua",
   ## IF(da.qty_pabrik_acc>0,"Acc sebagian",
   ## IF(da.kode_rpeba IS NULL,NULL,"Ditolak"))) AS status_ba,
   
   IF(dm.qty_pabrik_split>0,
   IF((dm.qty_pabrik_split-da.qty_pabrik_acc)>0,dm.qty_pabrik_split-da.qty_pabrik_acc,0),0) AS beban_cabang,
   IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) AS pendapatan_pusat,
   
   ##   IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	## IF(IFNULL(dm.qty_pabrik_split,0) > 0, IFNULL(da.qty_pabrik_acc,0), 
	##	IF(IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0) ,
	##		IF(IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0) , 0, IFNULL(dm.qty_pabrik_split,0) )
	##	   )
	##   )
      ## ) AS pendapatan_cabang_qty,
      

   IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) AS pendapatan_cabang_qty,
      
   ## IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	## IF(IFNULL(dm.qty_pabrik_split,0) > 0, IFNULL(da.qty_pabrik_acc,0), 
	##	IF(IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0) ,
	##		IF(IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0) , 0, IFNULL(dm.qty_pabrik_split,0) )
	##	   )
	##   )
      ## ) * IFNULL(da.harga_pusat,0) AS pendapatan_cabang_value,
      
    IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) > 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_mu,0) ), IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) <= 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_pusat,0)),0)
      ) AS pendapatan_cabang_value,
      
   ## IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) * IFNULL(da.harga_pusat,0) AS pendapatan_ho_value,
   IF(IFNULL(da.qty_pabrik_acc,0) * IFNULL(da.harga_pusat,0) - (IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) > 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_mu,0) ), IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) <= 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_pusat,0)),0)
      ))<0,0,IFNULL(da.qty_pabrik_acc,0) * IFNULL(da.harga_pusat,0) - (IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) > 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_mu,0) ), IF(IF(da.qty_pabrik_acc>dm.qty_pabrik_split,da.qty_pabrik_acc-dm.qty_pabrik_split,0) <= 0, (IF(IFNULL(dm.qty_pabrik_split,0) = 0, 0,
	IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) > IFNULL(dm.qty_pabrik_split,0), IFNULL(dm.qty_pabrik_split,0), 
		IF(IFNULL(dm.qty_pabrik_split,0) > 0 AND IFNULL(da.qty_pabrik_acc,0) < IFNULL(dm.qty_pabrik_split,0), IFNULL(da.qty_pabrik_acc,0),0			
		   )
	   )
      ) * IFNULL(da.harga_pusat,0)),0)
      ))) AS pendapatan_ho_value,
   
   IF(dm.qty_pabrik_split>0,
   IF((dm.qty_pabrik_split-da.qty_pabrik_acc)>0,dm.qty_pabrik_split-da.qty_pabrik_acc,0),0) * IFNULL(da.harga_mu,0) AS beban_cabang_value,

   a.kode_mb,a.id_mb   
FROM tb_d_mb a
LEFT JOIN tb_m_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_tujuan
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
#Ambil data dari FBM
LEFT JOIN tb_d_fbm dm ON dm.kode_mb=a.kode_mb AND dm.id_mb=a.id_mb
LEFT JOIN tb_m_fbm mm ON mm.kode_fbm=dm.kode_fbm
LEFT JOIN tb_m_fj fm ON fm.fbm=mm.no_fbm

LEFT JOIN tb_d_fj fd ON fd.kode_fj = fm.kode_fj AND fd.kode_item = a.kode_item

#Ambil data dari RBA
LEFT JOIN tb_d_rpeba da ON da.kode_mb=a.kode_mb AND da.id_mb=a.id_mb
LEFT JOIN tb_m_rpeba ma ON ma.kode_rpeba=da.kode_rpeba

## GUDANG ASAL
LEFT JOIN tb_m_gudang gg ON gg.kode_gudang=b.kode_gudang

#WHERE (g.nama_gudang LIKE '%TRANSIT%' OR g.nama_gudang LIKE '%LANGSUNG%')
#  AND YEAR(IFNULL(b.tgl_valuta,b.tgl_mb))=2021 `;
  const chEntitas = params.param4.split(';');
  const supplierParams = params.param8.split(';');
  const ekspedisiParams = params.param11.split(';');
  const pelunasanParams = params.param17.split(';');
  const chSupplier = supplierParams.map((code) => `(r.nama_relasi = "${code}")`).join(' OR ');
  const chEkspedisi = ekspedisiParams.map((code) => `(b.via = "${code}")`).join(' OR ');
  const chLunas = pelunasanParams.map((code) => `(status_ba = "${code}")`).join(' OR ');
  let havings = [];
  let conditions = [];
  if (params.param3 !== 'all') {
    if (params.param3 == 0) {
      conditions.push(` (gg.nama_gudang LIKE "GD%" AND g.nama_gudang LIKE "%TRANSIT%") AND 
                  (IFNULL(fd.qty,-1) < IFNULL(dm.qty_utuh,0) 
                  OR IFNULL(fd.qty,-1) = IFNULL(dm.qty_utuh,0) AND IFNULL(dm.qty_kurang,0)<= 0)`);
    } else if (params.param3 == 1) {
      conditions.push(`(gg.nama_gudang LIKE "GD%" AND g.nama_gudang LIKE "%LANGSUNG%") AND 
                  (IFNULL(fd.qty,-1) < IFNULL(dm.qty_utuh,0) 
                  OR IFNULL(fd.qty,-1) = IFNULL(dm.qty_utuh,0) AND IFNULL(dm.qty_kurang,0)<= 0)`);
    }
  } else {
    conditions.push(`(gg.nama_gudang LIKE "GD%") AND 
       (g.nama_gudang LIKE "%TRANSIT%" OR g.nama_gudang LIKE "%LANGSUNG%") AND 
       (IFNULL(fd.qty,-1) < IFNULL(dm.qty_utuh,0) 
       OR IFNULL(fd.qty,-1) = IFNULL(dm.qty_utuh,0) AND IFNULL(dm.qty_kurang,0)<= 0)`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`(i.no_item like '${params.param9}%' or i.kustom2 like '${params.param9}%')`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`(i.nama_item like '${params.param10}%' or i.kustom3 like '${params.param10}%')`);
  }
  if (params.param18 !== 'all') {
    havings.push(`i.grp = '${params.param17}'`);
  }
  if (params.param19 !== 'all') {
    havings.push(`i.kustom10 = '${params.param118}'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(b.no_mb like '${params.param5}%')`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(b.nopol like '${params.param6}%')`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`(IFNULL(a.no_refkontrak,a.no_kontrak) like '${params.param7}%')`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`(${chSupplier})`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`(${chEkspedisi})`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`(mm.no_fbm like '${params.param13}%')`);
  }
  if (params.param14 !== 'all') {
    conditions.push(`(fm.no_fj like '${params.param14}%')`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`((b.status = '${params.param12}'))`);
  }
  if (params.param15 !== 'all') {
    if (params.param15 == 0) {
      conditions.push(
        `(((IFNULL(IF(IFNULL(dm.qty_pabrik_real,0) = 0 AND IFNULL(dm.qty_pabrik_split,0) = 0,NULL,mm.no_fbm ),"")<>"")))`,
      );
    } else if (params.param15 == 1) {
      conditions.push(
        `((IFNULL(IF(IFNULL(dm.qty_pabrik_real,0) = 0 AND IFNULL(dm.qty_pabrik_split,0) = 0,NULL,mm.no_fbm ),"")=""))`,
      );
    }
  }
  if (params.param16 !== 'all') {
    conditions.push(`(ma.no_rpeba like '${params.param16}%')`);
  }
  if (params.param17 !== 'all') {
    conditions.push(`(${chLunas})`);
  }
  if (params.param1 !== 'all') {
    conditions.push(`(IFNULL(b.tgl_valuta,b.tgl_mb) between '${params.param1}'`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59' )`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59' )`);
    }
  }
  if (conditions.length > 0) {
    selectSql += '\n WHERE ';
    selectSql += conditions.join(' AND ');
  }
  if (havings.length > 0) {
    selectSql += ` HAVING ${havings.join(' AND ')}`;
  }
  selectSql += ` ORDER BY b.no_mb`;
  let data = [];
  await Promise.all(
    chEntitas.map(async (entitas) => {
      const dbEnt = dbPools.pools[entitas];
      if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
      }
      const [tempData] = await dbEnt.query(selectSql);
      data.push(...tempData);
    }),
  );

  return data;
};

const UpdateMb = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_d_mb SET no_refkontrak = ?, nota = ? WHERE kode_mb = ? AND id_mb = ?`;
    const values = [body.no_refkontrak, body.nota, body.kode_mb, body.id_mb];
    await dbEnt.query(query, {
      replacements: values,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  RefreshRekap,
  RefreshPabrik,
  buTahunClick,
  refreshInternal,
  refreshEksternal,
  AnaliasStokKonsol,
  buRefreshStokClick,
  buRefreshRekapMBClick,
  UpdateMb,
};
