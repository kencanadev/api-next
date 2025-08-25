const { initializeBranchConnections } = require('../../../../config/orm');

const ListPengirimanBarangPabrikDanTonase = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;

  const tahun = `SET @tahun= :tahun;`;
  const bulan = `SET @bulan= :bulan;`;
  const jenis = `SET @jenis= :jenis;`;
  const kodetransit = `SET @kodetransit=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE '%TRANSIT%' LIMIT 1);`;
  const kodelangsung = `SET @kodelangsung=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE '%LANGSUNG%' LIMIT 1);`;
  selectSql = `SELECT bln,
  (CASE
   WHEN bln=1 THEN 'Januari'
   WHEN bln=2 THEN 'Pebruari'
   WHEN bln=3 THEN 'Maret'
   WHEN bln=4 THEN 'April'
   WHEN bln=5 THEN 'Mei'
   WHEN bln=6 THEN 'Juni'
   WHEN bln=7 THEN 'Juli'
   WHEN bln=8 THEN 'Agustus'
   WHEN bln=9 THEN 'September'
   WHEN bln=10 THEN 'Oktober'
   WHEN bln=11 THEN 'Nopember'
   WHEN bln=12 THEN 'Desember'
  END) AS bulan,
  jenis,mobil,ROUND(kg/1000,2) AS tonase,kg 
FROM (
SELECT 'Gudang' AS jenis, MONTH(a.tgl_mb) AS bln,
  COUNT(DISTINCT a.tgl_mb,a.nopol) AS mobil,
  SUM(ROUND(
  CASE WHEN IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0 THEN 
     ROUND((IFNULL(i.tebal,0)-0.1)*(IFNULL(i.tebal,0)-0.1)*0.006165*IFNULL(i.panjang,0),2)        
  ELSE
     IFNULL(i.berat,0)+0.1
  END  
  *IFNULL(b.qty_std,0)              
  ,2)) AS kg  
FROM tb_m_mb a
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE g.jenis="P" AND a.kode_tujuan=@kodetransit 
  AND YEAR(a.tgl_mb)=@tahun AND MONTH(a.tgl_mb)=@bulan AND i.grp LIKE '%besi beton%'
GROUP BY MONTH(a.tgl_mb)  
UNION ALL
SELECT 'Langsungan' AS jenis, MONTH(a.tgl_mb) AS bln,
  COUNT(DISTINCT a.tgl_mb,a.nopol) AS mobil,
  SUM(ROUND(
  CASE WHEN IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0 THEN 
     ROUND((IFNULL(i.tebal,0)-0.1)*(IFNULL(i.tebal,0)-0.1)*0.006165*IFNULL(i.panjang,0),2)        
  ELSE
     IFNULL(i.berat,0)+0.1
  END  
  *IFNULL(b.qty_std,0)              
  ,2)) AS kg  
FROM tb_m_mb a
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE g.jenis="P" AND a.kode_tujuan=@kodelangsung 
  AND YEAR(a.tgl_mb)=@tahun AND MONTH(a.tgl_mb)=@bulan AND i.grp LIKE '%besi beton%'
GROUP BY MONTH(a.tgl_mb)  
) a`;

  selectSql += ` HAVING jenis LIKE @jenis
ORDER BY bln,jenis`;
  return dbEnt
    .query(Collation_Connection)
    .then(() => dbEnt.query(SQL_WARNINGS))
    .then(() =>
      dbEnt.query(tahun, {
        replacements: { tahun: params.param1 },
      }),
    )
    .then(() =>
      dbEnt.query(bulan, {
        replacements: { bulan: params.param2 },
      }),
    )
    .then(() =>
      dbEnt.query(jenis, {
        replacements: { jenis: params.param3 },
      }),
    )
    .then(() => dbEnt.query(kodetransit))
    .then(() => dbEnt.query(kodelangsung))
    .then(() => dbEnt.query(selectSql));
};

const quCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const set1 = `SET @kodegudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE '%CUSTOMER%' LIMIT 1);`;
  const set2 = `SET @mulai="20200201";`;
  let conditions = [];
  selectSql = `SELECT 
  r.nama_relasi,i.no_item,i.nama_item,ROUND(IFNULL(a.qty_std,0),4)-IFNULL(s.jml,0)-ROUND(IFNULL(g.stok,0),4) AS stok,
  b.no_mb,
  DATE(b.tgl_mb) AS tgl_do,
  DATE(m.tgl_fbm) AS tgl_fj,
  DATEDIFF(NOW(),m.tgl_fbm) AS umur,
  a.kode_item, i.satuan   
FROM tb_d_mb a
LEFT JOIN tb_m_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_fbm m ON m.no_mb=a.no_mbref
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_cust c ON c.kode_cust=b.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN (
  SELECT b.no_mb,b.kode_item,ROUND(SUM(b.stok),4) AS jml 
  FROM (
    #OUT MB
    SELECT m.no_mb,d.kode_item,IFNULL(d.qty_std,0) AS stok 
    FROM tb_d_mb d
    LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
    LEFT JOIN tb_m_mb mm ON mm.kode_mb=d.kode_mb
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
      AND mm.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
      #WHERE#
    UNION ALL
    #OUT SJ
    SELECT m.no_mb,d.kode_item,IFNULL(d.qty_std,0) AS stok
    FROM tb_d_sj d
    LEFT JOIN tb_m_sj p ON p.kode_sj=d.kode_sj
    LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
      AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
      #WHERE#
    UNION ALL
    #OUT PS 
    SELECT m.no_mb,d.kode_item,IFNULL(d.qty_std,0)*-1 AS stok
    FROM tb_d_ps d 
    LEFT JOIN tb_m_ps p ON p.kode_ps=d.kode_ps
    LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
      AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
      AND IFNULL(d.qty_std,0)<0
      #WHERE#
  ) b  
  GROUP BY b.no_mb,b.kode_item
  HAVING jml>0
) s ON s.no_mb=b.no_mb AND s.kode_item=a.kode_item
LEFT JOIN tb_d_mb_customer g ON g.no_mb=m.no_mb AND g.kode_item=a.kode_item
WHERE DATE_FORMAT(b.tgl_mb,"%Y%m%d") >= @mulai
  AND b.kode_tujuan=@kodegudang
  AND IFNULL(a.no_mbref,"")<>"" AND `;
  if (params.param2 !== 'all') {
    conditions.push(`(i.no_item like "${params.param2}%" or i.kustom2 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param3}%" or i.kustom3 like "${params.param3}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param10}"`);
  }

  if (params.param11 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param11}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` HAVING stok>0  
ORDER BY nama_relasi,nama_item,umur DESC `;
  return dbEnt
    .query(set1)
    .then(() => dbEnt.query(set2))
    .then(() => dbEnt.query(selectSql));
};
const quTransit = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;

  const kodeitem = `SET @kodeitem = :kodeitem;`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const akhir = `SET @akhir=(SELECT NOW());`;
  const periode = `SET @periode=udf_getperiode(NOW());`;
  const tgl_jual_awal = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const tgl_jual_akhir = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const harisekarang = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal);`;
  const gudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
  let conditions = [];
  selectSql = `SELECT *,
   IF(IFNULL(umur,0)>=IFNULL(hari_kirim,0),
   IFNULL(umur,0)-IFNULL(hari_kirim,0),IFNULL(umur,0) 
   ) AS umur_stok
FROM (
SELECT 
        a.kode_item,
        a.no_item, a.nama_item,
        a.stok_minimal,
	a.stok_utama, 
        a.stok_transit,
        IF(ROUND(a.stok_transit,4)>0,udf_umurstok(a.kode_item,@gudang,@akhir,ROUND(a.stok_transit,4)),0) AS umur,
        a.hari_kirim,
        a.rata                                                 
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom10,i.hari_kirim,IFNULL(rh.hari,0) AS rata,
        	
        CEIL(CEIL(IFNULL(pak.juali,0)/@harisekarang)*
             IFNULL(i.buffer_in,0))+IFNULL(so.tdk_langsung,0) AS stok_minimal,
        
        ROUND(             	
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
	) AS stok_utama, 
	
	ROUND(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND g.kode_gudang=@gudang
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	) AS stok_transit
                     
FROM tb_m_item i
LEFT OUTER JOIN tb_m_supp ms ON ms.kode_supp=i.kode_supp
LEFT OUTER JOIN tb_m_relasi mr ON mr.kode_relasi=ms.kode_relasi

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbe
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item

# Penjualan Aktual 
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale
		FROM tb_d_fj d
		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
         WHERE (DATE(m.tgl_fj) BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) 
         GROUP BY d.kode_item) pak
ON pak.kode_item=i.kode_item

# Order Penjualan Outstanding
LEFT JOIN
(SELECT d.kode_item,IFNULL(SUM(CONVERT(IFNULL(d.qty_sisa,0),DECIMAL(18,4))),0) q,
   SUM(IF(m.cara_kirim='KG' OR m.cara_kirim='AG',IFNULL(d.qty_sisa,0),0)) tdk_langsung,
   SUM(IF(m.cara_kirim='KP' OR m.cara_kirim='AP',IFNULL(d.qty_sisa,0),0)) langsung
 FROM tb_d_so d 
 LEFT JOIN tb_m_so m ON m.kode_so = d.kode_so 
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
 WHERE d.qty_sisa>0 AND m.tgl_so<=@akhir #AND m.approval = 1 
 GROUP BY d.kode_item) so
ON so.kode_item=i.kode_item

# Rata2 Hari Pengiriman
LEFT JOIN
(SELECT d.kode_item,CEIL(AVG(TIMESTAMPDIFF(DAY, m.tgl_mb, f.tgl_fbm))) AS hari
 FROM tb_m_mb m
 LEFT JOIN tb_d_mb d ON d.kode_mb=m.kode_mb
 LEFT JOIN tb_m_fbm f ON f.no_mb=m.no_mb
 WHERE m.jenis_kirim='KG' AND m.kode_tujuan=@gudang
   AND f.kode_fbm IS NOT NULL
   AND TIMESTAMPDIFF(MONTH, m.tgl_mb, CURDATE())<=3
 GROUP BY d.kode_item) rh
ON rh.kode_item=i.kode_item

WHERE i.grp LIKE "%BESI%" AND i.status<>"Non Aktif" AND i.tipe="Persediaan" AND `;
  if (params.param2 !== 'all') {
    conditions.push(`(i.no_item like "${params.param2}%" or i.kustom2 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param3}%" or i.kustom3 like "${params.param3}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param10}"`);
  }

  if (params.param11 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param11}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` HAVING (stok_minimal+stok_utama+stok_transit)<>0
ORDER BY i.nama_item
) a 
) a`;
  return dbEnt
    .query(Collation_Connection)
    .then(() => dbEnt.query(SQL_WARNINGS))
    .then(() =>
      dbEnt.query(kodeitem, {
        replacements: {
          kodeitem: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(periode))
    .then(() => dbEnt.query(tgl_jual_awal))
    .then(() => dbEnt.query(tgl_jual_akhir))
    .then(() => dbEnt.query(harisekarang))
    .then(() => dbEnt.query(gudang))
    .then(() => dbEnt.query(selectSql));
};
const quTTB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;

  const kodeitem = `SET @kodeitem = :kodeitem;`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const akhir = `SET @akhir=(SELECT NOW());`;
  const periode = `SET @periode=udf_getperiode(NOW());`;
  const tgl_jual_awal = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const tgl_jual_akhir = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const harisekarang = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal);`;
  const gudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TTB%" LIMIT 1);`;
  let conditions = [];
  selectSql = `
SELECT *,
   IF(IFNULL(umur,0)>=IFNULL(hari_kirim,0),
   IFNULL(umur,0)-IFNULL(hari_kirim,0),IFNULL(umur,0) 
   ) AS umur_stok
FROM (
SELECT 
        a.kode_item,
        a.no_item, a.nama_item,a.satuan,
        a.stok_minimal,
	a.stok_utama, 
        a.stok_transit,
        IF(ROUND(a.stok_transit,4)>0,udf_umurstok(a.kode_item,@gudang,@akhir,ROUND(a.stok_transit,4)),0) AS umur,
        a.hari_kirim,
        a.rata                                                 
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.satuan,i.grp,i.kustom10,i.hari_kirim,IFNULL(rh.hari,0) AS rata,
        	
        CEIL(CEIL(IFNULL(pak.juali,0)/@harisekarang)*
             IFNULL(i.buffer_in,0))+IFNULL(so.tdk_langsung,0) AS stok_minimal,
        
        ROUND(             	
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
	) AS stok_utama, 
	
	ROUND(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND g.kode_gudang=@gudang
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	) AS stok_transit
                     
FROM tb_m_item i
LEFT OUTER JOIN tb_m_supp ms ON ms.kode_supp=i.kode_supp
LEFT OUTER JOIN tb_m_relasi mr ON mr.kode_relasi=ms.kode_relasi

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbe
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND g.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item

# Penjualan Aktual 
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale
		FROM tb_d_fj d
		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
         WHERE (DATE(m.tgl_fj) BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) 
         GROUP BY d.kode_item) pak
ON pak.kode_item=i.kode_item

# Order Penjualan Outstanding
LEFT JOIN
(SELECT d.kode_item,IFNULL(SUM(CONVERT(IFNULL(d.qty_sisa,0),DECIMAL(18,4))),0) q,
   SUM(IF(m.cara_kirim='KG' OR m.cara_kirim='AG',IFNULL(d.qty_sisa,0),0)) tdk_langsung,
   SUM(IF(m.cara_kirim='KP' OR m.cara_kirim='AP',IFNULL(d.qty_sisa,0),0)) langsung
 FROM tb_d_so d 
 LEFT JOIN tb_m_so m ON m.kode_so = d.kode_so 
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
 WHERE d.qty_sisa>0 AND m.tgl_so<=@akhir #AND m.approval = 1 
 GROUP BY d.kode_item) so
ON so.kode_item=i.kode_item

# Rata2 Hari Pengiriman
LEFT JOIN
(SELECT d.kode_item,CEIL(AVG(TIMESTAMPDIFF(DAY, m.tgl_mb, f.tgl_fbm))) AS hari
 FROM tb_m_mb m
 LEFT JOIN tb_d_mb d ON d.kode_mb=m.kode_mb
 LEFT JOIN tb_m_fbm f ON f.no_mb=m.no_mb
 WHERE m.jenis_kirim='KG' AND m.kode_tujuan=@gudang
   AND f.kode_fbm IS NOT NULL
   AND TIMESTAMPDIFF(MONTH, m.tgl_mb, CURDATE())<=3
 GROUP BY d.kode_item) rh
ON rh.kode_item=i.kode_item

WHERE TRUE AND
  `;
  if (params.param2 !== 'all') {
    conditions.push(`(i.no_item like "${params.param2}%" or i.kustom2 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param3}%" or i.kustom3 like "${params.param3}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param6}"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param10}"`);
  }

  if (params.param11 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param11}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` HAVING (stok_minimal+stok_utama+stok_transit)<>0
ORDER BY i.nama_item
) a 
) a`;
  return dbEnt
    .query(Collation_Connection)
    .then(() => dbEnt.query(SQL_WARNINGS))
    .then(() =>
      dbEnt.query(kodeitem, {
        replacements: {
          kodeitem: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(periode))
    .then(() => dbEnt.query(tgl_jual_awal))
    .then(() => dbEnt.query(tgl_jual_akhir))
    .then(() => dbEnt.query(harisekarang))
    .then(() => dbEnt.query(gudang))
    .then(() => dbEnt.query(selectSql));
};
const quKPI = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const tahun = `SET @tahun = :tahun;`;
  const bulan = `SET @bulan = :bulan;`;
  const tgl_awal = `SET @tgl_awal=DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `;
  const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const harikerja = `SET @harikerja=IFNULL((SELECT COUNT(DISTINCT tgl_ikat) FROM tb_kpi_rencek WHERE hitung<>'Y' AND tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir),1);`;

  let conditions = [];
  selectSql = `# KPI hasil rencek bulanan ==========================================
SELECT *,
IFNULL((
SELECT AVG(ROUND(udf_getkpi_rencek(ROUND(tonase/personil,2),menit),3)) AS kpi
FROM
(
SELECT 
   m.no_mb,m.tgl_mb,m.nopol,i.nama_item,
   a.tgl_ikat,a.jam_awal AS jam_mulai,a.jam_akhir AS jam_selesai,
   FLOOR(TIME_TO_SEC(TIMEDIFF(a.jam_akhir,a.jam_awal))/60)-
   IF(a.jam_awal>=TIME('13:00:00') OR a.jam_akhir<=TIME('12:00:00'),0,60) AS menit,   
   #ROUND(AVG(a.berat),2) AS tonase,b.personil 
   ROUND(a.berat,2) AS tonase,b.personil 
FROM tb_kpi_rencek a
LEFT JOIN tb_m_mb m ON m.kode_mb=a.kode_dokumen
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN 
(
  SELECT tgl_ikat,COUNT(DISTINCT nip) AS personil 
  FROM tb_kpi_rencek
  WHERE hitung<>'Y' AND tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
  GROUP BY tgl_ikat
) b ON b.tgl_ikat=a.tgl_ikat
WHERE a.id_data=1 AND a.hitung<>'Y' AND a.tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
#GROUP BY a.kode_dokumen,a.tgl_ikat,a.jam_awal,a.jam_akhir,a.kode_item
ORDER BY tgl_ikat,jam_awal
) a
),0) AS kpi
  
FROM
(
SELECT @harikerja AS hari_kerja,
       ROUND(SUM(tonase)/@harikerja,4) AS tonase,
       ROUND(SUM(jumlah)/@harikerja,4) AS jumlah,
       ROUND(AVG(personil)) AS personil
FROM
(       
SELECT 
  YEAR(a.tgl_ikat) AS tahun,MONTH(a.tgl_ikat) AS bulan, a.tgl_ikat,
  a.tonase,b.personil,ROUND(a.tonase/b.personil) AS jumlah
FROM 
(
  SELECT tgl_ikat,SUM(berat) AS tonase
  FROM (
    #SELECT tgl_ikat,AVG(berat) AS berat
    #FROM tb_kpi_rencek
    #WHERE hitung<>'Y' AND tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
    #GROUP BY kode_dokumen,id_dokumen,tgl_ikat,jam_awal,jam_akhir,kode_item
    SELECT tgl_ikat,berat
    FROM tb_kpi_rencek
    WHERE id_data=1 AND hitung<>'Y' AND tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
  ) a
  GROUP BY tgl_ikat
) a
LEFT JOIN 
(
  SELECT tgl_ikat,COUNT(DISTINCT nip) AS personil 
  FROM tb_kpi_rencek
  WHERE hitung<>'Y' AND tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
  GROUP BY tgl_ikat
) b ON b.tgl_ikat=a.tgl_ikat
) a
) a
  `;
  return dbEnt
    .query(tahun, {
      replacements: {
        tahun: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(bulan, {
        replacements: {
          bulan: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(tgl_awal))
    .then(() => dbEnt.query(tgl_akhir))
    .then(() => dbEnt.query(harikerja))
    .then(() => dbEnt.query(selectSql));
};
const quInOut = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const tahun = `SET @tahun = :tahun;`;
  const bulan = `SET @bulan = :bulan;`;
  const tgl_awal = `SET @tgl_awal=DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `;
  const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const harikerja = `SET @harikerja=IF(@tahun=YEAR(CURDATE()) AND @bulan=MONTH(CURDATE()), udf_harikerja(CURDATE(),@tgl_awal), udf_harikerja(@tgl_akhir,@tgl_awal));`;
  let conditions = [];
  selectSql = `SELECT 
  SUM(IF(dok='Rencek',tonase,0)) AS rencek,
  SUM(IF(dok='In',tonase,0)) AS masuk, 
  IFNULL(ROUND(SUM(IF(dok='Rencek',tonase,0))/SUM(IF(dok='In',tonase,0))*100),0) AS persen_masuk,
  SUM(IF(dok='Out',tonase,0)) AS keluar,
  IFNULL(ROUND(SUM(IF(dok='Rencek',tonase,0))/SUM(IF(dok='Out',tonase,0))*100),0) AS persen_keluar
FROM
(
# Hasil rencek bulanan per hari ==========================================
SELECT 'Rencek' AS dok, ROUND(SUM(tonase)/@harikerja,4) AS tonase
FROM
(       
SELECT a.tgl_ikat, a.tonase
FROM 
(
  SELECT tgl_ikat,SUM(berat) AS tonase 
  FROM (
    SELECT tgl_ikat,AVG(berat) AS berat 
    FROM tb_kpi_rencek
    WHERE tgl_ikat BETWEEN @tgl_awal AND @tgl_akhir
    GROUP BY kode_dokumen,id_dokumen,tgl_ikat,jam_awal,jam_akhir,kode_item
  ) a
  GROUP BY tgl_ikat
) a
) a
UNION ALL
# Barang dari DO Ekspedisi - Kirim Gudang bulanan per hari ===============================
SELECT 'In' AS dok, ROUND(SUM(tonase)/@harikerja,4) AS tonase
FROM
(
SELECT DATE(m.tgl_mb) AS tgl_ikat,
  SUM(  
  CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
    (IFNULL(i.tebal,0)-0.1)*(IFNULL(i.tebal,0)-0.1)*0.006165*IFNULL(i.panjang,0),
    IFNULL(i.berat,0))
  AS DECIMAL(16,2))*d.qty_std) AS tonase
FROM tb_d_mb d
LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb   
LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
WHERE m.ekspedisi="Y" 
  AND m.jenis_kirim="KG" 
  AND m.tgl_mb BETWEEN @tgl_awal AND @tgl_akhir
  #AND NOT (m.no_mb IN (SELECT no_mb FROM tb_m_fbm)) 
  AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang=d.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")
  AND IFNULL(i.kustom7,"")="BESI"
GROUP BY DATE(m.tgl_mb)  
) a
UNION ALL
# Barang dari Surat Jalan bulanan per hari ===============================
SELECT 'Out' AS dok, ROUND(SUM(tonase)/@harikerja,4) AS tonase
FROM
(
SELECT DATE(m.tgl_sj) AS tgl_ikat,
  SUM(  
  CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
    (IFNULL(i.tebal,0)-0.1)*(IFNULL(i.tebal,0)-0.1)*0.006165*IFNULL(i.panjang,0),
    IFNULL(i.berat,0))
  AS DECIMAL(16,2))*d.qty_std) AS tonase
FROM tb_d_sj d
LEFT JOIN tb_m_sj m ON m.kode_sj = d.kode_sj   
LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
LEFT JOIN tb_m_so so ON so.kode_so=d.kode_so
WHERE (so.cara_kirim="KG" OR so.cara_kirim='AG') 
  AND m.tgl_sj BETWEEN @tgl_awal AND @tgl_akhir
  AND IFNULL(i.kustom7,"")="BESI"
GROUP BY DATE(m.tgl_sj)  
) a
) a
`;
  return dbEnt
    .query(tahun, {
      replacements: {
        tahun: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(bulan, {
        replacements: {
          bulan: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(tgl_awal))
    .then(() => dbEnt.query(tgl_akhir))
    .then(() => dbEnt.query(harikerja))
    .then(() => dbEnt.query(selectSql));
};

module.exports = {
  ListPengirimanBarangPabrikDanTonase,
  quTransit,
  quCustomer,
  quTTB,
  quKPI,
  quInOut,
};
