const { initializeBranchConnections } = require('../../../../config/orm');

const ListPiutangARDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT *
FROM
(
(
SELECT kode_sj AS kode_dokumen,
       0 AS id, 'Surat Jalan' AS dokumen,
       b.no_cust AS kode, c.nama_relasi,       
       no_sj AS no_dokumen, tgl_sj AS tanggal, tgl_trxsj AS tgl_kirim,
       status AS status_app,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxsj)) * -1 AS od,
       ifnull(no_reff,'Belum Terima') as proses
FROM tb_m_sj a
LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
WHERE STATUS<>'Tertutup'
)
UNION ALL
(
SELECT DISTINCT
       mt.kode_ttb AS kode_dokumen,
       1 AS id, 'Tanda Terima Barang' AS dokumen,
       mc.no_cust AS kode, mi.nama_relasi,       
       mt.no_ttb AS no_dokumen, mt.tgl_ttb AS tanggal, mt.tgl_ttb AS tgl_kirim,
       mt.status AS status_app,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(mt.tgl_ttb)) * -1 AS od,
       null as proses
FROM tb_d_sj d
LEFT JOIN tb_d_fj df ON df.kode_sj=d.kode_sj AND df.id_sj=d.id_sj 
LEFT JOIN tb_d_ttb dt ON dt.kode_sj=d.kode_sj AND dt.id_sj=d.id_sj
LEFT JOIN tb_d_mk dk ON dk.kode_ttb=dt.kode_ttb AND dk.id_ttb=dt.id_ttb
LEFT JOIN tb_m_ttb mt ON mt.kode_ttb=dt.kode_ttb
LEFT JOIN tb_m_fj mf ON mf.kode_fj=df.kode_fj
LEFT JOIN tb_m_item i ON i.kode_item=dt.kode_item
LEFT JOIN tb_m_cust mc ON mc.kode_cust=mt.kode_cust
LEFT JOIN tb_m_relasi mi ON mi.kode_relasi=mc.kode_relasi
WHERE mt.kode_ttb IS NOT NULL
# AND mt.tgl_ttb BETWEEN '2010-01-01' AND '2010-12-31 23:59:59'
 AND mf.status <> "Tertutup"
 AND d.qty_std=df.qty_std -- Cek kuantitas Surat Jalan sama dengan Faktur
 AND dk.kode_ttb IS NULL -- Cek ada TTB tapi tidak ada Memo Kredit
)
) a
ORDER BY id,tanggal,no_dokumen
;`;
  return dbEnt.query(selectSql);
};

const quPiutangDashboardAR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
-- Reminder Piutang
SELECT a.kode_cust,c.no_cust,r.nama_relasi, s.nama_sales,
       a.kode_fj, a.no_fj, a.tgl_fj, a.tgl_trxfj,t.nama_termin,t.tempo, 
       ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxfj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY))))*-1
       AS od,
       (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) AS sisa       
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_sales
WHERE 
  ((IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) > 0)
  AND    
  (((TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY))))*-1)+ :hari > 0)
ORDER BY c.no_cust,r.nama_relasi,(TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxfj)) * -1) DESC,no_fj     
;  
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      hari: params.param2,
    },
  });
};

const quWarkatDashboardAR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        -- Reminder Warkat
SELECT a.kode_dokumen, 
       IF(a.dokumen="BM","BM","PPI") AS jns,
       IFNULL(c.no_cust,d.no_supp) AS no_relasi,
       IFNULL(IFNULL(r.nama_relasi,re.nama_relasi),a.kepada) AS nama_relasi,
       a.no_dokumen, a.tgl_dokumen, a.no_warkat, a.tgl_valuta,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1
       AS od,
       ABS(a.jumlah_mu) AS sisa,
       a.tgl_setorgiro, a.kode_akun_debet, ak.no_akun, ak.nama_akun, ak.tipe  
FROM tb_m_keuangan a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_supp d ON d.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_relasi re ON re.kode_relasi=d.kode_relasi
LEFT JOIN tb_m_akun ak on ak.kode_akun=a.kode_akun_debet
WHERE
  ((a.dokumen="PU") OR (a.dokumen="BM")) AND
  (a.kosong="B" OR a.kosong="W" OR
  (a.kosong="0" AND TRIM(IFNULL(a.no_warkat,''))<>''))
  AND    
  ((TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1)+ :hari > 0)  
;

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      hari: params.param2,
    },
  });
};
const quArDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT
       a.kode_cust,s.no_cust,r.nama_relasi AS nama_cust,a.no_fj,a.tgl_fj,a.tgl_kirim,
       ADDDATE(DATE(a.tgl_kirim), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_kirim)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_kirim), INTERVAL t.tempo DAY))))*-1
       AS od,
       SUM(a.kurang) AS sisa_piutang,
       sl.no_sales,sl.nama_sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS wilayah,
       t.tempo,t.nama_termin
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj, a.tgl_trxfj AS tgl_kirim,

#  IF(DATEDIFF(:akhir,a.tgl_trxfj)>=0,
#  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
#  (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
#  IFNULL(a.lunas_mu,0), 0))))
#  , 0)
#  AS kurang
  
  IF(DATEDIFF(:akhir,a.tgl_trxfj)>=0,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE tgl_mk <= :akhir AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= :akhir 
      AND IF(DATE(:akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= :akhir 
      AND IF(DATE(:akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) 

  , 0)
  AS kurang
    
FROM tb_m_fj a
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
#    FROM tb_d_penerimaan a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#    WHERE (b.tgl_dokumen <= :akhir) AND 
#          (IF(DATE(:akhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE))
#    GROUP BY a.kode_fj
#  ) b ON (b.kode_fj=a.kode_fj)
#LEFT JOIN
#  (
#    SELECT kode_fj, SUM(netto_mu) memo_mu
#    FROM tb_m_mk  
#    WHERE (tgl_mk <= :akhir)
#    GROUP BY kode_fj
#  ) c ON (c.kode_fj=a.kode_fj)
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = a.kode_cust  
WHERE (a.bd<>"Y") AND (a.tgl_trxfj <= :akhir) AND (LOWER(s.tipe)<>"grup")
  AND (TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxfj)) * -1)>= :hari
  AND ((TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY))))*-1)>=0
HAVING (kurang>0) 
) AS a
LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT OUTER JOIN tb_m_area sa ON sa.kode_area=s.kode_area
GROUP BY a.no_fj
HAVING (sisa_piutang>0)

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      akhir: params.param1 + ' 23:59:59',
      hari: params.param2,
    },
  });
};
const quApDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT m.kode_supp, s.no_supp, r.nama_relasi AS nama_supp,
       p.no_reff AS no_sj, p.tgl_sj, m.no_fb, m.tgl_fb,
       ADDDATE(DATE(m.tgl_fb), INTERVAL t.tempo DAY) 
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_fb)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(m.tgl_fb), INTERVAL t.tempo DAY))))*-1
       AS od,
                            
#       (IFNULL(m.netto_mu,0) - IFNULL(m.memo_mu,0) - IFNULL(l.bayar,0))
#       AS sisa_hutang,

  IFNULL(m.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=m.kode_fb
      AND bb.tgl_dokumen <= :akhir 
      AND IF(DATE(:akhir) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=m.kode_fb AND mm.tgl_mpb <= :akhir
  ),0)  
  ) AS sisa_hutang,
  
       t.tempo,t.nama_termin
       
FROM tb_m_fb m
LEFT OUTER JOIN tb_m_lpb p ON p.kode_lpb=m.kode_lpb
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=m.kode_termin
#LEFT OUTER JOIN
#(SELECT a.*, SUM(a.bayar_mu) bayar
# FROM tb_d_pembayaran a
# GROUP BY a.kode_fb) l ON l.kode_fb=m.kode_fb
WHERE #(IFNULL(m.netto_mu,0)-IFNULL(m.memo_mu,0)-IFNULL(l.bayar,0)) > 0  AND 
       TIMESTAMPDIFF(DAY,CURDATE(),(ADDDATE(DATE(m.tgl_fb), INTERVAL t.tempo DAY))) <=0 
  AND m.tgl_fb <= :akhir
HAVING (sisa_hutang>0)   
ORDER BY s.no_supp,p.tgl_sj,m.no_fb



   `;
  return dbEnt.query(selectSql, {
    replacements: {
      akhir: params.param1 + ' 23:59:59',
    },
  });
};

const quWarkatUpdate = async (body, dbEnt, t) => {
  try {
    const quWarkat = `UPDATE tb_m_keuangan SET tgl_setorgiro = ?, kode_akun_debet = ? WHERE kode_dokumen = ?`;
    const quWarkatValue = [body.tgl_setorgiro, body.kode_akun_debet, body.kode_dokumen];
    await dbEnt.query(quWarkat, {
      replacements: quWarkatValue,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListPiutangARDashboard,
  quPiutangDashboardAR,
  quWarkatDashboardAR,
  quArDashboard,
  quApDashboard,
  quWarkatUpdate,
};
