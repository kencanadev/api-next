const moment = require('moment');
const { initializeBranchConnections } = require('../../../../../config/orm');
const queryInformasiDetailSalesman = () => {
  return {
    quInfoCust: `SELECT m.*,
  d.piutang,d.warkat,if(aktif='Y', '' , 'Non Aktif') as st,

(SELECT IFNULL(SUM(d.jumlah_mu /qty_std * qty_sisa),0) 
 FROM tb_d_so d
 LEFT OUTER JOIN tb_m_so m ON m.kode_so=d.kode_so
 WHERE qty_sisa > 0 AND m.approval=1 AND kode_sales =@kode_sales)
 +
 (
 SELECT IFNULL(SUM(d.jumlah_mu /qty_std * qty_sisa),0) 
 FROM tb_d_do d
 LEFT OUTER JOIN tb_m_so m ON m.kode_so=d.kode_so
 WHERE qty_sisa > 0 AND kode_sales =@kode_sales)
 +
 (SELECT IF(b.a < 0,0,a) 
  FROM (
    SELECT IFNULL(SUM(d.jumlah_mu /qty_std * (qty_sisa-qty_retur)),0) AS a 
    FROM tb_d_sj d
    LEFT OUTER JOIN tb_m_so m ON m.kode_so=d.kode_so
    WHERE (qty_sisa-qty_retur) > 0 AND kode_sales =@kode_sales) b) 
  AS otd_order
 
FROM tb_m_sales m
LEFT JOIN (
SELECT 
   kode_sales,SUM(sisa_piutang) AS piutang, SUM(sisa_warkat) AS warkat
FROM
(
(
# PIUTANG PELANGGAN =====================================================================
SELECT
   a.tgl_fj,a.kode_sales, SUM(a.kurang) AS sisa_piutang, 0 AS sisa_warkat
FROM
(
SELECT
  a.tgl_fj, a.kode_sales, 
  IF(DATEDIFF(@TAkhir,a.tgl_fJ)>=0,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
  (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
   IFNULL(a.lunas_mu,0), 0))))
  , 0)
  AS kurang
FROM tb_m_fj a
LEFT JOIN
  (
    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
    FROM tb_d_penerimaan a
    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
    LEFT JOIN tb_m_fj c ON (c.kode_fj=a.kode_fj)
    WHERE (b.tgl_dokumen <= @TAkhir) AND IF(DATE(@TAkhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
     -- AND IFNULL(b.kosong,"")<>"T"
     -- AND (LOWER(s.tipe)<>"cabang") 
        AND (c.kode_sales = @kode_sales)
    GROUP BY a.kode_fj
  ) b ON (b.kode_fj=a.kode_fj)
LEFT JOIN
  (
    SELECT kode_fj, SUM(netto_mu) memo_mu
    FROM tb_m_mk  
    WHERE tgl_mk <= @TAkhir
    GROUP BY kode_fj
  ) c ON (c.kode_fj=a.kode_fj)
  LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @TAkhir) 
  -- AND (LOWER(s.tipe)<>"cabang") 
     AND (a.kode_sales = @kode_sales)
) AS a
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir)  
     AND (a.kode_sales = @kode_sales)
GROUP BY a.kode_sales
)

UNION ALL

# WARKAT ==========================================================================
(
SELECT 
   a.tgl_fj,a.kode_sales, 0 AS sisa_piutang, SUM(a.kurang) AS sisa_warkat
FROM
(
SELECT
  c.tgl_fj, c.kode_sales, 
  IF(DATEDIFF(@TAkhir,c.tgl_fj) >= 0, IFNULL(b.bayar_mu,0) , 0) AS kurang
FROM
tb_m_keuangan a
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_termin t ON (t.kode_termin=c.kode_termin)
WHERE a.dokumen="PU"
    AND
      (
        a.kosong="B"
        OR (a.kosong="T" AND tgl_pengakuan > @TAkhir)
        OR (a.kosong="C" AND tgl_pengakuan > @TAkhir)
      )
    AND (a.tgl_dokumen <= @TAkhir) 
    AND (c.kode_sales = @kode_sales)
) AS a

LEFT JOIN tb_m_sales sl ON (sl.kode_sales=a.kode_sales)
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir) 
 -- AND LOWER(s.tipe)<>"cabang"   
    AND (a.kode_sales = @kode_sales)
GROUP BY a.tgl_fj
)    

) a
WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0)
 AND (a.kode_sales = @kode_sales)
 AND (a.tgl_fj <= @Takhir)
 GROUP BY kode_sales 
 ) d ON d.kode_sales=m.kode_sales
 WHERE m.kode_sales=@kode_sales
;`,
    quOmset: `SELECT CASE 
         WHEN bln=1 THEN 'Januari'
         WHEN bln=2 THEN 'Februari'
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
       END AS bulan,     
       SUM(total_mu) AS penjualan, 
   #    SUM(harga_jual*unit) AS penjualan, 
       SUM(harga_pokok*unit) AS hpp,
   #    SUM(harga_jual*unit) - SUM(harga_pokok*unit) AS labarugi  
       SUM(total_mu) - SUM(harga_pokok*unit) AS labarugi  
FROM       
(
SELECT MONTH(mj.tgl_fj) AS bln, 0 AS total_mu, 
       fj.qty_std AS unit, 
       IFNULL(sj.hpp,0) AS harga_pokok,     
       (IFNULL(fj.jumlah_mu,0)*IFNULL(fj.kurs,1))/IFNULL(fj.qty_std,1) AS harga_jual
FROM tb_d_fj fj
LEFT OUTER JOIN tb_m_fj mj ON mj.kode_fj=fj.kode_fj
LEFT OUTER JOIN tb_d_sj sj ON sj.kode_sj=fj.kode_sj AND sj.id_sj=fj.id_sj
WHERE LEFT(mj.kode_fj,2)='FJ' AND mj.tgl_fj BETWEEN @awal AND @akhir 
     AND mj.kode_sales LIKE @kode_sales
UNION ALL
SELECT MONTH(mj.tgl_fj) AS bln, 0 AS total_mu, 
       fj.qty_std AS unit, 
       IFNULL(sj.hpp,0) AS harga_pokok,     
       (IFNULL(fj.jumlah_mu,0)*IFNULL(fj.kurs,1))/IFNULL(fj.qty_std,1) AS harga_jual
FROM tb_d_fj fj
LEFT OUTER JOIN tb_m_fj mj ON mj.kode_fj=fj.kode_fj
LEFT OUTER JOIN tb_d_sj sj ON sj.kode_so=fj.kode_fj AND sj.id_so=fj.id_fj
WHERE LEFT(mj.kode_fj,2)='FT' AND mj.tgl_fj BETWEEN @awal AND @akhir 
     AND mj.kode_sales LIKE @kode_sales
UNION ALL     
SELECT MONTH(mj.tgl_fj) AS bln, mj.netto_mu as total_mu, 
       0 AS unit, 
       0 AS harga_pokok,     
       0 AS harga_jual
FROM  tb_m_fj mj 
WHERE  mj.tgl_fj BETWEEN @awal AND @akhir 
     AND mj.kode_sales LIKE @kode_sales        
) a
GROUP BY bln
;`,
    quBeban: `SELECT CASE 
         WHEN bln=1 THEN 'Januari'
         WHEN bln=2 THEN 'Februari'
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
       END AS bulan,     
       SUM(nilai) AS jumlah
FROM       
(
SELECT MONTH(d.tgl_dokumen) AS bln, a.nama_akun, SUM(jumlah_mu) AS nilai
FROM tb_d_jurnal d
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_kry k ON k.kode_kry=d.kode_kry
WHERE d.tgl_dokumen BETWEEN @awal AND @akhir
    AND (a.tipe='Beban' OR a.tipe='Beban Lain-Lain')
    AND IFNULL(k.kode_sales,'') LIKE @kode_sales  
GROUP BY MONTH(d.tgl_dokumen),a.nama_akun 
ORDER BY a.no_akun
) a
GROUP BY bln
;`,
    quTagih: `SELECT CASE 
         WHEN bln=1 THEN 'Januari'
         WHEN bln=2 THEN 'Februari'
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
       END AS bulan,     
       SUM(lunas) AS jumlah
FROM (
SELECT  
  MONTH(m.tgl_fj) AS bln, IFNULL(t.lunas,0)+IFNULL(m.uang_muka_mu,0)+IFNULL(m.memo_mu,0) AS lunas
FROM tb_m_fj m
LEFT JOIN (
  SELECT kode_fj, 
    CAST(MAX(IF((IFNULL(m.kosong,'')<>"C" AND IFNULL(m.kosong,'')<>"T") OR m.kosong IS NULL,m.tgl_dokumen, m.tgl_pengakuan)) AS DATETIME) AS tanggal, 
    SUM(IF(IFNULL(m.kosong,'')<>"B" AND IFNULL(m.kosong,'')<>"T",d.bayar_mu,0)) AS lunas
  FROM tb_d_penerimaan d
  LEFT JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
  WHERE m.tgl_dokumen >= @awal
  GROUP BY d.kode_fj
) t ON t.kode_fj=m.kode_fj
WHERE 
  m.tgl_fj BETWEEN @awal AND @akhir
  AND (m.kode_sales LIKE @kode_sales) 
GROUP BY m.kode_fj  
) a 
GROUP BY bln
ORDER BY bln
;`,
    quPiutang2: `SELECT a.*,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL a.batas DAY))))*-1
       AS odb
FROM
(
(
# PIUTANG PELANGGAN =====================================================================
SELECT
       CONCAT("[ ",s.no_cust," ] - ",r.nama_relasi) relasi,
       r.nama_relasi,
       s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,a.kode_sales,

       SUM(a.kurang) AS sisa_piutang, 0 AS sisa_warkat,

       NULL AS bg_tempo,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,

       sl.no_sales,sl.nama_sales,
       CONCAT("[ ",sl.no_sales," ] - ",sl.nama_sales) AS sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS rayon,
       t.tempo,t.nama_termin,

 (SELECT si.batas_bayar
  FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  LEFT JOIN tb_m_insentif si ON si.grp_item=i.grp AND si.kel_item=i.kustom10
  WHERE d.kode_fj=a.kode_fj AND si.tanggal<=a.tgl_fj
  ORDER BY si.tanggal DESC LIMIT 1) AS batas, 
  
       i.grp,i.kustom10 
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj,
  IF(DATEDIFF(@TAkhir,a.tgl_fJ)>=0,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
  (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
   IFNULL(a.lunas_mu,0), 0))))
  , 0)
  AS kurang
FROM tb_m_fj a
LEFT JOIN
  (
    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
    FROM tb_d_penerimaan a
    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
    LEFT JOIN tb_m_fj c ON (c.kode_fj=a.kode_fj)
    LEFT JOIN tb_m_cust s ON (s.kode_cust = c.kode_cust)
    LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi) 
    WHERE (b.tgl_dokumen <= @TAkhir) AND IF(DATE(@TAkhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
     -- AND IFNULL(b.kosong,"")<>"T"
     -- AND (LOWER(s.tipe)<>"cabang") 
        AND (c.kode_sales = @sales)
    GROUP BY a.kode_fj
  ) b ON (b.kode_fj=a.kode_fj)
LEFT JOIN
  (
    SELECT kode_fj, SUM(netto_mu) memo_mu
    FROM tb_m_mk  
    WHERE tgl_mk <= @TAkhir
    GROUP BY kode_fj
  ) c ON (c.kode_fj=a.kode_fj)
  LEFT JOIN tb_m_cust s ON (s.kode_cust = a.kode_cust)
  LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)  
  LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @TAkhir) 
  -- AND (LOWER(s.tipe)<>"cabang") 
     AND (a.kode_sales = @sales)
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_area sa ON sa.kode_area=s.kode_area
LEFT JOIN (
  SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj 
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir)
  -- AND (LOWER(s.tipe)<>"cabang")   
     AND (a.kode_sales = @sales)
GROUP BY a.no_fj
)

UNION ALL

# WARKAT ==========================================================================
(
SELECT
       CONCAT("[ ",s.no_cust," ] - ",r.nama_relasi) relasi,
       r.nama_relasi,
       s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,a.kode_sales,

       0 AS sisa_piutang, SUM(a.kurang) AS sisa_warkat,

       CAST(a.tgl_valuta AS DATE) AS bg_tempo,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,

       sl.no_sales,sl.nama_sales,
       CONCAT("[ ",sl.no_sales," ] - ",sl.nama_sales) AS sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS rayon,
       t.tempo,t.nama_termin,

 (SELECT si.batas_bayar
  FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  LEFT JOIN tb_m_insentif si ON si.grp_item=i.grp AND si.kel_item=i.kustom10
  WHERE d.kode_fj=a.kode_fj AND si.tanggal<=a.tgl_fj
  ORDER BY si.tanggal DESC LIMIT 1) AS batas,
  
       i.grp,i.kustom10  

FROM
(
SELECT
  c.kode_fj, c.kode_cust, c.kode_sales, c.kode_termin, c.no_fj, c.tgl_fj, a.tgl_valuta,
  IF(DATEDIFF(@TAkhir,c.tgl_fj) >= 0,
    IFNULL(b.bayar_mu,0)
  , 0)
  AS kurang
FROM
tb_m_keuangan a
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_cust s ON (s.kode_cust = c.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi) 
LEFT JOIN tb_m_termin t ON (t.kode_termin=c.kode_termin)
WHERE a.dokumen="PU"
    AND
      (
        a.kosong="B"
        OR (a.kosong="T" AND tgl_pengakuan > @TAkhir)
        OR (a.kosong="C" AND tgl_pengakuan > @TAkhir)
      )
    AND (a.tgl_dokumen <= @TAkhir) 
 -- AND (LOWER(s.tipe)<>"cabang") 
    AND (c.kode_sales = @sales)
) AS a

LEFT JOIN tb_m_cust s ON (s.kode_cust=a.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)
LEFT JOIN tb_m_sales sl ON (sl.kode_sales=a.kode_sales)
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_area sa ON sa.kode_area=s.kode_area
LEFT JOIN (
  SELECT d.kode_fj,i.grp,i.kustom10 
  FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir) 
 -- AND LOWER(s.tipe)<>"cabang"   
    AND (a.kode_sales = @sales)
GROUP BY a.no_fj, a.tgl_valuta
)    

) a

WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0)
 AND (a.kode_sales = @sales)
 AND (a.tgl_fj <= @Takhir) 
 ORDER BY a.no_sales,a.nama_relasi,a.jatuh_tempo
;`,
    quBayar: `SELECT *,  
  SUM(IF(st="Tolak", bayar, 0)) AS tolak,  
  SUM(IF(st="Warkat", bayar, 0)) AS warkat,  
  SUM(IF(st="Transfer", bayar, 0)) AS transfer,
  SUM(IF(st="Tunai", bayar, 0)) AS tunai
FROM
(
SELECT IF(b.kosong="B","Warkat",IF(b.kosong="T","Tolak",IF(b.kosong="C","Cair",
         IF(TRIM(IFNULL(b.no_warkat,""))<>"","Transfer","Tunai")))) AS st,
       DATE(b.tgl_dokumen) AS tgl_dokumen, r.nama_relasi,
       b.jumlah_mu AS bayar
FROM tb_m_keuangan b 
LEFT JOIN tb_m_cust s ON s.kode_cust = b.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
LEFT JOIN tb_m_sales c ON c.kode_sales=b.kode_sales
WHERE (b.kode_sales = @sales)
ORDER BY b.tgl_dokumen
) a
GROUP BY tgl_dokumen, nama_relasi
ORDER BY tgl_dokumen DESC, nama_relasi
LIMIT :lmt
;`,
    quOtdPesanan: ` SELECT 'Sales Order' AS jenis, m.no_so AS dokumen, m.tgl_so AS tanggal, r.nama_relasi,
        IFNULL(SUM(d.jumlah_mu /qty_std * qty_sisa),0) AS sisa
 FROM tb_d_so d
 LEFT OUTER JOIN tb_m_so m ON m.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 WHERE qty_sisa > 0 AND m.approval=1
 AND m.kode_sales = :kode_cust GROUP BY d.kode_so
 
 UNION ALL
 
 SELECT 'Surat Perintah Muat' AS jenis, m.no_do AS dokumen, m.tgl_do AS tanggal, r.nama_relasi,
        IFNULL(SUM(d.jumlah_mu /qty_std * qty_sisa),0) sisa
 FROM tb_d_do d
 LEFT OUTER JOIN tb_m_do m ON m.kode_do=d.kode_do
 LEFT OUTER JOIN tb_m_so s ON s.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 WHERE qty_sisa > 0 AND s.kode_sales = :kode_cust GROUP BY d.kode_do
 
 UNION ALL
 
 SELECT 'Surat Jalan' AS jenis,m.no_sj AS dokumen, m.tgl_sj AS tanggal, r.nama_relasi, 
       IFNULL(SUM(d.jumlah_mu /qty_std * (qty_sisa-qty_retur)),0) sisa
 FROM tb_d_sj d
 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
 LEFT OUTER JOIN tb_m_so s ON s.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 WHERE (qty_sisa-qty_retur) > 0 AND s.kode_sales = :kode_cust GROUP BY d.kode_sj
`,
    quDetJual: `SELECT a.*, r.nama_relasi
FROM
(
SELECT mj.no_fj,mj.tgl_fj,mj.kode_cust,
       SUM(    
       (IFNULL(fj.jumlah_mu,0)*IFNULL(fj.kurs,1))/IFNULL(fj.qty_std,1)*fj.qty_std) AS harga_jual
FROM tb_d_fj fj
LEFT OUTER JOIN tb_m_fj mj ON mj.kode_fj=fj.kode_fj
LEFT OUTER JOIN tb_d_sj sj ON sj.kode_sj=fj.kode_sj AND sj.id_sj=fj.id_sj
WHERE LEFT(mj.kode_fj,2)='FJ' AND mj.tgl_fj BETWEEN @awal AND @akhir 
     AND mj.kode_sales LIKE @kode_sales
GROUP BY mj.kode_fj          
UNION ALL
SELECT mj.no_fj,mj.tgl_fj,mj.kode_cust,
       SUM(    
       (IFNULL(fj.jumlah_mu,0)*IFNULL(fj.kurs,1))/IFNULL(fj.qty_std,1)*fj.qty_std) AS harga_jual
FROM tb_d_fj fj
LEFT OUTER JOIN tb_m_fj mj ON mj.kode_fj=fj.kode_fj
LEFT OUTER JOIN tb_d_sj sj ON sj.kode_so=fj.kode_fj AND sj.id_so=fj.id_fj
WHERE LEFT(mj.kode_fj,2)='FT' AND mj.tgl_fj BETWEEN @awal AND @akhir 
     AND mj.kode_sales LIKE @kode_sales
GROUP BY mj.kode_fj  
) a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
ORDER BY tgl_fj,no_fj 
;`,
    quDetBeban: `SELECT d.tgl_dokumen, b.no_dokumen AS reff, d.catatan,
  d.jumlah_mu, a.nama_akun
FROM tb_d_jurnal d
LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=d.kode_dokumen
LEFT JOIN tb_m_kry k ON k.kode_kry=d.kode_kry
WHERE d.tgl_dokumen BETWEEN @awal AND @akhir
    AND (a.tipe='Beban' OR a.tipe='Beban Lain-Lain')
    AND IFNULL(k.kode_sales,'') LIKE @kode_sales  
ORDER BY d.tgl_dokumen;`,
    quPembayaran: `SELECT  
  m.tgl_fj, m.no_fj, c.no_cust, r.nama_relasi,
  
  ADDDATE(DATE(m.tgl_fj), INTERVAL s.tempo DAY) AS jatuh_tempo,
  TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_fj)) * -1 AS umur,
  (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(m.tgl_fj), INTERVAL s.tempo DAY))))*-1 AS od,
         
  IFNULL(m.netto_mu,0) AS faktur,
  
  IFNULL(m.uang_muka_mu,0) AS um,
  IFNULL(m.memo_mu,0) AS mk,
  IFNULL(t.tunai,0) AS tunai,
  IFNULL(t.transfer,0) AS transfer,
  IFNULL(t.warkat,0) AS warkat,
  IFNULL(t.cair,0) AS cair,
  IFNULL(t.tolak,0) AS tolak,
    
  IFNULL(m.uang_muka_mu,0)+
  IFNULL(m.memo_mu,0)+
  IFNULL(t.tunai,0)+
  IFNULL(t.transfer,0)+
  IFNULL(t.warkat,0)+
  IFNULL(t.cair,0) AS jumlah,

  IFNULL(m.uang_muka_mu,0)+
  IFNULL(m.memo_mu,0)+
  IFNULL(t.tunai,0)+
  IFNULL(t.transfer,0)+
  IFNULL(t.cair,0) AS dibayar,

  IFNULL(m.netto_mu,0)-  
  IFNULL(m.uang_muka_mu,0)-
  IFNULL(m.memo_mu,0)-
  IFNULL(t.tunai,0)-
  IFNULL(t.transfer,0)-
  IFNULL(t.warkat,0)-
  IFNULL(t.cair,0) AS sisa

  #IFNULL(t.lunas,0)+IFNULL(m.uang_muka_mu,0)+IFNULL(m.memo_mu,0) AS lunas,
  #IFNULL(m.netto_mu,0)-(IFNULL(t.lunas,0)+IFNULL(m.uang_muka_mu,0)+IFNULL(m.memo_mu,0)) AS sisa
FROM tb_m_fj m
LEFT JOIN tb_m_termin s ON s.kode_termin=m.kode_termin
LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust 
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN (
  SELECT kode_fj, 
    #SUM(IF(IFNULL(m.kosong,'')<>"B" AND IFNULL(m.kosong,'')<>"T",d.bayar_mu,0)) AS lunas               
    SUM(IF(m.kosong="B",0,IF(m.kosong="T",0,IF(m.kosong="C",0,
         IF(TRIM(IFNULL(m.no_warkat,""))<>"",0,d.bayar_mu))))) AS tunai,     
    SUM(IF(m.kosong="B",0,IF(m.kosong="T",0,IF(m.kosong="C",0,
         IF(TRIM(IFNULL(m.no_warkat,""))<>"",d.bayar_mu,0))))) AS transfer,     
    SUM(IF(m.kosong="B",d.bayar_mu,IF(m.kosong="T",0,IF(m.kosong="C",0,
         IF(TRIM(IFNULL(m.no_warkat,""))<>"",0,0))))) AS warkat,     
    SUM(IF(m.kosong="B",0,IF(m.kosong="T",0,IF(m.kosong="C",d.bayar_mu,
         IF(TRIM(IFNULL(m.no_warkat,""))<>"",0,0))))) AS cair,     
    SUM(IF(m.kosong="B",0,IF(m.kosong="T",d.bayar_mu,IF(m.kosong="C",0,
         IF(TRIM(IFNULL(m.no_warkat,""))<>"",0,0))))) AS tolak     
  FROM tb_d_penerimaan d
  LEFT JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
  WHERE m.tgl_dokumen >= @awal
  GROUP BY d.kode_fj
) t ON t.kode_fj=m.kode_fj
WHERE 
  m.tgl_fj BETWEEN @awal AND @akhir
  AND (m.kode_sales LIKE @kode_sales) 
GROUP BY m.kode_fj  
ORDER BY r.nama_relasi, m.no_fj, m.tgl_fj
;`,
    quOut: ` SELECT * FROM
 (
 SELECT 'Sales Order' AS jenis, m.no_so AS dokumen, m.tgl_so AS tanggal, r.nama_relasi,
        i.no_item, i.nama_item, d.qty_sisa AS qty, (d.jumlah_mu / d.qty_std)* d.qty_sisa AS jumlah
 FROM tb_d_so d
 LEFT OUTER JOIN tb_m_so m ON m.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
 WHERE qty_sisa > 0 AND m.approval=1
 AND m.kode_sales = :kode_cust 
 
 UNION ALL
 
 SELECT 'Surat Perintah Muat' AS jenis, m.no_do AS dokumen, m.tgl_do AS tanggal, r.nama_relasi,
        i.no_item, i.nama_item, d.qty_sisa AS qty, (d.jumlah_mu / d.qty_std)* d.qty_sisa AS jumlah
 FROM tb_d_do d
 LEFT OUTER JOIN tb_m_do m ON m.kode_do=d.kode_do
 LEFT OUTER JOIN tb_m_so s ON s.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
 WHERE qty_sisa > 0 AND s.kode_sales = :kode_cust 
 
 UNION ALL
 
 SELECT 'Surat Jalan' AS jenis,m.no_sj AS dokumen, m.tgl_sj AS tanggal, r.nama_relasi,
         i.no_item, i.nama_item, (d.qty_sisa-d.qty_retur) AS qty, (d.jumlah_mu / d.qty_std)*(qty_sisa-qty_retur) AS jumlah
 FROM tb_d_sj d
 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
 LEFT OUTER JOIN tb_m_so s ON s.kode_so=d.kode_so
 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
 LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi  
 LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
 WHERE (qty_sisa-qty_retur) > 0 AND s.kode_sales = :kode_cust 

 ) a 
 ORDER BY jenis,dokumen,tanggal`,
  };
};
function initializeVtData(tahun) {
  const data = [];
  const namaBulan = [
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
    'Nopember',
    'Desember',
  ];
  for (let i = 1; i <= 12; i++) {
    data.push({
      bulan: namaBulan[i - 1],
      jual: 0,
      pokok: 0,
      laba: 0,
      beban: 0,
      selisih: 0,
      persen: 0,
      tagih: 0,
      ptagih: 0,
    });
  }
  return data;
}
const buCustClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];

  const TAkhir = `SET @TAkhir=:TAkhir;`;
  const kode_sales = `SET @kode_sales=:kode_sales;`;
  const awal = `SET @awal=MAKEDATE(:tahun,1);`;
  const akhir = `SET @akhir=ADDDATE(ADDDATE(@awal, INTERVAL 12 MONTH), INTERVAL -1 SECOND);`;
  let vtData = initializeVtData(params.param2);
  await dbEnt
    .query(TAkhir, {
      replacements: {
        TAkhir: moment().format('YYYY-MM-DD HH:mm:ss'),
      },
    })
    .then(() =>
      dbEnt.query(kode_sales, {
        replacements: {
          kode_sales: params.param1,
        },
      }),
    )
    .then(() =>
      dbEnt.query(awal, {
        replacements: {
          tahun: params.param2,
        },
      }),
    )
    .then(() => dbEnt.query(akhir));
  const [InfoCust] = await dbEnt.query(queryInformasiDetailSalesman().quInfoCust);
  const [Omset] = await dbEnt.query(queryInformasiDetailSalesman().quOmset);
  const [Tagih] = await dbEnt.query(queryInformasiDetailSalesman().quTagih);
  const [Beban] = await dbEnt.query(queryInformasiDetailSalesman().quBeban);
  for (const record of vtData) {
    // Penjualan
    for (const omset of Omset) {
      if (omset.bulan === record.bulan) {
        record.jual = omset.penjualan || 0;
        record.pokok = omset.hpp || 0;
        record.laba = omset.labarugi || 0;
      }
    }

    // Beban
    for (const beban of Beban) {
      if (beban.bulan === record.bulan) {
        record.beban = beban.jumlah || 0;
      }
    }

    // Pembayaran
    for (const tagih of Tagih) {
      if (tagih.bulan === record.bulan) {
        if (record.jual > 0) {
          record.tagih = tagih.jumlah || 0;
        }
      }
    }

    // Perhitungan
    record.selisih = record.laba - record.beban;
    if (record.selisih > 0 && record.jual > 0) {
      record.persen = (record.selisih / record.jual) * 100;
    }
    if (record.tagih > 0 && record.jual > 0) {
      record.ptagih = (record.tagih / record.jual) * 100;
    }
  }
  return {
    InfoCust,
    PendapatanDanBeban: vtData,
  };
};
const buPiutangClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const sales = `SET @sales=:sales ;`;
  const TAkhir = `SET @TAkhir=:TAkhir ;`;
  await dbEnt.query(sales, {
    replacements: {
      sales: params.param1,
    },
  });
  await dbEnt.query(TAkhir, {
    replacements: {
      TAkhir: moment().format('YYYY-MM-DD') + ' 23:59:59',
    },
  });

  return dbEnt.query(queryInformasiDetailSalesman().quPiutang2);
};
const buBayarClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const sales = `SET @sales=:sales ;`;
  await dbEnt.query(sales, {
    replacements: {
      sales: params.param1,
    },
  });

  return dbEnt.query(queryInformasiDetailSalesman().quBayar, {
    replacements: {
      lmt: 100,
    },
  });
};

const buOutClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(queryInformasiDetailSalesman().quOut, {
    replacements: {
      kode_cust: params.param1,
    },
  });
};
const buJualClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const kode_sales = `SET @kode_sales=:sales;`;
  const bulan = `SET @bulan=:bulan;`;
  const tahun = `SET @tahun=:tahun;`;
  const awal = `SET @awal=CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01'); `;
  const akhir = `SET @akhir=CONCAT(LAST_DAY(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')),' 23:59:59');`;
  await dbEnt.query(kode_sales, {
    replacements: {
      sales: params.param1,
    },
  });
  await dbEnt.query(bulan, {
    replacements: {
      bulan: params.param2,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      tahun: params.param3,
    },
  });

  await dbEnt.query(awal);
  await dbEnt.query(akhir);
  return dbEnt.query(queryInformasiDetailSalesman().quDetJual);
};
const buBebanClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const kode_sales = `SET @kode_sales=:sales;`;
  const bulan = `SET @bulan=:bulan;`;
  const tahun = `SET @tahun=:tahun;`;
  const awal = `SET @awal=CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01'); `;
  const akhir = `SET @akhir=CONCAT(LAST_DAY(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')),' 23:59:59');`;
  await dbEnt.query(kode_sales, {
    replacements: {
      sales: params.param1,
    },
  });
  await dbEnt.query(bulan, {
    replacements: {
      bulan: params.param2,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      tahun: params.param3,
    },
  });

  await dbEnt.query(awal);
  await dbEnt.query(akhir);
  return dbEnt.query(queryInformasiDetailSalesman().quDetBeban);
};
const buDetailBayarClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const kode_sales = `SET @kode_sales=:sales;`;
  const bulan = `SET @bulan=:bulan;`;
  const tahun = `SET @tahun=:tahun;`;
  const awal = `SET @awal=DATE(CONCAT(@tahun,'-',@bulan,'-1'));`;
  const akhir = `SET @akhir=ADDDATE(ADDDATE(@awal, INTERVAL 1 MONTH), INTERVAL -1 SECOND);`;
  await dbEnt.query(kode_sales, {
    replacements: {
      sales: params.param1,
    },
  });
  await dbEnt.query(bulan, {
    replacements: {
      bulan: params.param2,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      tahun: params.param3,
    },
  });

  await dbEnt.query(awal);
  await dbEnt.query(akhir);
  return dbEnt.query(queryInformasiDetailSalesman().quPembayaran);
};
module.exports = {
  buCustClick,
  buPiutangClick,
  buBayarClick,
  buOutClick,
  buJualClick,
  buBebanClick,
  buDetailBayarClick,
};
