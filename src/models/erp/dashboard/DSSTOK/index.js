const { relativeTimeThreshold } = require('moment');
const { initializeBranchConnections, fasdbsConnection } = require('../../../../config/orm');
const moment = require('moment');
const { vtLocate, ansiReplaceText, updateTotal } = require('../../../../lib');
const EColorList = ['#F2E1D9', '#DAEFE2'];
const StokRekap = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let vtStok = [];
  let data;
  const grpField = params.param5.split(';');
  const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
  let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
  let Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  let SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  let tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
  let periode = `SET @periode=udf_getperiode(@tanggal);`;
  let awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  let akhir = `SET @akhir=(SELECT @tanggal);`;
  let selectSql = `SELECT #a.*,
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
	a.stok_cabang,
	a.stok_bs,
	a.stok_ttb,
	a.stok_transit
      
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
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND ((g.nama_gudang LIKE "%TTB%") OR (g.nama_gudang LIKE "%TRANSIT%"))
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
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "% BS%" 
                  AND a.periode=@periode),0)
                + IFNULL(pb.pbs,0) + IFNULL(psb.psbs,0) + IFNULL(tb.tbs,0) + IFNULL(ps.pss,0)
                + IFNULL(mb.mbs,0) - IFNULL(kb.kbs,0) - IFNULL(mpb.mpbs,0) - IFNULL(mbn.mbns,0) 
                - IFNULL(sj.sjs,0)    
	AS stok_bs,
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TTB%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbb,0) + IFNULL(psb.psbb,0) + IFNULL(tb.tbb,0) + IFNULL(ps.psb,0)
                + IFNULL(mb.mbb,0) - IFNULL(kb.kbb,0) - IFNULL(mpb.mpbb,0) - IFNULL(mbn.mbnb,0) 
                - IFNULL(sj.sjb,0)    
	AS stok_ttb, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TRANSIT%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbt,0) + IFNULL(psb.psbt,0) + IFNULL(tb.tbt,0) + IFNULL(ps.pst,0)
                + IFNULL(mb.mbt,0) - IFNULL(kb.kbt,0) - IFNULL(mpb.mpbt,0) - IFNULL(mbn.mbnt,0) 
                - IFNULL(sj.sjt,0)    
	AS stok_transit 		 
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS pbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pbt,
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS psbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS psbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS psbt,           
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS kbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS kbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS kbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS tbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS tbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS tbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pss,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pst,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mpbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mpbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mpbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbns,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbnb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbnt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS sjs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS sjb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS sjt,        
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a WHERE
`;
  if (params.param3 !== 'all') {
    conditions.push(`(no_item like "${params.param3}%" or kustom2 like "${params.param3}%" )`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(nama_item like "${params.param4}%" or kustom3 like "${params.param4}%" )`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(${grp})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`kustom10 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom4 = "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom9 = "${params.param8}"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kustom8 = "${params.param9}"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`kustom7 = "${params.param10}"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`kustom6 = "${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`kustom5 = "${params.param12}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` 
  ORDER BY grp,no_item,nama_item`;
  [data] = await dbEnt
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
    .then(() => dbEnt.query(selectSql));
  if (data.length > 0) {
    // for (const item of data) {
    data.forEach((item, index) => {
      const newStok = {
        ...item,
      };
      if (!vtLocate(vtStok, 'nama_item', [item.nama_item])) {
        newStok.qty_pusat = 0;
        newStok.tonase_pusat = 0;
        newStok.qty_cabang = item.stok_pabrik;
        newStok.tonase_cabang = item.stok_pabrik * item.berat;
        newStok.qty_internal = item.stok_internal;
        newStok.tonase_internal = item.stok_internal * item.berat;
        newStok.qty_ekternal = item.stok_ekternal;
        newStok.tonase_ekternal = item.stok_ekternal * item.berat;
        newStok.qty_bs = item.stok_bs;
        newStok.tonase_bs = item.stok_bs * item.berat;
      } else {
        newStok.qty_cabang = newStok.qty_cabang + item.stok_pabrik;
        newStok.tonase_cabang = newStok.qty_cabang * newStok.berat;
        newStok.qty_internal = newStok.qty_internal + item.stok_internal;
        newStok.tonase_internal = newStok.qty_internal * newStok.berat;
        newStok.qty_ekternal = newStok.qty_ekternal + item.stok_ekternal;
        newStok.tonase_ekternal = newStok.qty_ekternal * newStok.berat;
        newStok.qty_bs = newStok.qty_bs + item.stok_bs;
        newStok.tonase_bs = newStok.qty_bs * newStok.berat;
      }

      newStok.qty_total =
        newStok.qty_pusat + newStok.qty_cabang + newStok.qty_internal + newStok.qty_ekternal + newStok.qty_bs;
      newStok.tonase_total =
        newStok.tonase_pusat +
        newStok.tonase_cabang +
        newStok.tonase_internal +
        newStok.tonase_ekternal +
        newStok.tonase_bs;
      if (params.param13 == 0) {
        newStok.qty_total = newStok.qty_total - newStok.qty_bs;
        newStok.tonase_total = newStok.tonase_total - newStok.tonase_bs;
      }
      vtStok.push(newStok);
    });
  }
  return vtStok.sort((a, b) => b.tonase_total - a.tonase_total);
};
const PendukungPusat = async (dbEntPusat, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    let dbEntPusat;
    if (dbPools.pools['898']) {
      dbEntPusat = dbPools.pools['898'];
    } else {
      dbEntPusat = dbPools.pools['698'];
    }
    if (!dbEntPusat) {
      throw new Error("Invalid 'ent' Value");
    }
    const grpField = params.param5.split(';');
    const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
    const tanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
    const nama_item = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_item,'')),'%'),'%%');`;
    const no_item = `SET @no_item = IFNULL(CONCAT('%',TRIM(IFNULL(:no_item,'')),'%'),'%%');`;
    const kategori = `SET @kategori = IFNULL(CONCAT('%',TRIM(IFNULL(:kategori,'')),'%'),'%%');`;
    const kelompok = `SET @kelompok = IFNULL(CONCAT('%',TRIM(IFNULL(:kelompok,'')),'%'),'%%');`;
    const kustom4 = `SET @kustom4 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom4,'')),'%'),'%%');`;
    const kustom9 = `SET @kustom9 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom9,'')),'%'),'%%');`;
    const kustom8 = `SET @kustom8 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom8,'')),'%'),'%%');`;
    const kustom7 = `SET @kustom7 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom7,'')),'%'),'%%');`;
    const kustom6 = `SET @kustom6 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom6,'')),'%'),'%%');`;
    const kustom5 = `SET @kustom5 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom5,'')),'%'),'%%');`;
    const nama_item1 = `SET @nama_item = IF(@no_item<>'%%' AND @nama_item='%%','',@nama_item);`;
    const no_item1 = `SET @no_item = IF(@nama_item<>'%%' AND @no_item='%%','',@no_item);`;
    const kategori1 = `SET @kategori = IF(@kategori<>'%%' AND @kategori='%%','',@kategori);`;
    const kelompok1 = `SET @kelompok = IF(@kelompok<>'%%' AND @kelompok='%%','',@kelompok);`;
    const kustom41 = `SET @kustom4 = IF(@kustom4<>'%%' AND @kustom4='%%','',@kustom4);`;
    const kustom91 = `SET @kustom9 = IF(@kustom9<>'%%' AND @kustom9='%%','',@kustom9);`;
    const kustom81 = `SET @kustom8 = IF(@kustom8<>'%%' AND @kustom8='%%','',@kustom8);`;
    const kustom71 = `SET @kustom7 = IF(@kustom7<>'%%' AND @kustom7='%%','',@kustom7);`;
    const kustom61 = `SET @kustom6 = IF(@kustom6<>'%%' AND @kustom6='%%','',@kustom6);`;
    const kustom51 = `SET @kustom5 = IF(@kustom5<>'%%' AND @kustom5='%%','',@kustom5);`;
    let quPusat = `SELECT no_reff AS no_kontrak,no_item,nama_item AS diskripsi,kode_item,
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
WHERE a.kontrak='Y' AND ((f.transaksi='K' AND c.kode_fdo IS NOT NULL) OR a.fdo='P')
  AND a.tgl_lpb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
  #WHERE#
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
  #WHERE#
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
  #WHERE#
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MPB OUT Pusat 
SELECT a.no_reff,i.no_item,i.nama_item,d.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(d.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(d.qty_std,0))*-1 AS qty_sisa 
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
  #WHERE#
GROUP BY a.no_reff,d.kode_item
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
  #WHERE#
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
  #WHERE#
GROUP BY b.no_kontrak,b.kode_item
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
  #WHERE#
) a
GROUP BY no_reff,kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0
`;
    if (grp) {
      quPusat = ansiReplaceText(quPusat, '#WHERE#', ' AND ' + `(${grp})`);
    }
    await dbEntPusat
      .query(tanggal, {
        replacements: {
          tanggal: params.param2 === 'all' ? '' : params.param2,
        },
      })
      .then(() =>
        dbEntPusat.query(nama_item, {
          replacements: {
            nama_item: params.param3 === 'all' ? '' : params.param3,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(no_item, {
          replacements: {
            no_item: params.param4 === 'all' ? '' : params.param4,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kategori, {
          replacements: {
            kategori: '',
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kelompok, {
          replacements: {
            kelompok: params.param6 === 'all' ? '' : params.param6,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom4, {
          replacements: {
            kustom4: params.param7 === 'all' ? '' : params.param7,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom9, {
          replacements: {
            kustom9: params.param8 === 'all' ? '' : params.param8,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom8, {
          replacements: {
            kustom8: params.param9 === 'all' ? '' : params.param9,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom7, {
          replacements: {
            kustom7: params.param10 === 'all' ? '' : params.param10,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom6, {
          replacements: {
            kustom6: params.param11 === 'all' ? '' : params.param11,
          },
        }),
      )
      .then(() =>
        dbEntPusat.query(kustom5, {
          replacements: {
            kustom5: params.param12 === 'all' ? '' : params.param12,
          },
        }),
      )
      .then(() => dbEntPusat.query(nama_item1))
      .then(() => dbEntPusat.query(no_item1))
      .then(() => dbEntPusat.query(kategori1))
      .then(() => dbEntPusat.query(kelompok1))
      .then(() => dbEntPusat.query(kustom41))
      .then(() => dbEntPusat.query(kustom91))
      .then(() => dbEntPusat.query(kustom81))
      .then(() => dbEntPusat.query(kustom71))
      .then(() => dbEntPusat.query(kustom61))
      .then(() => dbEntPusat.query(kustom51));
    return dbEntPusat.query(quPusat);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const StokPabrik = async (ent, params, chEntitas) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const grpField = params.param5.split(';');
    const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
    const tanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
    const nama_item = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_item,'')),'%'),'%%');`;
    const no_item = `SET @no_item = IFNULL(CONCAT('%',TRIM(IFNULL(:no_item,'')),'%'),'%%');`;
    const kategori = `SET @kategori = IFNULL(CONCAT('%',TRIM(IFNULL(:kategori,'')),'%'),'%%');`;
    const kelompok = `SET @kelompok = IFNULL(CONCAT('%',TRIM(IFNULL(:kelompok,'')),'%'),'%%');`;
    const kustom4 = `SET @kustom4 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom4,'')),'%'),'%%');`;
    const kustom9 = `SET @kustom9 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom9,'')),'%'),'%%');`;
    const kustom8 = `SET @kustom8 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom8,'')),'%'),'%%');`;
    const kustom7 = `SET @kustom7 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom7,'')),'%'),'%%');`;
    const kustom6 = `SET @kustom6 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom6,'')),'%'),'%%');`;
    const kustom5 = `SET @kustom5 = IFNULL(CONCAT('%',TRIM(IFNULL(:kustom5,'')),'%'),'%%');`;
    const nama_item1 = `SET @nama_item = IF(@no_item<>'%%' AND @nama_item='%%','',@nama_item);`;
    const no_item1 = `SET @no_item = IF(@nama_item<>'%%' AND @no_item='%%','',@no_item);`;
    const kategori1 = `SET @kategori = IF(@kategori<>'%%' AND @kategori='%%','',@kategori);`;
    const kelompok1 = `SET @kelompok = IF(@kelompok<>'%%' AND @kelompok='%%','',@kelompok);`;
    const kustom41 = `SET @kustom4 = IF(@kustom4<>'%%' AND @kustom4='%%','',@kustom4);`;
    const kustom91 = `SET @kustom9 = IF(@kustom9<>'%%' AND @kustom9='%%','',@kustom9);`;
    const kustom81 = `SET @kustom8 = IF(@kustom8<>'%%' AND @kustom8='%%','',@kustom8);`;
    const kustom71 = `SET @kustom7 = IF(@kustom7<>'%%' AND @kustom7='%%','',@kustom7);`;
    const kustom61 = `SET @kustom6 = IF(@kustom6<>'%%' AND @kustom6='%%','',@kustom6);`;
    const kustom51 = `SET @kustom5 = IF(@kustom5<>'%%' AND @kustom5='%%','',@kustom5);`;
    let quPusat = `SELECT no_reff AS no_kontrak,no_item,nama_item AS diskripsi,kode_item,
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
  AND g.jenis<>'I'
  AND a.tgl_lpb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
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
LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak
WHERE mb.kontrak='Y' AND IFNULL(a.no_reff,'')<>'' AND IFNULL(b.no_mbref,'')<>'' 
  AND a.kode_tujuan=mb.kode_gudang 
  AND a.tgl_mb <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)  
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
WHERE a.kontrak='Y' AND IFNULL(b.no_kontrak,'')<>'' 
  AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND a.tgl_mb <= @tanggal
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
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
WHERE p.kontrak='Y' AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND a.tgl_mpb <= @tanggal 
  AND (i.no_item LIKE @no_item OR i.nama_item LIKE @nama_item)
  AND (i.grp LIKE @kategori) AND (i.kustom10 LIKE @kelompok)
  AND (i.kustom4 LIKE @kustom4) AND (i.kustom9 LIKE @kustom9)
  AND (i.kustom8 LIKE @kustom8) AND (i.kustom7 LIKE @kustom7)
  AND (i.kustom6 LIKE @kustom6) AND (i.kustom5 LIKE @kustom5)
GROUP BY p.no_reff,b.kode_item
#ttb in
UNION ALL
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
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# Tabel Temporary
SELECT 
  a.no_kontrak AS no_reff,
  b.no_item,
  b.nama_item,
  a.kode_item,
  0 AS qty_masuk, 
  a.qty AS qty_keluar, 
  a.qty*-1 AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0`;
    if (grp) {
      quPusat = ansiReplaceText(quPusat, '#WHERE#', ' AND ' + `(${grp})`);
    }
    await dbEnt
      .query(tanggal, {
        replacements: {
          tanggal: params.param2 === 'all' ? '' : params.param2,
        },
      })
      .then(() =>
        dbEnt.query(nama_item, {
          replacements: {
            nama_item: params.param4 === 'all' ? '' : params.param4,
          },
        }),
      )
      .then(() =>
        dbEnt.query(no_item, {
          replacements: {
            no_item: params.param3 === 'all' ? '' : params.param3,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kategori, {
          replacements: {
            kategori: '',
          },
        }),
      )
      .then(() =>
        dbEnt.query(kelompok, {
          replacements: {
            kelompok: params.param6 === 'all' ? '' : params.param6,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom4, {
          replacements: {
            kustom4: params.param7 === 'all' ? '' : params.param7,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom9, {
          replacements: {
            kustom9: params.param8 === 'all' ? '' : params.param8,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom8, {
          replacements: {
            kustom8: params.param9 === 'all' ? '' : params.param9,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom7, {
          replacements: {
            kustom7: params.param10 === 'all' ? '' : params.param10,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom6, {
          replacements: {
            kustom6: params.param11 === 'all' ? '' : params.param11,
          },
        }),
      )
      .then(() =>
        dbEnt.query(kustom5, {
          replacements: {
            kustom5: params.param12 === 'all' ? '' : params.param12,
          },
        }),
      )
      .then(() => dbEnt.query(nama_item1))
      .then(() => dbEnt.query(no_item1))
      .then(() => dbEnt.query(kategori1))
      .then(() => dbEnt.query(kelompok1))
      .then(() => dbEnt.query(kustom41))
      .then(() => dbEnt.query(kustom91))
      .then(() => dbEnt.query(kustom81))
      .then(() => dbEnt.query(kustom71))
      .then(() => dbEnt.query(kustom61))
      .then(() => dbEnt.query(kustom51));
    const [rows] = await dbEnt.query(quPusat);
    return rows;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const getUserCabang = async (params) => {
  try {
    const userid = `SET @userid=IFNULL(:userid,"%%");`;
    const query = `
SELECT 
  IF(EXISTS(SELECT kodecabang FROM tb_cabang_user WHERE userid=@userid),1,0)
  AS jml;`;
    await fasdbsConnection.query(userid, {
      replacements: {
        userid: params.param1,
      },
    });
    return fasdbsConnection.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quData = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const query = `SELECT 
  r.nama_relasi AS supplier,a.no_reff AS no_kontrak,
  i.no_item,i.nama_item, i.tebal AS diameter, i.panjang, 
  CAST(udf_berat_item(i.kode_item,-1) AS DECIMAL(18,2)) AS berat,
  ROUND(
  (SUM(b.jumlah_mu)/SUM(b.qty_std))/
  CAST(udf_berat_item(i.kode_item,-1) AS DECIMAL(18,2))
  ,0) AS harga, 
  a.tgl_lpb AS tanggal, DATEDIFF(IFNULL(:tanggal,NOW()),a.tgl_lpb) umur,
  a.kode_supp,IF(IFNULL(s.singkat,'')='',r.nama_relasi,s.singkat) AS nama_supp,
  c.kodegrup
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_sp c ON c.kode_sp=b.kode_sp AND c.id_sp=b.id_sp
#LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_item i ON (i.no_item= :no_item AND /*OR*/ i.nama_item= :nama_item)
LEFT JOIN tb_m_supp s ON s.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
WHERE (a.kontrak='Y' OR a.fdo='P') AND IFNULL(b.kode_fpac,'')=''
   #AND (i.no_item=:no_item OR i.nama_item=:nama_item)
   AND a.no_reff=:no_kontrak
GROUP BY b.kode_item
LIMIT 1`;
    return dbEnt.query(query, {
      replacements: {
        tanggal: params.param1,
        no_item: params.param2,
        nama_item: params.param3,
        no_kontrak: params.param4,
      },
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const HITUNGRATARATA = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const query = `SELECT IFNULL(udf_hpp_pabrik(
        (SELECT kode_item FROM tb_m_item 
        WHERE nama_item= :nama_item LIMIT 1),
        NOW()),0) AS hpp;`;
    return dbEnt.query(query, {
      replacements: {
        nama_item: params.param1,
      },
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const StokGudang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const quPUIDE = `qu_` + ent;
  const coPUIDE = `co_` + ent;
  const vtInternal = [];
  const grpField = params.param5.split(';');
  const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
  const periode = `SET @periode=udf_getperiode(@tanggal);`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  const akhir = `SET @akhir=(SELECT @tanggal);`;
  let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
  selectSql = `
SELECT #a.*,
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
	a.stok_cabang,
	a.stok_bs,
	a.stok_ttb,
	a.stok_transit
      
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
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND ((g.nama_gudang LIKE "%TTB%") OR (g.nama_gudang LIKE "%TRANSIT%"))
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
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "% BS%" 
                  AND a.periode=@periode),0)
                + IFNULL(pb.pbs,0) + IFNULL(psb.psbs,0) + IFNULL(tb.tbs,0) + IFNULL(ps.pss,0)
                + IFNULL(mb.mbs,0) - IFNULL(kb.kbs,0) - IFNULL(mpb.mpbs,0) - IFNULL(mbn.mbns,0) 
                - IFNULL(sj.sjs,0)    
	AS stok_bs,
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TTB%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbb,0) + IFNULL(psb.psbb,0) + IFNULL(tb.tbb,0) + IFNULL(ps.psb,0)
                + IFNULL(mb.mbb,0) - IFNULL(kb.kbb,0) - IFNULL(mpb.mpbb,0) - IFNULL(mbn.mbnb,0) 
                - IFNULL(sj.sjb,0)    
	AS stok_ttb, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TRANSIT%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbt,0) + IFNULL(psb.psbt,0) + IFNULL(tb.tbt,0) + IFNULL(ps.pst,0)
                + IFNULL(mb.mbt,0) - IFNULL(kb.kbt,0) - IFNULL(mpb.mpbt,0) - IFNULL(mbn.mbnt,0) 
                - IFNULL(sj.sjt,0)    
	AS stok_transit 		 
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS pbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pbt,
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS psbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS psbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS psbt,           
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS kbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS kbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS kbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS tbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS tbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS tbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pss,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pst,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mpbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mpbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mpbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbns,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbnb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbnt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS sjs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS sjb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS sjt,        
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a
   WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(`(no_item like "${params.param3}%" or kustom2 like "${params.param3}%" )`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(nama_item like "${params.param4}%" or kustom3 like "${params.param4}%" )`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(${grp})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`kustom10 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom4 = "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom9 = "${params.param8}"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kustom8 = "${params.param9}"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`kustom7 = "${params.param10}"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`kustom6 = "${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`kustom5 = "${params.param12}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY grp,no_item,nama_item`;

  const [newData] = await dbEnt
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
    .then(() => dbEnt.query(selectSql));
  if (newData.length > 0) {
    for (const data of newData) {
      let templateObject = {
        ...data,
        [quPUIDE]: '',
        [coPUIDE]: '',
      };
      templateObject[quPUIDE] = data.stok_internal;
      templateObject.qty_total = data.stok_internal;
      templateObject.tonase_total = data.stok_internal * parseFloat(data.berat);
      templateObject[coPUIDE] = EColorList[0];

      vtInternal.push(templateObject);
    }

    return vtInternal.sort((a, b) => b.tonase_total - a.tonase_total);
  }
};
const StokTTb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const quPUIDE = `qu_` + ent;
  const coPUIDE = `co_` + ent;
  const vtExternal = [];
  const grpField = params.param5.split(';');
  const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
  const periode = `SET @periode=udf_getperiode(@tanggal);`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  const akhir = `SET @akhir=(SELECT @tanggal);`;
  let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
  selectSql = `
SELECT #a.*,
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
	a.stok_cabang,
	a.stok_bs,
	a.stok_ttb,
	a.stok_transit
      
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
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND ((g.nama_gudang LIKE "%TTB%") OR (g.nama_gudang LIKE "%TRANSIT%"))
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
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "% BS%" 
                  AND a.periode=@periode),0)
                + IFNULL(pb.pbs,0) + IFNULL(psb.psbs,0) + IFNULL(tb.tbs,0) + IFNULL(ps.pss,0)
                + IFNULL(mb.mbs,0) - IFNULL(kb.kbs,0) - IFNULL(mpb.mpbs,0) - IFNULL(mbn.mbns,0) 
                - IFNULL(sj.sjs,0)    
	AS stok_bs,
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TTB%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbb,0) + IFNULL(psb.psbb,0) + IFNULL(tb.tbb,0) + IFNULL(ps.psb,0)
                + IFNULL(mb.mbb,0) - IFNULL(kb.kbb,0) - IFNULL(mpb.mpbb,0) - IFNULL(mbn.mbnb,0) 
                - IFNULL(sj.sjb,0)    
	AS stok_ttb, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TRANSIT%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbt,0) + IFNULL(psb.psbt,0) + IFNULL(tb.tbt,0) + IFNULL(ps.pst,0)
                + IFNULL(mb.mbt,0) - IFNULL(kb.kbt,0) - IFNULL(mpb.mpbt,0) - IFNULL(mbn.mbnt,0) 
                - IFNULL(sj.sjt,0)    
	AS stok_transit 		 
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS pbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pbt,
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS psbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS psbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS psbt,           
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS kbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS kbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS kbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS tbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS tbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS tbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pss,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pst,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mpbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mpbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mpbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbns,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbnb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbnt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS sjs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS sjb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS sjt,        
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a 
   WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(`(no_item like "${params.param3}%" or kustom2 like "${params.param3}%" )`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(nama_item like "${params.param4}%" or kustom3 like "${params.param4}%" )`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(${grp})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`kustom10 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom4 = "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom9 = "${params.param8}"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kustom8 = "${params.param9}"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`kustom7 = "${params.param10}"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`kustom6 = "${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`kustom5 = "${params.param12}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY grp,no_item,nama_item`;

  const [newData] = await dbEnt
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
    .then(() => dbEnt.query(selectSql));
  if (newData.length > 0) {
    for (const data of newData) {
      let templateObject = {
        ...data,
        [quPUIDE]: '',
        [coPUIDE]: '',
      };
      templateObject[quPUIDE] = parseFloat(data.stok_internal);
      templateObject.qty_ttb = parseFloat(data.stok_ttb);
      templateObject.tonase_ttb = parseFloat(data.stok_ttb) * parseFloat(data.berat);

      templateObject.qty_transit = parseFloat(data.stok_transit);
      templateObject.tonase_transit = parseFloat(data.stok_transit) * parseFloat(data.berat);

      templateObject.qty_total = parseFloat(data.stok_ekternal);
      templateObject.tonase_total = parseFloat(data.stok_ekternal) * parseFloat(data.berat);

      templateObject[coPUIDE] = EColorList[0];
      vtExternal.push(templateObject);
    }

    return vtExternal.sort((a, b) => b.tonase_total - a.tonase_total);
  }
};
const StokBS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const quPUIDE = `qu_` + ent;
  const coPUIDE = `co_` + ent;
  const vtBS = [];
  const grpField = params.param5.split(';');
  const grp = grpField.map((code) => `grp = "${code}"`).join(' OR ');
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const tanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
  const periode = `SET @periode=udf_getperiode(@tanggal);`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  const akhir = `SET @akhir=(SELECT @tanggal);`;
  let conditions = ['status<>"Non Aktif" and tipe="Persediaan"'];
  selectSql = `
SELECT #a.*,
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
	a.stok_cabang,
	a.stok_bs,
	a.stok_ttb,
	a.stok_transit
      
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
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND ((g.nama_gudang LIKE "%TTB%") OR (g.nama_gudang LIKE "%TRANSIT%"))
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
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "% BS%" 
                  AND a.periode=@periode),0)
                + IFNULL(pb.pbs,0) + IFNULL(psb.psbs,0) + IFNULL(tb.tbs,0) + IFNULL(ps.pss,0)
                + IFNULL(mb.mbs,0) - IFNULL(kb.kbs,0) - IFNULL(mpb.mpbs,0) - IFNULL(mbn.mbns,0) 
                - IFNULL(sj.sjs,0)    
	AS stok_bs,
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TTB%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbb,0) + IFNULL(psb.psbb,0) + IFNULL(tb.tbb,0) + IFNULL(ps.psb,0)
                + IFNULL(mb.mbb,0) - IFNULL(kb.kbb,0) - IFNULL(mpb.mpbb,0) - IFNULL(mbn.mbnb,0) 
                - IFNULL(sj.sjb,0)    
	AS stok_ttb, 
	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' 
		  AND g.nama_gudang LIKE "%TRANSIT%"
                  AND a.periode=@periode),0) 
                + IFNULL(pb.pbt,0) + IFNULL(psb.psbt,0) + IFNULL(tb.tbt,0) + IFNULL(ps.pst,0)
                + IFNULL(mb.mbt,0) - IFNULL(kb.kbt,0) - IFNULL(mpb.mpbt,0) - IFNULL(mbn.mbnt,0) 
                - IFNULL(sj.sjt,0)    
	AS stok_transit 		 
	
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS pbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pbt,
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS psbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS psbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS psbt,           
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS kbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS kbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS kbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS tbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS tbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS tbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS pss,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS psb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS pst,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mpbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mpbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mpbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS mbns,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS mbnb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS mbnt,        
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
        SUM(IF(g.jenis='E' AND (g.nama_gudang LIKE "%TTB%" OR g.nama_gudang LIKE "%TRANSIT%"),IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "% BS%",IFNULL(d.qty_std,0),0))AS sjs,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TTB%",IFNULL(d.qty_std,0),0))AS sjb,
        SUM(IF(g.jenis='E' AND g.nama_gudang LIKE "%TRANSIT%",IFNULL(d.qty_std,0),0))AS sjt,        
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item
) a 
   WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(`(no_item like "${params.param3}%" or kustom2 like "${params.param3}%" )`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(nama_item like "${params.param4}%" or kustom3 like "${params.param4}%" )`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(${grp})`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`kustom10 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom4 = "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom9 = "${params.param8}"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kustom8 = "${params.param9}"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`kustom7 = "${params.param10}"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`kustom6 = "${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`kustom5 = "${params.param12}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY grp,no_item,nama_item`;

  const [newData] = await dbEnt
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
    .then(() => dbEnt.query(selectSql));
  if (newData.length > 0) {
    for (const data of newData) {
      let templateObject = {
        ...data,
        [quPUIDE]: '',
        [coPUIDE]: '',
      };
      templateObject[quPUIDE] = parseFloat(data.stok_internal);

      templateObject.qty_total = parseFloat(data.stok_bs);
      templateObject.tonase_total = parseFloat(data.stok_bs) * parseFloat(data.berat);

      templateObject[coPUIDE] = EColorList[0];
      vtBS.push(templateObject);
    }

    return vtBS.sort((a, b) => b.tonase_total - a.tonase_total);
  }
};
module.exports = {
  StokRekap,
  StokPabrik,
  PendukungPusat,
  quData,
  getUserCabang,
  HITUNGRATARATA,
  StokGudang,
  StokTTb,
  StokBS,
};
