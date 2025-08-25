const { initializeBranchConnections } = require('../../../../config/orm');
const { generateParameterPoCabangDashboard, splitYearMonth, ansiReplaceText, vtLocate, stringToBoolean } = require('../../../../lib');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../global');

const generateSTRKategori = (params, key) => {
  const kategoriParams = params[key].split(';');
  let kategori = kategoriParams.map((kategori) => `c.grp like '%${kategori}%'`).join(' OR ');
  return kategori;
};

const DaftarBarang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
    select                                               
  cast('' as char(25)) diskon, 
  cast(0 as decimal) potongan_mu, 
  cast(0 as decimal) harga_akhir,           
  cast(0 as decimal) harga_bpb,       
  a.kode_item,                                       
  a.no_item,                                         
  a.harga1,                                          
  a.harga2,                                          
  a.harga3,                                          
  a.harga4,                                          
  a.harga5,                                          
  udf_berat_item(a.kode_item,0) as berat,                                           
  a.nama_item,                                       
  a.satuan,                                          
  a.satuan2,                                         
  a.satuan3,                                         
  a.std2,                                            
  a.konversi2,                                       
  a.std3,                                            
  a.konversi3,                                       
  a.tipe,
  a.grp,
  a.kustom10,
  a.status,
  a.margin,
  a.ambil1,
  a.ambil2,
  a.min_qty,
  a.pot_qty,
  a.potkg_qty,
  a.min_qty2,
  a.pot_qty2,
  a.potkg_qty2,
  a.berlaku_ms,
  a.bunga,
  a.min_tunai,
  a.min_kredit,
  a.kustom2,
  a.kustom3, a.franco, a.tempo_supp, a.marginonly
from tb_m_item a

   `;
  selectSql += ` WHERE status<>"Non Aktif" and tipe="Persediaan" `;
  return dbEnt.query(selectSql);
};

const HistoryPreOrderCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools['898'] ?? dbPools.pools['698'];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT a.*,c.no_item,c.tebal,b.tgl_preorder,b.no_preorder,b.status AS status_master,a.qty_om-a.qty AS qty_tolak,
  a.berat_om-a.berat_order AS berat_tolak, a.berat_order-a.berat_sisa AS berat_ho,
            CASE a.tolak
              WHEN 'Y' THEN a.berat_sisa
              ELSE 0
            END AS berat_tolak_ho,
  CAST(CASE b.approval
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'C' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) app1,
  CAST(CASE b.approval2
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'C' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) app2,
  b.approval,b.approval2,udf_berat_item(a.kode_item,-1)  AS berat,
    CAST(
       CASE a.bulan_po
         WHEN 1 THEN 'Januari'
         WHEN 2 THEN 'Februari'
         WHEN 3 THEN 'Maret'
         WHEN 4 THEN 'April'
         WHEN 5 THEN 'Mei'
         WHEN 6 THEN 'Juni'
         WHEN 7 THEN 'Juli'
         WHEN 8 THEN 'Agustus'
         WHEN 9 THEN 'September'
         WHEN 10 THEN 'Oktober'
         WHEN 11 THEN 'November'
         WHEN 12 THEN 'Desember'
       END AS CHAR(10) 
       ) nama_bulan,
   IFNULL(d.berat_acc,0) AS berat_acc,
      ROUND( IFNULL(qty_fdo,0) * udf_berat_item(a.kode_item,-1)) AS berat_fdo,
   ROUND( IFNULL(d.berat_acc,0) - (IFNULL(qty_fdo,0) * udf_berat_item(a.kode_item,-1))) AS berat_ost,
   c.grp, c.kustom8,IFNULL(e.omit,"N") AS omit,f.kode_prapp,f.id_prapp
FROM tb_d_preorder a
LEFT OUTER JOIN tb_m_preorder b ON b.kode_preorder=a.kode_preorder AND b.entitas=a.entitas
LEFT OUTER JOIN tb_m_item c ON c.kode_item=a.kode_item
LEFT OUTER JOIN (SELECT a.kode_prapp,a.id_prapp,a.kode_preorder,a.id_preorder,a.entitas,SUM(berat_acc) AS berat_acc,SUM(IFNULL(qty_fdo,0)) AS qty_fdo
		FROM tb_d_prapp_break a
		LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(qty_fdo,0)) AS qty_fdo FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp,entitas )b 
		     ON b.kode_prapp=a.kode_prapp AND b.id_prapp=a.id_prapp AND  b.entitas=a.entitas
		GROUP BY a.kode_preorder,a.id_preorder,a.entitas ) d 
                ON d.kode_preorder=a.kode_preorder AND d.id_preorder=a.id_preorder AND d.entitas=a.entitas
LEFT OUTER JOIN (SELECT MAX(a.kode_prapp) AS kode_prapp,a.id_prapp,a.kode_preorder,a.id_preorder,a.entitas  FROM tb_d_prapp_break a GROUP BY a.kode_preorder,a.id_preorder,a.entitas) f 
                ON f.kode_preorder=a.kode_preorder AND f.id_preorder=a.id_preorder AND f.entitas=a.entitas
#LEFT OUTER JOIN (SELECT DISTINCT a.kode_prapp,a.id_prapp,a.kode_preorder,a.id_preorder,a.entitas  
#				FROM tb_d_prapp_break a 
#				ORDER BY kode_prapp,id_prapp DESC ) f 
#                ON f.kode_preorder=a.kode_preorder AND f.id_preorder=a.id_preorder AND f.entitas=a.entitas
LEFT OUTER JOIN tb_d_prapp e ON e.kode_prapp=f.kode_prapp AND e.id_prapp=f.id_prapp WHERE b.entitas=${ent} AND `;
  let conditions = [];
  let havingConditions = [];
  if (params.param1 !== 'all') {
    conditions.push(`b.no_preorder like '${params.param1}%'`);
  }
  if (params.param2 !== 'all' && params.param3 !== 'all') {
    conditions.push(`b.tgl_preorder between '${params.param2}' and '${params.param3} 23:59:59'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`a.diskripsi like '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`c.kustom8= '${params.param5}'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`(${generateSTRKategori(params, 'param6')})`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.tolak='${params.param7}'`);
  }
  if (params.param8 !== 'all') {
    if (params.param8 === 'Y') {
      havingConditions.push(`
        HAVING ( (IFNULL(berat_om,0)=IFNULL(berat_order,0)) and (IFNULL(berat_order,0)=round(IFNULL(berat_acc,0)))  and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")   ) or
        ( (IFNULL(berat_om,0)=IFNULL(berat_order,0)) and (IFNULL(berat_order,0)>round(IFNULL(berat_acc,0))) and (tolak="N")  ) or
        ( (IFNULL(berat_om,0)=IFNULL(berat_order,0)) and (IFNULL(berat_order,0)<round(IFNULL(berat_acc,0))) and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")      ) or
        ( (IFNULL(berat_om,0)>IFNULL(berat_order,0)) and (IFNULL(berat_order,0)=round(IFNULL(berat_acc,0))) and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")       ) or
        ( (IFNULL(berat_om,0)>IFNULL(berat_order,0)) and (IFNULL(berat_order,0)>round(IFNULL(berat_acc,0))) and (tolak="N")  ) or
        ( (IFNULL(berat_om,0)>IFNULL(berat_order,0)) and (IFNULL(berat_order,0)<round(IFNULL(berat_acc,0))) and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")       ) or
        ( (IFNULL(berat_om,0)<IFNULL(berat_order,0)) and (IFNULL(berat_order,0)=round(IFNULL(berat_acc,0)))  and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")      ) or
        ( (IFNULL(berat_om,0)<IFNULL(berat_order,0)) and (IFNULL(berat_order,0)>round(IFNULL(berat_acc,0))) and  (tolak="N")  ) or
        ( (IFNULL(berat_om,0)<IFNULL(berat_order,0)) and (IFNULL(berat_order,0)<round(IFNULL(berat_acc,0)))  and (IFNULL(berat_ost,0)>IFNULL(berat,0)) and (tolak="N") and (omit="N")      )
        `);
    } else if (params.param8 === 'N') {
      havingConditions.push(` HAVING ( ((IFNULL(berat_acc,0)<= berat_fdo) and omit="Y") or (tolak="Y")   ) `);
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  if (havingConditions.length > 0) {
    selectSql += havingConditions.join(' AND ');
  }
  selectSql += ` order by a.kode_preorder,a.id_preorder asc`;
  return dbEnt.query(selectSql);
};
const quTarget = async (dbEnt, tahun, bulan, params, whereSQL) => {
  try {
    const settahun = `SET @tahun=:tahun;`;
    const setbulan = `SET @bulan=:bulan;`;

    let query = `
    -- Target Penjualan  ====================================================
    SELECT 
        m.kode_item,i.no_item,i.tebal,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,
      t.berat as berat_target, 
      # CAST(
      #  IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
      #     IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))
      # AS DECIMAL(16,2)) AS berat, 
      CAST(
        udf_berat_item(i.kode_item,0)
      AS DECIMAL(16,2)) AS berat, 
      CAST(
        udf_berat_item(i.kode_item,-1)
      AS DECIMAL(16,2)) AS berat_kontrak, 
        CEIL(SUM(IFNULL(m.qty,0))) AS qty
    FROM tb_m_targetjual_item m
    LEFT JOIN tb_m_targetjual t ON t.tahun=m.tahun AND t.kategori=m.kategori AND t.kelompok=m.kelompok  
    LEFT JOIN tb_m_item i ON i.kode_item=m.kode_item
    WHERE m.jenis="F" AND m.tahun=@tahun AND m.bulan=@bulan AND m.kode_item IS NOT NULL 
      #WHR#
      #WHRAPP"
      #AND LEFT(i.nama_item,3)="BB "
    GROUP BY m.kode_item order by i.nama_item asc`;
    await dbEnt.query(settahun, {
      replacements: {
        tahun: tahun,
      },
    });
    await dbEnt.query(setbulan, {
      replacements: {
        bulan: bulan,
      },
    });
    query = ansiReplaceText(query, '#WHR#', ' AND ' + whereSQL);
    if (params.rgAppTarget) {
      query = ansiReplaceText(query, '#WHRAPP#', ' AND IFNULL(d.app,"")="2"');
    }
    return dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quReal = async (dbEntP, tahun, bulan, params, whereSQL) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[params.entitas];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const settahun = `SET @tahun=:tahun;`;
    const setbulan = `SET @bulan=:bulan;`;
    const setretur = `SET @retur="Y";`;
    let RealSJSQL = `SELECT
                    a.kode_item,
                    i.no_item,
                    i.nama_item,
                    IFNULL(i.nama_grp, i.nama_item) AS nama_grp,
                    i.tebal,
                    CAST(
                        IF(
                            IFNULL(i.tebal, 0) > 0 AND IFNULL(i.panjang, 0) > 0,
                            IFNULL(i.tebal, 0) * IFNULL(i.tebal, 0) * 0.006165 * IFNULL(i.panjang, 0),
                            IFNULL(i.berat, 0)
                        )
                        AS DECIMAL(16, 2)
                    ) AS berat,
                    CAST(udf_berat_item(i.kode_item, -1) AS DECIMAL(16, 2)) AS berat_kontrak,
                    a.qty
                FROM (
                    -- SJ (Surat Jalan) items
                    SELECT
                        i.kode_item,
                        CEIL(SUM(IFNULL(d.qty_std, 0))) AS qty
                    FROM tb_d_sj d
                    LEFT JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                    LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                    LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
                    WHERE
                        YEAR(m.tgl_sj) = @tahun
                        AND MONTH(m.tgl_sj) = @bulan
                        AND LOWER(c.tipe) <> "cabang"
                        AND c.kelas <> "H"
                    GROUP BY i.kode_item

                    UNION ALL

                    -- TTB (Retur) items
                    SELECT
                        i.kode_item,
                        CEIL(SUM(IFNULL(d.qty_std, 0))) * -1 AS qty
                    FROM tb_d_ttb d
                    LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                    LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                    LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
                    WHERE
                        YEAR(m.tgl_ttb) = @tahun
                        AND MONTH(m.tgl_ttb) = @bulan
                        AND LOWER(c.tipe) <> "cabang"
                        AND c.kelas <> "H"
                        AND (@retur = "Y")
                    GROUP BY i.kode_item
                ) a
                LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
                WHERE TRUE  
                    #WHR# 
                    AND LEFT(i.nama_item,3)="BB "`;
    let RealSQL = `
    -- Realisasi Penjualan ==================================================
    SELECT a.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,i.tebal,
      CAST(
        udf_berat_item(i.kode_item,0)
      AS DECIMAL(16,2)) AS berat,
      CAST(
        udf_berat_item(i.kode_item,-1)
      AS DECIMAL(16,2)) AS berat_kontrak,
      a.qty
    FROM (
    SELECT 
      i.kode_item,
      CEIL(SUM(IFNULL(d.qty_std,0))) AS qty
    FROM tb_d_fj d 
    LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
    LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
    WHERE YEAR(m.tgl_fj)=@tahun AND MONTH(m.tgl_fj)=@bulan
      AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
    GROUP BY d.kode_item
    UNION ALL
    SELECT 
      i.kode_item,
      CEIL(SUM(IFNULL(d.qty_std,0)))*-1 AS qty
    FROM tb_d_mk d 
    LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk 
    LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
    WHERE YEAR(m.tgl_mk)=@tahun AND MONTH(m.tgl_mk)=@bulan
      AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
      AND (@retur="Y")
    GROUP BY d.kode_item
    ) a
    LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
    WHERE TRUE 
        #WHR#
      #AND LEFT(i.nama_item,3)="BB "`;
    let query;
    const setTahun = await dbEnt.query(settahun, {
      replacements: {
        tahun: tahun,
      },
    });
    const setBulan = await dbEnt.query(setbulan, {
      replacements: {
        bulan: bulan,
      },
    });
    await Promise.all([setTahun, setBulan]);
    if (params.rgRealTrx) {
      await dbEnt.query(setretur);
      query = ansiReplaceText(RealSJSQL, '#WHR#', ' AND ' + whereSQL);
    } else {
      query = ansiReplaceText(RealSQL, '#WHR#', ' AND ' + whereSQL);
    }
    const result = await dbEnt.query(query);
    return result;
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quStok = async (params, whereSQL, KodeGudang) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[params.entitas];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const tanggal = `SET @tanggal=IFNULL(:tanggal , NOW());`;
    const kodegudang = `SET @kodegudang=:kodegudang;`;
    const periode = `SET @periode=udf_getperiode(@tanggal);`;
    const awal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
    const akhir = `SET @akhir=(SELECT @tanggal);`;
    const jenis = `SET @jenis=(SELECT jenis FROM tb_m_gudang WHERE kode_gudang=@kodegudang);`;
    let StokSQL = `SELECT 
        a.kode_item, a.no_item, a.nama_item, a.nama_grp,a.tebal, a.berat,a.berat_kontrak,
        a.stok_gudang,@jenis AS jenis 
      
FROM
(SELECT i.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,i.tebal,
        
         CAST(
         udf_berat_item(i.kode_item,0)
         AS DECIMAL(16,2)) AS berat, 
         CAST(
         udf_berat_item(i.kode_item,-1)
         AS DECIMAL(16,2)) AS berat_kontrak, 
        
        IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=@kodegudang
                AND a.periode=@periode),0) 
                + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                - IFNULL(sj.sjp,0)    
	AS stok_gudang 
	
		
FROM tb_m_item i

# Stok Aktual
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS pbp
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS psbp   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS kbp
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang		
         GROUP BY d.kode_item)kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS tbp
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS psp
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_ps BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS mpbp
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS mbp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) AND m.kode_tujuan=@kodegudang
         GROUP BY d.kode_item)mb
ON mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS mbnp
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_mb BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)mbn
ON mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,
        SUM(IFNULL(d.qty_std,0))AS sjp
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
         WHERE (m.tgl_sj BETWEEN @awal AND @akhir) AND m.kode_gudang=@kodegudang
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item

WHERE TRUE 
  #WHR#
 # AND LEFT(i.nama_item,3)="BB "

) a 
WHERE (a.stok_gudang)<>0;`;
    let query;
    query = ansiReplaceText(StokSQL, '#WHR#', ' AND ' + whereSQL);
    await dbEnt.query(Collation_Connection);
    await dbEnt.query(SQL_WARNINGS);
    await dbEnt.query(tanggal, {
      replacements: {
        tanggal: params.edTglAktual,
      },
    });
    await dbEnt.query(kodegudang, {
      replacements: {
        kodegudang: KodeGudang,
      },
    });
    await dbEnt.query(periode);
    await dbEnt.query(awal);
    await dbEnt.query(akhir);
    await dbEnt.query(jenis);
    return dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quPre = async (ent, tahun, bulan, params, whereSQL) => {
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools['898'] ?? dbPools.pools['698'];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    
    const settahun = `SET @tahun=:tahun;`;
    const setbulan = `SET @bulan=:bulan;`;
    const setentitas = `SET @entitas=:entitas;`;
    await dbEnt.query(settahun, {
      replacements: {
        tahun: tahun,
      },
    });
    await dbEnt.query(setbulan, {
      replacements: {
        bulan: bulan,
      },
    });
    await dbEnt.query(setentitas, {
      replacements: {
        entitas: params.entitas,
      },
    });
    let query;
    let PreSQL = `-- Breakdown Preorder Outstanding ==============================================
    SELECT kode_item,no_item,nama_item,nama_grp,tebal,berat,berat_kontrak,SUM(qty_order) AS qty_order,SUM(sisa_tonase) AS qty,
          SUM(qty_acc) AS qty_acc_ho,SUM(qty_fdo) AS qty_fdo,
          IF((SUM(qty_ost))>0,SUM(qty_ost),0) AS qty_ost,
          IF((SUM(qty_batal))>0,SUM(qty_batal),0) AS qty_batal,
          CASE WHEN a.tolak="Y" THEN
          SUM(qty_order)-SUM(qty_acc) 
          ELSE 0  
          END AS qty_tolak,
          a.tolak,a.omit,a.kode_prapp,a.id_prapp
    FROM (
    SELECT 
      i.kode_item,no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,
      i.tebal,
      CAST(
        udf_berat_item(i.kode_item,0)
      AS DECIMAL(16,2)) AS berat,  
      CAST(
        udf_berat_item(i.kode_item,-1)
      AS DECIMAL(16,2)) AS berat_kontrak,a.qty AS qty_order, 
      IFNULL((a.berat_order-a.berat_sisa)/udf_berat_item(i.kode_item,-1) ,0) AS sisa_tonase,
      IFNULL((sum(c.berat_acc))/udf_berat_item(i.kode_item,-1) ,0) AS qty_acc,
      IFNULL((sum(d.qty_fdo)),0) AS qty_fdo,
      IF( e.omit<>"Y" ,
            IF((IFNULL((c.berat_acc)/udf_berat_item(i.kode_item,-1) ,0)-IFNULL(qty_fdo,0)) >0,(IFNULL((c.berat_acc)/udf_berat_item(i.kode_item,-1) ,0)-IFNULL(qty_fdo,0)) ,0) ,
          0)  
          AS qty_ost,  
      CASE WHEN e.omit="Y" THEN
              IF((IFNULL((c.berat_acc)/udf_berat_item(i.kode_item,-1) ,0)-IFNULL(qty_fdo,0)) >0,(IFNULL((c.berat_acc)/udf_berat_item(i.kode_item,-1) ,0)-IFNULL(qty_fdo,0)) ,0) 
          ELSE 
              0 
          END AS qty_batal,  
      a.tolak,
      e.omit,c.kode_prapp,c.id_prapp
    FROM tb_d_preorder a
    LEFT JOIN tb_m_preorder b ON b.kode_preorder=a.kode_preorder AND b.entitas=a.entitas
    LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
    LEFT OUTER JOIN tb_d_prapp_break c ON c.entitas=a.entitas AND c.kode_preorder=a.kode_preorder AND c.id_preorder=a.id_preorder
    LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,IFNULL(SUM(qty_fdo),0)AS qty_fdo FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp,entitas  )
                    d ON d.entitas=a.entitas AND d.kode_prapp=c.kode_prapp AND d.id_prapp=c.id_prapp
    LEFT OUTER JOIN tb_d_prapp e ON e.kode_prapp=c.kode_prapp AND e.id_prapp=c.id_prapp
    WHERE  
    #LEFT(i.nama_item,3)="BB " AND 

    YEAR(b.tgl_preorder)=@tahun AND MONTH(b.tgl_preorder)=@bulan AND a.entitas=@entitas
      #WHR#
      #WHRGRUP#
      #WHRAPP#
    GROUP BY a.kode_preorder,a.id_preorder
    ) a


    GROUP BY nama_item`;
    const sqlText = ansiReplaceText(PreSQL, '#WHR#', ' AND ' + whereSQL);
    query = ansiReplaceText(sqlText, '#WHRAPP#', ' AND IFNULL(b.approval2,"")="Y" ');
    return dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quSO = async (dbEnt, tahun, bulan, params, whereSQL) => {
  try {
    let query;
    const settahun = `SET @tahun=:tahun;`;
    const setbulan = `SET @bulan=:bulan;`;
    await dbEnt.query(settahun, {
      replacements: {
        tahun: tahun,
      },
    });
    await dbEnt.query(setbulan, {
      replacements: {
        bulan: bulan,
      },
    });
    let SOSQLSt = `
              -- SOSQLSt   
              SELECT kode_item,no_item,nama_item,nama_grp,tebal,berat,berat_kontrak,SUM(sisa_tonase) AS qty  
              FROM ( 
              SELECT  
                i.kode_item,no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp, 
                b.kode_cust,i.tebal, 
              CAST(            
                udf_berat_item(i.kode_item,-1) 
              AS DECIMAL(16,2)) AS berat_kontrak, 
                CAST(  
                 IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
                 IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0)) 
                AS DECIMAL(16,2)) AS berat, 
                r.nama_relasi AS pabrik,r.nama_relasi AS pabrik2, 
                IF((a.qty-(SUM(IFNULL(c.qty_std,0))*CAST(i.tebal * i.tebal * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0, 
                   (a.qty-(SUM(IFNULL(c.qty_std,0))*CAST(i.tebal * i.tebal * i.panjang * 0.006165 AS DECIMAL(10,2))))) AS sisa_tonase  
              FROM tb_d_so a  
              LEFT JOIN tb_m_so b ON b.kode_so=a.kode_so  
              LEFT JOIN tb_d_do c ON c.kode_so=a.kode_so AND c.id_so=a.id_so 
              LEFT JOIN tb_m_do d ON d.kode_do=c.kode_do 
              LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
              LEFT JOIN tb_m_cust s ON s.kode_cust=b.kode_cust 
              LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
              WHERE 
                #LEFT(i.nama_item,3)="BB " AND   
                (a.qty_sisa-a.qty_batal) > 0  
                AND YEAR(b.tgl_so)=@tahun AND MONTH(b.tgl_so)=@bulan 
                #WHR#  
                #WHRGRUP# 
                #WHRAPP# 
              GROUP BY a.kode_so,a.id_so 
              ) a 
              WHERE sisa_tonase>0 
              GROUP BY nama_item; `;
    let querySO = `-- Breakdown SO Outstanding ==============================================
    SELECT kode_item,no_item,nama_item,nama_grp,tebal,berat,berat_kontrak,SUM(sisa_tonase) AS qty
    FROM (
    SELECT 
      i.kode_item,no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,
      b.kode_cust,i.tebal,
      CAST(
        udf_berat_item(i.kode_item,0)
      AS DECIMAL(16,2)) AS berat,
      CAST(
        udf_berat_item(i.kode_item,-1)
      AS DECIMAL(16,2)) AS berat_kontrak,    
      r.nama_relasi AS pabrik,r.nama_relasi AS pabrik2,
      IFNULL(a.qty_std,0) AS sisa_tonase
    FROM tb_d_so a
    LEFT JOIN tb_m_so b ON b.kode_so=a.kode_so
    LEFT JOIN tb_d_do c ON c.kode_so=a.kode_so AND c.id_so=a.id_so
    LEFT JOIN tb_m_do d ON d.kode_do=c.kode_do
    LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
    LEFT JOIN tb_m_cust s ON s.kode_cust=b.kode_cust
    LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
    LEFT JOIN tb_m_sales sa ON sa.kode_sales=b.kode_sales
    WHERE  
      #LEFT(i.nama_item,3)="BB " AND 
      #(a.qty_sisa-a.qty_batal) > 0 
      #AND 
      YEAR(b.tgl_so)=@tahun AND MONTH(b.tgl_so)=@bulan AND sa.internal="N"
      #WHR#
      #WHRGRUP#
      #WHRAPP#
    GROUP BY a.kode_so,a.id_so
    ) a
    WHERE sisa_tonase>0 
    GROUP BY nama_item;`;
    if (parseFloat(params.rgAppSO) === 0) {
      query = ansiReplaceText(querySO, '#WHR#', ' AND ' + whereSQL);
    } else if (parseFloat(params.rgAppSO) === 1) {
      const sqlText = ansiReplaceText(querySO, '#WHR#', ' AND ' + whereSQL);
      query = ansiReplaceText(sqlText, '#WHRAPP#', ' AND ' + ' IFNULL(b.approval,"")="1" ');
    } else if (parseFloat(params.rgAppSO) === 2) {
      query = ansiReplaceText(SOSQLSt, '#WHR#', ' AND ' + whereSQL);
    }
    return dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
function initializeVirtualTables(params) {
  let vtData = [];
  let vtBarang = [];

  const baseFields = {
    id: 0,
    kode_item: '',
    no_item: '',
    nama_item: '',
    tebal: 0,
    berat: 0,
  };

  const baseBarangFields = {
    ...baseFields,
    nama_grp: '',
  };

  // Ambil daftar bulan yang aktif dari chBulan, chRealBulan, dll.
  const chBulanArray = params.chBulan ? params.chBulan.split(';') : [];
  const chRealBulanArray = params.chRealBulan ? params.chRealBulan.split(';') : [];
  const chPreBulanArray = params.chPreBulan ? params.chPreBulan.split(';') : [];
  const chSOBulanArray = params.chSOBulan ? params.chSOBulan.split(';') : [];

  // Target Penjualan
  if (params.chHitungTarget) {
    chBulanArray.forEach((bulan) => {
      const { tahun, bulan: bulanStr } = splitYearMonth(bulan);
      const fieldName = `ta_${tahun + bulanStr}`;
      baseFields[fieldName] = 0;
      baseBarangFields[fieldName] = 0;
    });
    baseFields.target = 0;
    baseFields.avgtarget = 0;
    baseFields.uptarget = 0;
    baseBarangFields.target = 0;
    baseBarangFields.avgtarget = 0;
    baseBarangFields.uptarget = 0;
  }

  // Realisasi Penjualan
  // if (params.chHitungJual) {
  chRealBulanArray.forEach((bulan) => {
    const { tahun, bulan: bulanStr } = splitYearMonth(bulan);
    const fieldName = `re_${tahun + bulanStr}`;
    baseFields[fieldName] = 0;
    baseBarangFields[fieldName] = 0;
  });
  baseFields.real = 0;
  baseFields.avgreal = 0;
  baseFields.upreal = 0;
  baseBarangFields.real = 0;
  baseBarangFields.avgreal = 0;
  baseBarangFields.upreal = 0;
  // }

  // Average Target VS Penjualan
  // if (params.chHitungAverage) {
  const allBulan = [...new Set([...chBulanArray, ...chRealBulanArray])];
  allBulan.forEach((bulan) => {
    const { tahun, bulan: bulanStr } = splitYearMonth(bulan);
    const fieldName = `avg_${tahun + bulanStr}`;
    baseFields[fieldName] = 0;
    baseBarangFields[fieldName] = 0;
  });
  baseFields.avgtargetjual = 0;
  baseFields.avgaverage = 0;
  baseBarangFields.avgtargetjual = 0;
  // }

  // SO Outstanding
  chSOBulanArray.forEach((bulan) => {
    const { tahun, bulan: bulanStr } = splitYearMonth(bulan);
    const fieldName = `so_${tahun + bulanStr}`;
    baseFields[fieldName] = 0;
    baseBarangFields[fieldName] = 0;
  });
  baseFields.sot = 0;
  baseBarangFields.sot = 0;

  // Pre Order Stok
  chPreBulanArray.forEach((bulan) => {
    const { tahun, bulan: bulanStr } = splitYearMonth(bulan);
    baseFields[`preor_${tahun + bulanStr}`] = 0;
    baseFields[`preacc_${tahun + bulanStr}`] = 0;
    baseFields[`pretolak_${tahun + bulanStr}`] = 0;
    baseFields[`prereal_${tahun + bulanStr}`] = 0;
    baseFields[`preost_${tahun + bulanStr}`] = 0;
    baseFields[`prebatal_${tahun + bulanStr}`] = 0;
    baseBarangFields[`preor_${tahun + bulanStr}`] = 0;
    baseBarangFields[`preacc_${tahun + bulanStr}`] = 0;
    baseBarangFields[`pretolak_${tahun + bulanStr}`] = 0;
    baseBarangFields[`prereal_${tahun + bulanStr}`] = 0;
    baseBarangFields[`preost_${tahun + bulanStr}`] = 0;
    baseBarangFields[`prebatal_${tahun + bulanStr}`] = 0;
  });
  if (params.chpreTotOrder) baseFields.pretorder = 0;
  if (params.chpreTotAcc) baseFields.pretacc = 0;
  if (params.chpreTotTolak) baseFields.prettolak = 0;
  if (params.chpreTotReal) baseFields.pretreal = 0;
  baseFields.pret = 0;
  baseBarangFields.pret = 0;
  if (params.chpreTotBatal) baseFields.pretbatal = 0;

  // Stok Gudang dan lainnya (disederhanakan, tambahkan sesuai kebutuhan)
  baseFields.stgd = 0;
  baseFields.stgv = 0;
  baseFields.stgu = 0;
  baseFields.stokt = 0;
  baseFields.stokpre = 0;
  baseBarangFields.stgd = 0;
  baseBarangFields.stgv = 0;
  baseBarangFields.stgu = 0;
  baseBarangFields.stokt = 0;
  baseBarangFields.stokpre = 0;

  // // Buffer Target, Penjualan, Average (disederhanakan, tambahkan sesuai kebutuhan)
  // if (params.chHitungTarget && params.chD1) {
  //   baseFields.bt_1 = 0;
  //   baseFields.st_1 = 0;
  //   baseBarangFields.bt_1 = 0;
  //   baseBarangFields.st_1 = 0;
  // }
  // if (params.chHitungJual && params.chD1) {
  //   baseFields.bp_1 = 0;
  //   baseFields.sp_1 = 0;
  //   baseBarangFields.bp_1 = 0;
  //   baseBarangFields.sp_1 = 0;
  // }
  // if (params.chHitungAverage && params.chD1) {
  //   baseFields.ba_1 = 0;
  //   baseFields.sa_1 = 0;
  //   baseBarangFields.ba_1 = 0;
  //   baseBarangFields.sa_1 = 0;
  // }
  // Buffer Target
  if (params.chHitungTarget) {
    if (params.chD1) {
      vtData.bt_1 = 0; // 1 Bulan
      vtData.st_1 = 0;
      //data perbarang bukan per group
      vtBarang.bt_1 = 0; // 1 Bulan
      vtBarang.st_1 = 0;
    }

    if (params.chD2) {
      vtData.bt_2 = 0; // 1.5 Bulan
      vtData.st_2 = 0;
      //data perbarang bukan per group
      vtBarang.bt_2 = 0; // 1.5 Bulan
      vtBarang.st_2 = 0;
    }

    if (params.chD3) {
      vtData.bt_3 = 0; // 2 Bulan
      vtData.st_3 = 0;
      //data perbarang bukan per group
      vtBarang.bt_3 = 0; // 2 Bulan
      vtBarang.st_3 = 0;
    }

    if (params.chD4) {
      vtData.bt_4 = 0; // 2.5 Bulan
      vtData.st_4 = 0;
      //data perbarang bukan per group
      vtBarang.bt_4 = 0; // 2.5 Bulan
      vtBarang.st_4 = 0;
    }

    if (params.chD5) {
      vtData.bt_5 = 0; // 3 Bulan
      vtData.st_5 = 0;
      //data perbarang bukan per group
      vtBarang.bt_5 = 0; // 3 Bulan
      vtBarang.st_5 = 0;
    }

    if (params.chD6) {
      vtData.bt_6 = 0; // 4 Bulan
      vtData.st_6 = 0;
      //data perbarang bukan per group
      vtBarang.bt_6 = 0; // 4 Bulan
      vtBarang.st_6 = 0;
    }
  }

  // Buffer Penjualan
  if (params.chHitungJual) {
    if (params.chD1) {
      vtData.bp_1 = 0; // 1 Bulan
      vtData.sp_10;
      //data perbarang bukan per group
      vtBarang.bp_10; // 1 Bulan
      vtBarang.sp_10;
    }

    if (params.chD2) {
      vtData.bp_2 = 0; // 1.5 Bulan
      vtData.sp_20;
      //data perbarang bukan per group
      vtBarang.bp_20; // 1.5 Bulan
      vtBarang.sp_20;
    }

    if (params.chD3) {
      vtData.bp_3 = 0; // 2 Bulan
      vtData.sp_30;
      //data perbarang bukan per group
      vtBarang.bp_30; // 2 Bulan
      vtBarang.sp_30;
    }

    if (params.chD4) {
      vtData.bp_4 = 0; // 2.5 Bulan
      vtData.sp_40;
      //data perbarang bukan per group
      vtBarang.bp_40; // 2.5 Bulan
      vtBarang.sp_40;
    }

    if (params.chD5) {
      vtData.bp_5 = 0; // 3 Bulan
      vtData.sp_50;
      //data perbarang bukan per group
      vtBarang.bp_50; // 3 Bulan
      vtBarang.sp_50;
    }

    if (params.chD6) {
      vtData.bp_6 = 0; // 4 Bulan
      vtData.sp_60;
      //data perbarang bukan per group
      vtBarang.bp_60; // 4 Bulan
      vtBarang.sp_60;
    }
  }

  // Buffer Average
  if (params.chHitungAverage) {
    if (params.chD1) {
      vtData.ba_1 = 0; // 1 Bulan
      vtData.sa_1 = 0;
      //data perbarang bukan per group
      vtBarang.ba_1 = 0; // 1 Bulan
      vtBarang.sa_1 = 0;
    }
    if (params.chD2) {
      vtData.ba_2 = 0; // 1.5 Bulan
      vtData.sa_2 = 0;
      //data perbarang bukan per group
      vtBarang.ba_2 = 0; // 1.5 Bulan
      vtBarang.sa_2 = 0;
    }
    if (params.chD3) {
      vtData.ba_3 = 0; // 2 Bulan
      vtData.sa_3 = 0;
      //data perbarang bukan per group
      vtBarang.ba_3 = 0; // 2 Bulan
      vtBarang.sa_3 = 0;
    }
    if (params.chD4) {
      vtData.ba_4 = 0; // 2.5 Bulan
      vtData.sa_4 = 0;
      //data perbarang bukan per group
      vtBarang.ba_4 = 0; // 2.5 Bulan
      vtBarang.sa_4 = 0;
    }
    if (params.chD5) {
      vtData.ba_5 = 0; // 3 Bulan
      vtData.sa_5 = 0;
      //data perbarang bukan per group
      vtBarang.ba_5 = 0; // 3 Bulan
      vtBarang.sa_5 = 0;
    }
    if (params.chD6) {
      vtData.ba_6 = 0; // 4 Bulan
      vtData.sa_6 = 0;
      //data perbarang bukan per group
      vtBarang.ba_6 = 0; // 4 Bulan
      vtBarang.sa_6 = 0;
    }
  }
  baseFields.order = 0;
  baseFields.order_qty = 0;
  baseFields.alasan_order = '';
  baseBarangFields.order = 0;
  baseBarangFields.order_qty = 0;
  baseBarangFields.alasan_order = '';

  vtData.push({ ...baseFields });
  vtBarang.push({ ...baseBarangFields });

  return { vtData, vtBarang };
}

const getBufferKecil = async (data) => {
  try {
    // bufferKecil = (bufferKecil === 0) ? data.st_2 : (bufferKecil > data.st_2) && data.st_2;
    // bufferKecil = (bufferKecil === 0) ? data.st_3 : (bufferKecil > data.st_3) && data.st_3;
    // bufferKecil = (bufferKecil === 0) ? data.st_4 : (bufferKecil > data.st_4) && data.st_4;
    // bufferKecil = (bufferKecil === 0) ? data.st_5 : (bufferKecil > data.st_5) && data.st_5;
    
    // bufferKecil = (bufferKecil === 0) ? data.sp_1 : (bufferKecil > data.sp_1) && data.sp_1;
    // bufferKecil = (bufferKecil === 0) ? data.sp_2 : (bufferKecil > data.sp_2) && data.sp_2;
    // bufferKecil = (bufferKecil === 0) ? data.sp_3 : (bufferKecil > data.sp_3) && data.sp_3;
    // bufferKecil = (bufferKecil === 0) ? data.sp_4 : (bufferKecil > data.sp_4) && data.sp_4;
    // bufferKecil = (bufferKecil === 0) ? data.sp_5 : (bufferKecil > data.sp_5) && data.sp_5;

    // bufferKecil = (bufferKecil === 0) ? data.sa_1 : (bufferKecil > data.sa_1) && data.sa_1;
    // bufferKecil = (bufferKecil === 0) ? data.sa_2 : (bufferKecil > data.sa_2) && data.sa_2;
    // bufferKecil = (bufferKecil === 0) ? data.sa_3 : (bufferKecil > data.sa_3) && data.sa_3;
    // bufferKecil = (bufferKecil === 0) ? data.sa_4 : (bufferKecil > data.sa_4) && data.sa_4;
    // bufferKecil = (bufferKecil === 0) ? data.sa_5 : (bufferKecil > data.sa_5) && data.sa_5;

    // if (bufferKecil < 0) {
    //   bufferKecil = bufferKecil * -1;
    // }

    const fieldNames = [
      'st_1', 'st_2', 'st_3', 'st_4', 'st_5',
      'sp_1', 'sp_2', 'sp_3', 'sp_4', 'sp_5',
      'sa_1', 'sa_2', 'sa_3', 'sa_4', 'sa_5',
    ];

    let bufferKecil = null;

    for (const field of fieldNames) {
      const value = parseFloat(data[field]);

      if (isFinite(value)) {
        if (bufferKecil === null || value < bufferKecil) {
          bufferKecil = value;
        }
      }
    }

    if (bufferKecil === null) {
      bufferKecil = 0;
    }

    return Math.abs(bufferKecil);
  } catch (error) {
    console.error('Error in getBufferKecil:', error);
    throw new Error(error.original ?? error);
  }
}

const processData = async (dbEnt, whereSQL, params, vtData, vtBarang) => {
  let newVTData = [];
  let newVTBarang = [];
  let variable = {
    vtotalpreorder: 0,
    vtotaltolak: 0,
    vtotalrealisasi: 0,
    vtotalbatal: 0,
  };
  const templateVtData = vtData[0];
  const templateVTBarang = vtBarang[0];
  let id = 0;
  let idBarang = 0;
  const chBulanParams = params.chBulan.split(';');
  const chRealBulanParams = params.chRealBulan.split(';');
  const chSOBulanParams = params.chSOBulan.split(';');
  const chPreBulanParams = params.chPreBulan.split(';');

  const newObject = {
    ...templateVtData,
  };
  const newObjectBarang = {
    ...templateVTBarang,
  };
  for (const chBulan of chBulanParams) {
    const { bulan, tahun } = splitYearMonth(chBulan); // asumsi splitYearMonth('202501') => { tahun: '2025', bulan: '01' }
    const [quTargetRes] = await quTarget(dbEnt, tahun, bulan, params, whereSQL);

    // console.log('testing quTargetRes:', quTargetRes.length);
    for (const quTarget of quTargetRes) {
      const kodeItem = quTarget.kode_item;
      const noItem = quTarget.no_item;
      const namaItem = quTarget.nama_item;
      const tebal = parseFloat(quTarget.tebal);
      const berat = parseFloat(params.cbJenisPreOrder === 'BESI' ? quTarget.berat_target : quTarget.berat);
      const qty = parseFloat(quTarget.qty);
      const namaGrp = quTarget.nama_grp;

      // Proses vtData
      let dataIndex;
      if (!params.rgBarang) {
        dataIndex = newVTData.findIndex((d) => d.no_item === noItem);
        if (dataIndex === -1) {
          id++;
          newVTData.push({
            ...newObject,
            id,
            kode_item: kodeItem,
            no_item: noItem,
            nama_item: namaItem,
            tebal,
            berat,
            [`ta_${tahun + bulan}`]: 0,
          });
          dataIndex = newVTData.length - 1;
        }
      } else {
        dataIndex = newVTData.findIndex((d) => d.nama_item === namaGrp);
        if (dataIndex === -1) {
          id++;
          newVTData.push({
            ...newObject,
            id,
            kode_item: kodeItem,
            no_item: noItem,
            nama_item: namaGrp,
            tebal: 0,
            berat: 0,
            [`ta_${tahun + bulan}`]: 0,
          });
          dataIndex = newVTData.length - 1;
        }
      }
      let barangIndex = newVTBarang.findIndex((b) => b.no_item === noItem);
      if (barangIndex === -1) {
        idBarang++;
        newVTBarang.push({
          ...newObjectBarang,
          id: idBarang,
          kode_item: kodeItem,
          no_item: noItem,
          nama_item: namaItem,
          nama_grp: namaGrp,
          tebal,
          berat,
          [`ta_${tahun + bulan}`]: 0,
        });
      }

      if (!params.rgSumData) {
        newVTData[dataIndex][`ta_${tahun + bulan}`] += qty;
      } else {
        const beratHitung = params.cbJenisPreOrder === 'BESI' ? quTarget.berat_target : quTarget.berat;
        newVTData[dataIndex][`ta_${tahun + bulan}`] += qty * parseFloat(beratHitung);
      }
    }
  }
  
  for (const chRealBulan of chRealBulanParams) {
  const { bulan, tahun } = splitYearMonth(chRealBulan);
  const [quRealRes] = await quReal(dbEnt, tahun, bulan, params, whereSQL);

  for (const quReal of quRealRes) {
    id++;
    idBarang++;

    const fieldKey = 're_' + tahun + bulan;

    if (!params.rgBarang) {
      // Per barang
      if (!vtLocate(newVTData, 'no_item', [quReal.no_item])) {
        const newObjectReal = {
          ...templateVtData,
          id,
          kode_item: quReal.kode_item,
          no_item: quReal.no_item,
          nama_item: quReal.nama_item,
          tebal: parseFloat(quReal.tebal),
          berat: params.cbJenisPreOrder === 'BESI'
            ? parseFloat(quReal.berat_kontrak)
            : parseFloat(quReal.berat),
          [fieldKey]: 0
        };
        newVTData.push(newObjectReal);
      } else {
        const target = newVTData.find((d) => d.no_item === quReal.no_item);
        if (target) target[fieldKey] = 0;
      }
    } else {
      // Per group
      if (!vtLocate(newVTData, 'nama_item', [quReal.nama_grp])) {
        const newObjectReal = {
          ...templateVtData,
          id,
          kode_item: quReal.kode_item,
          no_item: quReal.no_item,
          nama_item: quReal.nama_grp,
          tebal: 0,
          berat: 0,
          [fieldKey]: 0
        };
        newVTData.push(newObjectReal);
      } else {
        const target = newVTData.find((d) => d.nama_item === quReal.nama_grp);
        if (target) target[fieldKey] = 0;
      }
    }

    if (!vtLocate(newVTBarang, 'no_item', [quReal.no_item])) {
      const newObjectRealBarang = {
        ...templateVTBarang,
        id: idBarang,
        kode_item: quReal.kode_item,
        no_item: quReal.no_item,
        nama_item: quReal.nama_item,
        nama_grp: quReal.nama_grp,
        tebal: parseFloat(quReal.tebal),
        berat: params.cbJenisPreOrder === 'BESI'
          ? parseFloat(quReal.berat_kontrak)
          : parseFloat(quReal.berat),
        [fieldKey]: 0
      };
      newVTBarang.push(newObjectRealBarang);
    }

    const targetObject = (!params.rgBarang)
      ? newVTData.find((d) => d.kode_item === quReal.kode_item)
      : newVTData.find((d) => d.nama_item === quReal.nama_grp);

    const targetIndex = (!params.rgBarang)
      ? newVTData.findIndex((d) => d.kode_item === quReal.kode_item && d.id === targetObject?.id)
      : newVTData.findIndex((d) => d.nama_item === quReal.nama_grp && d.id === targetObject?.id);

    if (targetObject) {
      if (!targetObject[fieldKey]) targetObject[fieldKey] = 0;

      if (!params.rgSumData) {
        targetObject[fieldKey] += parseFloat(quReal.qty);
      } else {
        const beratRef = params.cbJenisPreOrder === 'BESI'
          ? parseFloat(quReal.berat_kontrak)
          : parseFloat(quReal.berat);
        targetObject[fieldKey] += parseFloat(quReal.qty) * beratRef;
      }

      newVTData[targetIndex] = targetObject;
    }
  }
}
  
  for (const chBulan of chSOBulanParams) {
    const { bulan, tahun } = splitYearMonth(chBulan);
    const [quSORes] = await quSO(dbEnt, tahun, bulan, params, whereSQL);
    // console.log('testing quSORes:', quSORes.length);
    for (const quSO of quSORes) {
      id++;
      idBarang++;

      // Tentukan apakah berdasarkan per item atau per group
      const isPerItem = params.rgBarang === false;
      const key = isPerItem ? quSO.no_item : quSO.nama_grp;

      // Cek apakah data sudah ada di newVTData
      let targetData = newVTData.find((d) => (isPerItem ? d.no_item === quSO.no_item : d.nama_item === quSO.nama_grp));

      if (!targetData) {
        targetData = {
          ...templateVtData,
          id,
          kode_item: quSO.kode_item,
          no_item: quSO.no_item,
          nama_item: isPerItem ? quSO.nama_item : quSO.nama_grp,
          tebal: isPerItem ? parseFloat(quSO.tebal) : 0,
          berat: isPerItem
            ? params.cbJenisPreOrder === 'BESI'
              ? parseFloat(quSO.berat_kontrak)
              : parseFloat(quSO.berat)
            : 0,
        };
      }

      const fieldName = `so_${tahun + bulan}`;
      targetData[fieldName] = targetData[fieldName] || 0;

      // Penjumlahan
      if (params.rgSumData === false) {
        targetData[fieldName] += parseFloat(quSO.qty);
      } else {
        const berat = params.cbJenisPreOrder === 'BESI' ? quSO.berat_kontrak : quSO.berat;
        targetData[fieldName] += parseFloat(quSO.qty) * parseFloat(berat);
      }

      // Push atau update newVTData
      const index = newVTData.findIndex((d) =>
        isPerItem ? d.no_item === quSO.no_item : d.nama_item === quSO.nama_grp,
      );
      if (index === -1) {
        console.log('Adding new data for SO Outstanding...');
        newVTData.push(targetData);
      } else {
        console.log('Updating existing data for SO Outstanding...');
        newVTData[index] = targetData;
      }

      // console.log('Processing SO Outstanding...', newVTData[index]);

      // newVTBarang (selalu berdasarkan per barang)
      let barangData = newVTBarang.find((d) => d.no_item === quSO.no_item);
      if (!barangData) {
        barangData = {
          ...templateVTBarang,
          id: idBarang,
          kode_item: quSO.kode_item,
          no_item: quSO.no_item,
          nama_item: quSO.nama_item,
          nama_grp: quSO.nama_grp,
          tebal: parseFloat(quSO.tebal),
          berat: params.cbJenisPreOrder === 'BESI' ? parseFloat(quSO.berat_kontrak) : parseFloat(quSO.berat),
        };
      }
      barangData[`so_${tahun + bulan}`] = 0;

      const barangIndex = newVTBarang.findIndex((d) => d.no_item === quSO.no_item);
      if (barangIndex === -1) {
        newVTBarang.push(barangData);
      } else {
        newVTBarang[barangIndex] = barangData;
      }
    }
  }
  for (const chPreBulan of chPreBulanParams) {
    const { bulan, tahun } = splitYearMonth(chPreBulan);
    const [quPreResult] = await quPre(dbEnt, tahun, bulan, params, whereSQL);
    // console.log('testing quPreResult:', quPreResult.length);
    
    for (const quPre of quPreResult) {
      const bulanStr = `${tahun + bulan}`;
      const prefix = `pre`;
      const suffixes = ['or', 'acc', 'tolak', 'real', 'ost', 'batal'];

      const fieldPrefix = `${prefix}`;
      const fields = suffixes.map((suffix) => `${fieldPrefix}${suffix}_${bulanStr}`);

      let targetObject;
      if (params.rgBarang === false) {
        targetObject = newVTData.find((d) => d.no_item === quPre.no_item);
      } else {
        targetObject = newVTData.find((d) => d.nama_item === quPre.nama_grp);
      }

      if (!targetObject) {
        const newData = {
          ...templateVtData,
          id: ++id,
          kode_item: quPre.kode_item,
          no_item: quPre.no_item,
          nama_item: params.rgBarang === false ? quPre.nama_item : quPre.nama_grp,
          tebal: params.rgBarang === false ? parseFloat(quPre.tebal) : 0,
          berat: params.cbJenisPreOrder === 'BESI' ? parseFloat(quPre.berat_kontrak) : parseFloat(quPre.berat),
        };

        fields.forEach((f) => {
          newData[f] = 0;
        });

        newVTData.push(newData);
        targetObject = newData;
      }
      // Update nilai
      if (params.rgSumData === false) {
        targetObject[`${fieldPrefix}or_${bulanStr}`] += parseFloat(quPre.qty_order);
        targetObject[`${fieldPrefix}acc_${bulanStr}`] += parseFloat(quPre.qty_acc_ho);
        targetObject[`${fieldPrefix}tolak_${bulanStr}`] += parseFloat(quPre.qty_tolak);
        targetObject[`${fieldPrefix}real_${bulanStr}`] += parseFloat(quPre.qty_fdo);
        targetObject[`${fieldPrefix}ost_${bulanStr}`] += parseFloat(quPre.qty_ost);
        targetObject[`${fieldPrefix}batal_${bulanStr}`] += parseFloat(quPre.qty_batal);
      } else {
        const berat = params.cbJenisPreOrder === 'BESI' ? parseFloat(quPre.berat_kontrak) : parseFloat(quPre.berat);
        targetObject[`${fieldPrefix}or_${bulanStr}`] += parseFloat(quPre.qty_order) * berat;
        targetObject[`${fieldPrefix}acc_${bulanStr}`] += parseFloat(quPre.qty_acc_ho) * berat;
        targetObject[`${fieldPrefix}tolak_${bulanStr}`] += parseFloat(quPre.qty_tolak) * berat;
        targetObject[`${fieldPrefix}real_${bulanStr}`] += parseFloat(quPre.qty_fdo) * berat;
        targetObject[`${fieldPrefix}ost_${bulanStr}`] += parseFloat(quPre.qty_ost) * berat;
        targetObject[`${fieldPrefix}batal_${bulanStr}`] += parseFloat(quPre.qty_batal) * berat;
      }

      // Data perbarang
      const barangObject = newVTBarang.find((b) => b.no_item === quPre.no_item);
      if (!barangObject) {
        const newBarang = {
          ...templateVTBarang,
          id: ++idBarang,
          kode_item: quPre.kode_item,
          no_item: quPre.no_item,
          nama_item: quPre.nama_item,
          nama_grp: quPre.nama_grp,
          tebal: parseFloat(quPre.tebal),
          berat: params.cbJenisPreOrder === 'BESI' ? parseFloat(quPre.berat_kontrak) : parseFloat(quPre.berat),
        };

        fields.forEach((f) => {
          newBarang[f] = 0;
        });

        newVTBarang.push(newBarang);
      }
    }
    
      // console.log('testing quPreResult:', newVTData);
  }
  if (params.chStokGudang !== 'all') {
    const chStokGudangParams = params.chStokGudang.split(';');
    for (const chStokGudang of chStokGudangParams) {
      const [quStokRes] = await quStok(params, whereSQL, chStokGudang);
      for (const row of quStokRes) {
        const isByItem = params.rgBarang === false;
        const key = isByItem ? row.no_item : row.nama_grp;

        let target = newVTData.find((d) => (isByItem ? d.no_item === row.no_item : d.nama_item === row.nama_grp));
        if (!target) {
          target = {
            ...templateVtData,
            id: ++id,
            kode_item: row.kode_item,
            no_item: row.no_item,
            nama_item: isByItem ? row.nama_item : row.nama_grp,
            tebal: isByItem ? row.tebal : 0,
            berat: isByItem ? (params.cbJenisPreOrder === 'BESI' ? row.berat_kontrak : row.berat) : 0,
            stgd: 0,
            stgv: 0,
            stgu: 0,
          };
          newVTData.push(target);
        }

        // Hitung stok berdasarkan jenis
        const beratPilihan = params.cbJenisPreOrder === 'BESI' ? row.berat_kontrak : row.berat;
        const qty = row.stok_gudang;

        if (params.rgSumData === false) {
          // Satuan Jumlah
          if (row.jenis === 'P') target.stgd += qty;
          else if (row.jenis === 'E') target.stgv += qty;
          else if (row.jenis === 'I') target.stgu += qty;
        } else {
          // Satuan Berat
          const beratTotal = qty * beratPilihan;
          if (row.jenis === 'P') target.stgd += beratTotal;
          else if (row.jenis === 'E') target.stgv += beratTotal;
          else if (row.jenis === 'I') target.stgu += beratTotal;
        }

        // Simpan ke newVTBarang per item
        let barang = newVTBarang.find((b) => b.no_item === row.no_item);
        if (!barang) {
          barang = {
            ...templateVTBarang,
            id: ++idBarang,
            kode_item: row.kode_item,
            no_item: row.no_item,
            nama_item: row.nama_item,
            nama_grp: row.nama_grp,
            tebal: row.tebal,
            berat: params.cbJenisPreOrder === 'BESI' ? row.berat_kontrak : row.berat,
            stgd: 0,
            stgv: 0,
            stgu: 0,
          };
          newVTBarang.push(barang);
        }
      }
    }
  }
  for (const vtData of newVTData) {
    // console.log('vtData:', vtData);
    id += 1;
    vtData.id = id;
    let tt = 0;
    let i = 0;
    for (const chBulan of chBulanParams) {
      const { tahun, bulan } = splitYearMonth(chBulan);
      if (vtData[`ta_${tahun + bulan}`] > 0) {
        i += 1;
      }
      tt += vtData[`ta_${tahun + bulan}`];
      // console.log('tt:', tt, 'ta_', vtData[`ta_${tahun + bulan}`]);
    }
    vtData.target = tt;
    vtData.avgtarget = i > 0 ? tt / i : 0;
    vtData.uptarget = vtData.avgtarget + (vtData.avgtarget * parseFloat(params.edUDTarget)) / 100 || 0;

    tt = 0;
    i = 0;
    for (const chRealBulan of chRealBulanParams) {
      const { tahun, bulan } = splitYearMonth(chRealBulan);
      if (vtData[`re_${tahun + bulan}`] > 0) {
        i += 1;
      }
      tt += vtData[`re_${tahun + bulan}`];
    }
    vtData.real = tt;
    vtData.avgreal = i > 0 ? tt / i : 0;
    vtData.upreal = vtData.avgreal + vtData.avgreal * (parseFloat(params.edUDRealisasi) / 100) || 0;

    // for (const chBulan of chBulanParams) {
    //   const { tahun, bulan } = splitYearMonth(chBulan);
    // }
    try {
      for (let h = 0; h < chBulanParams.length; h++) {
        const bulankey = chBulanParams[h];
        const isReal = chRealBulanParams.includes(bulankey);
        const checkedBulan = chBulanParams.includes(bulankey);
        const checkedReal = chRealBulanParams.includes(bulankey);

        if (checkedBulan && checkedReal) {
          vtData[`avg_${bulankey}`] = (vtData[`ta_${bulankey}`] + vtData[`re_${bulankey}`]) / 2;
          vtData.avgtargetjual = (vtData.target + vtData.real) / 2;
          vtData.avgaverage = (vtData.avgtarget + vtData.avgreal) / 2;
        } else if (checkedBulan && !checkedReal) {
          vtData[`avg_${bulankey}`] = vtData[`ta_${bulankey}`];
          vtData.avgtargetjual = vtData.target;
          vtData.avgaverage = vtData.avgtarget;
        } else if (!checkedBulan && checkedReal) {
          vtData[`avg_${bulankey}`] = vtData[`re_${bulankey}`];
          vtData.avgtargetjual = vtData.real;
          vtData.avgaverage = vtData.avgreal;
        }
      }
    } catch (error) {
      vtData.avgtargetjual = 0;
    }

    tt = 0;
    i = 0;
    for (const chSOBulan of chSOBulanParams) {
      const { tahun, bulan } = splitYearMonth(chSOBulan);
      if (vtData[`so_${tahun + bulan}`] > 0) {
        i += 1;
      }
      tt += vtData[`so_${tahun + bulan}`];
    }
    vtData.sot = tt;
    if (params.chpreTotOrder) {
      variable.vtotalpreorder = 0;
      tt = 0;
      i = 0;
      for (const chPreOrderBulan of chPreBulanParams) {
        const { tahun, bulan } = splitYearMonth(chPreOrderBulan);
        if (vtData[`preor_${tahun + bulan}`] > 0) {
          i += 1;
        }
        tt += vtData[`preor_${tahun + bulan}`];
      }
      vtData.pretorder = tt;
      variable.vtotalpreorder = tt;
    } else {
      variable.vtotalpreorder = 0;
      tt = 0;
      i = 0;
      for (const chPreOrderBulan of chPreBulanParams) {
        const { tahun, bulan } = splitYearMonth(chPreOrderBulan);
        if (vtData[`preor_${tahun + bulan}`] > 0) {
          i += 1;
        }
        tt += vtData[`preor_${tahun + bulan}`];
      }
      variable.vtotalpreorder = tt;
    }
    if (params.chpreTotAcc) {
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['preacc_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['preacc_' + chPreBulan];
      }
      vtData.pretacc = tt;
    }
    if (params.chpreTotTolak) {
      variable.vtotaltolak = 0;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['pretolak_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['pretolak_' + chPreBulan];
      }
      vtData.prettolak = tt;
      variable.vtotaltolak = tt;
    } else {
      variable.vtotaltolak = tt;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['pretolak_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['pretolak_' + chPreBulan];
      }
      variable.vtotaltolak = tt;
    }
    if (params.chpreTotReal) {
      variable.vtotalrealisasi = 0;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['prereal_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['prereal_' + chPreBulan];
      }

      vtData.pretreal = tt;
      variable.vtotalrealisasi = tt;
    } else {
      variable.vtotalrealisasi = 0;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['prereal_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['prereal_' + chPreBulan];
      }
      variable.vtotalrealisasi = tt;
    }

    if (params.chpreTotBatal) {
      variable.vtotalbatal = 0;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['prebatal_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['prebatal_' + chPreBulan];
      }
      vtData.pretbatal = tt;
      variable.vtotalbatal = tt;
    } else {
      variable.vtotalbatal = 0;
      tt = 0;
      i = 0;
      for (const chPreBulan of chPreBulanParams) {
        if (vtData['prebatal_' + chPreBulan] > 0) {
          i += 1;
        }
        tt += vtData['prebatal_' + chPreBulan];
      }
      variable.vtotalbatal = tt;
    }
    tt = 0;
    i = 0;
    for (const chPreBulan of chPreBulanParams) {
      if (vtData['preost_' + chPreBulan] > 0) {
        i += 1;
      }
      tt += vtData['preost_' + chPreBulan];
    }
    vtData.pret = tt;
    try {
      vtData.stokt = vtData.stgd + vtData.stgv + vtData.stgu;
    } catch (error) {
      vtData.stokt = 0;
    }

    try {
      const vTotal = variable.vtotalpreorder - variable.vtotaltolak - variable.vtotalrealisasi - variable.vtotalbatal;
      // const vTotal = variable.vtotalpreorder - variable.vtotaltolak - variable.vtotalbatal;
      vtData.stokpre = vtData.stokt + vTotal;
    } catch (error) {
      vtData.stokpre = 0;
    }

    vtData.stokpre = isNaN(vtData.stokpre) ? 0 : vtData.stokpre;

    let vbuffer = {};
    if (params.chHitungTarget) {

      if (params.chD1) {
        vtData.bt_1 = vtData.uptarget * 1; // 1 Bulan
        vtData.st_1 = vtData.stokpre - vtData.bt_1;
        vbuffer.st_1 = vtData.st_1;
      }

      if (params.chD2) {
        vtData.bt_2 = vtData.uptarget * 1.5; // 1.5 Bulan
        vtData.st_2 = vtData.stokpre - vtData.bt_2;
        vbuffer.st_2 = vtData.st_2;
      }

      if (params.chD3) {
        vtData.bt_3 = vtData.uptarget * 2; // 2 Bulan
        vtData.st_3 = vtData.stokpre - vtData.bt_3;
        vbuffer.st_3 = vtData.st_3;
      }

      if (params.chD4) {
        vtData.bt_4 = vtData.uptarget * 2.5; // 2.5 Bulan
        vtData.st_4 = vtData.stokpre - vtData.bt_4;
        vbuffer.st_4 = vtData.st_4;
      }

      if (params.chD5) {
        vtData.bt_5 = vtData.uptarget * 3; // 3 Bulan
        vtData.st_5 = vtData.stokpre - vtData.bt_5;
        vbuffer.st_5 = vtData.st_5;
      }

      if (params.chD6) {
        vtData.bt_6 = vtData.uptarget * 4; // 4 Bulan
        vtData.st_6 = vtData.stokpre - vtData.bt_6;
        vbuffer.st_6 = vtData.st_6;
      }
    }
    if (params.chHitungJual) {
      if (params.chD1) {
        vtData.bp_1 = vtData.upreal * 1; // 1 Bulan
        vtData.sp_1 = vtData.stokpre - vtData.bp_1;
        vbuffer.sp_1 = vtData.sp_1;
      }

      if (params.chD2) {
        vtData.bp_2 = vtData.upreal * 1.5; // 1.5 Bulan
        vtData.sp_2 = vtData.stokpre - vtData.bp_2;
        vbuffer.sp_2 = vtData.sp_2;
      }

      if (params.chD3) {
        vtData.bp_3 = vtData.upreal * 2; // 2 Bulan
        vtData.sp_3 = vtData.stokpre - vtData.bp_3;
        vbuffer.sp_3 = vtData.sp_3;
      }

      if (params.chD4) {
        vtData.bp_4 = vtData.upreal * 2.5; // 2.5 Bulan
        vtData.sp_4 = vtData.stokpre - vtData.bp_4;
        vbuffer.sp_4 = vtData.sp_4;
      }

      if (params.chD5) {
        vtData.bp_5 = vtData.upreal * 3; // 3 Bulan
        vtData.sp_5 = vtData.stokpre - vtData.bp_5;
        vbuffer.sp_5 = vtData.sp_5;
      }

      if (params.chD6) {
        vtData.bp_6 = vtData.upreal * 4; // 4 Bulan
        vtData.sp_6 = vtData.stokpre - vtData.bp_6;
        vbuffer.sp_6 = vtData.sp_6;
      }
    }
    if (params.chHitungAverage) {
      if (params.chD1) {
        vtData.ba_1 = vtData.avgtargetjual * 1; // 1 Bulan
        vtData.sa_1 = vtData.stokpre - vtData.ba_1;
        vbuffer.sa_1 = vtData.sa_1;
      }
      if (params.chD2) {
        vtData.ba_2 = vtData.avgtargetjual * 1.5; // 1.5 Bulan
        vtData.sa_2 = vtData.stokpre - vtData.ba_2;
        vbuffer.sa_2 = vtData.sa_2;
      }
      if (params.chD3) {
        vtData.ba_3 = vtData.avgtargetjual * 2; // 2 Bulan
        vtData.sa_3 = vtData.stokpre - vtData.ba_3;
        vbuffer.sa_3 = vtData.sa_3;
      }
      if (params.chD4) {
        vtData.ba_4 = vtData.avgtargetjual * 2.5; // 2.5 Bulan
        vtData.sa_4 = vtData.stokpre - vtData.ba_4;
        vbuffer.sa_4 = vtData.sa_4;
      }
      if (params.chD5) {
        vtData.ba_5 = vtData.avgtargetjual * 3; // 3 Bulan
        vtData.sa_5 = vtData.stokpre - vtData.ba_5;
        vbuffer.sa_5 = vtData.sa_5;
      }
      if (params.chD6) {
        vtData.ba_6 = vtData.avgtargetjual * 4; // 4 Bulan
        vtData.sa_6 = vtData.stokpre - vtData.ba_6;
        vbuffer.sa_6 = vtData.sa_6;
      }
    }
    vtData.order = 0;
    vtData.buffer_kecil = await getBufferKecil(vbuffer);
  }


  return { vtDataNew: newVTData, vtBarangNew: newVTBarang };
};
const DataPOCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const whereSQL = await generateParameterPoCabangDashboard(params);
  let { vtData, vtBarang } = initializeVirtualTables(params);
  const { vtDataNew, vtBarangNew } = await processData(dbEnt, whereSQL, params, vtData, vtBarang);
  return {
    lengthVtData: vtDataNew.length,
    vtDataNew,
    vtBarangNew,
  };
};

const MasterPreorder = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT *,
          CAST(CASE approval
                  WHEN 'Y' THEN 'Disetujui'
                  WHEN 'N' THEN 'Ditolak'
                  WHEN 'C' THEN 'Koreksi'
                  ELSE 'Baru'
                END
            AS CHAR(10)) app1,
          CAST(CASE approval2
                  WHEN 'Y' THEN 'Disetujui'
                  WHEN 'N' THEN 'Ditolak'
                  WHEN 'C' THEN 'Koreksi'
                  ELSE 'Baru'
                END
            AS CHAR(10)) app2
    FROM tb_m_preorder
    WHERE STATUS="Temp" AND jenis_preorder='${params.param1}'`;
  return dbEnt.query(selectSql);
}

const DetailPreorder = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT a.*,IFNULL(b.harga5,0) AS harga5,IFNULL(b.harga_kontrak,0) AS harga_kontrak,IFNULL(b.harga_kontrak2,0) AS harga_kontrak2,
      b.no_item,IFNULL( DATE_FORMAT(d.tgl_revisi, "%d-%m-%Y"),"") AS tgl_revisi,
      #udf_berat_item(b.kode_item,-1)  as brt,
      IFNULL(c.no_so,'') AS no_so,
      "" AS tombol 
      FROM tb_d_preorder a 
      LEFT OUTER JOIN tb_m_item b ON a.kode_item=b.kode_item
      LEFT OUTER JOIN tb_m_so c ON c.kode_so=a.kode_so
      LEFT OUTER JOIN (
      SELECT MAX(tgl_revisi) AS tgl_revisi,no_item FROM tb_hms_hargakontrak  
      GROUP BY no_item) d ON d.no_item=b.no_item
      where a.kode_preorder=:kode_preorder AND jenis_preorder=:jenis_preorder`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_preorder: params.param1,
      jenis_preorder: params.param2,
    }
  });
}

const VtBatchPoCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT DISTINCT IFNULL(MAX(a.batch),0) AS batch FROM tb_d_preorder a
      LEFT OUTER JOIN tb_m_preorder b ON b.kode_preorder=a.kode_preorder
      WHERE b.status="TEMP"`;

return dbEnt.query(selectSql);
}

const HargaMinimal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT a.no_item, IFNULL(a.harga5,0) AS harga5,IFNULL(a.harga_kontrak,0) AS harga_kontrak,
      IFNULL(a.harga_kontrak2,0) AS harga_kontrak2,IFNULL( DATE_FORMAT(b.tgl_revisi, "%d-%m-%Y"),"") AS tgl_revisi FROM tb_m_item a 
      LEFT OUTER JOIN(
      SELECT MAX(tgl_revisi) AS tgl_revisi,no_item FROM tb_hms_hargakontrak
      GROUP BY no_item) b ON b.no_item=a.no_item
      WHERE a.no_item  IN (:kode_item)`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_item: params.param1.split(';'),
    }
  })
}

const KategoriPOCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT DISTINCT UPPER(kategori) grp FROM tb_m_kategori  WHERE IFNULL(kategori,"")<>"" AND kategori IN("BESI", "BESI BETON EXTERNAL", "BESI BETON FULL SNI","BESI BETON INTERNAL","BESI KONTRAK") ORDER BY kategori`;
  if (params.param1 && params.param1 !== 'BESI') {
    selectSql = `SELECT DISTINCT UPPER(kategori) grp FROM tb_m_kategori  WHERE IFNULL(kategori,"")<>"" AND kategori NOT IN("BESI", "BESI BETON EXTERNAL", "BESI BETON FULL SNI","BESI BETON INTERNAL","BESI KONTRAK") ORDER BY kategori`;
  }
  return dbEnt.query(selectSql);
}

const ListSubmitPreOrderCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT a.*,IFNULL(b.harga5,0) AS harga5,IFNULL(b.harga_kontrak,0) AS harga_kontrak,IFNULL(b.harga_kontrak2,0) AS harga_kontrak2,
      b.no_item,IFNULL( DATE_FORMAT(d.tgl_revisi, "%d-%m-%Y"),"") AS tgl_revisi,
      #udf_berat_item(b.kode_item,-1)  as brt,
      IFNULL(c.no_so,'') AS no_so,
      "" AS tombol 
      FROM tb_d_preorder a 
      LEFT OUTER JOIN tb_m_item b ON a.kode_item=b.kode_item
      LEFT OUTER JOIN tb_m_so c ON c.kode_so=a.kode_so
      LEFT OUTER JOIN (
      SELECT MAX(tgl_revisi) AS tgl_revisi,no_item FROM tb_hms_hargakontrak  
      GROUP BY no_item) d ON d.no_item=b.no_item`;

  let conditions = [];
  if (params.param1 !== 'all') {
    conditions.push(`a.jenis_preorder='${params.param1}'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`a.kode_preorder='${params.param2}'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.kode_so='${params.param3}'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ' + conditions.join(' AND ');
  }
  return await dbEnt.query(selectSql);
};

const TempPOCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT ifnull(a.harga5,0) as harga5,ifnull(a.harga_kontrak,0) as harga_kontrak, 
                                   ifnull(a.harga_kontrak2,0) as harga_kontrak2,IFNULL( DATE_FORMAT(b.tgl_revisi, "%d-%m-%Y"),"") AS tgl_revisi FROM tb_m_item a  
                                   LEFT OUTER JOIN( 
                                    SELECT MAX(tgl_revisi) AS tgl_revisi,no_item FROM tb_hms_hargakontrak 
                                    GROUP BY no_item) b ON b.no_item=a.no_item 
                                    WHERE a.no_item= :no_item
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      no_item: params.param1,
    },
  });
};

const queryNullFormatter = (data) => {
  if (data !== null) {
    return `'${data}'`;
  } else {
    return null;
  }
}

const getLastArray = (arr) => {
  const arrData = arr ? arr.split(';') : [];
  const lastArr = arrData.length > 0 ? arrData[arrData.length - 1] : '';
  return lastArr;
}

const paramToBodyFormatter = (params, reverse = false) => {
  let body = {
    entitas: params.entitas,
    kode_preorder: params.kode_preorder,
    id_preorder: params.id_preorder,
    kode_item: params.kode_item,
    jenis_preorder: params.param1,
    tgl_stok: params.param2,
    no_item: (params.param3 !== 'all') ? params.param3 : null,
    nama_item: (params.param4 !== 'all') ? params.param4 : null,
    kategori: (params.param5 !== 'all') ? params.param5 : null,
    kelompok: (params.param6 !== 'all') ? params.param6 : null,
    merek: (params.param7 !== 'all') ? params.param7 : null,
    golongan: (params.param8 !== 'all') ? params.param8 : null,
    klasifikasi: (params.param9 !== 'all') ? params.param9 : null,
    tahun_target: splitYearMonth(getLastArray(params.param10)).tahun,
    // bulan_target: splitYearMonth(lastParam10).bulan,
    bulan_target: '',
    ud_target: params.param11,
    app_target: (stringToBoolean(params.param12) === true) ? 1 : 0,
    tahun_real: splitYearMonth(getLastArray(params.param13)).tahun,
    // bulan_real: splitYearMonth(params.param13).bulan,
    bulan_real: '',
    ud_real: params.param14,
    trx_real: (stringToBoolean(params.param15) === true) ? 1 : 0,
    tahun_so: splitYearMonth(getLastArray(params.param16)).tahun,
    // bulan_so: splitYearMonth(params.param16).bulan,
    bulan_so: '',
    app_so: params.param17,
    tahun_pre: splitYearMonth(getLastArray(params.param18)).tahun,
    // bulan_pre: splitYearMonth(params.param18).bulan,
    bulan_pre: '',
    app_pre: params.param41 ? params.param41 : 0,
    gudang: params.param25,
    pred1: (stringToBoolean(params.param26) === true) ? 1 : 0,
    pred2: (stringToBoolean(params.param27) === true) ? 1 : 0,
    pred3: (stringToBoolean(params.param28) === true) ? 1 : 0,
    pred4: (stringToBoolean(params.param29) === true) ? 1 : 0,
    pred5: (stringToBoolean(params.param30) === true) ? 1 : 0,
    pred6: (stringToBoolean(params.param31) === true) ? 1 : 0,
    kilogram: (stringToBoolean(params.param32) === true) ? 1 : 0,
    analisa_target: (stringToBoolean(params.param33) === true) ? 1 : 0,
    analisa_jual: (stringToBoolean(params.param34) === true) ? 1 : 0,
    analisa_average: (stringToBoolean(params.param35) === true) ? 1 : 0,
    group_barang: (stringToBoolean(params.param36) === true) ? 1 : 0,
    hitung_target: (stringToBoolean(params.param37) === true) ? 1 : 0,
    hitung_jual: (stringToBoolean(params.param38) === true) ? 1 : 0,
    hitung_average: (stringToBoolean(params.param39) === true) ? 1 : 0,
    pretotorder: (stringToBoolean(params.param19) === true) ? 1 : 0,
    pretotacc: (stringToBoolean(params.param20) === true) ? 1 : 0,
    pretottolak: (stringToBoolean(params.param21) === true) ? 1 : 0,
    pretotbatal: (stringToBoolean(params.param24) === true) ? 1 : 0,
  };
  if (reverse) {
    body = {
      ...params,
    app_target: (Number(params.app_target) === 1) ? true : false,
    trx_real: (Number(params.trx_real) === 1) ? true : false,
    pred1: (Number(params.pred1) === 1) ? true : false,
    pred2: (Number(params.pred2) === 1) ? true : false,
    pred3: (Number(params.pred3) === 1) ? true : false,
    pred4: (Number(params.pred4) === 1) ? true : false,
    pred5: (Number(params.pred5) === 1) ? true : false,
    pred6: (Number(params.pred6) === 1) ? true : false,
    kilogram: (Number(params.kilogram) === 1) ? true : false,
    analisa_target: (Number(params.analisa_target) === 1) ? true : false,
    analisa_jual: (Number(params.analisa_jual) === 1) ? true : false,
    analisa_average: (Number(params.analisa_average) === 1) ? true : false,
    group_barang: (Number(params.group_barang) === 1) ? true : false,
    hitung_target: (Number(params.hitung_target) === 1) ? true : false,
    hitung_jual: (Number(params.hitung_jual) === 1) ? true : false,
    hitung_average: (Number(params.hitung_average) === 1) ? true : false,
    pretotorder: (Number(params.pretotorder) === 1) ? true : false,
    pretotacc: (Number(params.pretotacc) === 1) ? true : false,
    pretottolak: (Number(params.pretottolak) === 1) ? true : false,
    pretotbatal: (Number(params.pretotbatal) === 1) ? true : false
    }
  }

  return body;
}

const SimpanPreOrderCabang = async (body, dbEnt, t) => {
  try {
    
    const [ucode] = await getSp_GenerateUcode(body.entitas, 'PR');

    let kodePreorder = (body.kode_preorder || body.kode_preorder !== '') ? body.kode_preorder : ucode[0]['@pUcode'];

    const quSaveMaster = `INSERT INTO tb_m_preorder (entitas, kode_preorder, no_preorder, tgl_preorder, keterangan, status, userid, tgl_update, approval, tgl_approval, approval2, tgl_approval2, export, jenis_preorder, bulan_po)
        VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quUpdateMaster = `UPDATE tb_m_preorder SET tgl_preorder = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, approval2 = ?, tgl_approval2 = ?, export = ?, jenis_preorder = ?, bulan_po = ?
        WHERE entitas = ? AND kode_preorder = ?`;
    const quDeleteDetail = `DELETE FROM tb_d_preorder WHERE entitas = :entitas AND kode_preorder = :kode_preorder`;
    let quInsertDetail = `INSERT INTO tb_d_preorder ( entitas, kode_preorder, id_preorder, kode_item, diskripsi, berat_order, berat_sisa, qty, qty_sisa, qty_batal, diameter, acc, acc_om, alasan, alasan_om, jenis_preorder, kode_so, id_so, qty_om,berat_om,brt, bulan_po, qty_block, berat_block, batch, alasan_order )
        VALUES `;
    let quInsertDetailPusat = `INSERT INTO tb_d_preorder ( entitas, kode_preorder, id_preorder, kode_item, diskripsi, berat_order, berat_sisa, qty, qty_sisa, qty_batal, diameter, acc, acc_om, alasan, alasan_om, jenis_preorder, kode_so, id_so, qty_om,berat_om,brt, bulan_po, qty_block, berat_block, batch, alasan_order )
        VALUES `;
    // const quDeleteMaster = `DELETE FROM tb_m_preorder WHERE entitas = :entitas AND kode_preorder = :kode_preorder`;
        
    const { preapprove, preorder } = body;
    if ((preapprove === 'approval1') && (preorder === 'ditolak')) {
      body.approval = 'N';
      body.tgl_approval = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Tertutup';
    } else if ((preapprove === 'approval2') && (preorder === 'ditolak')) {
      body.approval2 = 'N';
      body.tgl_approval2 = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Tertutup';
    } else if ((preapprove === 'approval1') && (preorder === 'koreksi')) {
      body.approval = 'C';
      body.tgl_approval = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Temp';
    } else if ((preapprove === 'approval2') && (preorder === 'koreksi')) {
      body.approval2 = 'C';
      body.tgl_approval2 = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Temp';
    } else if ((preapprove === 'approval1') && (preorder === 'disetujui')) {
      body.approval = 'Y';
      body.tgl_approval = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Temp';
    } else if ((preapprove === 'approval2') && (preorder === 'disetujui')) {
      body.approval2 = 'Y';
      body.tgl_approval2 = moment().format('YYYY-MM-DD HH:mm:ss');
      body.status = 'Tertutup';

      const dbPools = await initializeBranchConnections();
      const dbPusat = dbPools.pools['898'];

      const [getMasterPusat] = await dbPusat.query(`SELECT * FROM tb_m_preorder WHERE entitas = ? AND kode_preorder = ?`, {
        replacements: [body.entitas, kodePreorder]
      });



      if (getMasterPusat.length > 0) {
        body.approval2 = 'Y';
        body.status = 'Tertutup';
      } else {

        //export ke pusat
        const exportPusatMaster = await dbPusat.query(quSaveMaster, {
          replacements: [
            body.entitas,
            kodePreorder,
            body.no_preorder,
            body.tgl_preorder,
            body.keterangan,
            body.status,
            body.userid,
            body.tgl_update,
            body.approval,
            body.tgl_approval,
            body.approval2,
            body.tgl_approval2,
            body.export,
            body.jenis_preorder,
            body.bulan_po,
          ],
        }
        )
  
        //hapus detail preorder cabang
        const deleteDetail = await dbPusat.query(quDeleteDetail, {
          replacements: {
            entitas: body.entitas,
            kode_preorder: kodePreorder,
            // id_preorder: body.id_preorder
          }
        })

        if (body.detail.length > 0) {

          await Promise.all([deleteDetail]);

          let detailValues = [];
          for (const item of body.detail) {
            detailValues.push(`(${queryNullFormatter(body.entitas)}, ${queryNullFormatter(kodePreorder)}, ${queryNullFormatter(item.id_preorder)}, ${queryNullFormatter(item.kode_item)}, ${queryNullFormatter(item.diskripsi)}, ${queryNullFormatter(item.berat_order)}, ${queryNullFormatter(item.berat_sisa)}, ${queryNullFormatter(item.qty)}, ${queryNullFormatter(item.qty_sisa)}, ${queryNullFormatter(item.qty_batal)}, ${queryNullFormatter(item.diameter)}, ${queryNullFormatter(item.acc)}, ${queryNullFormatter(item.acc_om)}, ${queryNullFormatter(item.alasan)}, ${queryNullFormatter(item.alasan_om)}, ${queryNullFormatter(item.jenis_preorder)}, ${queryNullFormatter(item.kode_so)}, ${queryNullFormatter(item.id_so)}, ${queryNullFormatter(item.qty_om)}, ${queryNullFormatter(item.berat_om)}, ${queryNullFormatter(item.brt)}, ${queryNullFormatter(item.bulan_po)}, ${queryNullFormatter(item.qty_block)}, ${queryNullFormatter(item.berat_block)}, ${queryNullFormatter(item.batch)}, ${queryNullFormatter(item.alasan_order)})`);
          }
          
          if (detailValues.length > 0) {
            quInsertDetailPusat += detailValues.join(',');
          }
          //simpan detail preorder terbaru
          await dbPusat.query(quInsertDetailPusat);
      }
  
        if (!exportPusatMaster) {
          body.approval2 = 'C';
          body.tgl_approval2 = moment().format('YYYY-MM-DD HH:mm:ss');
          body.status = 'Temp';
        }
      }

    }

    if(body.kode_preorder || body.kode_preorder !== ''){
      
      console.log('yg lama inimah');
      await dbEnt.query(quUpdateMaster, {
        replacements: [
            body.tgl_preorder,
            body.keterangan,
            body.status,
            body.userid,
            body.tgl_update,
            body.approval,
            body.tgl_approval,
            body.approval2,
            body.tgl_approval2,
            body.export,
            body.jenis_preorder,
            body.bulan_po,
            body.entitas,
            kodePreorder
        ],
      });
    } else {
      await dbEnt.query(quSaveMaster, {
         replacements: [
           body.entitas,
           kodePreorder,
           body.no_preorder,
           body.tgl_preorder,
           body.keterangan,
           body.status,
           body.userid,
           body.tgl_update,
           body.approval,
           body.tgl_approval,
           body.approval2,
           body.tgl_approval2,
           body.export,
           body.jenis_preorder,
           body.bulan_po,
         ],
       }
     )
    }

    //hapus detail preorder cabang
    const deleteDetail = await dbEnt.query(quDeleteDetail, {
      replacements: {
        entitas: body.entitas,
        kode_preorder: kodePreorder,
        // id_preorder: body.id_preorder
      }
    })

    if (body.detail.length > 0) {

        await Promise.all([deleteDetail]);

        let detailValues = [];
        for (const item of body.detail) {
          detailValues.push(`(${queryNullFormatter(body.entitas)}, ${queryNullFormatter(kodePreorder)}, ${queryNullFormatter(item.id_preorder)}, ${queryNullFormatter(item.kode_item)}, ${queryNullFormatter(item.diskripsi)}, ${queryNullFormatter(item.berat_order)}, ${queryNullFormatter(item.berat_sisa)}, ${queryNullFormatter(item.qty)}, ${queryNullFormatter(item.qty_sisa)}, ${queryNullFormatter(item.qty_batal)}, ${queryNullFormatter(item.diameter)}, ${queryNullFormatter(item.acc)}, ${queryNullFormatter(item.acc_om)}, ${queryNullFormatter(item.alasan)}, ${queryNullFormatter(item.alasan_om)}, ${queryNullFormatter(item.jenis_preorder)}, ${queryNullFormatter(item.kode_so)}, ${queryNullFormatter(item.id_so)}, ${queryNullFormatter(item.qty_om)}, ${queryNullFormatter(item.berat_om)}, ${queryNullFormatter(item.brt)}, ${queryNullFormatter(item.bulan_po)}, ${queryNullFormatter(item.qty_block)}, ${queryNullFormatter(item.berat_block)}, ${queryNullFormatter(item.batch)}, ${queryNullFormatter(item.alasan_order)})`);
        }
        if (detailValues.length > 0) {
          quInsertDetail += detailValues.join(',');
        }
        //simpan detail preorder terbaru
        await dbEnt.query(quInsertDetail);
    }
    
    if (body.params && body.params.length > 0) {
      const paramData = body.params.map((param) => {
        return {
          ...paramToBodyFormatter({...param, entitas: body.entitas, kode_preorder: kodePreorder})
        }
      })
      
      const quDeleteParam = `DELETE FROM tb_d_preorder_param WHERE entitas = :entitas AND kode_preorder = :kode_preorder`;

      const deleteParam = await dbEnt.query(quDeleteParam, {
        replacements: {
          entitas: body.entitas,
          kode_preorder: body.kode_preorder
        },
        transaction: t
      });
    
      await Promise.all([deleteParam]);

      await SimpanParamPOCabang(paramData, dbEnt, t);
    }

    return {
      status: true,
      message: 'Success',
      data: {
        no_preorder: body.no_preorder,
      }
    }
  } catch (error) {
      console.error('Error saving data', error);
      throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}

const ParamPoCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_d_preorder_param where entitas = :entitas AND kode_preorder=:kode_preorder AND jenis_preorder=:jenis_preorder AND kode_item IN (:kode_item) AND id_preorder = :id_preorder`;
  const [result] = await dbEnt.query(selectSql, {
    replacements: {
      entitas: ent,
      kode_preorder: params.param1,
      jenis_preorder: params.param2,
      kode_item: params.param3.split(';'),
      id_preorder: params.param4
    },
  });
  const data = result.map((item) => paramToBodyFormatter(item, true));
  // console.log('data', data);
  return data;
};

const SimpanParamPOCabang = async (body, dbEnt, t) => {
  try {
    const paramFields = Object.keys(body[0]);
    const paramPlaceholders = body.map(() => `(${paramFields.map(() => '?').join(', ')})`).join(', ');
    
    const quInsertParam = `INSERT INTO tb_d_preorder_param (${paramFields.join(', ')}) VALUES ${paramPlaceholders}`;
    const values = body.flatMap(param => Object.values(param));
    await dbEnt.query(quInsertParam, {
      replacements: values,
      transaction: t
    });
  } catch (error) {
    console.error('Error saving parameter data', error);
    throw new Error(`Error saving parameter data: ${error.original ?? error}`);    
  }
}
module.exports = {
  DaftarBarang,
  HistoryPreOrderCabang,
  DataPOCabang,
  ListSubmitPreOrderCabang,
  TempPOCabang,
  MasterPreorder,
  SimpanPreOrderCabang,
  HargaMinimal,
  KategoriPOCabang,
  VtBatchPoCabang,
  DetailPreorder,
  ParamPoCabang
};
