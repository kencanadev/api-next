const { initializeBranchConnections } = require('../../../../../config/orm');
const moment = require('moment');
const ABulan = [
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
const KomparasiJualBeli = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query('set @awal  =:awal;', {
    replacements: {
      awal: params.param1,
    },
  });
  await dbEnt.query('set @akhir =:akhir;', {
    replacements: {
      akhir: params.param2,
    },
  });
  let selectSql = `
        SELECT a.*,
   IF(a.qty_beli=0,100,a.qty_jual/a.qty_beli*100) AS qty_prosen,
   IF(a.rp_beli=0,100,a.rp_jual/a.rp_beli*100) AS rp_prosen
 FROM
(
SELECT a.*,
	IFNULL(b.qty,0) AS qty_beli,
	IFNULL(b.berat,0) AS berat_beli,
	IFNULL(b.rupiah,0) AS rp_beli,
	IFNULL(fj.qty,0)-IFNULL(mk.qty,0) AS qty_jual,
	IFNULL(fj.berat,0)-IFNULL(mk.berat,0) AS berat_jual,
	IFNULL(fj.jumlah_rp,0)-IFNULL(mk.jumlah_rp,0) AS rp_jual
 FROM
	(SELECT 
		grp, kustom10, satuan
	 FROM tb_m_item 
	 GROUP BY grp, kustom10) a
 LEFT OUTER JOIN
	(SELECT 
		i.grp, i.kustom10,
		SUM(IFNULL(a.qty_std,0)) AS qty,
		SUM(IFNULL(i.berat,0) * IFNULL(a.qty_std,0)) AS Berat,
		SUM(IFNULL(a.jumlah_rp,0)) AS Rupiah
	 FROM tb_d_fb a
	 LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
	 LEFT OUTER JOIN tb_m_fb mf ON mf.kode_fb=a.kode_fb
	 WHERE mf.tgl_fb BETWEEN @awal AND @akhir
	 GROUP BY i.grp, i.kustom10
	)b
 ON b.grp=a.grp AND b.kustom10=a.kustom10
LEFT OUTER JOIN
	(SELECT i.grp, i.kustom10,
		SUM(IFNULL(d.qty_std,0))AS qty,
		SUM(IFNULL(i.berat,0) * IFNULL(d.qty_std,0)) AS Berat,
		SUM(IFNULL(d.jumlah_rp,0))AS jumlah_rp
	FROM tb_d_fj d
	LEFT OUTER JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
	LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=m.kode_termin
	LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
	WHERE (m.tgl_fj BETWEEN @awal AND @akhir)
	GROUP BY i.grp, i.kustom10
	)fj
ON fj.grp=a.grp AND fj.kustom10=a.kustom10
LEFT OUTER JOIN 
	(SELECT i.grp, i.kustom10, 
		SUM(IFNULL(d.qty_std,0))AS qty,
		SUM(IFNULL(i.berat,0) * IFNULL(d.qty_std,0)) AS Berat,
		SUM(IFNULL(d.jumlah_rp,0))AS jumlah_rp
	FROM tb_d_mk d
	LEFT OUTER JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
	LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
	WHERE m.tgl_mk BETWEEN @awal AND @akhir 
	GROUP BY i.grp, i.kustom10 
	)mk 
ON mk.grp=a.grp AND mk.kustom10=a.kustom10
)a

   `;
  return dbEnt.query(selectSql);
};
const KomparasiPiutangPelanggan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  await dbEnt.query('SET @Tgl = :Tgl;', {
    replacements: {
      Tgl: params.param1,
    },
  });
  await dbEnt.query('SET @Piutang=(SELECT kode_akun_piutang FROM tb_preferensi LIMIT 1);');
  let selectSql = `SELECT *, saldofaktur-saldogl AS selisih
FROM (
SELECT c.no_cust,r.nama_relasi,
       IFNULL(f.faktur,0) AS saldofaktur,
       udf_saldosubledger(@Piutang,c.kode_cust,@Tgl) AS saldogl
FROM tb_m_cust c
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT OUTER JOIN
(
SELECT 
a.kode_cust,
a.nama_relasi,
a.no_sales,a.nama_sales,a.sales,
SUM(IFNULL(a.30,0))+SUM(IFNULL(a.60,0))+SUM(IFNULL(a.90,0))+SUM(IFNULL(a.100,0)) AS faktur
FROM
(
SELECT 
a.kode_cust,
c.nama_relasi,
s.no_sales,
s.nama_sales,
CONCAT("[ ",s.no_sales," ] - ",s.nama_sales) AS sales,
IF (a.waktu_tempo=30,SUM(a.kurang),0) AS "30",
IF (a.waktu_tempo=60,SUM(a.kurang),0) AS "60",
IF (a.waktu_tempo=90,SUM(a.kurang),0) AS "90",
IF (a.waktu_tempo=100,SUM(a.kurang),0) AS "100"
FROM

(
SELECT 
a.kode_fj, 
a.kode_cust, a.kode_sales,

IF(DATEDIFF(@Tgl,a.tgl_fJ) BETWEEN 0 AND 30,30,
IF(DATEDIFF(@Tgl,a.tgl_fJ) BETWEEN 31 AND 60,60,
IF(DATEDIFF(@Tgl,a.tgl_fJ) BETWEEN 61 AND 90,90,
IF(DATEDIFF(@Tgl,a.tgl_fJ) > 90,100,0)))) AS waktu_tempo,

#(IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
# (IF(IFNULL(b.bayar_mu,0)>0, 
#     IFNULL(b.bayar_mu,0),
#     IF(t.cod = 'Y' AND a.tgl_fj<'2008-03-01', IFNULL(a.lunas_mu,0), 0)))) AS kurang

  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE tgl_mk <= @Tgl AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @Tgl 
      AND IF(DATE(@Tgl)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @Tgl 
      AND IF(DATE(@Tgl)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS kurang

FROM tb_m_fj a
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
#    FROM tb_d_penerimaan a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#    WHERE b.tgl_dokumen <= @Tgl AND IF(DATE(@Tgl)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE) 
#    GROUP BY a.kode_fj
#  ) b ON (b.kode_fj=a.kode_fj)
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.jumlah_mu) memo_mu
#    FROM tb_d_mk a
#    LEFT JOIN tb_m_mk b ON (b.kode_mk=a.kode_mk)
#    WHERE b.tgl_mk <= @Tgl
#    GROUP BY a.kode_fj
#  ) c ON (c.kode_fj=a.kode_fj)
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin 
WHERE a.tgl_fj <= @Tgl 
) AS a

LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_sales
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0  AND b.tipe <> "Cabang"  /*and b.tipe <> 'Cabang'*/
GROUP BY a.kode_cust, a.waktu_tempo
ORDER BY a.kode_cust, a.waktu_tempo

) AS a

 GROUP BY a.kode_cust ORDER BY a.nama_sales,a.nama_relasi
) f ON f.kode_cust=c.kode_cust
) g

WHERE saldofaktur<>0 OR saldogl<>0
;`;
  return dbEnt.query(selectSql);
};
const KomparasiPiutangWarkat = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  await dbEnt.query('SET @Tgl = :Tgl;', {
    replacements: {
      Tgl: params.param1,
    },
  });
  let selectSql = `SELECT 
  b.no_cust, c.nama_relasi, a.no_warkat, DATE(a.tgl_dokumen) AS terima, DATE(a.tgl_valuta) AS valuta, a.jumlah_mu AS nilai
FROM 
tb_m_keuangan a
LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
LEFT JOIN tb_m_area ra ON (ra.kode_area=b.kode_area)
LEFT JOIN tb_m_sales s ON (s.kode_sales=a.kode_sales)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
WHERE a.dokumen="PU" 
AND 
(
a.kosong="B"
OR (a.kosong="T" AND tgl_pengakuan > @Tgl)
OR (a.kosong="C" AND tgl_pengakuan > @Tgl)
)
 AND a.tgl_dokumen <= @Tgl
ORDER BY c.nama_relasi, a.no_warkat
;`;
  return dbEnt.query(selectSql);
};

const KomparasiHutangSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  console.log(params);
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query('SET @Tgl = :Tgl ;', {
    replacements: {
      Tgl: params.param1,
    },
  });
  await dbEnt.query('SET @Hutang=(SELECT kode_akun_hutang FROM tb_preferensi LIMIT 1);');
  let selectSql = `
        SELECT *,saldofaktur-saldogl AS selisih
FROM
(
SELECT a.no_supp,r.nama_relasi AS nama_supp,
       IFNULL(sb.saldo,0)*-1 AS saldofaktur,
       udf_saldosubledger(@Hutang,a.kode_supp,@Tgl)*-1 AS saldogl
FROM tb_m_supp a
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=a.kode_relasi
LEFT OUTER JOIN
(
SELECT
a.kode_supp,
(SUM(a.30)+SUM(a.60)+SUM(a.90)+SUM(a.100))*-1 AS saldo
FROM
(
SELECT 
a.kode_supp,
IF (a.waktu_tempo=30,a.kurang,0) AS "30",
IF (a.waktu_tempo=60,a.kurang,0) AS "60",
IF (a.waktu_tempo=90,a.kurang,0) AS "90",
IF (a.waktu_tempo=100,a.kurang,0) AS "100"
FROM
(
SELECT 
a.kode_supp,

IF(DATEDIFF(@Tgl,a.tgl_fb) BETWEEN 0 AND 30,30,
IF(DATEDIFF(@Tgl,a.tgl_fb) BETWEEN 31 AND 60,60,
IF(DATEDIFF(@Tgl,a.tgl_fb) BETWEEN 61 AND 90,90,
IF(DATEDIFF(@Tgl,a.tgl_fb) > 90,100,0)))) AS waktu_tempo,

#(IFNULL(a.netto_mu,0)/*+ifnull(a.total_pajak_mu,0)*/)-
#(IFNULL(c.bayar_mu,0)+IFNULL(d.memo_mu,0)/*+ifnull(a.lunas_pajak,0)+ifnull(a.memo_pajak,0)*/)  AS kurang

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= @Tgl
      AND IF(DATE(@Tgl) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= @Tgl
  ),0)  
  ) AS kurang
  
FROM 
tb_m_fb a

#  LEFT JOIN 
#  (
#  SELECT a.kode_fb, SUM(a.bayar_mu) bayar_mu
#  FROM tb_d_pembayaran a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#  WHERE b.tgl_dokumen<=@Tgl AND IF(DATE(@Tgl)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
#  GROUP BY a.kode_fb
#  ) c ON (c.kode_fb=a.kode_fb)

#  LEFT JOIN 
#  (
#  SELECT f.kode_fb, SUM(d.jumlah_mu) memo_mu
#  FROM tb_m_mpb m
#  LEFT OUTER JOIN tb_d_mpb d ON d.kode_mpb = m.kode_mpb
#  LEFT OUTER JOIN tb_d_fb f ON f.kode_lpb=d.kode_lpb AND f.id_lpb=d.id_lpb
#  WHERE m.tgl_mpb <= @Tgl
#  GROUP BY f.kode_fb
#  ) d ON (d.kode_fb=a.kode_fb)

 WHERE  a.tgl_fb <= @Tgl
--  a.kode_termin<>(select kode_termin from tb_m_termin where cod="Y")
--  AND a.kode_supp like @KdSupp

) AS a

LEFT JOIN tb_m_supp b ON (b.kode_supp=a.kode_supp)
WHERE a.kurang > 0 AND a.waktu_tempo <> 0 /*AND b.tipe <> 'Cabang'*/

) AS a

GROUP BY a.kode_supp
) sb ON sb.kode_supp=a.kode_supp

) a

WHERE saldofaktur<>0 OR saldogl<>0
;


   `;
  return dbEnt.query(selectSql);
};
const KomparasiHutangWarkat = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  console.log(params);
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query('SET @Tgl = :Tgl ;', {
    replacements: {
      Tgl: params.param1,
    },
  });

  let selectSql = `SELECT * FROM
(
(
SELECT 
  b.no_supp, c.nama_relasi, a.no_warkat, DATE(a.tgl_dokumen) AS kirim, DATE(a.tgl_valuta) AS valuta, a.jumlah_mu AS nilai
FROM 
tb_m_keuangan a
LEFT JOIN tb_m_supp b ON (b.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
WHERE a.dokumen="BB" 
AND 
(
a.kosong="W"
OR (a.kosong="T" AND tgl_pengakuan > @Tgl)
OR (a.kosong="C" AND tgl_pengakuan > @Tgl)
)
 AND a.tgl_dokumen <= @Tgl
) 
UNION ALL
( 
SELECT 
  b.no_supp, c.nama_relasi, NULL AS no_warkat, DATE(a.tgl_dokumen) AS terima, DATE(a.tgl_valuta) AS valuta, a.jumlah_mu AS nilai
FROM tb_d_jurnal a
LEFT JOIN tb_m_supp b ON (b.kode_supp=a.kode_subledger)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
WHERE a.dokumen<>"BB"
 AND a.kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)
 AND a.tgl_dokumen <= @Tgl 
) 
) a
ORDER BY nama_relasi, no_warkat
;

`;
  return dbEnt.query(selectSql);
};
const KomparasiMutasiPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let sTitle = '';
  let vtSM = [];
  for (let index = 1; index < 13; index++) {
    if (
      params.param1 > moment().format('YYYY') ||
      (params.param1 === moment().format('YYYY') && index > moment().format('MM'))
    ) {
      vtSM.push({
        Bulan: ABulan[index - 1],
        Mutasi: 0,
        BukuBesar: 0,
        Selisih: 0,
      });
    } else {
      if (params.param2 == 0) {
        await dbEnt.query(`SET @bulan = :bulan;`, {
          replacements: {
            bulan: index,
          },
        });
        await dbEnt.query(`SET @tahun = :tahun;`, {
          replacements: {
            tahun: params.param1,
          },
        });
        await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
        await dbEnt.query(
          `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
        );
        await dbEnt.query(`SET @persediaan = (SELECT kode_akun_persediaan FROM tb_preferensi);`);
        await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
        await dbEnt.query(
          `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`,
        );
        await dbEnt.query(
          `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
        );
        await dbEnt.query(`SET @awalmutasi = @aw;`);
        await dbEnt.query(
          `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`,
        );
        const [quSMRes] = await dbEnt.query(`SELECT Mutasi, BukuBesar, ROUND(Mutasi-BukuBesar,0) AS Selisih
            FROM (
            SELECT SUM(akhir_rp) AS Mutasi,
                  udf_saldogl(@persediaan,@ak) AS BukuBesar
                --  udf_saldogl('AK0000000026',@ak) AS BukuBesar
            FROM
            (
            SELECT a.grp,a.kustom10,SUM(a.awal) AS awal,
                  SUM(a.awal_rp) AS awal_rp,
                  SUM(a.masuk) AS masuk,
                  SUM(a.masuk_rp) AS masuk_rp,
                  SUM(a.keluar) AS keluar,
                  SUM(a.keluar_rp) AS keluar_rp,
                  SUM((a.awal + a.masuk - a.keluar)) AS akhir,
                  SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS akhir_rp,
                  a.no_item,
                  a.nama_item


            FROM (
                  SELECT i.grp,
                        i.no_item,
                        i.nama_item,
                        i.satuan,
                        i.kustom10,

                        IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
                        IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
                        - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

                        IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
                        + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
                        - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

                        IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
                        AS masuk,

                        IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
                        psplus2.psrp, 0) AS masuk_rp,

                        IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
                        + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

                        IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
                        + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

                  FROM tb_m_item i 
                      
            /*========================================================================================================================*/

            
                      /* Hitung saldo awal sesuai periode terakhir */

                      LEFT OUTER JOIN
                      (
                        SELECT s.kode_item,
                              SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                              IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                              s.ps, 0)) AS awal,
                              SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                              s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                              IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
                        FROM tb_stok s
                        WHERE periode = @period
                        GROUP BY s.kode_item
                      ) s ON s.kode_item = i.kode_item

            /*========================================================================================================================*/

                      /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                              SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) pbrp
                        FROM tb_d_lpb d
                            LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                        WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
                        GROUP BY d.kode_item
                      ) pb ON pb.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                        FROM tb_d_lpsb d
                            LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                        WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
                        GROUP BY d.kode_item
                      ) psb ON psb.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                              IF(IFNULL(d.kode_lpb,'')<>'',
                                  SUM(IFNULL(d.jumlah_rp, 0)),
                                  SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                        FROM tb_d_lkb d
                            LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                        WHERE m.tgl_lkb BETWEEN @awal AND @akhir
                        GROUP BY d.kode_item
                      ) kb ON kb.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                              SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                        FROM tb_d_ttb d
                            LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
                        GROUP BY d.kode_item
                      ) tbca ON tbca.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                        FROM tb_d_ttb d
                            LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
                        GROUP BY d.kode_item
                      ) tbcu ON tbcu.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                              SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                        FROM tb_d_sj d
                            LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
                        GROUP BY d.kode_item
                      ) sjca ON sjca.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                        FROM tb_d_sj d
                            LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
                        GROUP BY d.kode_item
                      ) sjcu ON sjcu.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                              SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
                        FROM tb_d_mpb d
                            LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                        WHERE m.tgl_mpb BETWEEN @awal AND @akhir
                        GROUP BY d.kode_item
                      ) mpb ON mpb.kode_item = i.kode_item


                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                              SUM(IFNULL(d.jumlah_rp, 0)) psrp
                        FROM tb_d_ps d
                            LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        WHERE m.tgl_ps BETWEEN @awal AND @akhir
                        GROUP BY d.kode_item
                      ) ps ON ps.kode_item = i.kode_item 


                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                              SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                        FROM tb_d_ps d
                            LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        WHERE m.tgl_ps BETWEEN @awal AND @akhir
                        GROUP BY d.kode_item
                      ) psmin ON psmin.kode_item = i.kode_item 


                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                              SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                        FROM tb_d_ps d
                            LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
                        GROUP BY d.kode_item
                      ) psplus ON psplus.kode_item = i.kode_item

                      /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                              SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
                        FROM tb_d_lpb d
                            LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                        WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
                        GROUP BY d.kode_item
                      ) pb2 ON pb2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                        FROM tb_d_lpsb d
                            LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                        WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
                        GROUP BY d.kode_item
                      ) psb2 ON psb2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                              IF(IFNULL(d.kode_lpb,'')<>'',
                                  SUM(IFNULL(d.jumlah_rp, 0)),
                                  SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                        FROM tb_d_lkb d
                            LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                        WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
                        GROUP BY d.kode_item
                      ) kb2 ON kb2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                              SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                        FROM tb_d_ttb d
                            LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
                        GROUP BY d.kode_item
                      ) tbca2 ON tbca2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                        FROM tb_d_ttb d
                            LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
                        GROUP BY d.kode_item
                      ) tbcu2 ON tbcu2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                              SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                        FROM tb_d_sj d
                            LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
                        GROUP BY d.kode_item
                      ) sjca2 ON sjca2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                              SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                        FROM tb_d_sj d
                            LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                            LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
                        GROUP BY d.kode_item
                      ) sjcu2 ON sjcu2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                              SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
                        FROM tb_d_mpb d
                            LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                        WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
                        GROUP BY d.kode_item
                      ) mpb2 ON mpb2.kode_item = i.kode_item

                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                              SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                        FROM tb_d_ps d
                            LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
                        GROUP BY d.kode_item
                      ) psmin2 ON psmin2.kode_item = i.kode_item 


                      LEFT OUTER JOIN
                      (
                        SELECT d.kode_item,
                              SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                              SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                        FROM tb_d_ps d
                            LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
                        GROUP BY d.kode_item
                      ) psplus2 ON psplus2.kode_item = i.kode_item

                WHERE i.tipe="Persediaan"
            /*========================================================================================================================*/

                ) a
            GROUP BY a.grp,a.kustom10
            )a
            )a`);
        if (quSMRes.length > 0) {
          vtSM.push({
            Bulan: ABulan[index - 1],
            Mutasi: parseFloat(quSMRes[0].Mutasi),
            BukuBesar: parseFloat(quSMRes[0].BukuBesar),
            Selisih: parseFloat(quSMRes[0].Selisih),
          });
          sTitle = 'Laporan Komparasi Mutasi Persediaan dan Buku Besar';
        }
      } else {
        await dbEnt.query(`SET @bulan = :bulan;`, {
          replacements: {
            bulan: index,
          },
        });
        await dbEnt.query(`SET @tahun = :tahun;`, {
          replacements: {
            tahun: params.param1,
          },
        });
        await dbEnt.queryy(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
        await dbEnt.queryy(
          `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
        );
        await dbEnt.queryy(`SET @persediaan = (SELECT kode_akun_non_persediaan FROM tb_preferensi);`);
        await dbEnt.queryy(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
        await dbEnt.queryy(
          `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`,
        );
        await dbEnt.queryy(
          `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
        );
        await dbEnt.queryy(`SET @awalmutasi = @aw;`);
        await dbEnt.queryy(
          `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`,
        );

        const [quSMNP] = `SELECT Mutasi, BukuBesar, ROUND(Mutasi-BukuBesar,0) AS Selisih
          FROM (
          SELECT SUM(akhir_rp) AS Mutasi,
                udf_saldogl(@persediaan,@ak) AS BukuBesar
              --  udf_saldogl('AK0000000026',@ak) AS BukuBesar
          FROM
          (
          SELECT a.grp,a.kustom10,SUM(a.awal) AS awal,
                SUM(a.awal_rp) AS awal_rp,
                SUM(a.masuk) AS masuk,
                SUM(a.masuk_rp) AS masuk_rp,
                SUM(a.keluar) AS keluar,
                SUM(a.keluar_rp) AS keluar_rp,
                SUM((a.awal + a.masuk - a.keluar)) AS akhir,
                SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS akhir_rp,
                a.no_item,
                a.nama_item


          FROM (
                SELECT i.grp,
                      i.no_item,
                      i.nama_item,
                      i.satuan,
                      i.kustom10,

                      IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
                      IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
                      - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

                      IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
                      + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
                      - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

                      IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
                      AS masuk,

                      IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
                      psplus2.psrp, 0) AS masuk_rp,

                      IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
                      + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

                      IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
                      + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

                FROM tb_m_item i 
                    
          /*========================================================================================================================*/

          
                    /* Hitung saldo awal sesuai periode terakhir */

                    LEFT OUTER JOIN
                    (
                      SELECT s.kode_item,
                            SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                            IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                            s.ps, 0)) AS awal,
                            SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                            s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                            IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
                      FROM tb_stok s
                      WHERE periode = @period
                      GROUP BY s.kode_item
                    ) s ON s.kode_item = i.kode_item

          /*========================================================================================================================*/

                    /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                            SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) pbrp
                      FROM tb_d_lpb d
                          LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                      WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
                      GROUP BY d.kode_item
                    ) pb ON pb.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                      FROM tb_d_lpsb d
                          LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                      WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
                      GROUP BY d.kode_item
                    ) psb ON psb.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                            IF(IFNULL(d.kode_lpb,'')<>'',
                                SUM(IFNULL(d.jumlah_rp, 0)),
                                SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                      FROM tb_d_lkb d
                          LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                      WHERE m.tgl_lkb BETWEEN @awal AND @akhir
                      GROUP BY d.kode_item
                    ) kb ON kb.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                            SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                      FROM tb_d_ttb d
                          LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
                      GROUP BY d.kode_item
                    ) tbca ON tbca.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                      FROM tb_d_ttb d
                          LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
                      GROUP BY d.kode_item
                    ) tbcu ON tbcu.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                            SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                      FROM tb_d_sj d
                          LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
                      GROUP BY d.kode_item
                    ) sjca ON sjca.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                      FROM tb_d_sj d
                          LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
                      GROUP BY d.kode_item
                    ) sjcu ON sjcu.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                            SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
                      FROM tb_d_mpb d
                          LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                      WHERE m.tgl_mpb BETWEEN @awal AND @akhir
                      GROUP BY d.kode_item
                    ) mpb ON mpb.kode_item = i.kode_item


                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                            SUM(IFNULL(d.jumlah_rp, 0)) psrp
                      FROM tb_d_ps d
                          LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                      WHERE m.tgl_ps BETWEEN @awal AND @akhir
                      GROUP BY d.kode_item
                    ) ps ON ps.kode_item = i.kode_item 


                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                            SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                      FROM tb_d_ps d
                          LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                      WHERE m.tgl_ps BETWEEN @awal AND @akhir
                      GROUP BY d.kode_item
                    ) psmin ON psmin.kode_item = i.kode_item 


                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                            SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                      FROM tb_d_ps d
                          LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                      WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
                      GROUP BY d.kode_item
                    ) psplus ON psplus.kode_item = i.kode_item

          /*========================================================================================================================*/

                    /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                            SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
                      FROM tb_d_lpb d
                          LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                      WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
                      GROUP BY d.kode_item
                    ) pb2 ON pb2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                      FROM tb_d_lpsb d
                          LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                      WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
                      GROUP BY d.kode_item
                    ) psb2 ON psb2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                            IF(IFNULL(d.kode_lpb,'')<>'',
                                SUM(IFNULL(d.jumlah_rp, 0)),
                                SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                      FROM tb_d_lkb d
                          LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                      WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
                      GROUP BY d.kode_item
                    ) kb2 ON kb2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                            SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                      FROM tb_d_ttb d
                          LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
                      GROUP BY d.kode_item
                    ) tbca2 ON tbca2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                      FROM tb_d_ttb d
                          LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
                      GROUP BY d.kode_item
                    ) tbcu2 ON tbcu2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                            SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                      FROM tb_d_sj d
                          LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
                      GROUP BY d.kode_item
                    ) sjca2 ON sjca2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                      FROM tb_d_sj d
                          LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                          LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                      WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
                      GROUP BY d.kode_item
                    ) sjcu2 ON sjcu2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                            SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
                      FROM tb_d_mpb d
                          LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                      WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
                      GROUP BY d.kode_item
                    ) mpb2 ON mpb2.kode_item = i.kode_item

                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                            SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                      FROM tb_d_ps d
                          LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                      WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
                      GROUP BY d.kode_item
                    ) psmin2 ON psmin2.kode_item = i.kode_item 


                    LEFT OUTER JOIN
                    (
                      SELECT d.kode_item,
                            SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                            SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                      FROM tb_d_ps d
                          LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                      WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
                      GROUP BY d.kode_item
                    ) psplus2 ON psplus2.kode_item = i.kode_item

              WHERE i.tipe="Non Persediaan"
          /*========================================================================================================================*/

              ) a
          GROUP BY a.grp,a.kustom10
          )a
          )a`;
        if (quSMNP.length > 0) {
          vtSM.push({
            Bulan: ABulan[index - 1],
            Mutasi: parseFloat(quSMRes[0].Mutasi),
            BukuBesar: parseFloat(quSMRes[0].BukuBesar),
            Selisih: parseFloat(quSMRes[0].Selisih),
          });
          sTitle = 'Laporan Komparasi Mutasi Non Persediaan dan Buku Besar';
        }
      }
    }
  }
  return {
    sTitle,
    vtSM,
  };
};
const SelisihJurnalPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @awal  = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
  await dbEnt.query(
    `SET @akhir = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@awal), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));  `,
  );
  await dbEnt.query(`SET @persediaan = (SELECT kode_akun_persediaan FROM tb_preferensi);`);
  let selectSql = `
        SELECT * FROM (
SELECT 
  a.dokumen UCode, 
  IF(b.no_lpb IS NOT NULL, 'PB',
  IF(c.no_lpsb IS NOT NULL, 'PSB',
  IF(d.no_lkb IS NOT NULL, 'KB',
  IF(e.no_ttb IS NOT NULL, 'TTB',
  IF(f.no_sj IS NOT NULL, 'SJ',
  IF(g.no_mpb IS NOT NULL, 'MPB',
  IF(h.no_ps IS NOT NULL, 'PS',NULL))))))) JenisDokumen,
  IF(b.no_lpb IS NOT NULL, b.no_lpb,
  IF(c.no_lpsb IS NOT NULL, c.no_lpsb,
  IF(d.no_lkb IS NOT NULL, d.no_lkb,
  IF(e.no_ttb IS NOT NULL, e.no_ttb,
  IF(f.no_sj IS NOT NULL, f.no_sj,
  IF(g.no_mpb IS NOT NULL, g.no_mpb,
  IF(h.no_ps IS NOT NULL, h.no_ps,NULL))))))) NoDokumen,
  DATE(
  IF(b.tgl_lpb IS NOT NULL, b.tgl_lpb,
  IF(c.tgl_lpsb IS NOT NULL, c.tgl_lpsb,
  IF(d.tgl_lkb IS NOT NULL, d.tgl_lkb,
  IF(e.tgl_ttb IS NOT NULL, e.tgl_ttb,
  IF(f.tgl_sj IS NOT NULL, f.tgl_sj,
  IF(g.tgl_mpb IS NOT NULL, g.tgl_mpb,
  IF(h.tgl_ps IS NOT NULL, h.tgl_ps,NULL)))))))) Tanggal,
  a.pokok HargaPokok, 
  IFNULL(j.jumlah_rp,0) Jurnal,
  a.pokok-IFNULL(j.jumlah_rp,0) Selisih  
FROM
(
-- LPB
           (
            SELECT d.kode_lpb dokumen,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) AS pokok          
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_lpb
           ) 

-- LPSB
UNION ALL
           (
            SELECT d.kode_lpsb dokumen,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) pokok
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_lpsb
           ) 

-- LKB
UNION ALL
           (
            SELECT d.kode_lkb dokumen,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))))*-1 pokok
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_lkb
           ) 

-- TTB Cabang
UNION ALL
           (
            SELECT d.kode_ttb dokumen,
                   SUM(IFNULL(d.jumlah_rp,0)) AS pokok
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_ttb
           ) 

-- TTB Umum
UNION ALL
           (
            SELECT d.kode_ttb dokumen,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS pokok
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_ttb
           ) 

-- SJ Cabang
UNION ALL
           (
            SELECT d.kode_sj,
                   SUM(IFNULL(d.jumlah_rp, 0))*-1 AS pokok
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_sj
           ) 

-- SJ Umum
UNION ALL
           (
            SELECT d.kode_sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))*-1 AS pokok
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_sj
           ) 

-- MPB
UNION ALL
           (
            SELECT d.kode_mpb dokumen,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0))*-1 pokok
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_mpb
           ) 

-- PS
UNION ALL
           (
            SELECT d.kode_ps dokumen,
                   SUM(IFNULL(d.jumlah_rp, 0)) pokok
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_ps
           ) 
) a
LEFT JOIN tb_d_jurnal j ON j.kode_dokumen=a.dokumen AND j.kode_akun=@persediaan

LEFT OUTER JOIN tb_m_lpb b ON b.kode_lpb = a.dokumen
LEFT OUTER JOIN tb_m_lpsb c ON c.kode_lpsb = a.dokumen
LEFT OUTER JOIN tb_m_lkb d ON d.kode_lkb = a.dokumen
LEFT OUTER JOIN tb_m_ttb e ON e.kode_ttb = a.dokumen
LEFT OUTER JOIN tb_m_sj f ON f.kode_sj = a.dokumen
LEFT OUTER JOIN tb_m_mpb g ON g.kode_mpb = a.dokumen
LEFT OUTER JOIN tb_m_ps h ON h.kode_ps = a.dokumen

WHERE a.pokok<>IFNULL(j.jumlah_rp,0)
) a
ORDER BY tanggal
;`;
  return dbEnt.query(selectSql);
};

const quDenda1 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL 0 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);

  let selectSql = `
        SELECT *, CAST(IFNULL(selisih*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  #CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
   0 AS denda  
FROM (
SELECT SUM(target) AS target, SUM(realisasi) AS realisasi,
       CAST(IFNULL(SUM(realisasi)/SUM(target)*100,0) AS DECIMAL(6,2)) AS persen,      
       IF(SUM(target)-SUM(realisasi)<=0, 0,
       SUM(target)-SUM(realisasi)) AS selisih      
FROM (
#================ Target Penjualan ==================
SELECT 
   #SUM(IFNULL(e.qty,0)*(IFNULL(f.harga,0)/IFNULL(f.qty,0))) AS target  
   CAST(SUM(IFNULL(e.qty,0)*(IFNULL(e.harga,0))) AS DECIMAL(18,4)) AS target,
   CAST(0 AS DECIMAL(18,4)) AS realisasi  
FROM tb_m_targetdetail e
LEFT JOIN tb_m_targetglobal f ON
       (f.grp_item=e.grp_item AND f.kel_item=e.kel_item AND f.tahun=@tahun)
WHERE e.tahun=@tahun AND e.bulan=@bulan    
UNION ALL
#================ Pencapaian Penjualan =================
#================ Faktur Penjualan =====================
SELECT CAST(0 AS DECIMAL(18,4)) AS target, 
       SUM(IFNULL(d.jumlah_mu,0)) AS realisasi
FROM tb_d_fj d
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE m.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir
   AND TRIM(LOWER(s.nama_sales)) <> 'antar cabang'
   AND LOWER(c.tipe) <> 'cabang'
   AND LOWER(c.tipe2) <> 'grup'
   AND i.tipe='Persediaan'
UNION ALL
#================ Retur Penjualan =====================
SELECT CAST(0 AS DECIMAL(18,4)) AS target, 
       SUM(IFNULL(d.jumlah_mu,0))*-1 AS jumlah
FROM tb_d_mk d
LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE m.tgl_mk BETWEEN @tgl_awal AND @tgl_akhir
   AND TRIM(LOWER(s.nama_sales)) <> 'antar cabang'
   AND LOWER(c.tipe) <> 'cabang'
   AND LOWER(c.tipe2) <> 'grup'
   AND i.tipe='Persediaan'
) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='1' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a
   `;
  return dbEnt.query(selectSql);
};
const quDenda2 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL 0 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  let selectSql = `SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
FROM (
SELECT *, CAST(IFNULL(overdue/total*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total Piutang ==================
SELECT SUM(jumlah) AS total,
       SUM(IF(hari>70,jumlah,0)) AS overdue
FROM ((
SELECT 
  DATEDIFF(@tgl_akhir,a.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu)
          FROM tb_m_mk  
          WHERE tgl_mk <= @tgl_akhir AND kode_fj=a.kode_fj 
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @tgl_akhir) 
HAVING (jumlah > 0) AND (tempo <> "0") 
) 
UNION ALL 
(
SELECT
  a.hari,a.tempo, a.jumlah
FROM 
(
SELECT 
  c.tgl_fj,
  DATEDIFF(@tgl_akhir,c.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  IFNULL(b.bayar_mu,0)  AS jumlah
FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
WHERE (a.dokumen="PU") 
AND 
(
a.kosong="B"
OR (a.kosong="T" AND tgl_pengakuan > @tgl_akhir)
OR (a.kosong="C" AND tgl_pengakuan > @tgl_akhir)
)
 AND a.tgl_dokumen <= @tgl_akhir 
) AS a
WHERE (a.tgl_fj <= @tgl_akhir) 
HAVING (jumlah > 0) AND (tempo <> "0") 
)) a
) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='2' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a`;
  return dbEnt.query(selectSql);
};
const quDenda3 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
  await dbEnt.query(
    `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
  );
  await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
  await dbEnt.query(`SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`);
  await dbEnt.query(
    `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
  );
  await dbEnt.query(`SET @awalmutasi = @aw;`);
  await dbEnt.query(
    `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`,
  );
  await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
  await dbEnt.query(
    `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
  );
  await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);
  let selectSql = `SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
FROM (
SELECT SUM(total) AS total, SUM(overdue) AS overdue,
       CAST(IFNULL(SUM(overdue)/SUM(total)*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total STOK =============================================================

SELECT CAST(SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS DECIMAL(18,4)) AS total,
       CAST(0 AS DECIMAL(18,4)) AS overdue  
FROM (
      SELECT IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
             - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

             IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

             IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             AS masuk,

             IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) AS masuk_rp,

             IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

             IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

 
           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item

    WHERE i.tipe="Persediaan"
)a
      
UNION ALL      
#=============== OD STOK ===============================================================             
SELECT CAST(0 AS DECIMAL(18,4)) AS total,
       SUM(a.nilai_od) AS overdue
FROM
(
SELECT a.produk,a.gudang,a.kode_gudang,a.nama_gudang,a.kode_item,a.no_item,a.nama_item,a.umur_od,a.hpp_dok,
       SUM(a.qty_od)AS qty_od,SUM(a.nilai_od)nilai_od,MAX(a.umur_dok)umur_dok
FROM
(
SELECT IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS qty_od,
       a.hpp_dok*IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS nilai_od,
       a.*
FROM
(
SELECT CASE WHEN (IF( @tempitem!=a.nama_item , @subtot :=a.qty_dok, @subtot := @subtot+a.qty_dok)) IS NULL THEN NULL
       WHEN (@tempitem:=a.nama_item) IS NULL THEN NULL
       ELSE @subtot END AS subtotal,
       a.*
FROM
(SELECT x.dok,x.kode_dok,x.tgl_dok,x.no_dok,x.qty_dok,DATEDIFF(@akhir_od,x.tgl_dok) AS umur_dok,
       IF(x.qty_dok>0,udf_hppgudang(a.kode_item,x.tgl_dok,kode_gudang),0) AS hpp_dok,
       a.*,
  CONCAT(
  IF((gudang='GD'),'Gudang Pabrik ',
  IF((gudang='GU'),'Gudang Cabang ',
  IF((gudang='GB'),'Gudang BS ',''))),  
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  ,' Hari') AS umur,
  IF((gudang='GD'),'1',
  IF((gudang='GU'),'2',
  IF((gudang='GB'),'3','3'))) AS jenis,
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  AS umur_od  
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    LEFT(nama_gudang,2) AS gudang, 
    kode_gudang,nama_gudang,kode_item,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok(kode_item,kode_gudang,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty
    #,IF(stok>0,udf_hppgudang(kode_item,@akhir_od,kode_gudang)*stok,0) AS hpp
FROM (
SELECT  j.kode_gudang,j.nama_gudang,
        i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=j.kode_gudang		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(mb.mb,0) - IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(mbn.mbn,0) 
                - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i
LEFT JOIN tb_m_gudang j ON j.aktif='Y'

LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) pb
ON pb.kode_gudang=j.kode_gudang AND pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) psb
ON psb.kode_gudang=j.kode_gudang AND psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY m.kode_gudang,d.kode_item) kb
ON kb.kode_gudang=j.kode_gudang AND kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) tb
ON tb.kode_gudang=j.kode_gudang AND tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) ps
ON ps.kode_gudang=j.kode_gudang AND ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY m.kode_gudang,d.kode_item) mpb
ON mpb.kode_gudang=j.kode_gudang AND mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_tujuan,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_tujuan,d.kode_item)mb
ON mb.kode_tujuan=j.kode_gudang AND mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mbn
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)mbn
ON mbn.kode_gudang=j.kode_gudang AND mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT  m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)sj
ON sj.kode_gudang=j.kode_gudang AND sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  

LEFT JOIN 
	(SELECT 'PB'AS dok,m.kode_lpb AS kode_dok,m.no_lpb AS no_dok,m.tgl_lpb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok
			FROM tb_d_lpb d
			LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
	GROUP BY m.kode_lpb,d.kode_item 
	UNION ALL
	SELECT 'LPSB'AS dok,m.kode_lpsb AS kode_dok,m.no_lpsb AS no_dok,m.tgl_lpsb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_lpsb d
			LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
	GROUP BY m.kode_lpsb,d.kode_item 
	UNION ALL
	SELECT 'TTB'AS dok,m.kode_ttb AS kode_dok,m.no_ttb AS no_dok,m.tgl_ttb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ttb d
			LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
	GROUP BY m.kode_ttb,d.kode_item 
	UNION ALL
	SELECT 'PS'AS dok,m.kode_ps AS kode_dok,m.no_ps AS no_dok,m.tgl_ps AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ps d
			LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
	GROUP BY m.kode_ps,d.kode_item 
	UNION ALL
	SELECT 'MB'AS dok,m.kode_mb AS kode_dok,m.no_mb AS no_dok,m.tgl_mb AS tgl_dok,m.kode_tujuan AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_mb d
			LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
	GROUP BY m.kode_mb,d.kode_item 
	) X
	ON x.kode_gudang_dok=a.kode_gudang AND x.kode_item=a.kode_item AND x.qty_dok>0 
	   AND x.tgl_dok BETWEEN (SELECT udf_umurtglpb(a.kode_item,a.kode_gudang, @akhir_od ,a.qty)) AND @akhir_od 
	 	
WHERE
  # Stok Overdue BESI
  (produk='BESI' AND gudang='GD' AND hari>35) OR
  (produk='BESI' AND gudang='GU' AND hari>65) OR
  (produk='BESI' AND gudang='GB' AND hari>90) OR
  # Stok Overdue NON BESI
  (produk='NON BESI' AND gudang='GD' AND hari>35) OR
  (produk='NON BESI' AND gudang='GU' AND hari>90) OR
  (produk='NON BESI' AND gudang='GB' AND hari>90)     
ORDER BY produk,jenis,nama_gudang,hari,nama_item,no_item,tgl_dok DESC
)a,(SELECT @subtot:=0,@tempitem:=NULL,@tempgudang:=NULL)b 
)a
)a
GROUP BY produk,kode_gudang,kode_item 
)a 

#=========================================================================================       

) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='3' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a`;
  return dbEnt.query(selectSql);
};
const StokOverdue = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  if (params.param1 == 0) {
    await dbEnt.query(`SET @tglawal  = :tglawal;`, {
      replacements: {
        tglawal: moment().format('YYYY-MM-DD'),
      },
    });
    await dbEnt.query(`SET @tglakhir = :tglakhir;`, {
      replacements: {
        tglakhir: params.param2 + ' 23-59-59',
      },
    });
    await dbEnt.query(`SET @bulan = MONTH(@tglawal);`);
    await dbEnt.query(`SET @tahun = YEAR(@tglawal);`);
    await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
    await dbEnt.query(`SET @ak    = @tglakhir;`);
    await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
    await dbEnt.query(
      `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`,
    );
    await dbEnt.query(
      `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
    );
    await dbEnt.query(`SET @awalmutasi = @aw;`);
    await dbEnt.query(`SET @akhirmutasi= @ak;`);
    await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
    await dbEnt.query(
      `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
    );
    await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);

    return dbEnt.query(`SELECT *,
  CONCAT(
  IF((gudang='GD'),'Gudang Pabrik ',
  IF((gudang='GU'),'Gudang Cabang ',
  IF((gudang='GB'),'Gudang BS ',''))),  
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  ,' Hari') AS umur,
  IF((gudang='GD'),'1',
  IF((gudang='GU'),'2',
  IF((gudang='GB'),'3','3'))) AS jenis    
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    LEFT(nama_gudang,2) AS gudang, 
    nama_gudang,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok(kode_item,kode_gudang,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty,
    IF(stok>0,udf_hppgudang(kode_item,@akhir_od,kode_gudang)*stok,0) AS hpp
FROM (
SELECT  j.kode_gudang,j.nama_gudang,
        i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=j.kode_gudang		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(mb.mb,0) - IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(mbn.mbn,0) 
                - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i
LEFT JOIN tb_m_gudang j ON j.aktif='Y'

LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) pb
ON pb.kode_gudang=j.kode_gudang AND pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) psb
ON psb.kode_gudang=j.kode_gudang AND psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY m.kode_gudang,d.kode_item) kb
ON kb.kode_gudang=j.kode_gudang AND kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) tb
ON tb.kode_gudang=j.kode_gudang AND tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) ps
ON ps.kode_gudang=j.kode_gudang AND ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY m.kode_gudang,d.kode_item) mpb
ON mpb.kode_gudang=j.kode_gudang AND mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_tujuan,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_tujuan,d.kode_item)mb
ON mb.kode_tujuan=j.kode_gudang AND mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mbn
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)mbn
ON mbn.kode_gudang=j.kode_gudang AND mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)sj
ON sj.kode_gudang=j.kode_gudang AND sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  
WHERE
  # Stok Overdue BESI
  (produk='BESI' AND gudang='GD' AND hari>35) OR
  (produk='BESI' AND gudang='GU' AND hari>65) OR
  (produk='BESI' AND gudang='GB' AND hari>90) OR
  # Stok Overdue NON BESI
  (produk='NON BESI' AND gudang='GD' AND hari>35) OR
  (produk='NON BESI' AND gudang='GU' AND hari>90) OR
  (produk='NON BESI' AND gudang='GB' AND hari>90)     
ORDER BY produk,jenis,nama_gudang,hari,nama_item,no_item`);
  } else {
    await dbEnt.query(`SET @tglawal  = :tglawal;`, {
      replacements: {
        tglawal: moment().format('YYYY-MM-DD'),
      },
    });
    await dbEnt.query(`SET @tglakhir = :tglakhir;`, {
      replacements: {
        tglakhir: params.param2 + ' 23-59-59',
      },
    });
    await dbEnt.query(`SET @bulan = MONTH(@tglawal);`);
    await dbEnt.query(`SET @tahun = YEAR(@tglawal);`);
    await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
    await dbEnt.query(`SET @ak    = @tglakhir;`);
    await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
    await dbEnt.query(
      `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`,
    );
    await dbEnt.query(
      `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
    );
    await dbEnt.query(`SET @awalmutasi = @aw;`);
    await dbEnt.query(`SET @akhirmutasi= @ak;`);
    await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
    await dbEnt.query(
      `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
    );
    await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);
    return dbEnt.query(`SELECT x.dok,x.kode_dok,x.tgl_dok,x.no_dok,x.qty_dok,DATEDIFF(@akhir_od,x.tgl_dok) AS umur_dok,
       IF(x.qty_dok>0,udf_hppgudang(a.kode_item,x.tgl_dok,kode_gudang),0) AS hpp_dok,
       a.*,
  CONCAT(
  IF((gudang='GD'),'Gudang Pabrik ',
  IF((gudang='GU'),'Gudang Cabang ',
  IF((gudang='GB'),'Gudang BS ',''))),  
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  ,' Hari') AS umur,
  IF((gudang='GD'),'1',
  IF((gudang='GU'),'2',
  IF((gudang='GB'),'3','3'))) AS jenis,
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  AS umur_od   
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    LEFT(nama_gudang,2) AS gudang, 
    kode_gudang,nama_gudang,kode_item,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok(kode_item,kode_gudang,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty
    #,IF(stok>0,udf_hppgudang(kode_item,@akhir_od,kode_gudang)*stok,0) AS hpp
FROM (
SELECT  j.kode_gudang,j.nama_gudang,
        i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=j.kode_gudang		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(mb.mb,0) - IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(mbn.mbn,0) 
                - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i
LEFT JOIN tb_m_gudang j ON j.aktif='Y'

LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) pb
ON pb.kode_gudang=j.kode_gudang AND pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) psb
ON psb.kode_gudang=j.kode_gudang AND psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY m.kode_gudang,d.kode_item) kb
ON kb.kode_gudang=j.kode_gudang AND kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) tb
ON tb.kode_gudang=j.kode_gudang AND tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) ps
ON ps.kode_gudang=j.kode_gudang AND ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY m.kode_gudang,d.kode_item) mpb
ON mpb.kode_gudang=j.kode_gudang AND mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_tujuan,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_tujuan,d.kode_item)mb
ON mb.kode_tujuan=j.kode_gudang AND mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mbn
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)mbn
ON mbn.kode_gudang=j.kode_gudang AND mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT  m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)sj
ON sj.kode_gudang=j.kode_gudang AND sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  

LEFT JOIN 
	(SELECT 'PB'AS dok,m.kode_lpb AS kode_dok,m.no_lpb AS no_dok,m.tgl_lpb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok
			FROM tb_d_lpb d
			LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
	GROUP BY m.kode_lpb,d.kode_item 
	UNION ALL
	SELECT 'LPSB'AS dok,m.kode_lpsb AS kode_dok,m.no_lpsb AS no_dok,m.tgl_lpsb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_lpsb d
			LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
	GROUP BY m.kode_lpsb,d.kode_item 
	UNION ALL
	SELECT 'TTB'AS dok,m.kode_ttb AS kode_dok,m.no_ttb AS no_dok,m.tgl_ttb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ttb d
			LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
	GROUP BY m.kode_ttb,d.kode_item 
	UNION ALL
	SELECT 'PS'AS dok,m.kode_ps AS kode_dok,m.no_ps AS no_dok,m.tgl_ps AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ps d
			LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
	GROUP BY m.kode_ps,d.kode_item 
	UNION ALL
	SELECT 'MB'AS dok,m.kode_mb AS kode_dok,m.no_mb AS no_dok,m.tgl_mb AS tgl_dok,m.kode_tujuan AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_mb d
			LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
	GROUP BY m.kode_mb,d.kode_item 
	) X
	ON x.kode_gudang_dok=a.kode_gudang AND x.kode_item=a.kode_item AND x.qty_dok>0 
	   AND x.tgl_dok BETWEEN (SELECT udf_umurtglpb(a.kode_item,a.kode_gudang, @akhir_od ,a.qty)) AND @akhir_od 
	
WHERE
  # Stok Overdue BESI
  (produk='BESI' AND gudang='GD' AND hari>35) OR
  (produk='BESI' AND gudang='GU' AND hari>65) OR
  (produk='BESI' AND gudang='GB' AND hari>90) OR
  # Stok Overdue NON BESI
  (produk='NON BESI' AND gudang='GD' AND hari>35) OR
  (produk='NON BESI' AND gudang='GU' AND hari>90) OR
  (produk='NON BESI' AND gudang='GB' AND hari>90)     
ORDER BY produk,jenis,nama_gudang,hari,nama_item,no_item,tgl_dok DESC`);
  }
};
const quDendaSK1 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @divisi=:divisi;`, {
    replacements: {
      divisi: params.param3,
    },
  });

  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL 0 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  let selectSql = `SELECT *, CAST(IFNULL(selisih*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  #CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
  0 AS denda 
FROM (
SELECT SUM(target) AS target, SUM(realisasi) AS realisasi,
       CAST(IFNULL(SUM(realisasi)/SUM(target)*100,0) AS DECIMAL(6,2)) AS persen,
       IF(SUM(target)-SUM(realisasi)<=0, 0,
       SUM(target)-SUM(realisasi)) AS selisih      
FROM (
#================ Target Penjualan ==================
SELECT 
   #SUM(IFNULL(e.qty,0)*(IFNULL(f.harga,0)/IFNULL(f.qty,0))) AS target  
   CAST(SUM(IFNULL(e.qty,0)*(IFNULL(e.harga,0))) AS DECIMAL(18,4)) AS target,
   CAST(0 AS DECIMAL(18,4)) AS realisasi  
FROM tb_m_targetdetail e
LEFT JOIN tb_m_targetglobal f ON
       (f.grp_item=e.grp_item AND f.kel_item=e.kel_item AND f.tahun=@tahun)
WHERE e.tahun=@tahun AND e.bulan=@bulan    
UNION ALL
#================ Pencapaian Penjualan =================
#================ Faktur Penjualan =====================
SELECT CAST(0 AS DECIMAL(18,4)) AS target, 
       SUM(IFNULL(d.jumlah_mu,0)) AS realisasi
FROM tb_d_fj d
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE m.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir
   AND TRIM(LOWER(s.nama_sales)) <> 'antar cabang'
   AND LOWER(c.tipe) <> 'cabang'
   AND LOWER(c.tipe2) <> 'grup'
   AND i.tipe='Persediaan'
   AND m.kode_jual=@divisi
UNION ALL
#================ Retur Penjualan =====================
SELECT CAST(0 AS DECIMAL(18,4)) AS target, 
       SUM(IFNULL(d.jumlah_mu,0))*-1 AS jumlah
FROM tb_d_mk d
LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE m.tgl_mk BETWEEN @tgl_awal AND @tgl_akhir
   AND TRIM(LOWER(s.nama_sales)) <> 'antar cabang'
   AND LOWER(c.tipe) <> 'cabang'
   AND LOWER(c.tipe2) <> 'grup'
   AND i.tipe='Persediaan'
   AND m.kode_jual=@divisi
) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='1' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a
`;
  return dbEnt.query(selectSql);
};
const quDendaSK2 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @divisi=:divisi;`, {
    replacements: {
      divisi: params.param3,
    },
  });

  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL 0 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  let selectSql = `SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
FROM (
SELECT *, CAST(IFNULL(overdue/total*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total Piutang ==================
SELECT SUM(jumlah) AS total,
       SUM(IF(hari>70,jumlah,0)) AS overdue
FROM ((
SELECT 
  DATEDIFF(@tgl_akhir,a.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu)
          FROM tb_m_mk  
          WHERE tgl_mk <= @tgl_akhir AND kode_fj=a.kode_fj AND kode_jual=@divisi
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @tgl_akhir) AND a.kode_jual=@divisi
HAVING (jumlah > 0) AND (tempo <> "0") 
) 
UNION ALL 
(
SELECT
  a.hari,a.tempo, a.jumlah
FROM 
(
SELECT 
  c.tgl_fj,
  DATEDIFF(@tgl_akhir,c.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  IFNULL(b.bayar_mu,0)  AS jumlah
FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
WHERE (a.dokumen="PU") AND c.kode_jual=@divisi
AND 
(
a.kosong="B"
OR (a.kosong="T" AND tgl_pengakuan > @tgl_akhir)
OR (a.kosong="C" AND tgl_pengakuan > @tgl_akhir)
)
 AND a.tgl_dokumen <= @tgl_akhir 
) AS a
WHERE (a.tgl_fj <= @tgl_akhir) 
HAVING (jumlah > 0) AND (tempo <> "0") 
)) a
) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='2' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a`;
  return dbEnt.query(selectSql);
};
const quDendaSK3 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });

  await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
  await dbEnt.query(
    `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
  );
  await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
  await dbEnt.query(`SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`);
  await dbEnt.query(
    `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
  );
  await dbEnt.query(`SET @awalmutasi = @aw;`);
  await dbEnt.query(
    `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)); `,
  );
  await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
  await dbEnt.query(
    `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
  );
  await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);

  let selectSql = `SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(IFNULL(d.kpi,0) AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(d.persen,0) AS DECIMAL (6,2))AS denda  
FROM (
SELECT SUM(total) AS total, SUM(overdue) AS overdue,
       CAST(IFNULL(SUM(overdue)/SUM(total)*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total STOK =============================================================

SELECT CAST(SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS DECIMAL(18,4)) AS total,
       CAST(0 AS DECIMAL(18,4)) AS overdue  
FROM (
      SELECT IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
             - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

             IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

             IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             AS masuk,

             IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) AS masuk_rp,

             IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

             IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

 
           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item

    WHERE i.tipe="Persediaan"
)a
      
UNION ALL      
#=============== OD STOK ===============================================================             
SELECT CAST(0 AS DECIMAL(18,4)) AS total,
       SUM(a.nilai_od) AS overdue
FROM
(
SELECT a.produk,a.gudang,a.kode_gudang,a.nama_gudang,a.kode_item,a.no_item,a.nama_item,a.umur_od,a.hpp_dok,
       SUM(a.qty_od)AS qty_od,SUM(a.nilai_od)nilai_od,MAX(a.umur_dok)umur_dok
FROM
(
SELECT IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS qty_od,
       a.hpp_dok*IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS nilai_od,
       a.*
FROM
(
SELECT CASE WHEN (IF( @tempitem!=a.nama_item , @subtot :=a.qty_dok, @subtot := @subtot+a.qty_dok)) IS NULL THEN NULL
       WHEN (@tempitem:=a.nama_item) IS NULL THEN NULL
       ELSE @subtot END AS subtotal,
       a.*
FROM
(SELECT x.dok,x.kode_dok,x.tgl_dok,x.no_dok,x.qty_dok,DATEDIFF(@akhir_od,x.tgl_dok) AS umur_dok,
       IF(x.qty_dok>0,udf_hppgudang(a.kode_item,x.tgl_dok,kode_gudang),0) AS hpp_dok,
       a.*,
  CONCAT(
  IF((gudang='GD'),'Gudang Pabrik ',
  IF((gudang='GU'),'Gudang Cabang ',
  IF((gudang='GB'),'Gudang BS ',''))),  
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  ,' Hari') AS umur,
  IF((gudang='GD'),'1',
  IF((gudang='GU'),'2',
  IF((gudang='GB'),'3','3'))) AS jenis,
  # Stok Overdue BESI
  IF((produk='BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='BESI' AND gudang='GU' AND hari>65),'65',
  IF((produk='BESI' AND gudang='GB' AND hari>90),'90',
  # Stok Overdue NON BESI
  IF((produk='NON BESI' AND gudang='GD' AND hari>35),'35',
  IF((produk='NON BESI' AND gudang='GU' AND hari>90),'90',
  IF((produk='NON BESI' AND gudang='GB' AND hari>90),'90','')))))) 
  AS umur_od  
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    LEFT(nama_gudang,2) AS gudang, 
    kode_gudang,nama_gudang,kode_item,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok(kode_item,kode_gudang,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty
    #,IF(stok>0,udf_hppgudang(kode_item,@akhir_od,kode_gudang)*stok,0) AS hpp
FROM (
SELECT  j.kode_gudang,j.nama_gudang,
        i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=j.kode_gudang		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(mb.mb,0) - IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(mbn.mbn,0) 
                - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i
LEFT JOIN tb_m_gudang j ON j.aktif='Y'

LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) pb
ON pb.kode_gudang=j.kode_gudang AND pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) psb
ON psb.kode_gudang=j.kode_gudang AND psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY m.kode_gudang,d.kode_item) kb
ON kb.kode_gudang=j.kode_gudang AND kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) tb
ON tb.kode_gudang=j.kode_gudang AND tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item) ps
ON ps.kode_gudang=j.kode_gudang AND ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY m.kode_gudang,d.kode_item) mpb
ON mpb.kode_gudang=j.kode_gudang AND mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_tujuan,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_tujuan,d.kode_item)mb
ON mb.kode_tujuan=j.kode_gudang AND mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mbn
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
         WHERE (m.tgl_mb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)mbn
ON mbn.kode_gudang=j.kode_gudang AND mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT  m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY m.kode_gudang,d.kode_item)sj
ON sj.kode_gudang=j.kode_gudang AND sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  

LEFT JOIN 
	(SELECT 'PB'AS dok,m.kode_lpb AS kode_dok,m.no_lpb AS no_dok,m.tgl_lpb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok
			FROM tb_d_lpb d
			LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
	GROUP BY m.kode_lpb,d.kode_item 
	UNION ALL
	SELECT 'LPSB'AS dok,m.kode_lpsb AS kode_dok,m.no_lpsb AS no_dok,m.tgl_lpsb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_lpsb d
			LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
	GROUP BY m.kode_lpsb,d.kode_item 
	UNION ALL
	SELECT 'TTB'AS dok,m.kode_ttb AS kode_dok,m.no_ttb AS no_dok,m.tgl_ttb AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ttb d
			LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
	GROUP BY m.kode_ttb,d.kode_item 
	UNION ALL
	SELECT 'PS'AS dok,m.kode_ps AS kode_dok,m.no_ps AS no_dok,m.tgl_ps AS tgl_dok,m.kode_gudang AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ps d
			LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
	GROUP BY m.kode_ps,d.kode_item 
	UNION ALL
	SELECT 'MB'AS dok,m.kode_mb AS kode_dok,m.no_mb AS no_dok,m.tgl_mb AS tgl_dok,m.kode_tujuan AS kode_gudang_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_mb d
			LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
	GROUP BY m.kode_mb,d.kode_item 
	) X
	ON x.kode_gudang_dok=a.kode_gudang AND x.kode_item=a.kode_item AND x.qty_dok>0 
	   AND x.tgl_dok BETWEEN (SELECT udf_umurtglpb(a.kode_item,a.kode_gudang, @akhir_od ,a.qty)) AND @akhir_od 
	 	
WHERE
  # Stok Overdue BESI
  (produk='BESI' AND gudang='GD' AND hari>35) OR
  (produk='BESI' AND gudang='GU' AND hari>65) OR
  (produk='BESI' AND gudang='GB' AND hari>90) OR
  # Stok Overdue NON BESI
  (produk='NON BESI' AND gudang='GD' AND hari>35) OR
  (produk='NON BESI' AND gudang='GU' AND hari>90) OR
  (produk='NON BESI' AND gudang='GB' AND hari>90)     
ORDER BY produk,jenis,nama_gudang,hari,nama_item,no_item,tgl_dok DESC
)a,(SELECT @subtot:=0,@tempitem:=NULL,@tempgudang:=NULL)b 
)a
)a
GROUP BY produk,kode_gudang,kode_item 
)a 
#=========================================================================================       

) a
) a
LEFT JOIN tb_m_denda d ON d.prioritas='3' AND 
        IF(d.operator="Antara", (a.persen BETWEEN d.jml1 AND d.jml2), 
        IF(d.operator=">", (d.jml1 < a.persen  AND a.persen > d.jml1), 
        IF(d.operator="<", (d.jml1 > a.persen  AND a.persen < d.jml1), 
        IF(d.operator=">=",(d.jml1 <= a.persen AND a.persen >= d.jml1), 
        IF(d.operator="<=",(d.jml1 >= a.persen AND a.persen <= d.jml1), 
        IF(d.operator="=", (d.jml1 = a.persen), 
        TRUE)))))) 
) a`;
  return dbEnt.query(selectSql);
};

const quD1 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  console.log(params);
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @divisi = :divisi;`, {
    replacements: {
      divisi: params.param3 !== 'all' ? params.param3 : '%%',
    },
  });
  await dbEnt.query(`SET @persen = 1;`);
  await dbEnt.query(`SET @overdue = 120;`);
  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL 0 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  let selectSql = `
        SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(0 AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(@persen,0) AS DECIMAL (6,2)) AS denda  
FROM (
SELECT *, CAST(IFNULL(overdue/total*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total Piutang ==================
SELECT SUM(jumlah) AS total,
       SUM(IF(hari>@overdue,jumlah,0)) AS overdue
FROM ((
SELECT 
  DATEDIFF(@tgl_akhir,a.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,a.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu)
          FROM tb_m_mk  
          WHERE tgl_mk <= @tgl_akhir AND kode_fj=a.kode_fj AND (IFNULL(kode_jual,'') LIKE @divisi)
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_akhir 
      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @tgl_akhir) AND (IFNULL(a.kode_jual,'') LIKE @divisi)
HAVING (jumlah > 0) AND (tempo <> "0") 
) 
UNION ALL 
(
SELECT
  a.hari,a.tempo, a.jumlah
FROM 
(
SELECT 
  c.tgl_fj,
  DATEDIFF(@tgl_akhir,c.tgl_fj) AS hari,
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
  IF(DATEDIFF(@tgl_akhir,c.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
  IFNULL(b.bayar_mu,0)  AS jumlah
FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
WHERE (a.dokumen="PU") AND (IFNULL(c.kode_jual,'') LIKE @divisi)
AND 
(
a.kosong="B"
OR (a.kosong="T" AND tgl_pengakuan > @tgl_akhir)
OR (a.kosong="C" AND tgl_pengakuan > @tgl_akhir)
)
 AND a.tgl_dokumen <= @tgl_akhir 
) AS a
WHERE (a.tgl_fj <= @tgl_akhir) 
HAVING (jumlah > 0) AND (tempo <> "0") 
)) a
) a
) a
) a
   `;
  return dbEnt.query(selectSql);
};
const quD2 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @persen = 1;`);
  await dbEnt.query(`SET @overdue = 120;`);
  await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
  await dbEnt.query(
    `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
  );
  await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
  await dbEnt.query(`SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`);
  await dbEnt.query(
    `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
  );
  await dbEnt.query(`SET @awalmutasi = @aw;`);
  await dbEnt.query(
    `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)); `,
  );
  await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
  await dbEnt.query(
    `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
  );
  await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);
  let selectSql = `SELECT *, CAST(IFNULL(overdue*denda/100, 0) AS DECIMAL(18,4)) AS jumlah
FROM 
(
SELECT a.*,
  CAST(0 AS DECIMAL(6,2)) AS kpi,
  CAST(IFNULL(@persen,0) AS DECIMAL (6,2))AS denda  
FROM (
SELECT SUM(total) AS total, SUM(overdue) AS overdue,
       CAST(IFNULL(SUM(overdue)/SUM(total)*100,0) AS DECIMAL(6,2)) AS persen    
FROM (
#================ Total STOK =============================================================

SELECT CAST(SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS DECIMAL(18,4)) AS total,
       CAST(0 AS DECIMAL(18,4)) AS overdue  
FROM (
      SELECT IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
             - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

             IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

             IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             AS masuk,

             IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) AS masuk_rp,

             IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

             IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

 
           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item

    WHERE i.tipe="Persediaan"
)a
      
UNION ALL      
#=============== OD STOK ===============================================================             
SELECT CAST(0 AS DECIMAL(18,4)) AS total,
       SUM(a.nilai_od) AS overdue
FROM
(
SELECT a.produk,a.kode_item,a.no_item,a.nama_item,a.hpp_dok,
       SUM(a.qty_od)AS qty_od,SUM(a.nilai_od)nilai_od,MAX(a.umur_dok)umur_dok
FROM
(
SELECT IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS qty_od,
       a.hpp_dok*IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS nilai_od,
       a.*
FROM
(
SELECT CASE WHEN (IF( @tempitem!=a.nama_item , @subtot :=a.qty_dok, @subtot := @subtot+a.qty_dok)) IS NULL THEN NULL
       WHEN (@tempitem:=a.nama_item) IS NULL THEN NULL
       ELSE @subtot END AS subtotal,
       a.*
FROM
(SELECT x.dok,x.kode_dok,x.tgl_dok,x.no_dok,x.qty_dok,DATEDIFF(@akhir_od,x.tgl_dok) AS umur_dok,
       IF(x.qty_dok>0,udf_hppgudang(a.kode_item,x.tgl_dok,'%%'),0) AS hpp_dok,
       a.*, 
       IFNULL(@overdue,0) AS umur_od            
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    kode_item,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok_all(kode_item,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty
FROM (
SELECT  i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item 		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i

LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY d.kode_item) kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY d.kode_item) mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT  d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  

LEFT JOIN 
	(SELECT 'PB'AS dok,m.kode_lpb AS kode_dok,m.no_lpb AS no_dok,m.tgl_lpb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok
			FROM tb_d_lpb d
			LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
	GROUP BY m.kode_lpb,d.kode_item 
	UNION ALL
	SELECT 'LPSB'AS dok,m.kode_lpsb AS kode_dok,m.no_lpsb AS no_dok,m.tgl_lpsb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_lpsb d
			LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
	GROUP BY m.kode_lpsb,d.kode_item 
	UNION ALL
	SELECT 'TTB'AS dok,m.kode_ttb AS kode_dok,m.no_ttb AS no_dok,m.tgl_ttb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ttb d
			LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
	GROUP BY m.kode_ttb,d.kode_item 
	UNION ALL
	SELECT 'PS'AS dok,m.kode_ps AS kode_dok,m.no_ps AS no_dok,m.tgl_ps AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ps d
			LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
	GROUP BY m.kode_ps,d.kode_item 
	) X
	ON x.kode_item=a.kode_item AND x.qty_dok>0 
	   AND x.tgl_dok BETWEEN (SELECT udf_umurtglpb_all(a.kode_item,@akhir_od ,a.qty)) AND @akhir_od 
	 	
WHERE hari>IFNULL(@overdue,0)
ORDER BY produk,hari,nama_item,no_item,tgl_dok DESC
)a,(SELECT @subtot:=0,@tempitem:=NULL,@tempgudang:=NULL)b 
)a
)a
GROUP BY produk,kode_item 
)a 
#=========================================================================================       

) a
) a
) a`;
  return dbEnt.query(selectSql);
};

const StokOverdueIM = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.param1,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(`SET @persen = 1;`);
  await dbEnt.query(`SET @overdue = 120;`);
  await dbEnt.query(`SET @aw    = DATE(CONCAT(@tahun,'-',@bulan,'-01'));`);
  await dbEnt.query(
    `SET @ak    = (SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL 1 MONTH), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND), INTERVAL -1 DAY)));`,
  );
  await dbEnt.query(`SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`);
  await dbEnt.query(`SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`);
  await dbEnt.query(
    `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`,
  );
  await dbEnt.query(`SET @awalmutasi = @aw;`);
  await dbEnt.query(
    `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)); `,
  );
  await dbEnt.query(`SET @periodemutasi=udf_getperiode(@akhirmutasi);`);
  await dbEnt.query(
    `SET @awal_od=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periodemutasi);`,
  );
  await dbEnt.query(`SET @akhir_od=(SELECT @akhirmutasi);`);
  let selectSql = `SELECT a.produk,a.kode_item,a.no_item,a.nama_item,a.kategori,a.hpp_dok,
       SUM(a.qty_od)AS qty_od,SUM(a.nilai_od)nilai_od,MAX(a.umur_dok)umur_dok
FROM
(
SELECT IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS qty_od,
       a.hpp_dok*IF(IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty)))>=0,IF(a.umur_dok<=a.umur_od,0,IF(a.subtotal<=a.qty,a.Qty_dok,a.Qty_dok-(a.subtotal-a.qty))),0 ) AS nilai_od,
       a.*
FROM
(
SELECT CASE WHEN (IF( @tempitem!=a.nama_item , @subtot :=a.qty_dok, @subtot := @subtot+a.qty_dok)) IS NULL THEN NULL
       WHEN (@tempitem:=a.nama_item) IS NULL THEN NULL
       ELSE @subtot END AS subtotal,
       a.*
FROM
(SELECT x.dok,x.kode_dok,x.tgl_dok,x.no_dok,x.qty_dok,DATEDIFF(@akhir_od,x.tgl_dok) AS umur_dok,
       IF(x.qty_dok>0,udf_hppgudang(a.kode_item,x.tgl_dok,'%%'),0) AS hpp_dok,
       a.*, 
       IFNULL(@overdue,0) AS umur_od            
FROM (
SELECT 
    IF(stok>0,    
      IFNULL((SELECT produk FROM tb_d_insentif_jenis
              WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1), 
        'NON BESI'),
       '') AS produk,
    kode_item,no_item,nama_item,grp AS kategori,kustom10 AS kelompok,   
    IF(stok>0,udf_umurstok_all(kode_item,@akhir_od,stok),0) AS hari,
    IF(stok>0,stok,0) AS qty
FROM (
SELECT  i.kode_item,i.no_item,i.nama_item, i.grp, i.kustom10,
	IFNULL((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item 		
                AND a.periode=@periodemutasi),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(sj.sj,0)    
	AS stok
	
FROM tb_m_item i

LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (m.tgl_lpb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) pb
ON pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (m.tgl_lpsb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) psb
ON psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (m.tgl_lkb BETWEEN @awal_od AND @akhir_od) 		
         GROUP BY d.kode_item) kb
ON kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (m.tgl_ttb BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) tb
ON tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (m.tgl_ps BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item) ps
ON ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (m.tgl_mpb BETWEEN @awal_od AND @akhir_od)  
         GROUP BY d.kode_item) mpb
ON mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT  d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (m.tgl_sj BETWEEN @awal_od AND @akhir_od) 
         GROUP BY d.kode_item)sj
ON sj.kode_item=i.kode_item 
WHERE i.tipe="Persediaan"
HAVING stok<>0
) a
) a  

LEFT JOIN 
	(SELECT 'PB'AS dok,m.kode_lpb AS kode_dok,m.no_lpb AS no_dok,m.tgl_lpb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok
			FROM tb_d_lpb d
			LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
	GROUP BY m.kode_lpb,d.kode_item 
	UNION ALL
	SELECT 'LPSB'AS dok,m.kode_lpsb AS kode_dok,m.no_lpsb AS no_dok,m.tgl_lpsb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_lpsb d
			LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
	GROUP BY m.kode_lpsb,d.kode_item 
	UNION ALL
	SELECT 'TTB'AS dok,m.kode_ttb AS kode_dok,m.no_ttb AS no_dok,m.tgl_ttb AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ttb d
			LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
	GROUP BY m.kode_ttb,d.kode_item 
	UNION ALL
	SELECT 'PS'AS dok,m.kode_ps AS kode_dok,m.no_ps AS no_dok,m.tgl_ps AS tgl_dok,d.kode_item,SUM(IFNULL(d.qty_std,0))AS qty_dok 
			FROM tb_d_ps d
			LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
	GROUP BY m.kode_ps,d.kode_item 
	) X
	ON x.kode_item=a.kode_item AND x.qty_dok>0 
	   AND x.tgl_dok BETWEEN (SELECT udf_umurtglpb_all(a.kode_item,@akhir_od ,a.qty)) AND @akhir_od 
	 	
WHERE hari>IFNULL(@overdue,0)
ORDER BY produk,hari,nama_item,no_item,tgl_dok DESC
)a,(SELECT @subtot:=0,@tempitem:=NULL,@tempgudang:=NULL)b 
)a
)a
GROUP BY produk,kode_item 
ORDER BY produk,nama_item`;
  return dbEnt.query(selectSql);
};
const quD1Hana = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @tanggal = :tanggal;`, {
    replacements: {
      tanggal: params.param1 + ' 23:59:59',
    },
  });
  await dbEnt.query(`SET @divisi = :divisi;`, {
    replacements: {
      divisi: params.param2 !== 'all' ? params.param2 : '%%',
    },
  });
  await dbEnt.query(`SET @persen = 1;`);
  await dbEnt.query(`SET @overdue = 120;`);
  await dbEnt.query(`SET @persen1 = 0.25;`);
  await dbEnt.query(`SET @persen2 = 0.5;`);
  await dbEnt.query(`SET @persen3 = 1;`);
  await dbEnt.query(`SET @persen4 = 1.25;`);
  await dbEnt.query(`SET @persen5 = 1.5;`);
  await dbEnt.query(`SET @overdue1 = 66;`);
  await dbEnt.query(`SET @overdue2 = 91;`);
  await dbEnt.query(`SET @overdue3 = 121;`);
  await dbEnt.query(`SET @overdue4 = 271;`);
  await dbEnt.query(`SET @overdue5 = 361;`);
  await dbEnt.query(`SET @tgl_awal=DATE_ADD(@tanggal, INTERVAL -DAY(@tanggal)+1 DAY);`);
  await dbEnt.query(
    `SET @tgl_akhir = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(@tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`,
  );
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  return dbEnt.query(`SELECT 	total, overdue, CAST(IFNULL(overdue/total*100,0) AS DECIMAL(6,2)) AS persen, 
					CAST(0 AS DECIMAL(6,2)) AS kpi,
					CAST(IFNULL(@persen,0) AS DECIMAL (6,2)) AS denda,
					IFNULL(jum_beban_denda,0) AS jumlah  
					FROM (
						#================ Total Piutang ==================
						SELECT 	SUM(jumlah) AS total,
							-- SUM(IF(hari>@overdue,jumlah,0)) AS overdue
							SUM(IF(hari>@overdue1,jumlah,0)) AS overdue,
							SUM(IF(hari>@overdue1,jum_beban_denda,0)) AS jum_beban_denda
							FROM (SELECT *,CAST(IFNULL((jumlah * persen)/100,0) AS DECIMAL(18,4)) AS jum_beban_denda FROM (
								SELECT *, ROUND(IF(hari >= @overdue1 AND hari < @overdue2 , @persen1,  #66-90
										IF(hari >= @overdue2 AND hari < @overdue3 , @persen2, #91-120
											IF(hari >= @overdue3 AND hari < @overdue4, @persen3, #121-270
												IF(hari >= @overdue4 AND hari < @overdue5, @persen4, #270-360
													IF(hari > @overdue5, @persen5, 0 #>360
													   ) 
												   )
											   )
										   )
									     ),2) AS persen
								
								FROM ( 
								SELECT *, a.hari-a.hari_tempo AS umur_od 
								FROM (
								(
								    SELECT DATEDIFF(@tgl_akhir,a.tgl_fj) AS hari, t.tempo AS hari_tempo,
									   IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
									   IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
									   IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
									   IF(DATEDIFF(@tgl_akhir,a.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
									   IF(DATEDIFF(@tgl_akhir,a.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
									   ( IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
									     # ============== Memo Kredit =====================
									     IFNULL( ( SELECT SUM(netto_mu)
											      FROM tb_m_mk  
											   WHERE tgl_mk <= @tgl_akhir 
												 AND kode_fj=a.kode_fj 
												 AND (IFNULL(kode_jual,'') LIKE @divisi)
										      ),0
										    ) -
								              # ============== Penerimaan Piutang =============
									     ( IF (
										     IFNULL( ( SELECT SUM(aa.bayar_mu) 
												      FROM tb_d_penerimaan aa
													LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
												   WHERE aa.kode_fj=a.kode_fj
													 AND bb.tgl_dokumen <= @tgl_akhir 
													 AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
											       ),0
											    ) > 0, IFNULL( ( SELECT SUM(aa.bayar_mu) 
														    FROM tb_d_penerimaan aa
														       LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
														WHERE aa.kode_fj=a.kode_fj
														      AND bb.tgl_dokumen <= @tgl_akhir 
														      AND IF(DATE(@tgl_akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
													    ),0
													  ), IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)
										     )
										)
									    ) AS jumlah
									    FROM tb_m_fj a
										LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
										LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
										LEFT JOIN tb_m_cust ct ON ct.kode_cust = a.kode_cust
										LEFT JOIN tb_m_relasi r ON r.kode_relasi = ct.kode_relasi
									WHERE (a.tgl_fj <= @tgl_akhir) AND (IFNULL(a.kode_jual,'') LIKE @divisi)
										AND s.nama_sales NOT IN ('EKSPEDISI','PABRIK','ANTAR CABANG')
									HAVING (jumlah > 0) AND (tempo <> "0") 
								 ) 
								UNION ALL 
								( 
								   SELECT a.hari, a.hari_tempo, a.tempo, a.jumlah
									  FROM ( SELECT c.tgl_fj,
											DATEDIFF(@tgl_akhir,c.tgl_fj) AS hari, t.tempo AS hari_tempo,
											IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 0 AND 30,'0-30 Hari',
											IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 31 AND 45,'31-45 Hari',
											IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 46 AND 70,'46-70 Hari',
											IF(DATEDIFF(@tgl_akhir,c.tgl_fj) BETWEEN 61 AND 90,'61-90 Hari',
											IF(DATEDIFF(@tgl_akhir,c.tgl_fj) > 90,'>91 Hari','0'))))) AS tempo,
											IFNULL(b.bayar_mu,0)  AS jumlah
											FROM tb_m_keuangan a 
												LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
												LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
												LEFT JOIN tb_m_termin t ON (t.kode_termin = c.kode_termin)
												LEFT JOIN tb_m_sales s ON s.kode_sales = c.kode_sales
												LEFT JOIN tb_m_cust ct ON ct.kode_cust = c.kode_cust
												LEFT JOIN tb_m_relasi r ON r.kode_relasi = ct.kode_relasi
										     WHERE (a.dokumen="PU") AND (IFNULL(c.kode_jual,'') LIKE @divisi)
											   AND ( a.kosong="B"
												 OR (a.kosong="T" AND tgl_pengakuan > @tgl_akhir)
												 OR (a.kosong="C" AND tgl_pengakuan > @tgl_akhir)
												)
											   AND a.tgl_dokumen <= @tgl_akhir 
											   AND s.nama_sales NOT IN ('EKSPEDISI','PABRIK','ANTAR CABANG')
										) AS a
									WHERE (a.tgl_fj <= @tgl_akhir) 
									HAVING (jumlah > 0) AND (tempo <> "0") 
								)
								)a
								)a
								)a
							      ) a
					      ) a`);
};
const quMStockDenda = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @_tanggal = :tanggal;`, {
    replacements: {
      tanggal: params.param1 + ' 23:59:59',
    },
  });
  await dbEnt.query(`SET @_tanggal = CAST(CONCAT(DATE(@_tanggal),' 23:59:59') AS DATETIME);`);
  await dbEnt.query(`SET @_tanggal = IF(@_tanggal>NOW(),NOW(),@_tanggal);`);
  await dbEnt.query(`SET @_periode = udf_getperiode(@_tanggal);`);
  await dbEnt.query(
    `SET @_awal    = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@_periode LIMIT 1);`,
  );
  await dbEnt.query(`SET @_akhir   = @_tanggal;`);
  await dbEnt.query(`SET @_entitas = :entitas;`, {
    replacements: {
      entitas: ent,
    },
  });
  await dbEnt.query(`SET @_kode_divisi = :kode_divisi;`, {
    replacements: {
      kode_divisi: params.param2,
    },
  });
  await dbEnt.query(`SET @akhir   = @_tanggal;`);
  return dbEnt.query(`select * from
(

SELECT DATE(@_tanggal) AS tgl_data,a.kode_gudang,a.nama_gudang,a.kode_item,a.nama_item,a.berat,a.tebal,
  udf_hppgudang(a.kode_item,@_akhir,a.kode_gudang) AS hpp,a.stok,
  a.jenis_gudang,    
  IFNULL((SELECT produk FROM tb_d_insentif_jenis
	WHERE grp=a.grp AND kelompok=a.kustom10 LIMIT 1
   ), 'NON BESI'
  ) AS produk,
   a.kustom10

    
FROM (
SELECT 
  g.kode_gudang,g.nama_gudang,i.tebal,i.kode_item,i.no_item,i.nama_item,g.jenis AS jenis_gudang,i.grp,i.kustom10, 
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
 # AND (IFNULL(g.kpi,'Y')='Y')
  #AND (LEFT(g.nama_gudang,2)="GU" OR LEFT(g.nama_gudang,2)="GD")

LEFT JOIN
 #Penerimaan Barang
 (SELECT 'PB' AS dok,m.tgl_lpb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty               
                FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
		WHERE (m.tgl_lpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) pb ON pb.kode_item=i.kode_item AND pb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Kerusakan Barang                   
 (SELECT 'LKB' AS dok,m.tgl_lkb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                   
                FROM tb_d_lkb d
		LEFT JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		WHERE (m.tgl_lkb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) kb ON kb.kode_item=i.kode_item AND kb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Keluar -                   
 (SELECT 'MB OUT' AS dok,m.tgl_mb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) mb ON mb.kode_item=i.kode_item AND mb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Masuk +
 (SELECT 'MB IN' AS dok,m.tgl_mb AS tgl_dok,d.kode_item,m.kode_tujuan,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_tujuan  
 ) mbp ON mbp.kode_item=i.kode_item AND mbp.kode_tujuan=g.kode_gudang
LEFT JOIN 
 #Perubahan Status Barang
 (SELECT 'LPSB' AS dok,m.tgl_lpsb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                      
                FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE (m.tgl_lpsb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sb ON sb.kode_item=i.kode_item AND sb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Surat Jalan
 (SELECT 'SJ' AS dok,m.tgl_sj AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                            
                FROM tb_d_sj d
		LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj		
		WHERE (m.tgl_sj BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sj ON sj.kode_item=i.kode_item AND sj.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Memo Pengembalian Barang
 (SELECT 'MPB' AS dok,m.tgl_mpb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                 
                FROM tb_d_mpb d
		LEFT JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
		WHERE (m.tgl_mpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) mpb ON mpb.kode_item=i.kode_item AND mpb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Tanda Terima Barang
 (SELECT 'TTB' AS dok,m.tgl_ttb AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                  
                FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		WHERE (m.tgl_ttb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) tb ON tb.kode_item=i.kode_item AND tb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Penyesuaian Stok
 (SELECT 'PS' AS dok,m.tgl_ps AS tgl_dok,d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE (m.tgl_ps BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) ps ON ps.kode_item=i.kode_item AND ps.kode_gudang=g.kode_gudang

WHERE (i.tipe = 'Persediaan')   
HAVING stok > 0
) a
)a
where a.nama_gudang<>'GB. BS' 
AND 
a.kustom10 NOT IN 
('BB 16',
'BB 19',
'BB 20',
'BB 22',
'BB 25',
'BB 29',
'BB 31',
'BB 32'
)
AND
IF( @_entitas='300' AND @_kode_divisi='DS',a.nama_gudang<>'GU. TOKO' AND a.nama_gudang <> 'GU. PETA TOKO', 

  IF( @_entitas='300' AND @_kode_divisi='KA',a.nama_gudang='GU. PETA TOKO' OR a.nama_gudang = 'GU. TOKO', a.nama_gudang<>'GB. BS' )
)

 ORDER BY a.produk,a.nama_gudang,a.nama_item`);
};
const quDStockDenda = async (ent, TglData, KodeGudang, KodeItem, Berat, HPP, Stok) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @akhir= :tgl_data;`, {
    replacements: {
      tgl_data: TglData,
    },
  });
  await dbEnt.query(
    `SET @akhir = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(@akhir,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`,
  );
  await dbEnt.query(`SET @gudang= :kode_gudang;`, {
    replacements: {
      kode_gudang: KodeGudang,
    },
  });
  await dbEnt.query(`SET @kodeitem= :kode_item;`, {
    replacements: {
      kode_item: KodeItem,
    },
  });
  await dbEnt.query(`SET @berat= :berat;`, {
    replacements: {
      berat: Berat,
    },
  });
  await dbEnt.query(`SET @hpp= :hpp;`, {
    replacements: {
      hpp: HPP,
    },
  });
  await dbEnt.query(`SET @total= :stok; `, {
    replacements: {
      stok: Stok,
    },
  });
  await dbEnt.query(`SET @batas= 150;`);
  await dbEnt.query(`SET @kumulatif=0;    `);
  await dbEnt.query(`SET @sisa=@total;`);
  await dbEnt.query(`SET @id=0;`);
  await dbEnt.query(`SET @jenis_gudang=(SELECT jenis FROM tb_m_gudang WHERE kode_gudang=@gudang LIMIT 1);`);
  await dbEnt.query(`SET @persen1 = 1 ;`);
  await dbEnt.query(`SET @overdue1 = 150;`);
  await dbEnt.query(`SET @persen2 = 1.25;`);
  await dbEnt.query(`SET @overdue2 = 270;`);
  await dbEnt.query(`SET @persen3 = 1.5;`);
  await dbEnt.query(`SET @overdue3 = 390;`);
  return dbEnt.query(`SELECT 
  nama_gudang, jenis_gudang, no_item, nama_item, kategori, kelompok,
  tgl_masuk, dok, no_dokumen, umur_stok, harga_beli,batas, 
  jumlah, tonase, harga, nilai, bobot_kpi,
  bobot_kpi*nilai AS nilai_kpi,jenis,
  ROUND(IF(a.umur_stok >= @overdue1 AND a.umur_stok <= @overdue2,@persen1,
      IF(a.umur_stok >= @overdue2 AND a.umur_stok <= @overdue3,@persen2,
	IF(a.umur_stok >= @overdue3,@persen3,0)
          )
       ),2
      ) AS persen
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
order by a.tgl_masuk asc
;
`)
};
module.exports = {
  KomparasiJualBeli,
  KomparasiPiutangPelanggan,
  KomparasiPiutangWarkat,
  KomparasiHutangSupplier,
  KomparasiHutangWarkat,
  SelisihJurnalPersediaan,
  quDenda1,
  quDenda2,
  quDenda3,
  quDendaSK1,
  quDendaSK2,
  quDendaSK3,
  KomparasiMutasiPersediaan,
  StokOverdue,
  quD1,
  quD2,
  StokOverdueIM,
  quD1Hana,
  quMStockDenda,
  quDStockDenda,
};
