const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../global');


const generateSTRSales = (params, key, field = 'a.') => {
  const salesParams = params[key].split(';');
  let sales = salesParams.map((sales) => field + `kode_sales = '${sales}'`).join(' OR ');
  return sales;
};

const ListHKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const blnField = params.param5.split(';');
  //   const bln = blnField.map((code) => `bulan IN (${})`).join(' OR ');
  let conditions = [];
  selectSql = `select m.*,
       s.kode_sales, s.no_sales,s.nama_sales,
       concat('[', s.no_sales, ']  ',s.nama_sales) as salesman, 
       d.tahun, d.bulan,
       cast(
       case d.bulan
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bln,
      d.tgl_rks, d.no_rks
from tb_msp_hks m
left outer join tb_msp_rks d on d.kode_rks=m.kode_rks
left outer join tb_m_sales s on s.kode_sales=d.kode_sales`;
  if (params.param1 !== 'all') {
    conditions.push(`no_rks like '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_hks between '${params.param2}%'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`tahun LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`bulan IN (${blnField.map((code) => `${code}`).join(', ')})`);
  }
  if (conditions.length > 0) {
    selectSql += ` WHERE `;
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by tahun`;
  return dbEnt.query(selectSql);
};
const MasterHKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
        select m.*,
       concat('[', s.no_sales, ']  ',s.nama_sales) as salesman,
       d.kode_sales,d.tahun, d.bulan,
       cast(
       case d.bulan
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bln,
      d.tgl_rks, d.no_rks,
      s.kode_kry,s.nip
from tb_msp_hks m
left outer join tb_msp_rks d on d.kode_rks=m.kode_rks
left outer join tb_m_sales s on s.kode_sales=d.kode_sales
where m.kode_hks= :kode_hks

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_hks: params.param1,
    },
  });
};
const DetailHKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const set1 = `SET @rn = 0;`;
  let selectSql = `
SELECT CAST(@rn:=IFNULL(@rn,0)+1 AS SIGNED) AS id, m.*,
  c.kelas,c.no_cust,r.nama_relasi, r.alamat, DAY(m.tanggal) AS hari,
  IF(IFNULL(m.filegambar,'')='','N','Y') AS tombol,
  IF(IFNULL(m.filegambar_jam_masuk,'')='','N','Y') AS tombolIn,
  c.manual_hks_mobile,
  CAST(NULL AS CHAR(1)) AS tombolmap,
  CEIL(TIME_TO_SEC((TIMEDIFF(m.jam_keluar, m.jam_masuk))) / 60) AS lama_kunjung,
  IFNULL(
    IFNULL(m.koreksisebelum,'')<>
    IFNULL((
      SELECT koreksi
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal<m.tanggal
      ORDER BY tanggal DESC LIMIT 1
    ),'')
  ,FALSE) AS merah 
FROM tb_dsp_rks m
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
WHERE m.kode_rks= :kode_rks
ORDER BY m.tanggal,m.rowid
;

`;
  return dbEnt.query(set1).then(() =>
    dbEnt.query(selectSql, {
      replacements: {
        kode_rks: params.param2,
      },
    }),
  );
};

const quTanggalHKS = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT 
  CAST(NULL AS CHAR(1)) AS id,
  CAST(NULL AS CHAR(10)) AS hari,
  CAST(NULL AS DATE) AS tanggal,
  CAST(NULL AS CHAR(1)) AS libur,
  CAST(NULL AS CHAR(75)) AS keterangan

   `;
  return dbEnt.query(selectSql);
};

const ListRKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT
  a.kode_rks, a.no_rks, a.tgl_rks, a.tahun, a.bulan,
  CAST(case a.bulan
         when 1 then 'Januari'
         when 2 then 'Pebruari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'Nopember'
         when 12 then 'Desember'
       end as char(10)) nama_bln,
     b.nama_sales, b.jabatan, b.kode_sales,
     concat('[', b.no_sales, ']  ',b.nama_sales) as salesman,
     b.kode_kry,b.nip
FROM
  tb_msp_rks a
LEFT OUTER JOIN
  tb_m_sales b on b.kode_sales = a.kode_sales
  WHERE NOT a.kode_rks IN (select kode_rks from tb_msp_hks)
  ORDER BY a.tahun DESC, CAST(a.bulan AS UNSIGNED) DESC, nama_sales 
   `;
  return dbEnt.query(selectSql);
};
const OrderPenjualan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT
  a.kode_so, a.no_so, DATE_FORMAT(a.tgl_so,'%d-%m-%Y') as tanggal, a.netto_rp
FROM
  tb_m_so a
WHERE
  a.kode_sales like :kode_sales
  AND a.kode_cust = :kode_cust
  AND MONTH(a.tgl_so)= :bulan AND YEAR(a.tgl_so)= :tahun 
`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param1,
      kode_cust: params.param2,
      bulan: params.param3,
      tahun: params.param4,
    },
  });
};
const OrderPenjualanDetail = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select 
  a.*,
  a.qty_std-a.qty_sisa-a.qty_batal as ddo,
  c.kode_cust,
--  d.nama_relasi,
  b.no_item,b.kode_item 
from tb_d_so a
left outer join tb_m_so c on c.kode_so=a.kode_so
left outer join tb_m_cust e on e.kode_cust=c.kode_cust
-- left outer join tb_m_relasi d on d.kode_relasi=e.kode_relasi
left outer join tb_m_item b on b.kode_item=a.kode_item
where  a.kode_so=:kode_so
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_so: params.param1,
    },
  });
};

const FakturOutstanding = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const kode_cust = `SET @kode_cust=:kode_cust;`;
  const Akhir = `SET @Akhir=NOW() ;`;
  await dbEnt.query(kode_cust, {
    replacements: {
      kode_cust: params.param2,
    },
  });
  await dbEnt.query(Akhir);
  let selectSql = `SELECT a.*
FROM
(
(
# PIUTANG PELANGGAN =====================================================================
SELECT
       r.nama_relasi, s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       NULL AS bg_tempo,
       t.tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,

       SUM(a.kurang) AS sisa_piutang, 0 AS sisa_warkat,
       sl.no_sales,sl.nama_sales

FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj,
  IF(DATEDIFF(@Akhir,a.tgl_fJ)>=0,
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
    WHERE (b.tgl_dokumen <= @Akhir) AND IF(DATE(@Akhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
        AND (c.kode_cust = @kode_cust)
    GROUP BY a.kode_fj
  ) b ON (b.kode_fj=a.kode_fj)
LEFT JOIN
  (
    SELECT kode_fj, SUM(netto_mu) memo_mu
    FROM tb_m_mk  
    WHERE tgl_mk <= @Akhir
    GROUP BY kode_fj
  ) c ON (c.kode_fj=a.kode_fj)
  LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_fj <= @Akhir)  
     AND (a.kode_cust = @kode_cust)
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN (
  SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj 
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Akhir)  
     AND (a.kode_cust = @kode_cust)
GROUP BY a.no_fj
)

UNION ALL

# WARKAT ==========================================================================
(
SELECT
       r.nama_relasi, s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       CAST(a.tgl_valuta AS DATE) AS bg_tempo,
       t.tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,

       0 AS sisa_piutang, SUM(a.kurang) AS sisa_warkat,

       sl.no_sales,sl.nama_sales
FROM
(
SELECT
  c.kode_fj, c.kode_cust, c.kode_sales, c.kode_termin, c.no_fj, c.tgl_fj, a.tgl_valuta,
  IF(DATEDIFF(@Akhir,c.tgl_fj) >= 0,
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
        OR (a.kosong="T" AND tgl_pengakuan > @Akhir)
        OR (a.kosong="C" AND tgl_pengakuan > @Akhir)
      )
    AND (a.tgl_dokumen <= @Akhir)  
    AND (c.kode_cust = @kode_cust)
) AS a

LEFT JOIN tb_m_cust s ON (s.kode_cust=a.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)
LEFT JOIN tb_m_sales sl ON (sl.kode_sales=a.kode_sales)
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Akhir)   
    AND (a.kode_cust = @kode_cust)
GROUP BY a.no_fj, a.tgl_valuta
)    

) a

WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0)
 AND (a.kode_cust = @kode_cust)
 AND (a.tgl_fj <= @Akhir) 
 ORDER BY a.no_sales,a.nama_relasi,a.jatuh_tempo
;

   `;
  return dbEnt.query(selectSql);
};
const TargetRealisasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const bulan = `SET @bulan= :bulan;`;
  const tahun = `SET @tahun= :tahun;`;
  const retur = `SET @retur='Y';`;
  const kode_sales = `SET @kode_sales= :kode_sales;`;
  const kode_cust = `SET @kode_cust= :kode_cust;`;
  await dbEnt.query(bulan, {
    replacements: {
      bulan: params.param3,
    },
  });
  await dbEnt.query(tahun, {
    replacements: { tahun: params.param4 },
  });
  await dbEnt.query(kode_sales, {
    replacements: { kode_sales: params.param1 },
  });
  await dbEnt.query(kode_cust, {
    replacements: { kode_cust: params.param2 },
  });
  await dbEnt.query(retur);
  let selectSql = `

SELECT kategori,kelompok
  ,CAST(AVG(berat) AS DECIMAL(16,2)) AS berat,prioritas,MAX(id) AS id,
  SUM(qty_target) AS qty_target,SUM(berat_target) AS berat_target,SUM(nilai_target) AS nilai_target,
  SUM(qty_real) AS qty_real,SUM(berat_real) AS berat_real,SUM(nilai_real) AS nilai_real,
  ROUND(IFNULL(SUM(berat_real)/SUM(berat_target)*100,0),2) AS persen
FROM(
SELECT no_item,nama_item,kategori,kelompok,nama_sales,customer,wilayah,kota,kecamatan,kelurahan,
  jenis,jenis AS prioritas,id,berat,
  qty_target,berat_target,nilai_target,
  qty_real,berat_real,nilai_real
FROM 
(
SELECT i.no_item,i.nama_item,i.grp AS kategori,i.kustom10 AS kelompok, s.nama_sales,
  r.nama_relasi AS customer, IFNULL(ar.lokasi,"") wilayah, 
  IFNULL(r.kota,"") AS kota, IFNULL(r.kecamatan,"") AS kecamatan, IFNULL(r.kelurahan,"") AS kelurahan,   
  IFNULL(ji.produk,"NON BESI") AS jenis, IF(k.prioritas=0,999,k.prioritas) id,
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
  AND d.kode_sales=@kode_sales
  AND c.kode_cust=@kode_cust
GROUP BY d.kode_sales,b.kode_item,c.kode_cust
UNION ALL
# Realisasi Penjualan 1 bulan ============================================
SELECT 
  "R" AS jenis,i.kode_item,m.kode_sales,m.kode_cust,
  SUM(IFNULL(d.qty_std,0)) AS qty,
  SUM(CAST(
    udf_berat_item(d.kode_item,0)*d.qty_std
  AS DECIMAL(16,2))) AS berat,  
  SUM(IFNULL(d.jumlah_mu,0)) AS nilai
  #ROUND(SUM(IFNULL(d.qty_std,0)),0) AS qty, 
  #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0) AS nilai
  #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0) AS nilai
FROM tb_d_fj d 
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
WHERE YEAR(m.tgl_fj)=@tahun AND MONTH(m.tgl_fj)=@bulan
#  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
  AND m.kode_sales=@kode_sales
  AND m.kode_cust=@kode_cust
GROUP BY d.kode_item,m.kode_sales,m.kode_cust
UNION ALL
SELECT 
  "R" AS jenis,i.kode_item,m.kode_sales,m.kode_cust,
  SUM(IFNULL(d.qty_std,0))*-1 AS qty, 
  SUM(CAST(
    udf_berat_item(d.kode_item,0)*d.qty_std
  AS DECIMAL(16,2)))*-1 AS berat, 
  SUM(IFNULL(d.jumlah_mu,0))*-1 AS nilai
  #ROUND(SUM(IFNULL(d.qty_std,0)),0)*-1 AS qty, 
  #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0)*-1 AS nilai
  #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0)*-1 AS nilai
FROM tb_d_mk d 
LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk 
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
WHERE YEAR(m.tgl_mk)=@tahun AND MONTH(m.tgl_mk)=@bulan
#  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
  AND (@retur="Y") 
  AND m.kode_sales=@kode_sales
  AND m.kode_cust=@kode_cust
GROUP BY d.kode_item,m.kode_sales,m.kode_cust
) a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_sales
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_area ar ON ar.kode_area=c.kode_area
LEFT JOIN tb_m_kategori k ON k.kategori=i.grp
LEFT JOIN tb_d_insentif_jenis ji ON ji.grp=i.grp AND ji.kelompok=i.kustom10
GROUP BY a.kode_item,a.kode_sales,a.kode_cust
ORDER BY IF(k.prioritas=0,999,k.prioritas),i.nama_item 
) a
#WHR#
) a
GROUP BY kategori,kelompok
ORDER BY kategori,kelompok
;
`;
  return dbEnt.query(selectSql);
};
const HistoryHasilKunjunganSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT 
  CAST(IFNULL(tgl_upd_koreksi,tanggal) AS DATE) AS tgl_follow,
  r.nama_relasi AS customer,
  IFNULL(m.koreksi,m.koreksisebelum) AS aksi,
  IF(IFNULL(m.koreksi,'')='','Y','N') AS merah,    
    CAST(IFNULL((
      SELECT tanggal
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),NULL) AS DATE) AS tgl_hasil,
    CAST(IFNULL((
      SELECT kunjung
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),'N') AS CHAR(1)) AS kunjung,
    CAST(IFNULL((
      SELECT ket1
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),NULL) AS CHAR(500)) AS hasil,
    CAST(IFNULL((
      SELECT identifikasi
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),NULL) AS CHAR(50)) AS identifikasi,
    CAST(IFNULL((
      SELECT keterangan
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),NULL) AS CHAR(500)) AS masalah,
    CAST(IFNULL((
      SELECT ket2
      FROM tb_dsp_rks
      WHERE kode_cust=m.kode_cust AND tanggal>m.tanggal
      ORDER BY tanggal LIMIT 1
    ),NULL) AS CHAR(500)) AS keuangan    
FROM tb_dsp_rks m
LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
WHERE YEAR(m.tanggal)=:tahun AND MONTH(m.tanggal)=:bulan AND m.kode_cust=:kode_cust 
ORDER BY m.tanggal DESC,m.rowid
LIMIT 1000
;

   `;

  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
      bulan: params.param2,
      kode_cust: params.param3,
    },
  });
};

const SimpanHKS = async (body, dbEnt, t) => {
  try {
    const [pUcode] = await getSp_GenerateUcode(body.entitas, 'HK');
    const quMaster = `INSERT INTO tb_msp_hks (kode_hks, no_hks, tgl_hks, kode_rks, catatan, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const quDetail = `INSERT INTO tb_dsp_rks (kode_rks, tanggal, kode_cust, rowid, rencana, kunjung, baru, ket, ket1, ket2, filegambar, validasi, tgl_validasi, app1, tgl_app1, app2, tgl_app2, latitude, longitude, radius, jarak, tgl_masuk, app3, tgl_app3, app4, tgl_app4, ket_jarak, cust_offline, jam_masuk, jam_keluar, latitude_jam_masuk, longitude_jam_masuk, filegambar_jam_masuk, lama_kunjungan, koreksisebelum, identifikasi, keterangan, koreksi, ket_jarak_jam_masuk, jarak_jam_masuk, tgl_koreksi, tgl_upd_koreksi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDelete = `DELETE FROM tb_dsp_rks WHERE kode_rks = :kode_rks`;
    const valueMaster = [
      pUcode[0]['@pUcode'],
      body.no_hks,
      body.tgl_hks,
      body.kode_rks,
      body.catatan,
      body.userid,
      body.tgl_update,
    ];
    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    await dbEnt.query(quDelete, {
      replacements: {
        kode_rks: body.kode_rks,
      },
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDetail = [
        body.kode_rks,
        detail.tanggal,
        detail.kode_cust,
        detail.rowid,
        detail.rencana,
        detail.kunjung,
        detail.baru,
        detail.ket,
        detail.ket1,
        detail.ket2,
        detail.filegambar,
        detail.validasi,
        detail.tgl_validasi,
        detail.app1,
        detail.tgl_app1,
        detail.app2,
        detail.tgl_app2,
        detail.latitude,
        detail.longitude,
        detail.radius,
        detail.jarak,
        detail.tgl_masuk,
        detail.app3,
        detail.tgl_app3,
        detail.app4,
        detail.tgl_app4,
        detail.ket_jarak,
        detail.cust_offline,
        detail.jam_masuk,
        detail.jam_keluar,
        detail.latitude_jam_masuk,
        detail.longitude_jam_masuk,
        detail.filegambar_jam_masuk,
        detail.lama_kunjungan,
        detail.koreksisebelum,
        detail.identifikasi,
        detail.keterangan,
        detail.koreksi,
        detail.ket_jarak_jam_masuk,
        detail.jarak_jam_masuk,
        detail.tgl_koreksi,
        detail.tgl_upd_koreksi,
      ];
      await dbEnt.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
    return {
      kode_dokumen: pUcode[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateDetailHKS = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_dsp_rks SET kode_rks = ?, tanggal = ?, kode_cust = ?, rowid = ?, rencana = ?, kunjung = ?, baru = ?, ket = ?, ket1 = ?, ket2 = ?, filegambar = ?, validasi = ?, tgl_validasi = ?, app1 = ?, tgl_app1 = ?, app2 = ?, tgl_app2 = ?, latitude = ?, longitude = ?, radius = ?, jarak = ?, tgl_masuk = ?, app3 = ?, tgl_app3 = ?, app4 = ?, tgl_app4 = ?, ket_jarak = ?, cust_offline = ?, jam_masuk = ?, jam_keluar = ?, latitude_jam_masuk = ?, longitude_jam_masuk = ?, filegambar_jam_masuk = ?, lama_kunjungan = ?, koreksisebelum = ?, identifikasi = ?, keterangan = ?, koreksi = ?, ket_jarak_jam_masuk = ?, jarak_jam_masuk = ?, tgl_koreksi = ?, tgl_upd_koreksi = ? WHERE kode_rks = ? AND tanggal = ? AND kode_cust = ?`;
    const values = [
      body.kode_rks,
      body.tanggal,
      body.kode_cust,
      body.rowid,
      body.rencana,
      body.kunjung,
      body.baru,
      body.ket,
      body.ket1,
      body.ket2,
      body.filegambar,
      body.validasi,
      body.tgl_validasi,
      body.app1,
      body.tgl_app1,
      body.app2,
      body.tgl_app2,
      body.latitude,
      body.longitude,
      body.radius,
      body.jarak,
      body.tgl_masuk,
      body.app3,
      body.tgl_app3,
      body.app4,
      body.tgl_app4,
      body.ket_jarak,
      body.cust_offline,
      body.jam_masuk,
      body.jam_keluar,
      body.latitude_jam_masuk,
      body.longitude_jam_masuk,
      body.filegambar_jam_masuk,
      body.lama_kunjungan,
      body.koreksisebelum,
      body.identifikasi,
      body.keterangan,
      body.koreksi,
      body.ket_jarak_jam_masuk,
      body.jarak_jam_masuk,
      body.tgl_koreksi,
      body.tgl_upd_koreksi,
      body.Old_kode_rks,
      body.Old_tanggal,
      body.Old_kode_cust,
    ];
    await dbEnt.query(query, { replacements: values, transaction: t });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateHKS = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_msp_hks SET no_hks = ?, tgl_hks = ?, kode_rks = ?, catatan = ?, userid = ?, tgl_update = ? WHERE kode_hks = ?`;
    const quDeleteDetail = `DELETE FROM tb_dsp_rks WHERE kode_rks = ? AND tanggal = ? AND kode_cust = ?`;
    const quDetail = `INSERT INTO tb_dsp_rks (kode_rks, tanggal, kode_cust, rowid, rencana, kunjung, baru, ket, ket1, ket2, filegambar, validasi, tgl_validasi, app1, tgl_app1, app2, tgl_app2, latitude, longitude, radius, jarak, tgl_masuk, app3, tgl_app3, app4, tgl_app4, ket_jarak, cust_offline, jam_masuk, jam_keluar, latitude_jam_masuk, longitude_jam_masuk, filegambar_jam_masuk, lama_kunjungan, koreksisebelum, identifikasi, keterangan, koreksi, ket_jarak_jam_masuk, jarak_jam_masuk, tgl_koreksi, tgl_upd_koreksi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const valueMaster = [
      body.no_hks,
      body.tgl_hks,
      body.kode_rks,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_hks,
    ];
    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    for (const detail of body.detail) {
      const deleteValues = [detail.kode_rks, detail.tanggal, detail.kode_cust];
      await dbEnt.query(quDeleteDetail, {
        replacements: deleteValues,
        transaction: t,
      });
    }
    for (const detail of body.detail) {
      const detailValues = [
        detail.kode_rks,
        detail.tanggal,
        detail.kode_cust,
        detail.rowid,
        detail.rencana,
        detail.kunjung,
        detail.baru,
        detail.ket,
        detail.ket1,
        detail.ket2,
        detail.filegambar,
        detail.validasi,
        detail.tgl_validasi,
        detail.app1,
        detail.tgl_app1,
        detail.app2,
        detail.tgl_app2,
        detail.latitude,
        detail.longitude,
        detail.radius,
        detail.jarak,
        detail.tgl_masuk,
        detail.app3,
        detail.tgl_app3,
        detail.app4,
        detail.tgl_app4,
        detail.ket_jarak,
        detail.cust_offline,
        detail.jam_masuk,
        detail.jam_keluar,
        detail.latitude_jam_masuk,
        detail.longitude_jam_masuk,
        detail.filegambar_jam_masuk,
        detail.lama_kunjungan,
        detail.koreksisebelum,
        detail.identifikasi,
        detail.keterangan,
        detail.koreksi,
        detail.ket_jarak_jam_masuk,
        detail.jarak_jam_masuk,
        detail.tgl_koreksi,
        detail.tgl_upd_koreksi,
      ];
      await dbEnt.query(quDetail, {
        replacements: detailValues,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ReportHKS = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT m.tgl_hks, m.no_hks, mr.no_rks, s.nama_sales, a.lokasi, mr.tahun, mr.bulan,
        CAST( CONCAT(
        CASE mr.bulan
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
        END, ' ', mr.tahun) AS CHAR(15) 
        ) nama_bln,
    d.tanggal, r.nama_relasi, d.rencana, d.kunjung, d.baru 
  FROM tb_msp_hks m
  LEFT JOIN tb_msp_rks mr ON mr.kode_rks=m.kode_rks
  LEFT JOIN tb_m_sales s ON s.kode_sales=mr.kode_sales
  LEFT JOIN tb_m_area a ON a.Kode_sales=s.kode_sales
  LEFT JOIN tb_dsp_rks d ON d.kode_rks=m.kode_rks
  LEFT JOIN tb_m_cust c ON c.kode_cust=d.kode_cust
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
  WHERE m.kode_rks=:kode_rks 
  ORDER BY m.no_hks,d.tanggal,d.rowid`;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_rks: param1,
    },
  });
}

const DetailReportHKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT m.tgl_hks, m.no_hks, mr.no_rks, s.nama_sales, a.lokasi, mr.tahun, mr.bulan,
              CAST( CONCAT(
              CASE mr.bulan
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
              END, ' ', mr.tahun) AS CHAR(15) 
              ) nama_bln,
          d.tanggal, r.nama_relasi, d.rencana, d.kunjung, d.baru 
        FROM tb_msp_hks m
        LEFT JOIN tb_msp_rks mr ON mr.kode_rks=m.kode_rks
        LEFT JOIN tb_m_sales s ON s.kode_sales=mr.kode_sales
        LEFT JOIN tb_m_area a ON a.Kode_sales=s.kode_sales
        LEFT JOIN tb_dsp_rks d ON d.kode_rks=m.kode_rks
        LEFT JOIN tb_m_cust c ON c.kode_cust=d.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
        WHERE 
          d.tanggal BETWEEN '${params.param1}' AND '${params.param2} 23:59:59' AND
        `;
        
      let conditions = [];
      let checkboxConditions = [];
      if(params.param3 !== 'all') {
        conditions.push(`d.validasi = '${params.param3}'`)
      }
      switch(Number(params.param4)) {
        case 1:
          checkboxConditions.push(` nama_sales like "%${params.param5}%" `);
          break;
        case 2:
          checkboxConditions.push(` nama_sales not like "%${params.param5}%" `);
          break;
        case 3:
          checkboxConditions.push(` nama_sales = "${params.param5}" `);
          break;
        case 4:
          checkboxConditions.push(` nama_sales <> "${params.param5}" `);
          break;
        case 5:
          checkboxConditions.push(` nama_sales like "${params.param5}%" `);
          break;
        case 6:
          checkboxConditions.push(` nama_sales not like "${params.param5}%" `);
          break;
        case 7:
          checkboxConditions.push(` nama_sales like "%${params.param5}" `);
          break;
        case 8:
          checkboxConditions.push(` nama_sales not like "%${params.param5}" `);
          break;
        default: 
          break;
      }

    if(params.param6 !== 'all') {
      checkboxConditions.push(`(${generateSTRSales(params, 'param6', 's.')})`);
    }
    if (checkboxConditions.length > 0) {
      conditions.push(checkboxConditions.join(' OR '));
    }
    if (conditions.length > 0) {
        selectSql += conditions.join(' AND ');
    } else {
      selectSql += '1';
    }
    selectSql += ` GROUP BY m.no_hks,d.tanggal,d.rowid ORDER BY m.no_hks,d.tanggal,d.rowid`;
    return dbEnt.query(selectSql);

}
module.exports = {
  ListHKS,
  MasterHKS,
  DetailHKS,
  quTanggalHKS,
  ListRKS,
  OrderPenjualan,
  OrderPenjualanDetail,
  FakturOutstanding,
  TargetRealisasi,
  HistoryHasilKunjunganSalesman,
  SimpanHKS,
  UpdateDetailHKS,
  UpdateHKS,
  ReportHKS,
  DetailReportHKS,
};
