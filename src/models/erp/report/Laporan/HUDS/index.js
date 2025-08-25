const { initializeBranchConnections } = require('../../../../../config/orm');

const HutangSQL = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT DISTINCT a.jenis, a.nama_relasi, a.kode_supp, a.kelas,
       a.no_supp,a.no_SJ_Supp,a.tgl_sj,
       a.no_fb,a.tgl_fb,a.tgl_trxfb, a.Sisa_utang, a.jatuh_tempo,
  a.umur,
  a.tempo,a.nama_termin, a.no_vch
       
        FROM (
SELECT n.jenis, r.nama_relasi, m.kode_supp, s.kelas,
       s.no_supp,p.no_reff AS no_SJ_Supp,p.tgl_sj,
       m.no_fb,m.tgl_fb,IFNULL(m.tgl_trxfb,m.tgl_fb) AS tgl_trxfb,

#  (IFNULL(m.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#  (IFNULL(c.bayar_mu,0)+IFNULL(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS Sisa_utang,

  IFNULL(m.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=m.kode_fb
      AND bb.tgl_dokumen <= :akhir
      AND IF(DATE( :akhir ) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=m.kode_fb AND mm.tgl_mpb <= :akhir
  ),0)  
  ) AS Sisa_utang,
       
  ADDDATE(DATE(IFNULL(m.tgl_trxfb,m.tgl_fb)), INTERVAL t.tempo DAY) AS jatuh_tempo,
  TIMESTAMPDIFF(DAY,CURDATE(),(ADDDATE(DATE(IFNULL(m.tgl_trxfb,m.tgl_fb)), INTERVAL t.tempo DAY))) AS umur,
  t.tempo,t.nama_termin, n.no_vch
  FROM tb_d_vch a
  LEFT JOIN tb_m_vch n ON n.kode_vch=a.kode_vch
  LEFT JOIN tb_m_fb m ON m.kode_fb = a.kode_fb
  LEFT JOIN tb_m_lpb p ON p.kode_lpb=m.kode_lpb
  LEFT JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_termin t ON t.kode_termin=m.kode_termin

UNION ALL 

SELECT n.jenis AS jenis, r.nama_relasi, m.kode_supp, s.kelas,
       s.no_supp,p.no_reff AS no_SJ_Supp,p.tgl_sj,
       m.no_fb,m.tgl_fb,IFNULL(m.tgl_trxfb,m.tgl_fb) AS tgl_trxfb,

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
  ) AS Sisa_utang,
       
  ADDDATE(DATE(IFNULL(m.tgl_trxfb,m.tgl_fb)), INTERVAL t.tempo DAY) AS jatuh_tempo,
  TIMESTAMPDIFF(DAY,CURDATE(),(ADDDATE(DATE(IFNULL(m.tgl_trxfb,m.tgl_fb)), INTERVAL t.tempo DAY))) AS umur,
  t.tempo,t.nama_termin, n.no_vch AS no_vch

FROM tb_m_fb m
LEFT JOIN tb_m_lpb p ON p.kode_lpb=m.kode_lpb
LEFT JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_termin t ON t.kode_termin=m.kode_termin
LEFT JOIN tb_d_vch a ON a.kode_fb= m.kode_fb 
LEFT JOIN tb_m_vch n ON n.kode_vch=a.kode_vch
 )a WHERE
   `;
  //
  // param2 Awal
  // param3 Akhir
  // param4 Kualifikasi
  // param5 Nama Spplier
  // param6: 1 = checked, 0 = unchecked
  if (params.param5 === 'all' && params.param6 === 'all') {
    conditions.push('a.kode_supp like "%%" ');
  } else if (params.param5 !== 'all' && params.param6 === 'all') {
    conditions.push(` a.kode_supp= :kode_supp_dlg `);
  } else if (params.param5 === 'all' && params.param6 !== 'all') {
    conditions.push(`TIMESTAMPDIFF(day,curdate(),(ADDDATE(date(ifnull(a.tgl_trxfb,a.tgl_fb)),
                            interval a.tempo day))) <=0 `);
  } else {
    conditions.push(
      `a.kode_supp= :kode_supp_dlg and TIMESTAMPDIFF(day,curdate(),(ADDDATE(date(ifnull(a.tgl_trxfb,a.tgl_fb)),interval a.tempo day))) <=0`,
    );
  }
  if (params.param4 !== 'all') {
    conditions.push('a.kelas= :kelas ');
  }
  if (params.param1 == 0) {
    conditions.push('ifnull(a.tgl_trxfb,a.tgl_fb) between :awal and :akhir ');
  } else {
    conditions.push('ifnull(a.tgl_trxfb,a.tgl_fb) <= :akhir ');
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` having Sisa_utang>0  ORDER BY a.kelas,a.no_supp,a.tgl_sj,a.no_fb `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param2,
      akhir: params.param3 + ' 23:59:59',
      kelas: params.param4,
      kode_supp_dlg: params.param5,
    },
  });
};
const quSupp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select s.*,
       r.nama_relasi,r.alamat,r.telp,
       r.kota,r.personal,r.ktp,r.npwp
from tb_m_supp s
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
   `;
  return dbEnt.query(selectSql);
};

const quAgHtgDagang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        
SELECT
a.kode_supp,
a.nama_relasi,
SUM(a.30) AS "0_<_30_Hari",
SUM(a.60) AS "31_<_60_Hari",
SUM(a.90) AS "61_<_90_Hari",
SUM(a.100) AS ">_91_Hari",
(SUM(a.30)+SUM(a.60)+SUM(a.90)+SUM(a.100)) AS saldo
FROM
(
SELECT 
a.kode_supp,
c.nama_relasi,
IF (a.waktu_tempo=30,a.kurang,0) AS "30",
IF (a.waktu_tempo=60,a.kurang,0) AS "60",
IF (a.waktu_tempo=90,a.kurang,0) AS "90",
IF (a.waktu_tempo=100,a.kurang,0) AS "100"
FROM
(
SELECT 
a.no_fb, 
a.kode_supp,

IF(DATEDIFF(:Tgl,a.tgl_fb) BETWEEN 0 AND 30,30,
IF(DATEDIFF(:Tgl,a.tgl_fb) BETWEEN 31 AND 60,60,
IF(DATEDIFF(:Tgl,a.tgl_fb) BETWEEN 61 AND 90,90,
IF(DATEDIFF(:Tgl,a.tgl_fb) > 90,100,0)))) AS waktu_tempo,

#(ifnull(a.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#(ifnull(c.bayar_mu,0)+ifnull(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS kurang

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= :Tgl
      AND IF(DATE(:Tgl) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= :Tgl
  ),0)  
  ) AS kurang

FROM 
tb_m_fb a

#  LEFT JOIN 
#  (
#  SELECT a.kode_fb, sum(a.bayar_mu) bayar_mu
#  FROM tb_d_pembayaran a
#    LEFT JOIN tb_m_keuangan b on (b.kode_dokumen=a.kode_dokumen)
#  WHERE b.tgl_dokumen<=:Tgl AND if(date(:Tgl)>=date(b.tgl_pengakuan),ifnull(b.kosong,'')<>'T',True)
#  GROUP BY a.kode_fb
#  ) c on (c.kode_fb=a.kode_fb)

#  LEFT JOIN 
#  (
#  SELECT f.kode_fb, sum(d.jumlah_mu) memo_mu
#  FROM tb_m_mpb m
#  LEFT outer JOIN tb_d_mpb d on d.kode_mpb = m.kode_mpb
#  LEFT outer JOIN tb_d_fb f on f.kode_lpb=d.kode_lpb AND f.id_lpb=d.id_lpb
#  WHERE m.tgl_mpb <= :Tgl
#  GROUP BY f.kode_fb
#  ) d on (d.kode_fb=a.kode_fb)

 WHERE  a.tgl_fb <= :Tgl
--  a.kode_termin<>(select kode_termin from tb_m_termin where cod="Y")
--  AND a.kode_supp like :KdSupp

) AS a

LEFT JOIN tb_m_supp b ON (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0 /*AND b.tipe <> 'Cabang'*/

) AS a

GROUP BY a.kode_supp
ORDER BY a.nama_relasi
;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1 + ' 23:59:59',
    },
  });
};
const quAgHtgBG = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
  SELECT *
FROM
(
SELECT
   s.kode_supp,
   r.nama_relasi,
   if(ifnull(b.jumlah,0)<>0,ifnull(b.jumlah*-1,0)+ifnull(a.30,0),a.30) AS "0_<_30_Hari",
   a.60 AS "31_<_60_Hari",
   a.90 AS "61_<_90_Hari",
   a.100 AS ">_91_Hari",
   (if(ifnull(b.jumlah,0)<>0,ifnull(b.jumlah*-1,0)+ifnull(a.30,0),a.30)+a.60+a.90+a.100)*-1 AS transaksi,
    ifnull(a.potongan,0)*-1 AS potongan,
    ifnull(b.jumlah,0) AS jurnal,
   (ifnull(a.jumlah,0)+ifnull(b.jumlah,0))*-1 AS saldo
FROM tb_m_supp s
LEFT JOIN tb_m_relasi r on (r.kode_relasi=s.kode_relasi)
LEFT outer JOIN
(
SELECT a.*,
  (t.jumlah*-1)-sum(a.pot) AS potongan,
   t.jumlah AS jumlah
FROM
(
SELECT
a.kode_supp,
sum(a.30) AS "30",
sum(a.60) AS "60",
sum(a.90) AS "90",
sum(a.100) AS "100",
sum(a.30) + sum(a.60) + sum(a.90) + sum(a.100) AS pot
FROM
(
SELECT
a.kode_supp,
c.nama_relasi,
if (a.waktu_tempo=30,a.kurang,0) AS "30",
if (a.waktu_tempo=60,a.kurang,0) AS "60",
if (a.waktu_tempo=90,a.kurang,0) AS "90",
if (a.waktu_tempo=100,a.kurang,0) AS "100"
FROM
(
SELECT
a. no_warkat,
a.kode_supp,
c.tgl_fb,

if(DATEDIFF(:Tgl,c.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,c.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,c.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,c.tgl_fb) > 90,100,0)))) AS waktu_tempo,

ifnull(b.bayar_mu,0)  AS kurang

FROM
tb_m_keuangan a
LEFT JOIN tb_d_pembayaran b on (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fb c on (c.kode_fb=b.kode_fb)
WHERE a.dokumen="BB"
AND
(
 a.kosong="W"
 OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
 OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl
) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0 /*and b.tipe <> 'Cabang'*/

) AS a

GROUP BY a.kode_supp
) a 

LEFT JOIN
(
SELECT a.kode_supp, sum(ifnull(j.jumlah_mu,a.jumlah_mu)) AS jumlah
FROM
tb_m_keuangan a

LEFT OUTER JOIN 
  (SELECT kode_dokumen,kode_subledger,jumlah_mu
   FROM tb_d_jurnal 
   WHERE kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
       AND dokumen='BB'
   GROUP BY kode_dokumen,kode_subledger
  ) j on j.kode_dokumen=a.kode_dokumen AND j.kode_subledger=a.kode_supp

WHERE a.dokumen="BB" 
AND 
(
a.kosong="W"
OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl

GROUP BY a.kode_supp
) t on t.kode_supp=a.kode_supp

GROUP BY a.kode_supp
) a on a.kode_supp=s.kode_supp

LEFT JOIN
(
SELECT kode_subledger, sum(jumlah_mu) AS jumlah
FROM 
tb_d_jurnal 
WHERE dokumen<>"BB"
 AND kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
 AND tgl_dokumen <= :Tgl
GROUP BY kode_subledger
) b on b.kode_subledger=s.kode_supp

WHERE (a.kode_supp IS not null) OR ifnull(b.jumlah,0)<>0

) a

group by a.kode_supp

order by a.nama_relasi
;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1 + ' 23:59:59',
    },
  });
};

const quAgHTGGabung = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        /* Aging Hutang Gabungan */

(
/* aging pembelian */

SELECT
a.kode_supp,
0 AS jenis,
a.nama_relasi,
sum(a.30) AS "0_<_30_Hari",
sum(a.60) AS "31_<_60_Hari",
sum(a.90) AS "61_<_90_Hari",
sum(a.100) AS ">_91_Hari",
0 AS transaksi,
0 AS potongan,
0 AS jurnal,
sum(a.30)+sum(a.60)+sum(a.90)+sum(a.100) AS saldo
FROM
(
SELECT 
a.kode_supp,
c.nama_relasi,
if (a.waktu_tempo=30,a.kurang,0) AS "30",
if (a.waktu_tempo=60,a.kurang,0) AS "60",
if (a.waktu_tempo=90,a.kurang,0) AS "90",
if (a.waktu_tempo=100,a.kurang,0) AS "100"
FROM
(
SELECT 
a.no_fb, 
a.kode_supp,

if(DATEDIFF(:Tgl,a.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,a.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,a.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,a.tgl_fb) > 90,100,0)))) AS waktu_tempo,

#(ifnull(a.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#(ifnull(c.bayar_mu,0)+ifnull(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS kurang

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= :Tgl
      AND IF(DATE(:Tgl) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= :Tgl
  ),0)  
  ) AS kurang

FROM 
tb_m_fb a

#  LEFT JOIN 
#  (
#  SELECT a.kode_fb, sum(a.bayar_mu) bayar_mu
#  FROM tb_d_pembayaran a
#    LEFT JOIN tb_m_keuangan b on (b.kode_dokumen=a.kode_dokumen)
#  WHERE b.tgl_dokumen<=:Tgl AND if(date(:Tgl)>=date(b.tgl_pengakuan),ifnull(b.kosong,'')<>'T',True)
#  GROUP BY a.kode_fb
#  ) c on (c.kode_fb=a.kode_fb)

#  LEFT JOIN 
#  (
#  SELECT f.kode_fb, sum(d.jumlah_mu) memo_mu
#  FROM tb_m_mpb m
#  LEFT outer JOIN tb_d_mpb d on d.kode_mpb = m.kode_mpb
#  LEFT outer JOIN tb_d_fb f on f.kode_lpb=d.kode_lpb AND f.id_lpb=d.id_lpb
#  WHERE m.tgl_mpb <= :Tgl
#  GROUP BY f.kode_fb
#  ) d on (d.kode_fb=a.kode_fb)

 WHERE  a.tgl_fb <= :Tgl
--  a.kode_termin<>(select kode_termin from tb_m_termin where cod="Y")
--  AND a.kode_supp like :KdSupp

) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0 /*AND b.tipe <> 'Cabang'*/

) AS a

GROUP BY a.kode_supp
)

union all

(
/* aging bayar BG*/

SELECT *
FROM
(
SELECT
   s.kode_supp,
   1 AS jenis,
   r.nama_relasi,
   if(ifnull(b.jumlah,0)<>0,ifnull(b.jumlah*-1,0)+ifnull(a.30,0),a.30) AS "0 < 30 Hari",
   a.60 AS "31 < 60 Hari",
   a.90 AS "61 < 90 Hari",
   a.100 AS "> 91 Hari",
   (if(ifnull(b.jumlah,0)<>0,ifnull(b.jumlah*-1,0)+ifnull(a.30,0),a.30)+a.60+a.90+a.100)*-1 AS transaksi,
    ifnull(a.potongan,0)*-1 AS potongan,
    ifnull(b.jumlah,0) AS jurnal,
   (ifnull(a.jumlah,0)+ifnull(b.jumlah,0))*-1 AS saldo
FROM tb_m_supp s
LEFT JOIN tb_m_relasi r on (r.kode_relasi=s.kode_relasi)
LEFT outer JOIN
(
SELECT a.*,
  (t.jumlah*-1)-sum(a.pot) AS potongan,
   t.jumlah AS jumlah
FROM
(
SELECT
a.kode_supp,
sum(a.30) AS "30",
sum(a.60) AS "60",
sum(a.90) AS "90",
sum(a.100) AS "100",
sum(a.30) + sum(a.60) + sum(a.90) + sum(a.100) AS pot
FROM
(
SELECT
a.kode_supp,
c.nama_relasi,
if (a.waktu_tempo=30,a.kurang,0) AS "30",
if (a.waktu_tempo=60,a.kurang,0) AS "60",
if (a.waktu_tempo=90,a.kurang,0) AS "90",
if (a.waktu_tempo=100,a.kurang,0) AS "100"
FROM
(
SELECT
a. no_warkat,
a.kode_supp,
c.tgl_fb,

if(DATEDIFF(:Tgl,c.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,c.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,c.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,c.tgl_fb) > 90,100,0)))) AS waktu_tempo,

ifnull(b.bayar_mu,0)  AS kurang

FROM
tb_m_keuangan a
LEFT JOIN tb_d_pembayaran b on (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fb c on (c.kode_fb=b.kode_fb)

WHERE a.dokumen="BB"
AND
(
 a.kosong="W"
 OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
 OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl
) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0 /*and b.tipe <> 'Cabang'*/

) AS a

GROUP BY a.kode_supp
) a 

LEFT JOIN
(
SELECT a.kode_supp, sum(ifnull(j.jumlah_mu,a.jumlah_mu)) AS jumlah
FROM
tb_m_keuangan a

LEFT OUTER JOIN 
  (SELECT kode_dokumen,kode_subledger,jumlah_mu
   FROM tb_d_jurnal 
   WHERE kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
       AND dokumen='BB'
   GROUP BY kode_dokumen,kode_subledger
  ) j on j.kode_dokumen=a.kode_dokumen AND j.kode_subledger=a.kode_supp

WHERE a.dokumen="BB" 
AND 
(
a.kosong="W"
OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl

GROUP BY a.kode_supp
) t on t.kode_supp=a.kode_supp

GROUP BY a.kode_supp
) a on a.kode_supp=s.kode_supp

LEFT JOIN
(
SELECT kode_subledger, sum(jumlah_mu) AS jumlah
FROM 
tb_d_jurnal 
WHERE dokumen<>"BB"
 AND kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
 AND tgl_dokumen <= :Tgl
GROUP BY kode_subledger
) b on b.kode_subledger=s.kode_supp

WHERE (a.kode_supp IS not null) OR ifnull(b.jumlah,0)<>0

) a

group by a.kode_supp
)

ORDER BY nama_relasi, kode_supp, jenis;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1 + ' 23:59:59',
    },
  });
};
const quAgHtgDagangDetail = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        
SELECT 
a.kode_supp,
c.nama_relasi,
a.no_fb,
a.tgl_fb,
null no_warkat,
if (a.waktu_tempo=30,a.kurang,0) AS "0_<_30_Hari",
if (a.waktu_tempo=60,a.kurang,0) AS "31_<_60_Hari",
if (a.waktu_tempo=90,a.kurang,0) AS "61_<_90_Hari",
if (a.waktu_tempo=100,a.kurang,0) AS ">_91_Hari"
FROM

(
SELECT 
a.no_fb, 
a.kode_supp,
a.tgl_fb,
-- adddate(b.tgl_SJ,c.tempo) as JT,
if(DATEDIFF(:Tgl,a.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,a.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,a.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,a.tgl_fb) > 90,100,0)))) AS waktu_tempo,

#(ifnull(a.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#(ifnull(c.bayar_mu,0)+ifnull(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS kurang

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= :Tgl
      AND IF(DATE(:Tgl) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= :Tgl
  ),0)  
  ) AS kurang

FROM 
tb_m_fb a

#  LEFT JOIN 
#  (
#  SELECT a.kode_fb, sum(a.bayar_mu) bayar_mu
#  FROM tb_d_pembayaran a
#    LEFT JOIN tb_m_keuangan b on (b.kode_dokumen=a.kode_dokumen)
#  WHERE b.tgl_dokumen<=:Tgl AND if(date(:Tgl)>=date(b.tgl_pengakuan),ifnull(b.kosong,'')<>'T',True)
#  GROUP BY a.kode_fb
#  ) c on (c.kode_fb=a.kode_fb)

#  LEFT JOIN 
#  (
#  SELECT f.kode_fb, sum(d.jumlah_mu) memo_mu
#  FROM tb_m_mpb m
#  LEFT outer JOIN tb_d_mpb d on d.kode_mpb = m.kode_mpb
#  LEFT outer JOIN tb_d_fb f on f.kode_lpb=d.kode_lpb AND f.id_lpb=d.id_lpb
#  WHERE m.tgl_mpb <= :Tgl
#  GROUP BY f.kode_fb
#  ) d on (d.kode_fb=a.kode_fb)

 WHERE  a.tgl_fb <= :Tgl
--  a.kode_termin<>(select kode_termin from tb_m_termin where cod="Y")
  AND a.kode_supp like :KdSupp

) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang >0 AND a.waktu_tempo <> 0 /*AND b.tipe <> 'Cabang'*/

ORDER BY c.nama_relasi, a.kode_supp, a.tgl_fb, a.no_fb
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1 + ' 23:59:59',
      KdSupp: params.param2 === 'all' ? '%' : params.param2,
    },
  });
};
const quAgHtgBGDetail = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
    (
SELECT 
a.kode_supp,
c.nama_relasi,
a.no_fb,
a.tgl_fb,
a.no_warkat,
if (a.waktu_tempo=30,a.kurang,null) AS "0_<_30_Hari",
if (a.waktu_tempo=60,a.kurang,null) AS "31_<_60_Hari",
if (a.waktu_tempo=90,a.kurang,null) AS "61_<_90_Hari",
if (a.waktu_tempo=100,a.kurang,null) AS ">_91_Hari"
FROM

(
SELECT 
c.no_fb,
a. no_warkat,
a.kode_supp,
c.tgl_fb,

if(DATEDIFF(:Tgl,c.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,c.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,c.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,c.tgl_fb) > 90,100,0)))) AS waktu_tempo,

ifnull(b.bayar_mu,0)  AS kurang

FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_pembayaran b on (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fb c on (c.kode_fb=b.kode_fb)

WHERE dokumen="BB"
AND 
(
 a.kosong="W"
 OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
 OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl
 AND a.kode_supp like :KdSupp
) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang >0 AND a.waktu_tempo <> 0
)

union all

(
SELECT
  j.kode_subledger as kode_supp,
  r.nama_relasi,
  'JURNAL' as no_fb,
  null as tgl_fb,
  null as no_warkat,
  sum(ifnull(jumlah_mu,0)*-1) AS "0 < 30 Hari",
  0 AS "31 < 60 Hari",
  0 AS "61 < 90 Hari",
  0 AS "> 91 Hari"
FROM
tb_d_jurnal j
left outer join tb_m_supp s on s.kode_supp=j.kode_subledger
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
WHERE j.dokumen<>"BB"
 AND j.kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
 AND j.tgl_dokumen <= :Tgl
 AND j.kode_subledger like :KdSupp
GROUP BY j.kode_subledger having sum(jumlah_mu)<>0
)

ORDER BY nama_relasi, kode_supp, no_fb, no_warkat
  `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1 + ' 23:59:59',
      KdSupp: params.param2 === 'all' ? '%' : params.param2,
    },
  });
};

const quAgHtgGabungDetail = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        /* aging Hutang Detail Gabungan */
(
/* aging pembelian with detail */
SELECT 
a.kode_Supp,
0 AS jenis,
c.nama_relasi,
a.no_fb,
a.tgl_fb,
null no_warkat,
if (a.waktu_tempo=30,a.kurang,0) AS "0_<_30_Hari",
if (a.waktu_tempo=60,a.kurang,0) AS "31_<_60_Hari",
if (a.waktu_tempo=90,a.kurang,0) AS "61_<_90_Hari",
if (a.waktu_tempo=100,a.kurang,0) AS ">_91_Hari"
FROM

(
SELECT 
a.no_fb, 
a.kode_supp,
a.tgl_fb,
-- adddate(b.tgl_SJ,c.tempo) as JT,
if(DATEDIFF(:Tgl,a.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,a.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,a.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,a.tgl_fb) > 90,100,0)))) AS waktu_tempo,

#(ifnull(a.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#(ifnull(c.bayar_mu,0)+ifnull(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS kurang

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= :Tgl
      AND IF(DATE(:Tgl) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= :Tgl
  ),0)  
  ) AS kurang

FROM 
tb_m_fb a

#  LEFT JOIN 
#  (
#  SELECT a.kode_fb, sum(a.bayar_mu) bayar_mu
#  FROM tb_d_pembayaran a
#    LEFT JOIN tb_m_keuangan b on (b.kode_dokumen=a.kode_dokumen)
#  WHERE b.tgl_dokumen<=:Tgl AND if(date(:Tgl)>=date(b.tgl_pengakuan),ifnull(b.kosong,'')<>'T',True)
#  GROUP BY a.kode_fb
#  ) c on (c.kode_fb=a.kode_fb)

#  LEFT JOIN 
#  (
#  SELECT f.kode_fb, sum(d.jumlah_mu) memo_mu
#  FROM tb_m_mpb m
#  LEFT outer JOIN tb_d_mpb d on d.kode_mpb = m.kode_mpb
#  LEFT outer JOIN tb_d_fb f on f.kode_lpb=d.kode_lpb AND f.id_lpb=d.id_lpb
#  WHERE m.tgl_mpb <= :Tgl
#  GROUP BY f.kode_fb
#  ) d on (d.kode_fb=a.kode_fb)

 WHERE  a.tgl_fb <= :Tgl
--  a.kode_termin<>(select kode_termin from tb_m_termin where cod="Y")
  AND a.kode_supp like :KdSupp

) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang >0 AND a.waktu_tempo <> 0 /*AND b.tipe <> 'Cabang'*/

)

union all

(
/* aging bayar BG with detail*/
SELECT 
a.kode_supp,
1 AS jenis,
c.nama_relasi,
a.no_fb,
a.tgl_fb,
a.no_warkat,
if (a.waktu_tempo=30,a.kurang,null) AS "0 < 30 Hari",
if (a.waktu_tempo=60,a.kurang,null) AS "31 < 60 Hari",
if (a.waktu_tempo=90,a.kurang,null) AS "61 < 90 Hari",
if (a.waktu_tempo=100,a.kurang,null) AS "> 91 Hari"
FROM

(
SELECT 
c.no_fb,
a. no_warkat,
a.kode_supp,
c.tgl_fb,

if(DATEDIFF(:Tgl,c.tgl_fb) between 0 AND 30,30,
if(DATEDIFF(:Tgl,c.tgl_fb) between 31 AND 60,60,
if(DATEDIFF(:Tgl,c.tgl_fb) between 61 AND 90,90,
if(DATEDIFF(:Tgl,c.tgl_fb) > 90,100,0)))) AS waktu_tempo,

ifnull(b.bayar_mu,0)  AS kurang

FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_pembayaran b on (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fb c on (c.kode_fb=b.kode_fb)

WHERE dokumen="BB"
AND 
(
 a.kosong="W"
 OR (a.kosong="T" AND tgl_pengakuan > :Tgl)
 OR (a.kosong="C" AND tgl_pengakuan > :Tgl)
)
 AND a.tgl_dokumen <= :Tgl
 AND a.kode_supp like :KdSupp
) AS a

LEFT JOIN tb_m_supp b on (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c on (c.kode_relasi=b.kode_relasi)
WHERE a.kurang >0 AND a.waktu_tempo <> 0
)

union all

(
SELECT
  j.kode_subledger as kode_supp,
  1 AS jenis,
  r.nama_relasi,
  'JURNAL' as no_fb,
  null as tgl_fb,
  null as no_warkat,
  sum(ifnull(jumlah_mu,0)*-1) AS "0 < 30 Hari",
  0 AS "31 < 60 Hari",
  0 AS "61 < 90 Hari",
  0 AS "> 91 Hari"
FROM
tb_d_jurnal j
left outer join tb_m_supp s on s.kode_supp=j.kode_subledger
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
WHERE j.dokumen<>"BB"
 AND j.kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
 AND j.tgl_dokumen <= :Tgl
 AND j.kode_subledger like :KdSupp
GROUP BY j.kode_subledger having sum(jumlah_mu)<>0
)

ORDER BY nama_relasi, kode_supp, jenis, tgl_fb, no_fb, no_warkat


   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Tgl: params.param1,
      KdSupp: params.param2 === 'all' ? '%' : params.param2,
    },
  });
};

const quPengakuanHutang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT s.no_supp,
       CONCAT("[ ",s.no_supp," ] - ",r.nama_relasi) AS relasi,
       m.no_lpb,m.tgl_lpb,m.no_reff AS no_Sj,
       m.keterangan,m.kirim_mu,m.netto_rp,
       i.no_item,i.nama_item,
       d.*,
      (m.netto_rp/t.jml) AS totalan
FROM tb_d_lpb d
LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN (SELECT kode_lpb,COUNT(kode_lpb) AS jml FROM tb_d_lpb
                      GROUP BY kode_lpb) t ON t.kode_lpb=d.kode_lpb
WHERE m.status <> "Terbuka" AND

   `;
  const grp = params.param4.split(',');
  const whrGRP = grp.map((code) => `m.no_lpb = "${code}"`).join(' OR ');
  if (params.param3 === 'all') {
    conditions.push(` (m.tgl_lpb between :awal and :akhir) `);
  } else {
    conditions.push(` m.kode_supp= :kode_supp_dlg 
                        and (m.tgl_lpb between :awal and :akhir) `);
  }
  if (params.param4 !== 'all') {
    conditions.push(`(${whrGRP})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by s.no_supp,m.no_lpb `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      kode_supp_dlg: params.param3,
    },
  });
};
module.exports = {
  HutangSQL,
  quSupp,
  quAgHtgDagang,
  quAgHtgBG,
  quAgHTGGabung,
  quAgHtgDagangDetail,
  quAgHtgBGDetail,
  quAgHtgGabungDetail,
  quPengakuanHutang,
};
