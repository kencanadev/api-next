const { initializeBranchConnections } = require('../../../../../config/orm');
const { incDay, POS, ansiReplaceText } = require('../../../../../lib');
const { getSp_GenerateUcode } = require('../../../global');
const quJHSO = () => {
  return {
    quData: `SELECT a.*,
  i.no_item,i.nama_item,
  IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS klasifikasi,
  LEFT(a.kode_opname,2) AS dok_opname,
  IF(a.applevel="9","Koreksi",
   IF(a.applevel="4","Disetujui",
   IF(a.applevel="8","Sudah dikoreksi",
    IF(a.applevel="0","Baru",CONCAT("Level ",a.applevel))
  ))) AS status_app,
  IF(EXISTS(SELECT kode_dokumen FROM tb_timbang WHERE hitung="Y" AND kode_dokumen=a.kode_opname),"Y","N") AS timbang
FROM tb_opname a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item`,
    quBesi: `SELECT DISTINCTROW a.*,(@id:=@id+1) AS id
FROM (
SELECT 
  a.kode_item, a.no_item, a.nama_item, 
  a.grp AS kategori, a.kustom10 AS kelompok, a.kustom7 AS klasifikasi, 
  a.stok_utama, 
  a.stok_ttb, 
  a.stok_transit, 
  a.po, 
  a.jual,
  a.jualtahun, 
  a.belitahun,  
  'N' simpan,
  'N' generate,
  'N' tanda         
FROM (
SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom10,
       IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS kustom7,
        
        CAST(	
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
	AS DECIMAL(18,4)) AS  stok_utama, 
	
	CAST(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS DECIMAL(18,4)) AS stok_ttb, 	

       ROUND(
        CAST(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0
                AND a.periode=@periode),0)
                + IFNULL(pb.pbet,0) + IFNULL(psb.psbet,0) + IFNULL(tb.tbet,0) + IFNULL(ps.pset,0)
                + IFNULL(mb.mbet,0) - IFNULL(kb.kbet,0) - IFNULL(mpb.mpbet,0) - IFNULL(mbn.mbnet,0) 
                - IFNULL(sj.sjet,0)              
	AS DECIMAL(18,4))
        ) 
	AS stok_transit,  

	IFNULL(sp.pesan,0) AS po,
	IFNULL(fj.jual,0) AS jual,
	IFNULL(jual.qty,0) AS jualtahun,
	IFNULL(beli.qty,0) AS belitahun
	
FROM tb_m_item i

LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pbet        
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) pb ON pb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS psbe, 
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS psbet         
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) psb ON psb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS kbet        
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item
) kb ON kb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS tbet        
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) tb ON tb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pset        
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) ps ON ps.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mpbet        
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mpb ON mpb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbet        
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mb ON mb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbnet        
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mbn ON mbn.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS sjet        
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) sj ON sj.kode_item=i.kode_item

# Penjualan 30 Hari kerja kebelakang 
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS jual
 FROM tb_d_fj d
 LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
 LEFT JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
 WHERE (DATE(m.tgl_fj) BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) AND (s.internal<>'Y')
 GROUP BY d.kode_item
) fj ON fj.kode_item=i.kode_item

# Penjualan dari FJ setahun kebelakang
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS qty
 FROM tb_d_fj d
 LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
 LEFT JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
 WHERE (DATE(m.tgl_fj) BETWEEN @awaltahun AND @akhirtahun) AND (s.internal<>'Y')
 GROUP BY d.kode_item
) jual ON jual.kode_item=i.kode_item

# Pembelian dari PB setahun kebelakang
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS qty
 FROM tb_d_lpb d
 LEFT JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
 WHERE (DATE(m.tgl_lpb) BETWEEN @awaltahun AND @akhirtahun) 
 GROUP BY d.kode_item
) beli ON beli.kode_item=i.kode_item

# Order Pembelian Outstanding
LEFT JOIN (
 SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_sp d       
 LEFT JOIN tb_m_sp m ON m.kode_sp=d.kode_sp       
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item  
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.kirim_langsung<>"Y" AND m.tgl_sp<=@akhir       
 GROUP BY d.kode_item
) sp ON sp.kode_item=i.kode_item

WHERE (i.tipe="Persediaan") 
  AND (IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI")="BESI")
) a 
WHERE (stok_utama+stok_ttb+stok_transit>0) OR (jualtahun+belitahun>0)
ORDER BY stok_utama,jual DESC,klasifikasi,nama_item
) a ORDER BY jual DESC,IF(stok_utama=0,9999999999,stok_utama),klasifikasi,nama_item`,
    quNonBesi: `SELECT DISTINCTROW a.*,(@id:=@id+1) AS id
FROM (
SELECT 
  a.kode_item, a.no_item, a.nama_item, 
  a.grp AS kategori, a.kustom10 AS kelompok, a.kustom7 AS klasifikasi, 
  a.stok_utama, 
  a.stok_ttb, 
  a.stok_transit,
  a.po, 
  a.jual,
  a.jualtahun, 
  a.belitahun,   
  'N' simpan,
  'N' generate,
  'N' tanda          
FROM (
SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom10,
       IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS kustom7,
        
        CAST(	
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
	AS DECIMAL(18,4)) AS  stok_utama, 
	
	CAST(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0
                AND a.periode=@periode),0)
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)    
	AS DECIMAL(18,4)) AS stok_ttb, 

       ROUND(
        CAST(
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0
                AND a.periode=@periode),0)
                + IFNULL(pb.pbet,0) + IFNULL(psb.psbet,0) + IFNULL(tb.tbet,0) + IFNULL(ps.pset,0)
                + IFNULL(mb.mbet,0) - IFNULL(kb.kbet,0) - IFNULL(mpb.mpbet,0) - IFNULL(mbn.mbnet,0) 
                - IFNULL(sj.sjet,0)              
	AS DECIMAL(18,4))
        ) 
	AS stok_transit,			

	IFNULL(sp.pesan,0) AS po,
	IFNULL(fj.jual,0) AS jual,
	IFNULL(jual.qty,0) AS jualtahun,
	IFNULL(beli.qty,0) AS belitahun	

FROM tb_m_item i

LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pbet        
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) pb ON pb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS psbe, 
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS psbet         
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) psb ON psb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS kbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS kbet        
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item
) kb ON kb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS tbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS tbet        
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) tb ON tb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pse,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS pset        
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) ps ON ps.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mpbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mpbet        
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mpb ON mpb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbe,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbet        
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mb ON mb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbne,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS mbnet        
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mbn ON mbn.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
        SUM(IF(g.jenis='E' AND POSITION('TTB' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS sje,
        SUM(IF(g.jenis='E' AND POSITION('TRANSIT' IN g.nama_gudang)>0,IFNULL(d.qty_std,0),0))AS sjet        
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) sj ON sj.kode_item=i.kode_item

# Penjualan 30 Hari kerja kebelakang 
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS jual
 FROM tb_d_fj d
 LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
 LEFT JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
 WHERE (DATE(m.tgl_fj) BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) AND (s.internal<>'Y')
 GROUP BY d.kode_item
) fj ON fj.kode_item=i.kode_item

# Penjualan dari FJ setahun kebelakang
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS qty
 FROM tb_d_fj d
 LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
 LEFT JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
 LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
 WHERE (DATE(m.tgl_fj) BETWEEN @awaltahun AND @akhirtahun) AND (s.internal<>'Y')
 GROUP BY d.kode_item
) jual ON jual.kode_item=i.kode_item

# Pembelian dari PB setahun kebelakang
LEFT JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS qty
 FROM tb_d_lpb d
 LEFT JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
 #LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
 WHERE (DATE(m.tgl_lpb) BETWEEN @awaltahun AND @akhirtahun) 
 GROUP BY d.kode_item
) beli ON beli.kode_item=i.kode_item

# Order Pembelian Outstanding
LEFT JOIN (
 SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_sp d       
 LEFT JOIN tb_m_sp m ON m.kode_sp=d.kode_sp       
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item  
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.kirim_langsung<>"Y" AND m.tgl_sp<=@akhir       
 GROUP BY d.kode_item
) sp ON sp.kode_item=i.kode_item

WHERE (i.tipe="Persediaan") 
  AND (IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI")<>"BESI")
) a 
WHERE (stok_utama+stok_ttb+stok_transit>0) OR (jualtahun+belitahun>0)
ORDER BY stok_utama,jual DESC,klasifikasi,nama_item
) a`,
    quList1: `SELECT MAX(tgl_generate) AS tg,IFNULL(MAX(tgl_opname),DATE( :tgl )) AS tgl FROM tb_opname WHERE LEFT(kode_opname,2)= :pJenis`,
    quCekGenBesi: `SELECT a.*, i.no_item,i.nama_item, IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS klasifikasi, LEFT(a.kode_opname,2) AS dok_opname, IF(a.applevel="9","Koreksi", IF(a.applevel="4","Disetujui", IF(a.applevel="0","Baru",CONCAT("Level ",a.applevel)) )) AS status_app, IF(EXISTS(SELECT kode_dokumen FROM tb_timbang WHERE hitung="Y" AND kode_dokumen=a.kode_opname),"Y","N") AS timbang FROM tb_opname a LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
    WHERE
    a.tgl_opname BETWEEN (NOW() - INTERVAL 1 MONTH) AND NOW() AND a.kode_item = :kodeItem ORDER BY a.tgl_opname ; `,
    quDelete: `DELETE FROM tb_opname WHERE kode_opname = ?`,
    quMaster: `UPDATE tb_opname SET tgl_generate = ?, tgl_opname = ?, kode_item = ?, jenis = ?, hasil = ?, jml_berat = ?, jml_qty = ?, jml_utuh = ?, jml_patah = ?, jml_rusak = ?, jml_panjang = ?, tgl_sistem = ?, jml_sistem = ?, ket_sistem = ?, jml_ttb = ?, ket_ttb = ?, user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, user_app3 = ?, tgl_app3 = ?, user_app4 = ?, tgl_app4 = ?, applevel = ?, komplit = ?, team = ?, catatan = ?, nota = ?, userid = ?, tgl_update = ?, jam_mulai = ?, jam_selesai = ?, jenis_mb = ?, jenis_ps = ?, jenis_sesuai = ?, alasan_koreksi = ?, temp_status = ? WHERE kode_opname = ? `,
    quDetail: `INSERT INTO tb_opname_detail (kode_opname, id_opname, tgl_hitung, jam_awal, jam_akhir, kode_gudang, kode_item, berat, qty, panjang, kondisi, keterangan, filetimbang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    quDetailDelete: `DELETE FROM tb_opname_detail WHERE kode_opname = ?`,
    quSimpanOpnate: `INSERT INTO tb_opname (kode_opname, tgl_generate, tgl_opname, kode_item, jenis, hasil, jml_berat, jml_qty, jml_utuh, jml_patah, jml_rusak, jml_panjang, tgl_sistem, jml_sistem, ket_sistem, jml_ttb, ket_ttb, user_app1, tgl_app1, user_app2, tgl_app2, user_app3, tgl_app3, user_app4, tgl_app4, applevel, komplit, team, catatan, nota, userid, tgl_update, jam_mulai, jam_selesai, jenis_mb, jenis_ps, jenis_sesuai) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    quTimbang: `SELECT d.kode_dokumen AS kode_opname,d.id_dokumen AS id_opname, d.tgl_timbang AS tgl_hitung, TIME(d.tgl_timbang) AS jam_awal, TIME(d.tgl_timbang) AS jam_akhir, d.kode_gudang, d.kode_item,berat, d.kuantitas AS qty, d.panjang,d.kondisi,d.keterangan, NULL AS filetimbang, g.nama_gudang,g.jenis AS jenis_gudang, 'N' AS tombol1, d.tgl_timbang AS tgl_sistem FROM tb_timbang d LEFT JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang WHERE d.hitung="Y" AND d.kode_dokumen=:kode_opname ORDER BY d.tgl_timbang`,
    quMasterSelect: `SELECT a.*, i.no_item,i.nama_item,CONCAT(i.no_item,'  ',i.nama_item) AS barang, i.satuan,i.kode_akun_persediaan, IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS klasifikasi, LEFT(a.kode_opname,2) AS dok_opname, IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI",i.berat, ROUND((IFNULL(i.tebal,0)-0.1)*(IFNULL(i.tebal,0)-0.1) * 0.006165 * IFNULL(i.panjang,0), 2) ) AS berat_item FROM tb_opname a LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item WHERE a.kode_opname = :kode_opname`,
    quDetailSelect: `SELECT d.*,g.nama_gudang,g.jenis AS jenis_gudang, IF(IFNULL(d.filetimbang,'')='','N','Y') AS tombol1, ADDTIME(d.tgl_hitung,TIME(d.jam_awal)) AS tgl_sistem FROM tb_opname_detail d LEFT JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang WHERE d.kode_opname= :kode_opname ORDER BY d.tgl_hitung,d.jam_awal`,
    quPSSelect: `SELECT d.*, g.nama_gudang FROM tb_opname_mutasi d LEFT JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang WHERE d.dokumen="PS" AND d.kode_opname= :kode_opname ORDER BY d.id_opname`,
    quMBSelect: `SELECT d.*, g.nama_gudang AS nama_asal, h.nama_gudang AS nama_tujuan FROM tb_opname_mutasi d LEFT JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang LEFT JOIN tb_m_gudang h ON h.kode_gudang=d.kode_tujuan WHERE d.dokumen="MB" AND d.kode_opname= :kode_opname ORDER BY d.id_opname `,
    quDMExport: `SELECT kode_gudang,nama_gudang,jenis AS jenis_gudang from tb_m_gudang ORDER BY nama_gudang`,
    quStokJHSO: `SELECT i.kode_item,i.no_item,i.nama_item,
        	      
        ROUND(             	
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item #AND g.jenis='I'		
                AND a.periode=@periode #GUDANG#
                ),0) 
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)  
	, 2) AS stok_utama
                     
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi
        SUM(IFNULL(d.qty_std,0))AS pbi
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi
        SUM(IFNULL(d.qty_std,0))AS psbi
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi
        SUM(IFNULL(d.qty_std,0))AS kbi
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) #GUDANG#		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi
        SUM(IFNULL(d.qty_std,0))AS tbi
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi
        SUM(IFNULL(d.qty_std,0))AS psi
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi
        SUM(IFNULL(d.qty_std,0))AS mpbi
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi
        SUM(IFNULL(d.qty_std,0))AS mbi
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni
        SUM(IFNULL(d.qty_std,0))AS mbni
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        #SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji
        SUM(IFNULL(d.qty_std,0))AS sji
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) #GUDANG#
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item

WHERE i.kode_item=@kodeitem
ORDER BY i.nama_item`,
    quMasterUpdate: `UPDATE tb_opname SET tgl_generate = ?, tgl_opname = ?, kode_item = ?, jenis = ?, hasil = ?, jml_berat = ?, jml_qty = ?, jml_utuh = ?, jml_patah = ?, jml_rusak = ?, jml_panjang = ?, tgl_sistem = ?, jml_sistem = ?, ket_sistem = ?, jml_ttb = ?, ket_ttb = ?, user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, user_app3 = ?, tgl_app3 = ?, user_app4 = ?, tgl_app4 = ?, applevel = ?, komplit = ?, team = ?, catatan = ?, nota = ?, userid = ?, tgl_update = ?, jam_mulai = ?, jam_selesai = ?, jenis_mb = ?, jenis_ps = ?, jenis_sesuai = ?, alasan_koreksi = ?, temp_status = ? WHERE kode_opname = ?`,
    quDDetailDelete: `DELETE FROM tb_opname_detail WHERE kode_opname = :kode_opname`,
    quDDetailSimpan: `INSERT INTO tb_opname_detail (kode_opname, id_opname, tgl_hitung, jam_awal, jam_akhir, kode_gudang, kode_item, berat, qty, panjang, kondisi, keterangan, filetimbang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    quMBDelete: `DELETE FROM tb_opname_mutasi WHERE kode_opname = :kode_opname AND dokumen = :dokumen`,
    quMBSimpan: `INSERT INTO tb_opname_mutasi (kode_opname, id_opname, dokumen, kode_gudang, kode_tujuan, kode_item, qty, kode_ref, no_ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    quPSDelete: `DELETE FROM tb_opname_mutasi WHERE kode_opname = :kode_opname AND dokumen = :dokumen`,
    quPSSimpan: `INSERT INTO tb_opname_mutasi (kode_opname, id_opname, dokumen, kode_gudang, kode_tujuan, kode_item, qty, kode_ref, no_ref, alasanMin, alasanPlus, keterangan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    quDDetailSelect: `SELECT d.*, g.nama_gudang AS nama_asal, h.nama_gudang AS nama_tujuan FROM tb_opname_mutasi d LEFT JOIN tb_m_gudang g ON g.kode_gudang = d.kode_gudang LEFT JOIN tb_m_gudang h ON h.kode_gudang = d.kode_tujuan WHERE d.kode_opname = :kode_opname ORDER BY d.dokumen, d.id_opname;`,
  };
};
function getOrderSQL(pJenis) {
  console.log('pJenis :', pJenis);
  let orderSQL = '';
  let FGNum;
  let i;

  if (pJenis === 'BESI') {
    // Random antara 1 sampai 6
    i = Math.floor(Math.random() * 6) + 1;
    while (FGNum === i) {
      i = Math.floor(Math.random() * 6) + 1;
    }
    FGNum = i;

    switch (FGNum) {
      case 1:
        orderSQL = ' ORDER BY IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi, nama_item';
        break;
      case 2:
        orderSQL = ' ORDER BY jual DESC, IF(stok_utama=0,9999999999,stok_utama), klasifikasi, nama_item';
        break;
      case 3:
        orderSQL = ' ORDER BY no_item, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 4:
        orderSQL = ' ORDER BY no_item DESC, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 5:
        orderSQL = ' ORDER BY nama_item, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 6:
        orderSQL = ' ORDER BY nama_item DESC, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      default:
        break;
    }
  } else {
    // Random antara 1 sampai 8
    i = Math.floor(Math.random() * 8) + 1;
    while (FGNum === i) {
      i = Math.floor(Math.random() * 8) + 1;
    }
    FGNum = i;

    switch (FGNum) {
      case 1:
        orderSQL = ' ORDER BY IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi, nama_item';
        break;
      case 2:
        orderSQL = ' ORDER BY jual DESC, IF(stok_utama=0,9999999999,stok_utama), klasifikasi, nama_item';
        break;
      case 3:
        orderSQL = ' ORDER BY no_item, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 4:
        orderSQL = ' ORDER BY no_item DESC, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 5:
        orderSQL = ' ORDER BY nama_item, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 6:
        orderSQL = ' ORDER BY nama_item DESC, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 7:
        orderSQL = ' ORDER BY kategori, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      case 8:
        orderSQL = ' ORDER BY kategori DESC, IF(stok_utama=0,9999999999,stok_utama), jual DESC, klasifikasi';
        break;
      default:
        break;
    }
  }

  return orderSQL;
}
const ListJadwalDanHasilStokOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = quJHSO().quData + '\n' + ' WHERE ';
  let conditions = [];
  if (params.param1 !== 'all') {
    conditions.push(`(a.tgl_opname between "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`"${params.param2} 23:59:59")`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`(i.nama_item LIKE  '${params.param3}%')`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(i.grp LIKE  '${params.param4}%')`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`(i.kustom10 LIKE  '${params.param5}')`);
  }

  if (params.param6 !== 'all') {
    const approval = params.param6.split(';');
    const approveField = approval.map((code) => `(a.jenis LIKE "%${code}%")`).join(' OR ');
    conditions.push(`(${approveField})`);
  } else {
    conditions.push(`(a.jenis is null)`);
  }
  if (params.param7 == 0) {
    conditions.push(`(a.hasil = "Y")`);
  } else if (params.param7 == 1) {
    conditions.push(`EXISTS(SELECT b.hasil FROM tb_opname b 
      WHERE b.tgl_opname=a.tgl_opname AND b.hasil="N" AND LEFT(b.kode_opname,2)=LEFT(a.kode_opname,2))`);
  }
  if (params.param8 !== 'all') {
    const level = params.param8.split(';');
    const levelField = level.map((code) => `(a.applevel = "${code}")`).join(' OR ');
    conditions.push(`(${levelField})`);
  } else {
    conditions.push(`(a.applevel = '8')`);
  }
  if (params.param9 !== 'all') {
    const jenis = params.param9.split(';');
    jenis.map((code) => {
      if (code === 'MB') {
        conditions.push(`(a.jenis_mb = "Y" )`);
      } else if (code === 'PS') {
        conditions.push(`(a.jenis_ps = "Y" )`);
      } else {
        conditions.push(`(a.jenis_mb <> "Y" and jenis_ps <> "Y" )`);
      }
    });
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  console.log(conditions);
  selectSql += ` \n ORDER BY a.tgl_opname`;
  return dbEnt.query(selectSql);
};
const GenerateJadwalStokOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let dtOpname;
  const pJenis = params.param1 === 'BESI' ? 'OB' : 'ON';
  const [dataList] = await dbEnt.query(quJHSO().quList1, { replacements: { pJenis, tgl: params.param2 } });
  if (dataList.length > 0) {
    if (dataList[0].tg === null) {
      dtOpname = incDay(dataList[0].tg, 4);
    } else {
      dtOpname = incDay(dataList[0].tg, 7);
    }
  }
  const [resultGenerate] = await prepareListItemGenerate(ent, params);
  
  return {data: resultGenerate, dtOpname};
};
const quCekGenBesi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quJHSO().quCekGenBesi, {
    replacements: {
      kodeItem: params.param1,
    },
  });
};
const prepareListItemGenerate = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const tanggal = `SET @tanggal=DATE( :tanggal);`;
  const periode = `SET @periode=udf_getperiode(@tanggal);`;
  const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
  const akhir = `SET @akhir=@tanggal;`;
  const awaltahun = `SET @awaltahun=DATE(ADDDATE(@akhir, INTERVAL -1 YEAR));`;
  const akhirtahun = `SET @akhirtahun=(ADDDATE(ADDDATE(ADDDATE(ADDDATE(@akhir, INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const tgl_jual_awal = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const tgl_jual_akhir = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const hari = `SET @hari=60;`;
  const id = `SET @id=0;`;
  const orderSQL = getOrderSQL(params.param1);
  return dbEnt
    .query(Collation_Connection)
    .then(() => dbEnt.query(SQL_WARNINGS))
    .then(() => dbEnt.query(tanggal, { replacements: { tanggal: params.param2 } }))
    .then(() => dbEnt.query(periode))
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(awaltahun))
    .then(() => dbEnt.query(akhirtahun))
    .then(() => dbEnt.query(tgl_jual_awal))
    .then(() => dbEnt.query(tgl_jual_akhir))
    .then(() => dbEnt.query(hari))
    .then(() => dbEnt.query(id))
    .then(() => dbEnt.query(params.param1 === 'Besi' ? quJHSO().quBesi : quJHSO().quNonBesi + ' ' + orderSQL));
};

const JadwalStokOpnameDelete = async (body, dbEnt, t) => {
  try {
    const valueDelete = [body.kode_opname];
    await dbEnt.query(quJHSO().quDelete, {
      replacements: valueDelete,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const HasilJadwalStokOpnameSimpan = async (body, dbEnt, t) => {
  try {
    // await dbEnt.query(quJHSO().quDelete, {
    //   replacements: [body.kode_opname],
    //   transaction: t,
    // });

    const valueMaster = [
      body.tgl_generate,
      body.tgl_opname,
      body.kode_item,
      body.jenis,
      body.hasil,
      body.jml_berat,
      body.jml_qty,
      body.jml_utuh,
      body.jml_patah,
      body.jml_rusak,
      body.jml_panjang,
      body.tgl_sistem,
      body.jml_sistem,
      body.ket_sistem,
      body.jml_ttb,
      body.ket_ttb,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.user_app3,
      body.tgl_app3,
      body.user_app4,
      body.tgl_app4,
      body.applevel,
      body.komplit,
      body.team,
      body.catatan,
      body.nota,
      body.userid,
      body.tgl_update,
      body.jam_mulai,
      body.jam_selesai,
      body.jenis_mb,
      body.jenis_ps,
      body.jenis_sesuai,
      body.alasan_koreksi,
      body.temp_status,
      body.kode_opname,
    ];
    await dbEnt.query(quJHSO().quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    await dbEnt.query(quJHSO().quDetailDelete, {
      replacements: [body.kode_opname],
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDetail = [
        body.kode_opname,
        detail.id_opname,
        detail.tgl_hitung,
        detail.jam_awal,
        detail.jam_akhir,
        detail.kode_gudang,
        detail.kode_item,
        detail.berat,
        detail.qty,
        detail.panjang,
        detail.kondisi,
        detail.keterangan,
        detail.filetimbang,
      ];
      await dbEnt.query(quJHSO().quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
    await dbEnt.query(`UPDATE tb_opname SET jam_mulai=NULL,jam_selesai=NULL WHERE DATE(jam_mulai)="1899-12-30"`, {
      transaction: t,
    });

    return { ...body };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const SimpanGenerateHasilJadwalStokOpname = async (body, dbEnt, t) => {
  try {
    const [pUcode] = await getSp_GenerateUcode(body.entitas, body.dok_opname);
    const valueMaster = [
      pUcode[0]['@pUcode'],
      body.tgl_generate,
      body.tgl_opname,
      body.kode_item,
      body.jenis,
      body.hasil,
      body.jml_berat,
      body.jml_qty,
      body.jml_utuh,
      body.jml_patah,
      body.jml_rusak,
      body.jml_panjang,
      body.tgl_sistem,
      body.jml_sistem,
      body.ket_sistem,
      body.jml_ttb,
      body.ket_ttb,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.user_app3,
      body.tgl_app3,
      body.user_app4,
      body.tgl_app4,
      body.applevel,
      body.komplit,
      body.team,
      body.catatan,
      body.nota,
      body.userid,
      body.tgl_update,
      body.jam_mulai,
      body.jam_selesai,
      body.jenis_mb,
      body.jenis_ps,
      body.jenis_sesuai,
    ];
    await dbEnt.query(quJHSO().quSimpanOpnate, {
      replacements: valueMaster,
      transaction: t,
    });
    return {
      kode_dokumen: pUcode[0]['@pUcode'],
      // ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const ListTimbangStokOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(quJHSO().quTimbang, {
    replacements: {
      kode_opname: params.param1,
    },
  });
};

const MasterDetailHasilStokOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const [master] = await dbEnt.query(quJHSO().quMasterSelect, {
    replacements: {
      kode_opname: params.param1,
    },
  });
  const [detail] = await dbEnt.query(quJHSO().quDetailSelect, {
    replacements: {
      kode_opname: params.param1,
    },
  });
  const [mb] = await dbEnt.query(quJHSO().quMBSelect, {
    replacements: {
      kode_opname: params.param1,
    },
  });
  const [ps] = await dbEnt.query(quJHSO().quPSSelect, {
    replacements: {
      kode_opname: params.param1,
    },
  });
  let masterData = master[0] || [];
  const edTotal9 = detail.reduce((acc, curr) => parseFloat(acc) + parseFloat(curr.panjang), 0) || 0;
  const edTotal10 = parseFloat(((edTotal9 || 0) / 12).toFixed(2)) || 0;
  masterData.edTotal9 = edTotal9;
  masterData.edTotal10 = edTotal10;
  const data = {
    master: masterData,
    detail: detail,
    mb: mb,
    ps: ps,
  };
  return data;
};

const buHitungGUClick = async (body, dbEnt) => {
  try {
    const vtGudang = [];
    let STOCK = 0;
    if (body.Tag === 'GU') {
      if (body.Tag === 'GU') {
        body.detail.forEach((detail) => {
          if (detail.jenis_gudang === 'I') {
            const exist = vtGudang.some((gudang) => gudang.nama_gudang === detail.nama_gudang);
            if (!exist) {
              vtGudang.push({
                nama_gudang: detail.nama_gudang,
                stok: 0,
              });
            }
          }
        });
      } else {
        body.detail.forEach((detail) => {
          if (detail.jenis_gudang === 'E' && POS('TTB', detail.nama_gudang) > 0) {
            const exist = vtGudang.some((gudang) => gudang.nama_gudang === detail.nama_gudang);
            if (!exist) {
              vtGudang.push({
                nama_gudang: detail.nama_gudang,
                stok: 0,
              });
            }
          }
        });
      }
    } else {
      const [DMExport] = await dbEnt.query(quJHSO().quDMExport);
      DMExport.forEach((detail) => {
        if (detail.jenis_gudang === 'E' && POS('TTB', detail.nama_gudang) > 0) {
          const exist = vtGudang.some((gudang) => gudang.nama_gudang === detail.nama_gudang);
          if (!exist) {
            vtGudang.push({
              nama_gudang: detail.nama_gudang,
              stok: 0,
            });
          }
        }
      });
    }
    let str = '';
    vtGudang.forEach((gudang) => {
      str += `g.nama_gudang="${gudang.nama_gudang}" or `;
    });
    if (str !== '') {
      str = ' AND (' + str.slice(0, -3) + ')';
    }

    if (str !== '') {
      const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
      const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
      const tanggal = `SET @tanggal= :tanggal;`;
      const kodeitem = `SET @kodeitem= :kode_item;`;
      const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
               FROM tb_periode WHERE periode=udf_getperiode(@tanggal));`;
      const akhir = `SET @akhir=@tanggal;`;
      const periode = `SET @periode=udf_getperiode(@tanggal);`;
      const queryStok = ansiReplaceText(quJHSO().quStokJHSO, '#GUDANG#', str);
      const [resultStok] = await dbEnt
        .query(Collation_Connection)
        .then(() => dbEnt.query(SQL_WARNINGS))
        .then(() => dbEnt.query(tanggal, { replacements: { tanggal: body.tgl_awal } }))
        .then(() => dbEnt.query(kodeitem, { replacements: { kode_item: body.kode_item } }))
        .then(() => dbEnt.query(awal))
        .then(() => dbEnt.query(akhir))
        .then(() => dbEnt.query(periode))
        .then(() =>
          dbEnt.query(queryStok, {
            replacements: { awal: body.tgl_opname + ' ' + body.jam_akhir, kode_item: body.kode_item },
          }),
        );
      console.log('resultStok', resultStok);
      STOCK = resultStok[0].stok_utama;
    } else {
      STOCK = 0;
    }

    return {
      stok: STOCK,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ApprovalHasilJadwalStokOpname = async (body, dbEnt, t) => {
  try {
    const valueMaster = [
      body.tgl_generate,
      body.tgl_opname,
      body.kode_item,
      body.jenis,
      body.hasil,
      body.jml_berat,
      body.jml_qty,
      body.jml_utuh,
      body.jml_patah,
      body.jml_rusak,
      body.jml_panjang,
      body.tgl_sistem,
      body.jml_sistem,
      body.ket_sistem,
      body.jml_ttb,
      body.ket_ttb,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.user_app3,
      body.tgl_app3,
      body.user_app4,
      body.tgl_app4,
      body.applevel,
      body.komplit,
      body.team,
      body.catatan,
      body.nota,
      body.userid,
      body.tgl_update,
      body.jam_mulai,
      body.jam_selesai,
      body.jenis_mb,
      body.jenis_ps,
      body.jenis_sesuai,
      body.alasan_koreksi,
      body.temp_status,
      body.kode_opname,
    ];

    await dbEnt.query(quJHSO().quMasterUpdate, {
      replacements: valueMaster,
      transaction: t,
    });
    await dbEnt.query(quJHSO().quDDetailDelete, {
      replacements: {
        kode_opname: body.kode_opname,
      },
      transaction: t,
    });
    if (body.detail.length > 0) {
      for (const detail of body.detail) {
        const valueDetail = [
          body.kode_opname,
          detail.id_opname,
          detail.tgl_hitung,
          detail.jam_awal,
          detail.jam_akhir,
          detail.kode_gudang,
          detail.kode_item,
          detail.berat,
          detail.qty,
          detail.panjang,
          detail.kondisi,
          detail.keterangan,
          detail.filetimbang,
        ];
        await dbEnt.query(quJHSO().quDDetailSimpan, {
          replacements: valueDetail,
          transaction: t,
        });
      }
    }
    if (body.mb.length > 0) {
      await dbEnt.query(quJHSO().quMBDelete, {
        replacements: { kode_opname: body.kode_opname, dokumen: 'MB' },
        transaction: t,
      });
      for (const mb of body.mb) {
        const valueMB = [
          body.kode_opname,
          mb.id_opname,
          mb.dokumen,
          mb.kode_gudang,
          mb.kode_tujuan,
          mb.kode_item,
          mb.qty,
          mb.kode_ref,
          mb.no_ref,
        ];
        await dbEnt.query(quJHSO().quMBSimpan, {
          replacements: valueMB,
          transaction: t,
        });
      }
    }
    if (body.ps.length > 0) {
      await dbEnt.query(quJHSO().quPSDelete, {
        replacements: { kode_opname: body.kode_opname, dokumen: 'PS' },
        transaction: t,
      });
      for (const ps of body.ps) {
        const valuePS = [
          body.kode_opname,
          ps.id_opname,
          ps.dokumen,
          ps.kode_gudang,
          ps.kode_tujuan,
          ps.kode_item,
          ps.qty,
          ps.kode_ref,
          ps.no_ref,
          ps.alasanMin,
          ps.alasanPlus,
          ps.keterangan,
        ];
        await dbEnt.query(quJHSO().quPSSimpan, {
          replacements: valuePS,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const DetailHasilStokOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quJHSO().quDDetailSelect, {
    replacements: {
      kode_opname: params.param1,
    },
  });
};
module.exports = {
  ListJadwalDanHasilStokOpname,
  GenerateJadwalStokOpname,
  quCekGenBesi,
  JadwalStokOpnameDelete,
  HasilJadwalStokOpnameSimpan,
  SimpanGenerateHasilJadwalStokOpname,
  ListTimbangStokOpname,
  MasterDetailHasilStokOpname,
  buHitungGUClick,
  ApprovalHasilJadwalStokOpname,
  DetailHasilStokOpname,
};
