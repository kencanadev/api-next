const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const ListPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT *
FROM 
( 
(
-- reminder PP
SELECT a.kode_pp AS kode_dokumen, 1 AS id, 'Permintaan Pembelian' AS dokumen,
       a.no_pp AS no_dok, a.tgl_pp AS tgl, NULL AS tgl_berlaku, NULL AS tgl_kirim,
       NULL AS kode_supp, b.no_dept AS no_supp, b.nama_dept AS nama_supp,
       NULL AS nama_termin, NULL AS berat, NULL AS kirim_langsung,
       NULL AS status_kirim,NULL AS no_sjpabrik, NULL AS tgl_sjpabrik, NULL AS tgl_sjfax,
       a.status, 
       CAST(CASE a.approval
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'C' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) status_app,
     IF(IFNULL(e.btl,0)>0 AND approval<>'N','Dibatalkan','') AS status_batal,
     TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_pp)) * -1 AS od,
     NULL AS customer, NULL AS nota, NULL AS kode_fpb, NULL AS no_fpb, NULL AS kode_entitas,"N" AS preview        
FROM tb_m_pp a
     LEFT OUTER JOIN tb_m_dept b ON b.kode_dept=a.kode_dept
     LEFT OUTER JOIN
      (SELECT kode_pp,SUM(qty_batal) btl FROM tb_d_pp GROUP BY kode_pp) e ON e.kode_pp=a.kode_pp       
WHERE IFNULL(a.approval,'')<>'N' AND a.status<>'Tertutup'
)
UNION ALL 
(
SELECT a.kode_sp AS kode_dokumen, 2 AS id, 'Order Pembelian' AS dokumen,
       a.no_sp AS no_dok, a.tgl_sp AS tgl, a.tgl_berlaku,a.tgl_kirim,
       a.kode_supp, b.no_supp, c.nama_relasi AS nama_supp,
       d.nama_termin, a.total_berat AS berat, a.kirim_langsung,
       a.status_kirim, a.no_sjpabrik, a.tgl_sjpabrik, a.tgl_sjfax,
       a.status,
       CAST(CASE a.approval
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'C' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) status_app,
     IF(IFNULL(e.btl,0)>0 AND approval<>'N','Dibatalkan','') AS status_batal,
     TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_kirim)) * -1 AS od,
     IF(a.kirim_langsung='Y',CAST(f.customer AS CHAR(80)), NULL) AS customer,
   /*  CAST(
      (SELECT DISTINCT CONCAT(rr.nama_relasi,' [',ss.no_so,']')
       FROM tb_d_sp dd
       LEFT JOIN tb_m_sp mm ON mm.kode_sp=dd.kode_sp
       LEFT JOIN tb_m_so ss ON ss.kode_so=dd.kode_so
       LEFT JOIN tb_m_cust cc ON cc.kode_cust=ss.kode_cust
       LEFT JOIN tb_m_relasi rr ON rr.kode_relasi=cc.kode_relasi
       WHERE mm.kode_sp=a.kode_sp
       LIMIT 1) AS CHAR(80)), NULL) AS customer, */
       a.nota, g.kode_fpb, g.no_fpb, g.kode_entitas,
       IF((SELECT COUNT(id_dokumen) FROM tb_images WHERE kode_dokumen=a.kode_sp)>0,"Y","N") AS preview         
FROM tb_m_sp a
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
LEFT JOIN
  (SELECT kode_sp,SUM(qty_batal) btl FROM tb_d_sp GROUP BY kode_sp) e ON e.kode_sp=a.kode_sp
LEFT JOIN
  (SELECT DISTINCT a.kode_sp,CONCAT(d.nama_relasi,' [',b.no_so,']') AS customer
   FROM tb_d_sp a
   LEFT JOIN tb_m_so b ON b.kode_so=a.kode_so
   LEFT JOIN tb_m_cust c ON c.kode_cust=b.kode_cust
   LEFT JOIN tb_m_relasi d ON d.kode_relasi=c.kode_relasi
   WHERE IFNULL(a.kode_so,"")<>"" 
   ORDER BY a.kode_sp) f ON f.kode_sp=a.kode_sp   
LEFT JOIN
  (SELECT DISTINCT a.kode_sp,a.kode_fpb,b.no_fpb,b.kode_entitas
   FROM tb_d_sp a
   LEFT JOIN tb_m_fpb b ON b.kode_fpb=a.kode_fpb 
   WHERE IFNULL(a.kode_fpb,"")<>"" 
   ORDER BY a.kode_sp) g ON g.kode_sp=a.kode_sp             
WHERE IFNULL(a.approval,'')<>'N' AND a.status<>'Tertutup'
 # AND ( NOW()>=a.tgl_kirim OR a.approval IS NULL ) 
)
) a
ORDER BY id,tgl,no_dok   `;
  return dbEnt.query(selectSql);
};

const AnalisaStokPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const grp = params.param5.split(';');
  const whrGRP = grp.map((code) => `(a.grp = "${code}")`).join(' OR ');

  let conditions = [];
  const set1 = `SET Collation_Connection='latin1_general_ci'`;
  const set2 = `SET SQL_WARNINGS=0;`;

  const set3 = `SET @rating = :rating;`;
  const set4 = `SET @cabang = :cabang;`;

  const set5 = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
           FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const set6 = `SET @akhir=(SELECT NOW());`;
  const set7 = `SET @awalku=ADDDATE(ADDDATE(DATE(LAST_DAY(@akhir)), INTERVAL -1 MONTH), INTERVAL 1 DAY);`;
  const set8 = `SET @awal1=ADDDATE(DATE(@awalku), INTERVAL -1 MONTH); `;
  const set9 = `SET @akhir1=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -1 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
  const set10 = `SET @awal2=ADDDATE(DATE(@awalku), INTERVAL -2 MONTH); `;
  const set11 = `SET @akhir2=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -2 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
  const set12 = `SET @awal3=ADDDATE(DATE(@awalku), INTERVAL -3 MONTH); `;
  const set13 = `SET @akhir3=DATE_ADD(ADDDATE(ADDDATE(ADDDATE(DATE(@awalku), INTERVAL -3 MONTH), INTERVAL 1 MONTH), INTERVAL -1 DAY), INTERVAL '23:59:59' HOUR_SECOND);`;
  const set14 = `SET @harikerja=udf_harikerja(@akhir1, @awal3);`;
  const set15 = `SET @periode=udf_getperiode(NOW());`;

  const set16 = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const set17 = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const set18 = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal);`;

  const set19 = `SET @tahun=YEAR(@akhir);`;
  const set20 = `SET @bulan=MONTH(@akhir);`;
  const set21 = `SET @retur='Y';`;
  selectSql = `
        SELECT #a.*,
        a.kode_item, a.no_item, a.nama_item, a.grp, a.kustom2, a.kustom3, a.kustom4,
        a.kustom5, a.kustom6, a.kustom7, a.kustom8, a.kustom9, a.kustom10,
        a.satuan, a.berat, a.tipe, a.status, a.reorder, a.keterangan,
        a.rating, a.estimasipo, 
        a.jual_tinggi,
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
        a.qty_target,  #Target Penjuaan
        a.qty_real,    #Realisasi Penjualan
	a.hari, a.cabang,
	a.buffer_in, a.buffer_out,a.buffer_pab,
        a.minimal, a.minimal_out, a.minimal_pab,	
	a.bufmax_in, a.bufmax_out,a.bufmax_pab,
        a.maksimal, a.maksimal_out, a.maksimal_pab,	        
        a.kode_supp, a.no_supp, a.nama_supp, 
        a.userid, a.tgl_update,

   IF(IFNULL(a.buffer_in,0)>0 OR IFNULL(a.buffer_pab,0)>0,
   IF(IFNULL(a.stok_internal,0)>=(IFNULL(a.minimal,0)+IFNULL(a.minimal_pab,0)),2,
   IF((
      IFNULL(a.stok_internal,0)<IFNULL(a.minimal,0) OR
#      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<IFNULL(a.minimal_pab,0) OR
      IFNULL(a.stok_pabrik,0)<IFNULL(a.minimal_pab,0) OR

      IFNULL(a.stok_internal,0)<(IFNULL(a.rata_sekarang_in,0)*IFNULL(a.buffer_in,0)) OR
#      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<(IFNULL(a.rata_sekarang_pab,0)*IFNULL(a.buffer_pab,0)) 
      IFNULL(a.stok_pabrik,0)<(IFNULL(a.rata_sekarang_pab,0)*IFNULL(a.buffer_pab,0)) 
      ) ,0,
   IF((
      IFNULL(a.stok_internal,0)<IFNULL(a.minimal,0) OR
#      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<IFNULL(a.minimal_pab,0) OR
      IFNULL(a.stok_pabrik,0)<IFNULL(a.minimal_pab,0) OR

      IFNULL(a.stok_internal,0)<(IFNULL(a.rata_sekarang_in,0)*(IFNULL(a.buffer_in,0)+4)) OR
#      (IFNULL(a.stok_internal,0)+IFNULL(a.stok_ekternal,0))<(IFNULL(a.rata_sekarang_pab,0)*IFNULL(a.buffer_pab,0)) 
      IFNULL(a.stok_pabrik,0)<(IFNULL(a.rata_sekarang_pab,0)*(IFNULL(a.buffer_pab,0)+4)) 
      ) ,1,2)        
      ))
   ,2) AS remind,
 
#      AND a.rating>=@rating,0,1) AS remind,      
         
   CAST(NULL AS CHAR(50)) AS kontrak, 
   CAST(NULL AS DATETIME) AS tgl_kontrak          
         
#      udf_tglkontrak(a.kode_item,
#                     IFNULL(a.stok_pabrik,0)-IFNULL(a.minimal,0),                
#                     IFNULL(a.rata_sekarang_in,0)+IFNULL(a.rata_sekarang_out,0)+IF(@cabang='Y',IFNULL(a.rata_sekarang_cab,0),0),                       
#                     IFNULL(a.buffer_pab,0),
#                     IFNULL(a.reorder,0)
#                     ) AS kontrak,

#      udf_tglkontrak_pabrik(a.kode_item,
#                     IFNULL(a.stok_pabrik,0)-IFNULL(a.minimal,0),               
#                     IFNULL(a.rata_sekarang_in,0)+IFNULL(a.rata_sekarang_out,0)+IF(@cabang='Y',IFNULL(a.rata_sekarang_cab,0),0),
#                     IFNULL(a.buffer_pab,0),
#                     IFNULL(a.reorder,0),                     
#                     IFNULL(a.estimasipo,0)
#                     ) AS tgl_kontrak   
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,i.grp,i.kustom2,i.kustom3,i.kustom4,
        i.kustom5, i.kustom6, i.kustom7, i.kustom8, i.kustom9, i.kustom10,
        i.satuan,udf_berat_item(i.kode_item,0) AS berat,i.tipe,i.status,i.reorder,CAST(i.keterangan AS CHAR(255)) AS keterangan,
        i.rating, IF(IFNULL(i.estimasipo,0)=0,50,IFNULL(i.estimasipo,0)) AS estimasipo, 

        IFNULL(pt.qty,0) AS jual_tinggi,
        IFNULL(i.stokstd_in,0) AS stokstd_in, 
        IFNULL(i.stokstd_pab,0) AS stokstd_pab,
        
#        ROUND(IFNULL(ROUND((SELECT
#		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
#		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
#		FROM tb_stok a 
#		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
#		WHERE a.kode_item=i.kode_item AND g.jenis='P'		
#                AND a.periode=@periode),2),0) 
#                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
#                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
#                - IFNULL(sj.sjp,0)    
#	,2) AS stok_pabrik, 

        ROUND(
               IFNULL((
               SELECT SUM( IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4)) ) FROM ( 
                SELECT a.kode_gudang,a.kode_item, 
                  ROUND(
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0) 
                  ,2) AS stok
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE g.jenis='P' AND a.periode=@periode
                GROUP BY a.kode_gudang,a.kode_item
                ) a
                WHERE a.kode_item=i.kode_item)
                ,0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	,2) AS stok_pabrik,
	
#	ROUND(IFNULL(ROUND((SELECT
#		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
#		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
#		FROM tb_stok a 
#		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
#		WHERE a.kode_item=i.kode_item AND g.jenis='I'		
#                AND a.periode=@periode),2),0) 
#                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
#                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
#                - IFNULL(sj.sji,0)    
#	,2) AS stok_internal, 

	ROUND(
               IFNULL((
               SELECT SUM( IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4)) ) FROM ( 
                SELECT a.kode_gudang,a.kode_item, 
                  ROUND(
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0) 
                  ,2) AS stok
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE g.jenis='I' AND a.periode=@periode
                GROUP BY a.kode_gudang,a.kode_item
                ) a
                WHERE a.kode_item=i.kode_item)
                ,0)  
                + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                - IFNULL(sj.sji,0)    
	,2) AS stok_internal,
	
#	ROUND(IFNULL(ROUND((SELECT
#		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
#		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
#		FROM tb_stok a 
#		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
#		WHERE a.kode_item=i.kode_item AND g.jenis='E'
#               AND a.periode=@periode),2),0) 
#                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
#                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
#                - IFNULL(sj.sje,0)   
#	,2) AS stok_ekternal, 	

	ROUND(
               IFNULL((
               SELECT SUM( IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4)) ) FROM ( 
                SELECT a.kode_gudang,a.kode_item, 
                  ROUND(
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0) 
                  ,2) AS stok
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE g.jenis='E' AND a.periode=@periode
                GROUP BY a.kode_gudang,a.kode_item
                ) a
                WHERE a.kode_item=i.kode_item)
                ,0)                
                + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                - IFNULL(sj.sje,0)   
	,2) AS stok_ekternal, 
		
#	ROUND(IFNULL(ROUND((SELECT
#		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
#		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
#		FROM tb_stok a 
#		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
#		WHERE a.kode_item=i.kode_item AND g.jenis='C'
#                AND a.periode=@periode),2),0)
#                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
#                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
#                - IFNULL(sj.sjc,0)    
#	,2) AS stok_cabang, 

	ROUND(
               IFNULL((
               SELECT SUM( IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4)) ) FROM ( 
                SELECT a.kode_gudang,a.kode_item, 
                  ROUND(
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0) 
                  ,2) AS stok
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE g.jenis='C' AND a.periode=@periode
                GROUP BY a.kode_gudang,a.kode_item
                ) a
                WHERE a.kode_item=i.kode_item)
                ,0) 
                + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                - IFNULL(sj.sjc,0)    
	,2) AS stok_cabang, 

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
             IFNULL(i.bufmax_in,0))+IFNULL(so.tdk_langsung,0) AS maksimal,
         
#         i.maksimal_out,
        CEIL((CEIL(IFNULL(pak.juale,0)/@harisekarang)+IF(@cabang='Y',CEIL(IFNULL(pak.jualc,0)/@harisekarang),0))*
             IFNULL(i.bufmax_out,0)) AS maksimal_out,
             
#         i.maksimal_pab,    
        CEIL((CEIL(IFNULL(pak.juali,0)/@harisekarang)+CEIL(IFNULL(pak.juale,0)/@harisekarang))*
             IFNULL(i.bufmax_pab,0))+IFNULL(so.langsung,0) AS maksimal_pab,

        IFNULL(tr.qty_target,0) AS qty_target,IFNULL(tr.qty_real,0) AS qty_real,	
	
        i.kode_supp, ms.no_supp, mr.nama_relasi AS nama_supp,
        i.userid, i.tgl_update 
FROM tb_m_item i
LEFT JOIN tb_m_supp ms ON ms.kode_supp=i.kode_supp
LEFT JOIN tb_m_relasi mr ON mr.kode_relasi=ms.kode_relasi

# Stok Aktual
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS pbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS pbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS pbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) pb ON pb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS psbi,   
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS psbe,   
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS psbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) psb ON psb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS kbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS kbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS kbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY d.kode_item
) kb ON kb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS tbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS tbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS tbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) tb ON tb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS psi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS pse,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS psc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) ps ON ps.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS mpbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS mpbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS mpbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mpb ON mpb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS mbi,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS mbe,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS mbc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mb ON mb.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS mbni,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS mbne,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS mbnc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) mbn ON mbn.kode_item=i.kode_item
LEFT JOIN
(SELECT d.kode_item,
        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0)) AS sji,
        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0)) AS sje,
        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0)) AS sjc,
        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0)) AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY d.kode_item
) sj ON sj.kode_item=i.kode_item

# Penjualan 3 bulan
#LEFT JOIN
#(SELECT d.kode_item,
#        SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
#        SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale,
#        SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS jualc,
#        SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS jualp
#		FROM tb_d_fj d
#		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
#		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
#		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
#         WHERE (DATE(m.tgl_fj) BETWEEN @awal3 AND @akhir1) 
#         GROUP BY d.kode_item
#) ptiga ON ptiga.kode_item=i.kode_item

# Penjualan tahun lalu 
#LEFT JOIN
#(SELECT d.kode_item,
#       SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS juali,
#       SUM(IF(g.jenis='E',IFNULL(d.qty_std,0),0))AS juale,
#       SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS jualc
#		FROM tb_d_fj d
#		LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
#		LEFT OUTER JOIN tb_m_sj j ON j.kode_sj = d.kode_sj
#		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=j.kode_gudang
#         WHERE YEAR(m.tgl_fj)=YEAR(@akhir1)-1 AND MONTH(m.tgl_fj)=MONTH(@akhir1)+1 
#         GROUP BY d.kode_item
#) ptl ON ptl.kode_item=i.kode_item

# Penjualan Aktual 
LEFT JOIN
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
#WHERE (DATE(m.tgl_fj) BETWEEN @awalku AND NOW()) 
 WHERE (DATE(m.tgl_fj) BETWEEN @tgl_jual_awal AND @tgl_jual_akhir) AND (s.internal<>'Y')
 GROUP BY d.kode_item
) pak ON pak.kode_item=i.kode_item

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
 GROUP BY d.kode_item
) so ON so.kode_item=i.kode_item

# Permintaan Pembelian Outstanding
LEFT JOIN
(SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_pp d
 LEFT JOIN tb_m_pp m ON m.kode_pp = d.kode_pp
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.tgl_pp<=@akhir       
 GROUP BY d.kode_item
) pp ON pp.kode_item=i.kode_item

# Order Pembelian Outstanding
LEFT JOIN (
 SELECT d.kode_item,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS pesan
 FROM tb_d_sp d       
 LEFT JOIN tb_m_sp m ON m.kode_sp=d.kode_sp       
 LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item  
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.kirim_langsung<>"Y" AND m.tgl_sp<=@akhir       
 GROUP BY d.kode_item
) sp ON sp.kode_item=i.kode_item

# Penjualan per hari tertinggi
LEFT JOIN (
  SELECT kode_item,MAX(qty) AS qty FROM ( 
    SELECT i.kode_item,
           CEIL(SUM(IFNULL(d.qty_std,0))) AS qty, 
           COUNT(DISTINCT DATE(m.tgl_fj)) AS  transaksi,
           ROUND(CEIL(SUM(IFNULL(d.qty_std,0))) / 
           COUNT(DISTINCT DATE(m.tgl_fj))) AS jumlah           
    FROM tb_d_fj d 
    LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
    LEFT JOIN tb_m_kategori k ON k.kategori=i.grp 
    WHERE YEAR(m.tgl_fj) BETWEEN YEAR(@akhir)-2 AND YEAR(@akhir) 
    GROUP BY DATE(m.tgl_fj),i.kode_item
  ) a 
  GROUP BY kode_item
) pt ON pt.kode_item=i.kode_item

# Target dan Realisasi Tahun dan Bulan Aktual
LEFT JOIN (
SELECT a.kode_item,i.no_item,i.nama_item,
  CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
       IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))
  AS DECIMAL(16,2)) AS berat, 
  SUM(IF(a.jenis="T",a.qty,0)) AS qty_target,
  SUM(IF(a.jenis="T",a.berat,0)) AS berat_target,
  SUM(IF(a.jenis="T",a.nilai,0)) AS nilai_target,
  SUM(IF(a.jenis="R",a.qty,0)) AS qty_real,
  SUM(IF(a.jenis="R",a.berat,0)) AS berat_real,
  SUM(IF(a.jenis="R",a.nilai,0)) AS nilai_real
FROM (
# Target Penjualan  ====================================================
SELECT 
  "T" AS jenis,b.kode_item,d.kode_sales,c.kode_cust, 
  SUM(IFNULL(b.qty,0))*(IFNULL(c.qty,1)/IFNULL(f.qty,1)) AS qty,
  SUM(IFNULL(b.qty,0))*(IFNULL(c.qty,1)/IFNULL(f.qty,1))*IFNULL(t.berat,0) AS berat,
  (SUM(IFNULL(b.qty,0))*(IFNULL(c.qty,1)/IFNULL(f.qty,1))) *
  (CASE
    WHEN d.bulan="1" THEN IFNULL(m.harga_b1,0)
    WHEN d.bulan="2" THEN IFNULL(m.harga_b2,0)
    WHEN d.bulan="3" THEN IFNULL(m.harga_b3,0)
    WHEN d.bulan="4" THEN IFNULL(m.harga_b4,0)
    WHEN d.bulan="5" THEN IFNULL(m.harga_b5,0)
    WHEN d.bulan="6" THEN IFNULL(m.harga_b6,0)
    WHEN d.bulan="7" THEN IFNULL(m.harga_b7,0)
    WHEN d.bulan="8" THEN IFNULL(m.harga_b8,0)
    WHEN d.bulan="9" THEN IFNULL(m.harga_b9,0)
    WHEN d.bulan="10" THEN IFNULL(m.harga_b10,0)
    WHEN d.bulan="11" THEN IFNULL(m.harga_b11,0)
    WHEN d.bulan="12" THEN IFNULL(m.harga_b12,0)
  END) AS nilai
FROM tb_m_targetglobal m
LEFT JOIN tb_m_targetdetail d ON d.tahun=m.tahun AND d.grp_item=m.grp_item AND d.kel_item=m.kel_item
LEFT JOIN tb_d_targetbarang b ON b.kode_tgtdetail_sale=d.kode_tgtdetail_sale 
LEFT JOIN tb_d_targetdetail c ON c.kode_tgtdetail_sale=d.kode_tgtdetail_sale
LEFT JOIN (
  SELECT a.kode_tgtdetail_sale,COUNT(a.kode_tgtdetail_sale) AS jml,SUM(a.qty) AS qty
  FROM tb_d_targetdetail a
  LEFT JOIN tb_m_targetdetail b ON b.kode_tgtdetail_sale=a.kode_tgtdetail_sale
  WHERE b.tahun=@tahun AND b.bulan=@bulan 
  GROUP BY kode_tgtdetail_sale) f ON f.kode_tgtdetail_sale=d.kode_tgtdetail_sale
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_targetjual t ON t.tahun=m.tahun AND t.kategori=m.grp_item AND t.kelompok=m.kel_item
WHERE m.tahun=@tahun AND d.bulan=@bulan AND b.kode_item IS NOT NULL
GROUP BY d.kode_sales,b.kode_item,c.kode_cust
UNION ALL
# Realisasi Penjualan 1 bulan ============================================
SELECT 
  "R" AS jenis,i.kode_item,m.kode_sales,m.kode_cust,
  SUM(IFNULL(d.qty_std,0)) AS qty,
  SUM(CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
       IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))*d.qty_std
  AS DECIMAL(16,2))) AS berat,  
  SUM(IFNULL(d.jumlah_mu,0)) AS nilai
  #ROUND(SUM(IFNULL(d.qty_std,0)),0) AS qty, 
  #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0) AS nilai
  #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0) AS nilai
FROM tb_d_fj d 
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
LEFT JOIN tb_m_so so ON so.kode_so=d.kode_so
LEFT JOIN tb_m_fj sf ON sf.kode_fj=d.kode_so
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
LEFT JOIN tb_m_sales sl ON sl.kode_sales=m.kode_sales
WHERE YEAR(m.tgl_fj)=@tahun AND MONTH(m.tgl_fj)=@bulan AND sl.internal='N'
#  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
GROUP BY d.kode_item,m.kode_sales,m.kode_cust
UNION ALL
SELECT 
  "R" AS jenis,i.kode_item,m.kode_sales,m.kode_cust,
  SUM(IFNULL(d.qty_std,0))*-1 AS qty, 
  SUM(CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
       IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))*d.qty_std
  AS DECIMAL(16,2)))*-1 AS berat, 
  SUM(IFNULL(d.jumlah_mu,0))*-1 AS nilai
  #ROUND(SUM(IFNULL(d.qty_std,0)),0)*-1 AS qty, 
  #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0)*-1 AS nilai
  #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0)*-1 AS nilai
FROM tb_d_mk d 
LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk 
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_so so ON so.kode_so=d.kode_so
LEFT JOIN tb_m_fj sf ON sf.kode_fj=d.kode_so
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
LEFT JOIN tb_m_sales sl ON sl.kode_sales=m.kode_sales
WHERE YEAR(m.tgl_mk)=@tahun AND MONTH(m.tgl_mk)=@bulan AND sl.internal='N'
#  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
  AND (@retur='Y')
GROUP BY d.kode_item,m.kode_sales,m.kode_cust
) a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
GROUP BY a.kode_item
) tr ON tr.kode_item=i.kode_item

) a 
   WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(`(no_item like "${params.param3}%" or kustom2 like "${params.param3}%")`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(nama_item like "${params.param4}%" or kustom3 like "${params.param4}%")`);
  }

  if (params.param5 !== 'all') {
    conditions.push(`(${whrGRP})`);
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
  if (params.param13 !== 'all') {
    conditions.unshift(`status<>"Non Aktif" and tipe="${params.param13}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY grp,no_item,nama_item `;
  return dbEnt
    .query(set1)
    .then(() => dbEnt.query(set2))
    .then(() =>
      dbEnt.query(set3, {
        replacements: {
          rating: params.param1,
        },
      }),
    )
    .then(() =>
      dbEnt.query(set4, {
        replacements: {
          cabang: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(set5))
    .then(() => dbEnt.query(set6))
    .then(() => dbEnt.query(set7))
    .then(() => dbEnt.query(set8))
    .then(() => dbEnt.query(set9))
    .then(() => dbEnt.query(set10))
    .then(() => dbEnt.query(set11))
    .then(() => dbEnt.query(set12))
    .then(() => dbEnt.query(set13))
    .then(() => dbEnt.query(set14))
    .then(() => dbEnt.query(set15))
    .then(() => dbEnt.query(set16))
    .then(() => dbEnt.query(set17))
    .then(() => dbEnt.query(set18))
    .then(() => dbEnt.query(set19))
    .then(() => dbEnt.query(set20))
    .then(() => dbEnt.query(set21))
    .then(() => dbEnt.query(selectSql));
};
const InfoGudangTransitPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const set1 = `SET Collation_Connection='latin1_general_ci'`;
  const set2 = `SET SQL_WARNINGS=0;`;

  const set5 = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
           FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const set6 = `SET @akhir=(SELECT NOW());`;
  const set7 = `SET @periode=udf_getperiode(NOW());`;
  const set8 = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const set9 = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const set10 = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal);`;
  const set11 = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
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
        IF(ROUND(a.stok_transit,4)>0,udf_umurstok_mb(a.kode_item,@gudang,@akhir,ROUND(a.stok_transit,4)),0) AS umur,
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

WHERE i.grp LIKE "%BESI%"  AND i.status<>"Non Aktif" and i.tipe="Persediaan" AND `;
  if (params.param1 !== 'all') {
    conditions.push(`(i.no_item like "${params.param1}%" or i.kustom2 like "${params.param1}%")`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param2}%" or i.kustom3 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param4}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param6}"`);
  }

  if (params.param7 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param10}"`);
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
    .query(set1)
    .then(() => dbEnt.query(set2))
    .then(() => dbEnt.query(set5))
    .then(() => dbEnt.query(set6))
    .then(() => dbEnt.query(set7))
    .then(() => dbEnt.query(set8))
    .then(() => dbEnt.query(set9))
    .then(() => dbEnt.query(set10))
    .then(() => dbEnt.query(set11))
    .then(() => dbEnt.query(selectSql));
};
const quCatatan = async (ent, kodeItem) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT * FROM tb_d_catatan 
WHERE DATE(tgl)>=ADDDATE(CURDATE(), INTERVAL -15 DAY) AND kode_item= :kode_item 
ORDER BY tgl DESC
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_item: kodeItem,
    },
  });
};

const DetailItemODPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT *
FROM
(
(
-- detail Permintaan Pembelian
SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
       CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
FROM tb_d_pp a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
WHERE a.kode_pp= :kode_dokumen
) 
UNION ALL
(
-- detail Order Pembelian
SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
       CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
FROM tb_d_sp a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
WHERE a.kode_sp= :kode_dokumen
)
) a

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_dokumen: params.param1,
    },
  });
};

const InfoGudangCustomerPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = ['i.status<>"Non Aktif" and i.tipe="Persediaan"'];
  if (params.param1 !== 'all') {
    conditions.push(`(i.no_item like "${params.param1}%" or i.kustom2 like "${params.param1}%")`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param2}%" or i.kustom3 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param4}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param6}"`);
  }

  if (params.param7 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param10}"`);
  }
  const setKodegudang = `SET @kodegudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE '%CUSTOMER%' LIMIT 1);`;
  const setMulai = `SET @mulai="20200201";`;

  let selectSql = `
  SELECT 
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
        AND mm.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" AND
        i.status<>"Non Aktif" and i.tipe="Persediaan"
        ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : 'AND 1'} 
      UNION ALL
      #OUT SJ
      SELECT m.no_mb,d.kode_item,IFNULL(d.qty_std,0) AS stok
      FROM tb_d_sj d
      LEFT JOIN tb_m_sj p ON p.kode_sj=d.kode_sj
      LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
      LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
        AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" AND
        i.status<>"Non Aktif" and i.tipe="Persediaan"
        ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : 'AND 1'} 
      UNION ALL
      #OUT PS 
      SELECT m.no_mb,d.kode_item,IFNULL(d.qty_std,0)*-1 AS stok
      FROM tb_d_ps d 
      LEFT JOIN tb_m_ps p ON p.kode_ps=d.kode_ps
      LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
      LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
        AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>""
        AND IFNULL(d.qty_std,0)<0 AND
        i.status<>"Non Aktif" and i.tipe="Persediaan"
        ${conditions.length > 0 ? `AND ${conditions.join(' AND ')}` : 'AND 1'}  
    ) b  
    GROUP BY b.no_mb,b.kode_item
    HAVING jml>0
  ) s ON s.no_mb=b.no_mb AND s.kode_item=a.kode_item
  LEFT JOIN tb_d_mb_customer g ON g.no_mb=m.no_mb AND g.kode_item=a.kode_item
  WHERE DATE_FORMAT(b.tgl_mb,"%Y%m%d") >= @mulai
    AND b.kode_tujuan=@kodegudang
    AND IFNULL(a.no_mbref,"")<>"" AND
  `;

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` HAVING stok>0  
ORDER BY nama_relasi,nama_item,umur DESC`;
  return dbEnt.query(setKodegudang).then(() => dbEnt.query(setMulai).then(() => dbEnt.query(selectSql)));
};
const InfoGudangTTBPengadaanDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = ['i.status<>"Non Aktif" and i.tipe="Persediaan"'];
  const set1 = `SET Collation_Connection='latin1_general_ci'`;
  const set2 = `SET SQL_WARNINGS=0;`;

  const set3 = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
           FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const set4 = `SET @akhir=(SELECT NOW());`;

  const set5 = `SET @periode=udf_getperiode(NOW());`;
  const set6 = `SET @tgl_jual_awal=udf_harikerja_tanggal_down(@akhir,30);`;
  const set7 = `SET @tgl_jual_akhir=udf_harikerja_tanggal_down(@akhir,1);`;
  const set8 = `SET @harisekarang=udf_harikerja(@tgl_jual_akhir, @tgl_jual_awal); `;
  const set9 = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TTB%" LIMIT 1);`;
  if (params.param1 !== 'all') {
    conditions.push(`(i.no_item like "${params.param1}%" or i.kustom2 like "${params.param1}%")`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param2}%" or i.kustom3 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.grp="${params.param3}"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`i.kustom10 = "${params.param4}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param5}"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.kustom9 = "${params.param6}"`);
  }

  if (params.param7 !== 'all') {
    conditions.push(`i.kustom8 = "${params.param7}"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`i.kustom6 = "${params.param9}"`);
  }

  if (params.param10 !== 'all') {
    conditions.push(`i.kustom5 = "${params.param10}"`);
  }
  let selectSql = `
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

#WHERE i.grp LIKE "%BESI%"  #WHERE#
WHERE 

  `;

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
    .query(set1)
    .then(() => dbEnt.query(set2))
    .then(() => dbEnt.query(set3))
    .then(() => dbEnt.query(set4))
    .then(() => dbEnt.query(set5))
    .then(() => dbEnt.query(set6))
    .then(() => dbEnt.query(set7))
    .then(() => dbEnt.query(set8))
    .then(() => dbEnt.query(set9))
    .then(() => dbEnt.query(selectSql));
};
const quMi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const grp = params.param4.split(';');
  const whrGRP = grp.map((code) => `(i.grp = "${code}")`).join(' OR ');

  const gu = params.param6.split(';');
  const whrGU = gu
    .map((code) => {
      if (code === 'GU') {
        return `LEFT(g.nama_gudang,2)="GU"`;
      }
      if (code === 'GD') {
        return `LEFT(g.nama_gudang,2)="GD"`;
      }
      if (code === 'GB') {
        return `LEFT(g.nama_gudang,2)="GB"`;
      }
    })
    .join(' OR ');

  let conditions = [`(i.tipe = 'Persediaan')`];
  selectSql = `SELECT DATE(@_tanggal) AS tgl_data,a.kode_gudang,a.kode_item,a.berat,a.tebal,
  udf_hppgudang(a.kode_item,@_akhir,a.kode_gudang) AS hpp,a.stok,a.batas,
  co.catatan,a.jenis_gudang
FROM (
SELECT 
  g.kode_gudang,g.nama_gudang,i.tebal,i.kode_item,i.no_item,i.nama_item,g.jenis AS jenis_gudang, 
  #i.grp AS kategori, i.kustom10 AS kelompok,
  #IF((LEFT(g.nama_gudang,2)='GD'),'1',
  #IF((LEFT(g.nama_gudang,2)='GU'),'2',
  #IF((LEFT(g.nama_gudang,2)='GB'),'3','3'))) AS jenis,     
  IF((LEFT(g.nama_gudang,2)='GD'),@_umur_gd,
  IF((LEFT(g.nama_gudang,2)='GU'),@_umur_gu,
  IF((LEFT(g.nama_gudang,2)='GB'),@_umur_gb,@_umur_gu))) AS batas, 
  udf_berat_item(i.kode_item,0) AS berat,     
  ROUND(
    ROUND(IFNULL(
     (SELECT SUM(IFNULL(s.awal,0)+IFNULL(s.pb,0)+IFNULL(s.psb,0)+IFNULL(s.kb,0)+
                 IFNULL(s.mb,0)+IFNULL(s.tb,0)+IFNULL(s.sj,0)+IFNULL(s.rbb,0)+IFNULL(s.ps,0))
      FROM tb_stok  s
      WHERE  (s.periode=@_periode) AND (s.kode_item=i.kode_item) AND (s.kode_gudang=g.kode_gudang)
     ),0),2) +
     IFNULL(pb.qty,0) + IFNULL(kb.qty,0) + IFNULL(mb.qty,0) + IFNULL(mbp.qty,0) +
     IFNULL(sb.qty,0) + IFNULL(sj.qty,0) + IFNULL(mpb.qty,0) + IFNULL(tb.qty,0) + IFNULL(ps.qty,0)     
   ,4) AS stok      
FROM tb_m_item i
LEFT JOIN tb_m_gudang g ON (g.aktif='Y') 

  # Filter untuk gudang yang ditampilkan = Gudang Pabrik, Utama , BS
  #AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GB')
  AND (IFNULL(g.kpi,'Y')='Y')
  #GUDANG#
  ${params.param6 !== 'all' ? `AND (${whrGU})` : ''}

LEFT JOIN
 #Penerimaan Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty               
                FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
		WHERE (m.tgl_lpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) pb ON pb.kode_item=i.kode_item AND pb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Kerusakan Barang                   
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                   
                FROM tb_d_lkb d
		LEFT JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		WHERE (m.tgl_lkb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) kb ON kb.kode_item=i.kode_item AND kb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Keluar -                   
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) mb ON mb.kode_item=i.kode_item AND mb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Masuk +
 (SELECT d.kode_item,m.kode_tujuan,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_tujuan  
 ) mbp ON mbp.kode_item=i.kode_item AND mbp.kode_tujuan=g.kode_gudang
LEFT JOIN 
 #Perubahan Status Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                      
                FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE (m.tgl_lpsb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sb ON sb.kode_item=i.kode_item AND sb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Surat Jalan
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                            
                FROM tb_d_sj d
		LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj		
		WHERE (m.tgl_sj BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sj ON sj.kode_item=i.kode_item AND sj.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Memo Pengembalian Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                 
                FROM tb_d_mpb d
		LEFT JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
		WHERE (m.tgl_mpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) mpb ON mpb.kode_item=i.kode_item AND mpb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Tanda Terima Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                  
                FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		WHERE (m.tgl_ttb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) tb ON tb.kode_item=i.kode_item AND tb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Penyesuaian Stok
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE (m.tgl_ps BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) ps ON ps.kode_item=i.kode_item AND ps.kode_gudang=g.kode_gudang WHERE `;

  if (params.param2 !== 'all') {
    conditions.push(`(i.no_item like "${params.param2}%" or i.kustom2 like "${params.param2}%")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`(i.nama_item like "${params.param3}%" or i.kustom3 like "${params.param3}%" )`);
  }

  if (params.param4 !== 'all') {
    conditions.push(`(${whrGRP})`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kustom7= "${params.param6}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` HAVING stok > 0
) a
LEFT JOIN tb_catatan_overdue co ON co.kode_gudang=a.kode_gudang AND co.kode_item=a.kode_item
ORDER BY nama_gudang,nama_item
`;
  const set_Tanggal1 = 'SET @_tanggal = :tanggal ;';
  const set_Tanggal2 = "SET @_tanggal = CAST(CONCAT(DATE(@_tanggal),' 23:59:59') AS DATETIME);";
  const set_Tanggal3 = 'SET @_tanggal = IF(@_tanggal>NOW(),NOW(),@_tanggal);';
  const set_Periode = 'SET @_periode = udf_getperiode(@_tanggal);';
  const set_Awal =
    'SET @_awal    = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@_periode LIMIT 1);';
  const set_Akhir = 'SET @_akhir   = @_tanggal;';
  const set_umur_gd = 'SET @_umur_gd = 90;';
  const set_umur_gu = 'SET @_umur_gu = 90;';
  const set_umur_gb = 'SET @_umur_gb = 150;';
  const result = await dbEnt
    .query(set_Tanggal1, {
      replacements: {
        tanggal: params.param1,
      },
    })
    .then(() => dbEnt.query(set_Tanggal2))
    .then(() => dbEnt.query(set_Tanggal3))
    .then(() => dbEnt.query(set_Periode))
    .then(() => dbEnt.query(set_Periode))
    .then(() => dbEnt.query(set_Awal))
    .then(() => dbEnt.query(set_Akhir))
    .then(() => dbEnt.query(set_umur_gd))
    .then(() => dbEnt.query(set_umur_gu))
    .then(() => dbEnt.query(set_umur_gb))
    .then(() => dbEnt.query(selectSql));
  return {
    connection: dbEnt,
    data: result,
  };
};

const quDi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const set1 = "SET Collation_Connection='latin1_general_ci';";
  const set2 = 'SET SQL_WARNINGS=0;';
  const set3 = 'SET @akhir= :tgl_data;';
  const set4 =
    'SET @akhir = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(@akhir,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));';
  const set5 = 'SET @gudang= :kode_gudang;';
  const set6 = 'SET @kodeitem= :kode_item;';
  const set7 = 'SET @berat= :berat;';
  const set8 = 'SET @hpp= :hpp;';
  const set9 = 'SET @total= :stok; ';
  const set10 = 'SET @batas= :batas;';
  const set11 = 'SET @kumulatif=0;    ';
  const set12 = 'SET @sisa=@total;';
  const set13 = 'SET @id=0;';
  const set14 = 'SET @jenis_gudang=(SELECT jenis FROM tb_m_gudang WHERE kode_gudang=@gudang LIMIT 1);';

  let selectSql = `
        SELECT 
  nama_gudang, jenis_gudang, no_item, nama_item, kategori, kelompok,
  tgl_masuk, dok, no_dokumen, umur_stok, harga_beli,batas, 
  jumlah, tonase, harga, nilai, bobot_kpi,
  bobot_kpi*nilai AS nilai_kpi,jenis
FROM (
SELECT 
  g.nama_gudang, g.jenis AS jenis_gudang, i.no_item, i.nama_item, 
  i.grp AS kategori, i.kustom10 AS kelompok, 
  ROUND(stok_od,4) AS jumlah,
  ROUND(a.stok_od*@berat,4) AS tonase,
  ROUND(@hpp,4) AS harga,
  ROUND(a.stok_od*@hpp,4) AS nilai,
  a.umur AS umur_stok,a.harga_beli,
  udf_getkpi_stokoverdue_bobot(a.umur) AS bobot_kpi,         
  a.tgl_masuk, a.dok, a.no_dokumen,
  CAST(@batas AS SIGNED INTEGER) AS batas,
  IF((LEFT(g.nama_gudang,2)='GD'),'1',
  IF((LEFT(g.nama_gudang,2)='GU'),'2',
  IF((LEFT(g.nama_gudang,2)='GB'),'3','3'))) AS jenis
FROM (
SELECT 
  CAST(@gudang AS CHAR(12)) AS kode_gudang,
  CAST(@kodeitem AS CHAR(12)) AS kode_item,
  dokumen AS dok,noref AS no_dokumen,tanggal AS tgl_masuk,kuantitas AS stok_od,hari,
  IF(@jenis_gudang='I' OR @jenis_gudang='P',
     #udf_umurstok_beli(@kodeitem,tanggal,@akhir,IF(sisa<0,total,kuantitas)),
     udf_umurstok_beli(@kodeitem,tanggal,@akhir,kuantitas),
     # ditutup mona 14-02-2025   
     #IF(dokumen="PS",hari,udf_umurstok_beli(@kodeitem,tanggal,@akhir,kuantitas)),
     hari
  ) AS umur,
  #udf_umurstok_beli_harga(@kodeitem,tanggal,@akhir,IF(sisa<0,total,kuantitas)) AS harga_beli
  udf_umurstok_beli_harga(@kodeitem,tanggal,@akhir,kuantitas) AS harga_beli
FROM 
(
SELECT *,
   (@kumulatif := @kumulatif + jumlah) AS total,
   (@sisa := ROUND(@sisa - jumlah,2)) AS sisa,
   ROUND(IF(@sisa>0,jumlah,ROUND(jumlah + @sisa,2)),2) AS kuantitas
FROM (
SELECT "PB" AS dokumen,m.no_lpb AS noref,nopol,no_reff AS no_kontrak,
       m.tgl_lpb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_lpb) AS hari
		FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
WHERE (m.tgl_lpb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
#====== Tambahkan dari tabel temporary pembelian barang =======
UNION ALL
SELECT "PB" AS dokumen,"IN" AS noref,"IN" AS nopol,no_reff AS no_kontrak,
       d.tanggal,d.jumlah,DATEDIFF(@akhir,d.tanggal) AS hari
FROM tb_stok_lpb d
WHERE (d.tanggal <= @akhir) AND d.kode_gudang=@gudang AND d.kode_item=@kodeitem 
#==============================================================   
UNION ALL
SELECT "PSB" AS dokumen,m.no_lpsb AS noref,NULL AS nopol,NULL AS no_kontrak,
       m.tgl_lpsb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_lpsb) AS hari  
		FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
WHERE (m.tgl_lpsb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "TTB" AS dokumen,m.no_ttb AS noref,m.nopol,f.reff_dokumen AS no_kontrak,
       m.tgl_ttb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_ttb) AS hari   
		FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                LEFT JOIN tb_d_sj c ON c.kode_sj=d.kode_sj AND c.id_sj=d.id_sj
                LEFT JOIN tb_m_sj e ON e.kode_sj=c.kode_sj
                LEFT JOIN tb_m_fdo f ON f.no_fdo=e.fdo	
WHERE (m.tgl_ttb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "PS" AS dokumen,m.no_ps AS noref,NULL AS nopol,NULL AS no_kontrak,
       m.tgl_ps AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_ps) AS hari
		FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
WHERE (m.tgl_ps <= @akhir) AND (d.qty_std>0) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "MB" AS dokumen,m.no_mb AS noref,nopol,IFNULL(d.no_kontrak,d.no_refkontrak) AS no_kontrak,
       m.tgl_mb AS tanggal,d.qty_std /*-IFNULL(b.jumlah,0)*/ AS jumlah,DATEDIFF(@akhir,m.tgl_mb) AS hari
		FROM tb_d_mb d
		LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
# Keluar Via FBM ===========================================		
#LEFT JOIN
#(
#  SELECT d.kode_mb,d.id_mb,SUM(d.qty_std) AS jumlah
#		FROM tb_d_fbm d
#		LEFT JOIN tb_m_fbm m ON m.kode_fbm = d.kode_fbm
#  WHERE (m.tgl_fbm <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
#  GROUP BY d.kode_mb,d.id_mb
#) b ON b.kode_mb=d.kode_mb AND b.id_mb=d.id_mb		
WHERE (m.tgl_mb <= @akhir) AND m.kode_tujuan=@gudang AND d.kode_item=@kodeitem
) a  
WHERE a.jumlah>0
ORDER BY a.tanggal DESC LIMIT 1000
) a
WHERE kuantitas>0 #FLOOR(kuantitas)>0
HAVING umur>=@batas
) a
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
) a
;
   `;
  return dbEnt
    .query(set1)
    .then(() => dbEnt.query(set2))
    .then(() =>
      dbEnt.query(set3, {
        replacements: {
          tgl_data: params.tgl_data,
        },
      }),
    )
    .then(() => dbEnt.query(set4))
    .then(() =>
      dbEnt.query(set5, {
        replacements: {
          kode_gudang: params.kode_gudang,
        },
      }),
    )
    .then(() =>
      dbEnt.query(set6, {
        replacements: {
          kode_item: params.kode_item,
        },
      }),
    )
    .then(() =>
      dbEnt.query(set7, {
        replacements: {
          berat: Number(params.berat),
        },
      }),
    )
    .then(() =>
      dbEnt.query(set8, {
        replacements: {
          hpp: Number(params.hpp),
        },
      }),
    )
    .then(() =>
      dbEnt.query(set9, {
        replacements: {
          stok: Number(params.stok),
        },
      }),
    )
    .then(() =>
      dbEnt.query(set10, {
        replacements: {
          batas: Number(params.batas),
        },
      }),
    )
    .then(() => dbEnt.query(set11))
    .then(() => dbEnt.query(set12))
    .then(() => dbEnt.query(set13))
    .then(() => dbEnt.query(set14))
    .then(() => dbEnt.query(selectSql));
};

const quBeli = async (body, dbEnt, t) => {
  try {
    const quUpdateBeli1 = `
      UPDATE tb_m_sp 
      SET tgl_kirim = ?,
      status_kirim = ?,
      no_sjpabrik = ?,
      tgl_sjpabrik = ?,
      tgl_sjfax = ?,
      nota = ? 
      WHERE kode_sp = ?;
    `;

    const quUpdateBeli2 = `
      UPDATE tb_m_so m
      LEFT JOIN tb_d_sp d ON d.kode_so = m.kode_so 
      SET m.tgl_dikirim = ?,
      m.status_kirim = ?,
      m.no_sjpabrik = ?,
      m.tgl_sjpabrik = ?,
      m.tgl_sjfax = ?,
      m.nota = ? 
      WHERE d.kode_sp = ?;
    `;

    const quValueBeli1 = [
      body.tgl_kirim,
      body.status_kirim,
      body.no_sjpabrik,
      body.tgl_sjpabrik,
      body.tgl_sjfax,
      body.nota,
      body.kode_dokumen,
    ];

    const quValueBeli2 = [
      body.tgl_kirim,
      body.status_kirim,
      body.no_sjpabrik,
      body.tgl_sjpabrik,
      body.tgl_sjfax,
      body.nota,
      body.kode_dokumen,
    ];

    await dbEnt.query(quUpdateBeli1, { replacements: quValueBeli1 });

    await dbEnt.query(quUpdateBeli2, { replacements: quValueBeli2 });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quSotlSol = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT m.no_so AS no_sp,m.tgl_so AS tgl_sp,r.nama_relasi, 
         CAST(m.tgl_dikirim AS DATETIME) AS tgl_kirim, 
         IFNULL(SUM(CONVERT(IFNULL(d.qty_sisa,0),DECIMAL(18,4))),0) AS stok 
        FROM tb_d_so d 
        LEFT JOIN tb_m_so m ON m.kode_so = d.kode_so 
        LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi 
        WHERE
  `;
  if (params.param2 !== 'all') {
    conditions.push(`d.kode_item = "${params.param2}" AND d.qty_sisa>0 AND m.tgl_so<=NOW()`);
  }
  if (params.param3 === 'sotl') {
    conditions.push(`(m.cara_kirim="KG" OR m.cara_kirim="AG")`);
  } else {
    conditions.push(`(m.cara_kirim="KP" OR m.cara_kirim="AP")`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` GROUP BY m.kode_so ORDER BY m.tgl_dikirim`;
  return dbEnt.query(selectSql);
};
const quDataPO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
 SELECT m.no_sp,m.tgl_sp,r.nama_relasi,m.tgl_kirim,IFNULL(SUM(IFNULL(d.qty_sisa,0)),0) AS stok
 FROM tb_d_sp d       
 LEFT JOIN tb_m_sp m ON m.kode_sp=d.kode_sp       
 LEFT JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
 LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
 WHERE d.qty_sisa>0 AND m.approval="Y" AND m.kirim_langsung<>"Y" AND m.tgl_sp<=NOW()     
   AND d.kode_item= :kodeitem 
 GROUP BY m.kode_sp
 ORDER BY m.tgl_kirim
  `;
  return dbEnt.query(selectSql, {
    replacements: {
      kodeitem: params.param2,
    },
  });
};
const quStockUpdate = async (body, dbEnt, t) => {
  try {
    const quStok = `UPDATE tb_m_item SET kode_supp = ?, reorder = ?, rating = ?, estimasipo = ?, stokstd_in = ?, stokstd_pab = ?, buffer_in = ?, buffer_out = ?, buffer_pab = ?, bufmax_in = ?, bufmax_out = ?, bufmax_pab = ?, minimal = ?, minimal_out = ?, minimal_pab = ?, maksimal = ?, maksimal_out = ?, maksimal_pab = ?, keterangan = ?, userid = ?, tgl_update = ? WHERE kode_item = ? `;
    const quStokValue = [
      body.kode_supp,
      body.reorder,
      body.rating,
      body.estimasipo,
      body.stokstd_in,
      body.stokstd_pab,
      body.buffer_in,
      body.buffer_out,
      body.buffer_pab,
      body.bufmax_in,
      body.bufmax_out,
      body.bufmax_pab,
      body.minimal,
      body.minimal_out,
      body.minimal_pab,
      body.maksimal,
      body.maksimal_out,
      body.maksimal_pab,
      body.keterangan,
      body.userid,
      body.tgl_update,
      body.kode_item,
    ];
    await dbEnt.query(quStok, {
      replacements: quStokValue,
      transaction: t,
    });

    return {
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const insertFollowUPRencana = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_followup_stok (kode_item, kode_gudang, tgl_buat, tgl_followup, aksi, hasil, jenis, tampil, tgl_update, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    if (body.tampil === 'N') {
      await updateFollowUPHasil(body, dbEnt, t);
    } else {
      const valueQuery = [
        body.kode_item,
        body.kode_gudang,
        body.tgl_buat,
        body.tgl_followup,
        body.aksi,
        body.hasil,
        body.jenis,
        body.tampil,
        body.tgl_update,
        body.userid.toUpperCase(),
      ];
      await dbEnt.query(query, {
        replacements: valueQuery,
        transaction: t,
      });
    }
    return {
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const updateFollowUPHasil = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_followup_stok SET tampil = "N", hasil = ? WHERE kode_item = ? AND tampil = "Y"`;
    const valueQuery = [body.hasil, body.kode_item];

    await dbEnt.query(query, {
      replacements: valueQuery,
      transaction: t,
    });

    return {
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quPrepareUpdate = async (body, dbEnt, t) => {
  let SQLTEXT;
  let data;
  let Caption;
  let pTgl;
  let pTampil;
  let pJenis = 3;
  try {
    SQLTEXT = `SELECT tgl_buat FROM tb_followup_stok WHERE kode_item= :kode_item AND IFNULL(kode_gudang,"")="" ORDER BY tgl_buat DESC LIMIT 1;`;
    [data] = await dbEnt.query(SQLTEXT, {
      replacements: {
        kode_item: body.kode_item,
      },
    });
    if (data.length > 0) {
      dbEnt.query(`UPDATE tb_followup_stok SET kode_gudang= ? WHERE kode_item= ? AND IFNULL(kode_gudang,"")=""`, {
        replacements: [body.kode_gudang, body.kode_item],
        transaction: t,
      });
    }
    SQLTEXT = `SELECT tgl_buat FROM tb_followup_stok WHERE tampil="Y" AND kode_item= :kode_item AND kode_gudang= :kode_gudang ORDER BY tgl_buat DESC LIMIT 1;`;
    [data] = await dbEnt.query(SQLTEXT, {
      replacements: {
        kode_item: body.kode_item,
        kode_gudang: body.kode_gudang,
      },
    });

    if (data.length > 0) {
      Caption = `Hasil follow up:  ${body.nama_gudang}  [${body.no_item} - ${body.nama_item}]`;
      pTgl = data[0].tgl_buat;
      pTampil = 'N';
    } else {
      Caption = `Follow UP:  ${body.nama_gudang}  [${body.no_item} - ${body.nama_item}]`;
      pTgl = moment().format('YYYY-MM-DD');
      pTampil = 'N';
    }
    SQLTEXT = `SELECT * FROM tb_followup_stok WHERE kode_item=:kode_item AND kode_gudang=:kode_gudang AND DATE(tgl_buat)=:tgl_buat ORDER BY tgl_buat DESC LIMIT 1`;
    [data] = await dbEnt.query(SQLTEXT, {
      replacements: {
        kode_item: body.kode_item,
        kode_gudang: body.kode_gudang,
        tgl_buat: pTgl,
      },
    });
    return {
      Caption,
      pTgl,
      pTampil,
      pJenis,
      ...data[0],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const quTransaitU = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_item SET hari_kirim = ? WHERE kode_item = ?`;
    await dbEnt.query(query, {
      replacements: [body.hari_kirim, body.kode_item],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const PartialUpdatePengadaanDashboard = async (body, dbEnt, t) => {
  let resPost;
  if (body.tab === 'analisaStok') {
    resPost = await quStockUpdate(body, dbEnt, t);
  } else if (body.tab === 'overdueStok') {
    if (body.request === 'GET') {
      resPost = await quPrepareUpdate(body, dbEnt, t);
    } else if (body.request === 'POST') {
      resPost = await insertFollowUPRencana(body, dbEnt, t);
    }
  } else if (body.request === 'gudangTransit') {
    resPost = await quTransaitU(body, dbEnt, t);
  }
  return resPost;
};

const quMasterFollowUp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let result;
  await dbEnt.transaction(async (t) => {
    const [quList] = await dbEnt.query(
      `SELECT tgl_buat FROM tb_followup_stok WHERE kode_item= :kode_item AND IFNULL(kode_gudang,"")="" ORDER BY tgl_buat DESC LIMIT 1;`,
      {
        replacements: {
          kode_item: params.param2,
        },
        transaction: t,
      },
    );
    if (quList.length > 0) {
      await dbEnt.query(
        `UPDATE tb_followup_stok SET kode_gudang = ? WHERE kode_item = ? AND IFNULL(kode_gudang,"")=""`,
        {
          replacements: [params.param3, params.param2],
          transaction: t,
        },
      );
    }

    result = await dbEnt.query(
      `SELECT a.*, b.no_item, b.nama_item, 0.0000 AS sisa FROM tb_followup_stok a LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item WHERE a.kode_item = :kode_item AND a.kode_gudang=:kode_gudang ORDER BY a.tgl_buat DESC, a.tgl_followup DESC LIMIT 1000 ;`,
      {
        replacements: {
          kode_item: params.param2,
          kode_gudang: params.param3,
        },
        transaction: t,
      },
    );
  });
  return result;
};
const quDetailFollowUp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql;

  if (params.param4 == 0) {
    selectSql =
      'SELECT a.kode_fj,b.tgl_fj,b.tgl_trxfj,b.no_fj,r.nama_relasi,a.qty_std,a.jumlah_mu ' +
      'FROM tb_d_fj a ' +
      'LEFT JOIN tb_m_fj b ON b.kode_fj=a.kode_fj ' +
      'LEFT JOIN tb_m_cust c ON c.kode_cust=b.kode_cust ' +
      'LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi ' +
      'WHERE a.kode_item = :kode_item ' +
      ' AND b.tgl_fj >= ADDDATE(NOW(), INTERVAL -7 DAY) ' +
      'ORDER BY b.tgl_fj DESC';
  } else if (params.param4 == 1) {
    selectSql =
      'SELECT a.kode_fj,b.tgl_fj,b.tgl_trxfj,b.no_fj,r.nama_relasi,a.qty_std,a.jumlah_mu ' +
      'FROM tb_d_fj a ' +
      'LEFT JOIN tb_m_fj b ON b.kode_fj=a.kode_fj ' +
      'LEFT JOIN tb_m_cust c ON c.kode_cust=b.kode_cust ' +
      'LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi ' +
      'WHERE a.kode_item = :kode_item ' +
      ' AND b.tgl_fj >= ADDDATE(NOW(), INTERVAL -1 MONTH) ' +
      'ORDER BY b.tgl_fj DESC';
  } else {
    selectSql =
      'SELECT a.kode_fj,b.tgl_fj,b.tgl_trxfj,b.no_fj,r.nama_relasi,a.qty_std,a.jumlah_mu ' +
      'FROM tb_d_fj a ' +
      'LEFT JOIN tb_m_fj b ON b.kode_fj=a.kode_fj ' +
      'LEFT JOIN tb_m_cust c ON c.kode_cust=b.kode_cust ' +
      'LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi ' +
      'WHERE a.kode_item = :kode_item ' +
      'ORDER BY b.tgl_fj DESC LIMIT 50';
  }
  return dbEnt.query(selectSql, {
    replacements: {
      kode_item: params.param2,
    },
  });
};
const quAverageHari = async (ent, params) => {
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

  let selectSql = `
        SELECT m.tgl_mb,r.nama_relasi AS supplier,f.via AS ekspedisi,
    i.nama_item,d.no_kontrak,d.qty_std,f.tgl_fbm,
    TIMESTAMPDIFF(DAY, m.tgl_mb, f.tgl_fbm) AS hari
  FROM tb_m_mb m
  LEFT JOIN tb_d_mb d ON d.kode_mb=m.kode_mb
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  LEFT JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
  LEFT JOIN tb_m_fbm f ON f.no_mb=m.no_mb
  WHERE m.jenis_kirim='KG' AND m.kode_tujuan=@gudang
    AND f.kode_fbm IS NOT NULL
    AND TIMESTAMPDIFF(MONTH, m.tgl_mb, CURDATE())<=3
    AND d.kode_item=@kodeitem
  ORDER BY tgl_mb
   `;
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

const PesanTransit = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const akhir = `SET @akhir=(SELECT NOW());`;
  const kodegudang = `SET @kodegudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
  const kodeitem = `SET @kodeitem= :kodeitem;`;
  const mulai = `SET @mulai="20220131";`;
  const jenis = `SET @jenis=
  IFNULL(
   (SELECT ji.produk FROM tb_m_item a 
   LEFT JOIN tb_d_insentif_jenis ji ON ji.grp=a.grp AND ji.kelompok=a.kustom10
   WHERE kode_item=@kodeitem LIMIT 1
   ), "BESI")`;

  let conditions = [];
  selectSql = `
  SELECT noref,nopol,tanggal,hari,SUM(kuantitas) AS kuantitas
FROM 
(
SELECT "MB" AS dokumen,b.no_mb AS noref,b.nopol,b.no_kontrak,
  b.tgl AS tanggal, ROUND(b.jumlah,2) AS jumlah,DATEDIFF(@akhir,b.tgl) AS hari,
  CAST(@jenis AS CHAR(10)) AS jenis,
  ROUND(b.stok,2) AS kuantitas,
  udf_umurstok_beli(@kodeitem,b.tgl,@akhir,b.stok) AS umur_beli 
FROM (
SELECT b.no_mb,b.tgl,MAX(b.no_kontrak) AS no_kontrak,b.nopol,b.kode_item,SUM(b.jumlah) AS jumlah,SUM(b.stok) AS stok 
FROM (
#IN MB
SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
  d.no_kontrak,m.nopol,d.kode_item,IFNULL(d.qty_std,0) AS jumlah,IFNULL(d.qty_std,0) AS stok
FROM tb_d_mb d 
LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb 
WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
  AND m.kode_tujuan=@kodegudang AND IFNULL(d.no_mbref,"")="" 
  AND d.kode_item=@kodeitem
UNION ALL
#OUT MB
SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
  NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0)*-1 AS stok
FROM tb_d_mb d
LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
  AND m.kode_tujuan=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
  AND d.kode_item=@kodeitem
UNION ALL
#OUT SJ
SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
  NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0)*-1 AS stok
FROM tb_d_sj d
LEFT JOIN tb_m_sj p ON p.kode_sj=d.kode_sj
LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
  AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
  AND d.kode_item=@kodeitem
UNION ALL
#OUT PS 
SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
  NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0) AS stok
FROM tb_d_ps d 
LEFT JOIN tb_m_ps p ON p.kode_ps=d.kode_ps
LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref 
WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
 AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
 AND IFNULL(d.qty_std,0)<0
 AND d.kode_item=@kodeitem
) b
GROUP BY b.no_mb,b.tgl,b.nopol,b.kode_item
HAVING stok>0
) b
LEFT JOIN tb_m_item a ON a.kode_item=b.kode_item
LEFT JOIN tb_d_mb_customer g ON g.no_mbref=b.no_mb AND g.kode_item=b.kode_item
WHERE ROUND(b.stok,2)-ROUND(IFNULL(g.stok,0),2)>0
ORDER BY hari
) a
WHERE kuantitas>0 
GROUP BY noref`;
  await dbEnt.query(akhir);
  await dbEnt.query(kodegudang);
  await dbEnt.query(kodeitem, {
    replacements: {
      kodeitem: params.param1,
    },
  });
  await dbEnt.query(mulai);
  await dbEnt.query(jenis);
  return dbEnt.query(selectSql);
};
module.exports = {
  ListPengadaanDashboard,
  AnalisaStokPengadaanDashboard,
  quCatatan,
  InfoGudangTransitPengadaanDashboard,
  DetailItemODPengadaanDashboard,
  InfoGudangCustomerPengadaanDashboard,
  InfoGudangTTBPengadaanDashboard,
  quMi,
  quDi,
  quBeli,
  quSotlSol,
  quDataPO,
  PartialUpdatePengadaanDashboard,
  quMasterFollowUp,
  quDetailFollowUp,
  quAverageHari,
  PesanTransit,
};
