const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../global');
const {
  saveMasterDetailFDO,
  SalesOrder,
  SuratPerintahMuat,
  SuratJalan,
  FakturPenjualan,
  PermintaanPembelian,
  PurchaseOrder,
  PenerimaanBarang,
  FakturPembelian,
  setApproval,
} = require('../../../../lib/saveDoc');
const { QueryTypes } = require('sequelize');
const quFDO = () => {
  const select = `SELECT 
  a.*,
  d.nama_termin,
  IF(a.approval=0,'Baru',
  IF(a.approval=1,'Disetujui',
  IF(a.approval=2,'Koreksi',
  IF(a.approval=3,'Ditolak',
  IF(a.approval=4,'Proses',
  IF(a.approval=5,'Batal'
  ,'')))))) approval_ket,
  c.nama_relasi, IF(IFNULL(kota_kirim,'')='',c.kota,b.kota_kirim) AS kota_kirim, 
  IFNULL(i.tonase,0) AS tonase,
  IF(a.kena_pajak='I', a.netto_mu-a.kirim_mu-a.total_pajak_mu,
    IF(a.kena_pajak='E', a.total_mu,0)) AS dpp_mu,
  cm.fdo_nama,
  f.nama_relasi AS nama_supp
FROM tb_m_fdo a
LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT JOIN tb_m_termin d ON (d.kode_termin=a.kode_termin)
LEFT JOIN (
  SELECT dso.kode_fdo,SUM(dso.qty_sisa*ido.berat) AS tonase FROM tb_d_fdo dso
  LEFT OUTER JOIN tb_m_item ido ON ido.kode_item=dso.kode_item
  WHERE dso.qty_sisa>0 
  GROUP BY dso.kode_fdo 
  ) i ON i.kode_fdo=a.kode_fdo
LEFT JOIN tb_setting_ac cm ON cm.kodecabang=a.kodecabang
LEFT JOIN tb_m_supp e ON e.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi f ON f.kode_relasi=e.kode_relasi`;
  const selectCustomer = `SELECT kode_cust,customer 
FROM ( 
SELECT DISTINCT m.kode_cust,r.nama_relasi AS customer 
FROM tb_m_fdo m 
LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi 
)a 
GROUP BY customer 
ORDER BY customer
`;
  const selectCustomerSupp = `SELECT kode_supp,supplier 
  FROM ( 
  SELECT DISTINCT m.kode_supp,r.nama_relasi AS supplier 
  FROM tb_m_fdo m 
  LEFT JOIN tb_m_supp c ON c.kode_supp = m.kode_supp 
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi 
  )a 
  GROUP BY supplier 
  ORDER BY supplier`;
  const quMSOSingle = `select 
  a.*,
  b.tipe,
  b.harga_def,b.diskon_def, b.kode_pajak, 
  b.beban_dikirim, b.beban_diambil,
  c.nama_relasi, c.alamat,
  d.nama_termin, d.hari, d.persen, d.tempo, d.cod,
  e.nilai as nilai_pajak,
  f.nama_sales,
  ak.nama_kirim, ak.kirim1, ak.kirim2, ak.kirim3, ak.kirim4, ak.biaya, aj.nama_jual,
  cm.fdo_nama,ga.nama_gudang nama_gudangasal,gt.nama_gudang nama_gudangtujuan,
  mr.nama_relasi as nama_supp
from tb_m_fdo a
left join tb_m_cust b on b.kode_cust=a.kode_cust
left join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left join tb_m_termin d on d.kode_termin=a.kode_termin
left join tb_m_pajak e on e.kode_pajak=b.kode_pajak
left join tb_m_sales f on f.kode_sales = a.kode_sales 
left join tb_m_areakirim ak on ak.kode_kirim = a.kode_kirim 
left join tb_m_areajual aj on aj.kode_jual = a.kodecabang 
left join tb_setting_ac cm on cm.kodecabang = a.kodecabang 
left join tb_m_gudang ga on ga.kode_gudang=a.kode_gudangasal
left join tb_m_gudang gt on gt.kode_gudang=a.kode_gudangtujuan
left join tb_m_supp ms on ms.kode_supp=a.kode_supp
left join tb_m_relasi mr on mr.kode_relasi=ms.kode_relasi
where a.kode_fdo= :kode_fdo`;
  const quDSOSingle = `SELECT 
  a.*,a.qty_sisa+a.qty_std AS sisa,
  b.no_item,b.kode_item,
  IF(f.tipe='grup',udf_hppenjualan(a.kode_item,e.tgl_fdo),
     IF(b.min_kredit>0, b.min_kredit, 
        udf_hppenjualan(a.kode_item,e.tgl_fdo))
    ) harga_min,
  c.nama_dept,
  d.nama_kerja,
  b.grp, b.kustom10, IFNULL(b.berat,0) berat, b.franco, b.tempo_supp, b.marginonly,
  b.harga5, b.margin, b.ambil1, b.ambil2, 
  ak.kirim1, ak.kirim2, ak.kirim3, ak.kirim4,
  b.min_qty, b.pot_qty, b.potkg_qty, 
  b.min_qty2, b.pot_qty2, b.potkg_qty2, b.berlaku_ms, 
  b.bunga,
  IF(IFNULL(b.harga5,0)>0, b.harga5 + ((b.margin/100) * b.harga5),0) +
  IF(e.cara_kirim='KG',
     IF(b.franco='Y',
        ak.kirim3*udf_berat_item(a.kode_item,0),
        ak.kirim1*udf_berat_item(a.kode_item,0)), 
     IF(e.cara_kirim='KP',
       IF(b.franco='Y',
       ak.kirim4*udf_berat_item(a.kode_item,0),
       ak.kirim2*udf_berat_item(a.kode_item,0)), 
    IF(e.cara_kirim='AG',b.ambil1*udf_berat_item(a.kode_item,0), 
    IF(e.cara_kirim='AP',b.ambil2*udf_berat_item(a.kode_item,0), 0)))) +
  IF(a.qty_std>=b.min_qty,b.pot_qty*-1,0) +
  IF(a.qty_std>=b.min_qty,(b.potkg_qty*udf_berat_item(a.kode_item,0))*-1,0) +
  (((b.bunga/30)*IF(t.tempo-b.tempo_supp<0,0,t.tempo-b.tempo_supp))/100)*IFNULL(b.harga5,0)  
  AS minimal, IFNULL(dps.no_kontrak,pb.no_reff) as no_kontrak,
/*
  ifnull(
   (select sum(qty_std) from tb_d_lpb
    where kode_lpb=a.kode_lpb and id_lpb=a.id_lpb)
  ,0) -
  ifnull(
   (select sum(qty_std) from tb_d_mpb
    where kode_lpb=a.kode_lpb and id_lpb=a.id_lpb)
  ,0) -
  ifnull(
   (select sum(qty_std) from tb_d_lkb
    where kode_lpb=a.kode_lpb and id_lpb=a.id_lpb)
  ,0) -
  ifnull(
   (select sum(qty_std) from tb_d_fdo
    where kode_lpb=a.kode_lpb and id_lpb=a.id_lpb)
  ,0) + 
*/

  ifnull(dpb.qty_std,0) -
  ifnull(dpb.qty_retur,0) -
  ifnull(dpb.qty_lkb,0) -
  ifnull(dpb.qty_fdo,0) +
  ifnull(a.qty_std,0) as sisa_kontrak, 

  b.kode_akun_persediaan, b.nama_cetak,
  IFNULL(a.qty,0) AS app_qty,
  CAST('N' AS CHAR(1)) AS app_check,
  a.harga_mu/CAST(IFNULL(b.tebal,0)*IFNULL(b.tebal,0)*0.006165*IFNULL(b.panjang,0) AS DECIMAL(10,2)) AS harga_kg
FROM tb_d_fdo a
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT JOIN tb_m_dept c ON c.kode_dept=a.kode_dept
LEFT JOIN tb_m_kerja d ON d.kode_kerja=a.kode_kerja
LEFT JOIN tb_m_fdo e ON (e.kode_fdo=a.kode_fdo)
LEFT JOIN tb_m_cust f ON (f.kode_cust=e.kode_cust)
LEFT JOIN tb_m_termin t ON (t.kode_termin=e.kode_termin)
LEFT JOIN tb_m_areakirim ak ON (ak.kode_kirim=e.kode_kirim)
LEFT JOIN tb_m_lpb pb on pb.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_lpb dpb on dpb.kode_lpb=a.kode_lpb and dpb.id_lpb=a.id_lpb
LEFT JOIN tb_d_ps dps ON dps.kode_ps=a.kode_lpb AND dps.id_ps=a.id_lpb
WHERE a.kode_fdo = :kode_fdo`;
  const selectSalesman = `select kode_sales,no_sales,nama_sales,aktif,nama_om,nama_spv,jabatan,
  concat("[", no_sales, "]  ", nama_sales) as salesman, hp2 as wa_sales
  from tb_m_sales
  where aktif='Y'
  `;
  const selectListGudang = `SELECT a.*
  FROM tb_m_gudang a
  WHERE a.aktif="Y"
  ORDER BY a.nama_gudang
  `;

  const selectListGudangTemplate = `SELECT DISTINCT kode_gudang,nama_gudang
  FROM tb_m_gudang 
  ORDER BY nama_gudang
  `;

  const selectListEntitas = `SELECT kodecabang, fdo_nama AS namacabang
  FROM tb_setting_ac WHERE fdo_aktif='Y'
  ORDER BY kodecabang
  `;
  const selectListSupplier = `SELECT a.kode_supp,a.no_supp, b.nama_relasi, a.kode_gudang, c.nama_gudang
  FROM tb_m_supp a
  LEFT JOIN tb_m_relasi b ON b.kode_relasi=a.kode_relasi
  LEFT JOIN tb_m_gudang c ON c.kode_gudang=a.kode_gudang
  WHERE a.aktif='Y' AND c.kode_gudang IS NOT NULL
  ORDER BY b.nama_relasi
  `;
  const selectSettingAcSoFDO = `
      SELECT m.*, 
       #================= Sales Order ====================
       a.no_cust, b.nama_relasi, a.harga_def,
       a.diskon_def, a.kode_pajak,
       CONCAT(IFNULL(a.alamat_kirim1,''),IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
              IFNULL(a.alamat_kirim2,''),IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
              UPPER(IFNULL(a.kota_kirim,'')),IF(IFNULL(a.kota_kirim,'')='','',CHAR(13)),
              UPPER(IFNULL(a.propinsi_kirim,'')),IF(IFNULL(a.propinsi_kirim,'')='','',CHAR(13)),
              UPPER(IFNULL(a.negara_kirim,''))
       ) AS alamat_kirim,
       a.aktif, a.tipe, a.kelas, 
       a.kode_relasi, a.kode_akun_piutang, a.kode_pajak,  
       a.kode_termin,c.nama_termin, c.hari, c.persen, c.tempo, c.cod,
       a.kode_mu, d.kurs, d.kurs_pajak, a.beban_dikirim, a.beban_diambil, 
       e.kode_akun_pajakjual, e.nilai AS nilai_pajak, 
       f.kode_sales,f.nama_sales,
       k.nama_kirim, k.kirim1, k.kirim2, k.kirim3, k.kirim4, k.biaya
    FROM tb_setting_ac m
    LEFT JOIN tb_m_cust a ON a.kode_cust=m.fdo_kode_cust       
    LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
    LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
    LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
    LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
    LEFT JOIN tb_m_area ar ON ar.kode_area=a.kode_area
    LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales 
    LEFT JOIN tb_m_areakirim k ON k.kode_kirim=m.fdo_kode_kirim  
    WHERE m.kodecabang = :kodeEntitas
    ORDER BY m.kodecabang
    LIMIT 1
      `;
  const selectSettingAcPoFDO = `
      SELECT m.*, 
       #================= Purchase Order ====================
       a.no_supp, b.nama_relasi, 
       a.diskon_def, a.kode_pajak,
       CONCAT(IFNULL(g.alamat,''),IF(IFNULL(g.alamat,'')='','',CHAR(13)),
              IFNULL(g.alamat2,''),IF(IFNULL(g.alamat2,'')='','',CHAR(13))
       ) AS alamat_kirim,
       a.aktif, a.tipe, 
       a.kode_relasi, a.kode_akun_hutang, a.kode_pajak, a.kode_gudang, 
       a.kode_termin,c.nama_termin, c.hari, c.persen, c.tempo, c.cod,
       a.kode_mu, d.kurs, d.kurs_pajak, 
       e.kode_akun_pajakbeli, e.nilai AS nilai_pajak,
       gm.nama_gudang AS fdc_nama_gudang_masuk
    FROM tb_setting_ac m
    LEFT JOIN tb_m_supp a ON a.kode_supp=m.fdc_kode_supp       
    LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
    LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
    LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
    LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
    LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
    LEFT JOIN tb_m_gudang gm ON gm.kode_gudang = m.fdc_kode_gudang_masuk
    WHERE m.kodecabang = :kodecabang
    ORDER BY m.kodecabang
    LIMIT 1
      `;

  const quBarangKontrak = `SELECT fdo.kode_lpb,fdo.id_lpb,fdo.no_kontrak,udf_stok_pusat_kontrak(a.kode_item,NOW(),fdo.no_kontrak) AS sisa_kontrak, 
  IFNULL(b.diskon,0) diskon, IFNULL(b.potongan_mu,0) potongan_mu,
  IFNULL(b.harga_akhir,0) harga_akhir,                 
  CAST(0 AS DECIMAL) harga_bpb,                                       
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 AS harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,0) AS berat,              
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
FROM (
SELECT a.* 
FROM (
SELECT kode_lpb, id_lpb,
  no_reff AS no_kontrak,no_item,nama_item AS diskripsi,kode_item,
  SUM(qty_masuk) AS qty_masuk,
  SUM(qty_keluar) AS qty_keluar,
  SUM(qty_sisa) AS qty_sisa
FROM (
#=====================================================================
# LPB IN Pusat
SELECT kode_lpb,id_lpb,no_reff,no_item,nama_item,kode_item,
  SUM(IFNULL(qty_masuk,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (
SELECT DISTINCT a.kode_lpb,b.id_lpb,a.no_lpb,a.no_reff,i.no_item,i.nama_item,b.kode_item,
  IFNULL(b.qty_std,0) AS qty_masuk,
  0 AS qty_keluar, 
  IFNULL(b.qty_std,0) AS qty_sisa 
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=b.kode_lpb AND c.id_lpb=b.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE a.kontrak="Y" 
  #AND ((f.transaksi="K" AND c.kode_fdo IS NOT NULL) OR a.fdo="P")
  AND a.tgl_lpb <= NOW() AND DATE_FORMAT(a.tgl_lpb,"%Y%m") >= "202005"
) a
GROUP BY no_reff,kode_item
UNION ALL
# SJ OUT Pusat
SELECT "" AS kode_lpb,0 AS id_lpb,IFNULL(dps.no_kontrak,c.reff_dokumen) AS no_reff,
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
WHERE IFNULL(a.fdo,"")<>"" AND c.transaksi="K"
  AND a.tgl_sj <= NOW() 
GROUP BY c.reff_dokumen,b.kode_item
UNION ALL
# SJ OUT Pusat MANUAL
SELECT "" AS kode_lpb,0 AS id_lpb,a.no_kontrak AS no_reff,i.no_item,i.nama_item,a.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE IFNULL(a.no_kontrak,"")<>"" 
  AND b.tgl_sj <= NOW()
  #AND (b.pengemudi<>'AUTO FPAC')
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MPB OUT Pusat 
SELECT "" AS kode_lpb,0 AS id_lpb,a.no_reff,i.no_item,i.nama_item,d.kode_item,
  0 AS qty_masuk, 
  SUM(IFNULL(d.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(d.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_mpb d
LEFT JOIN tb_m_mpb b ON b.kode_mpb=d.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_m_lpb a ON a.kode_lpb=d.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=d.kode_lpb AND c.id_lpb=d.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
WHERE a.kontrak="Y" AND ((f.transaksi="K" AND c.kode_fdo IS NOT NULL) OR a.fdo="P") 
  AND b.tgl_mpb <= NOW()
GROUP BY a.no_reff,d.kode_item
UNION ALL
# TTB IN Pusat
SELECT "" AS kode_lpb,0 AS id_lpb,e.reff_dokumen AS no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa 
FROM tb_m_ttb a
LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb
#LEFT JOIN tb_d_sj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj
LEFT JOIN tb_m_sj d ON d.kode_sj=b.kode_sj
LEFT JOIN tb_m_fdo e ON e.no_fdo=d.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(d.fdo,"")<>"" AND e.transaksi="K"
  AND a.tgl_ttb <= NOW()
GROUP BY e.reff_dokumen,b.kode_item
UNION ALL
# PS Kontrak Pusat
SELECT "" AS kode_lpb,0 AS id_lpb,b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(b.no_kontrak,"")<>"" AND a.tgl_ps <= NOW() 
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# Tabel Temporary
SELECT 
  "" AS kode_lpb,0 AS id_lpb,
  a.no_kontrak AS no_kontrak,
  b.no_item,
  b.nama_item AS diskripsi,
  a.kode_item,
  0 AS qty_masuk, 
  a.qty AS qty_keluar, 
  IFNULL(SUM(a.qty*-1),0) AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item
GROUP BY a.no_kontrak, a.kode_item
UNION ALL
# MB OUT Pusat
SELECT "" AS kode_lpb,0 AS id_lpb,no_reff,no_item,nama_item,kode_item,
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
WHERE ((a.kontrak="Y" AND a.ekspedisi="N") OR (a.jenis_kirim="KL" AND a.ekspedisi="Y"))
  AND (IFNULL(b.no_kontrak,"")<>"") 
  AND (IFNULL(p.fdo,"")<>"")
  AND a.tgl_mb <= NOW()
) a
GROUP BY no_reff,kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0 AND no_kontrak<>"" AND diskripsi LIKE "BB %"
) a
LEFT JOIN tb_m_lpb b ON b.kode_lpb=a.kode_lpb

WHERE b.kode_supp= :kode_supp
) fdo
LEFT JOIN tb_m_item a ON a.kode_item=fdo.kode_item                                      
  LEFT JOIN                                            
                                                       
  (                                                    
    SELECT                                             
      a.kode_item,                                     
      MIN(a.harga_mu) harga_akhir,                     
      MIN(a.diskon) diskon,                            
      MIN(a.potongan_mu) potongan_mu                   
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
      LEFT JOIN                                        
(                                                      
   SELECT                                              
      a.kode_item,                                     
      MAX(b.tgl_fdo) max_tgl                           
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.approval=1                                 
    GROUP BY a.kode_item                               
) c ON (c.kode_item=a.kode_item)                       
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.tgl_fdo=max_tgl                            
    GROUP BY kode_item                                 
                                                       
  ) b ON (b.kode_item=a.kode_item)                     
WHERE STATUS<>"Non Aktif" AND tipe="Persediaan" ORDER BY no_item`;
  const quBarangNonKontrak = `SELECT 
  IFNULL(b.diskon,0) diskon, IFNULL(b.potongan_mu,0) potongan_mu,
  IFNULL(b.harga_akhir,0) harga_akhir,                 
  CAST(0 AS DECIMAL) harga_bpb,                                       
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 AS harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,0) AS berat,              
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
FROM tb_m_item a 
  LEFT JOIN                                            
                                                       
  (                                                    
    SELECT                                             
      a.kode_item,                                     
      MIN(a.harga_mu) harga_akhir,                     
      MIN(a.diskon) diskon,                            
      MIN(a.potongan_mu) potongan_mu                   
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
      LEFT JOIN                                        
(                                                      
   SELECT                                              
      a.kode_item,                                     
      MAX(b.tgl_fdo) max_tgl                           
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.approval=1                                 
    GROUP BY a.kode_item                               
) c ON (c.kode_item=a.kode_item)                       
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.tgl_fdo=max_tgl                            
    GROUP BY kode_item                                 
                                                       
  ) b ON (b.kode_item=a.kode_item)                     
WHERE STATUS<>"Non Aktif" AND tipe="Persediaan" ORDER BY no_item`;
  const quBarangAntarCabang = `SELECT 
  IFNULL(b.diskon,0) diskon, IFNULL(b.potongan_mu,0) potongan_mu,
  IFNULL(b.harga_akhir,0) harga_akhir,                 
  CAST(0 AS DECIMAL) harga_bpb,                                       
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 AS harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,0) AS berat,              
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
FROM tb_m_item a 
  LEFT JOIN                                            
                                                       
  (                                                    
    SELECT                                             
      a.kode_item,                                     
      MIN(a.harga_mu) harga_akhir,                     
      MIN(a.diskon) diskon,                            
      MIN(a.potongan_mu) potongan_mu                   
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
      LEFT JOIN                                        
(                                                      
   SELECT                                              
      a.kode_item,                                     
      MAX(b.tgl_fdo) max_tgl                           
    FROM                                               
      tb_d_fdo a                                       
      LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)  
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.approval=1                                 
    GROUP BY a.kode_item                               
) c ON (c.kode_item=a.kode_item)                       
    WHERE                                              
      b.kode_cust= :kode_cust
      AND b.tgl_fdo=max_tgl                            
    GROUP BY kode_item                                 
                                                       
  ) b ON (b.kode_item=a.kode_item)                     
WHERE STATUS<>"Non Aktif" AND tipe="Persediaan" ORDER BY no_item`;
  const quHargaPembelian = `SELECT DISTINCT b.no_fdo AS no_dok, b.tgl_fdo AS tgl, r.nama_relasi, a.harga_mu FROM tb_d_fdo a LEFT JOIN tb_m_fdo b ON b.kode_fdo = a.kode_fdo LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi WHERE a.kode_item = :kode_item AND b.approval = 1 AND b.kode_cust = :kode_cust ORDER BY b.tgl_fdo DESC, b.no_fdo `;
  const quStokPraPP = `#===========================================================================================
#DLG ITEM STOK DARI PRA PP
#===========================================================================================
SELECT a.* FROM ( 
SELECT a.*,SUM(a.qty_fdo) AS sum_qty_fdo, SUM(qty_acc) AS sum_qty_acc, SUM(qty_ho) AS sum_qty_ho FROM ( 
SELECT a.*, b.kode_pp,b.id_pp,c.kode_prapp,c.id_prapp,
IFNULL(d.qty_fdo,0) AS qty_fdo,IFNULL(ROUND(e.berat_acc/a.berat),0) AS qty_acc,IFNULL(e.omit,"N") AS batal, 
IFNULL(ROUND(f.berat_ho/a.berat),0) AS qty_ho 
FROM ( 
SELECT d.kode_supp,e.kode_gudang,f.nama_gudang,DATEDIFF(NOW(),a.tgl_lpb) AS umur,a.* FROM (
SELECT fdo.tgl_lpb,fdo.kode_lpb,fdo.id_lpb,fdo.no_kontrak,fdo.qty_sisa AS sisa_kontrak, 
  ifnull(b.diskon,0) diskon, ifnull(b.potongan_mu,0) potongan_mu,
  ifnull(b.harga_akhir,0) harga_akhir,                 
  cast(0 as decimal) harga_bpb,                                       
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 As harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,-1) AS berat,             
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
FROM (                                                                               
SELECT tgl_lpb,kode_lpb, id_lpb, no_reff AS no_kontrak, no_item,nama_item AS diskripsi,kode_item, 
  SUM(qty_masuk) AS qty_masuk,                                                       
  SUM(qty_keluar) AS qty_keluar,                                                     
  SUM(qty_sisa) AS qty_sisa                                                          
FROM (                                                                               
#=====================================================================               
# LPB IN Pusat                                                                       
SELECT a.tgl_lpb,a.kode_lpb, a.id_lpb, no_reff,no_item,nama_item,kode_item,                    
  SUM(IFNULL(qty_masuk,0)) AS qty_masuk,                                             
  0 AS qty_keluar,                                                                   
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa                                                
FROM (                                                                               
SELECT DISTINCT a.tgl_lpb,b.kode_lpb, b.id_lpb, a.no_lpb,a.no_reff,i.no_item,i.nama_item,b.kode_item, 
  IFNULL(b.qty_std,0) AS qty_masuk,                                                  
  0 AS qty_keluar,                                                                   
  IFNULL(b.qty_std,0) AS qty_sisa                                                    
FROM tb_m_lpb a                                                                      
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb                                        
LEFT JOIN tb_d_fdo c ON c.kode_lpb=b.kode_lpb AND c.id_lpb=b.id_lpb                  
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo                                        
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                                     
WHERE a.kontrak="Y" 
 AND DATE_FORMAT(a.tgl_lpb,"%Y%m") >= "202005" 
) a                                                                                   
GROUP BY no_reff,kode_item                                                            
UNION ALL                                                                             
# SJ OUT Pusat                                                                        
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, IFNULL(dps.no_kontrak,c.reff_dokumen) AS no_reff, 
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
WHERE IFNULL(a.fdo,"")<>"" AND c.transaksi="K"                                        
GROUP BY c.reff_dokumen,b.kode_item                                                   
UNION ALL                                                                             
# SJ OUT Pusat MANUAL                                                                 
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, a.no_kontrak AS no_reff,i.no_item,i.nama_item,a.kode_item, 
  0 AS qty_masuk,                                                                     
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar,                                             
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa                                             
FROM tb_d_sj a                                                                        
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj                                            
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item                                      
WHERE IFNULL(a.no_kontrak,"")<>"" 
GROUP BY a.no_kontrak,a.kode_item                                                     
UNION ALL                                                                             
 # MPB OUT Pusat  
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb,a.no_reff,a.no_item,a.nama_item,a.kode_item,   
  a.qty_masuk,  
 SUM(a.qty_keluar) AS qty_keluar,  
 SUM(a.qty_sisa)AS qty_sisa   
 FROM (            
SELECT DISTINCT a.no_reff,i.no_item,i.nama_item,d.kode_item,  
  0 AS qty_masuk, 
   IFNULL(d.qty_std,0)AS qty_keluar,   
  IFNULL(d.qty_std,0)*-1 AS qty_sisa   
  ##SUM(IFNULL(d.qty_std,0)) AS qty_keluar,  
  ##SUM(IFNULL(d.qty_std,0))*-1 AS qty_sisa  
FROM tb_d_mpb d  
LEFT JOIN tb_m_mpb b ON b.kode_mpb=d.kode_mpb   
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item    
LEFT JOIN tb_m_lpb a ON a.kode_lpb=d.kode_lpb   
LEFT JOIN tb_d_fdo c ON c.kode_lpb=d.kode_lpb AND c.id_lpb=d.id_lpb  
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo   
WHERE a.kontrak="Y" AND ((f.transaksi="K" AND c.kode_fdo IS NOT NULL) OR a.fdo="P")  
  #DIAMETER#   
 ##GROUP BY a.no_reff,d.kode_item  
 )a GROUP BY a.no_reff,a.kode_item    
UNION ALL                                                                              
# TTB IN Pusat                                                                         
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, e.reff_dokumen AS no_reff,i.no_item,i.nama_item,b.kode_item, 
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk,                                               
  0 AS qty_keluar,                                                                     
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa                                                 
FROM tb_m_ttb a                                                                        
LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb                                          
#LEFT JOIN tb_d_sj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj                        
LEFT JOIN tb_m_sj d ON d.kode_sj=b.kode_sj                                             
LEFT JOIN tb_m_fdo e ON e.no_fdo=d.fdo                                                 
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                                       
WHERE IFNULL(d.fdo,"")<>"" AND e.transaksi="K"                                         
GROUP BY e.reff_dokumen,b.kode_item                                                    
UNION ALL                                                                               
# PS Kontrak Pusat                                                                      
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item, 
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk,                                                
  0 AS qty_keluar,                                                                      
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa                                                  
FROM tb_m_ps a                                                                          
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps                                              
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                                        
WHERE IFNULL(b.no_kontrak,"")<>""                                                       
GROUP BY b.no_kontrak,b.kode_item                                                       
          UNION ALL     
# Tabel Temporary       
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb,                
  a.no_kontrak AS no_reff,  
  b.no_item,                    
  b.nama_item ,    
  a.kode_item,                
  0 AS qty_masuk,              
  ifnull(sum(a.qty),0) AS qty_keluar,        
  ifnull(sum(a.qty)*-1,0) AS qty_sisa        
FROM tb_kontrak_sampah a       
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item 
group by a.no_kontrak,a.kode_item 
UNION ALL                                                                               
# MB OUT Pusat                                                                          
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, no_reff,no_item,nama_item,kode_item,               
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
WHERE ((a.kontrak="Y" AND a.ekspedisi="N") OR (a.jenis_kirim="KL" AND a.ekspedisi="Y")) 
  AND (IFNULL(b.no_kontrak,"")<>"")                                                     
  AND (IFNULL(p.fdo,"")<>"")                                                            
) a                                                                                     
GROUP BY no_reff,kode_item                                                              
) a                                                                                     
GROUP BY no_reff,nama_item                                                              
HAVING qty_sisa>0                                                                       
) fdo                                                                                   
LEFT JOIN tb_m_item a ON a.kode_item=fdo.kode_item                                      
  left join                                            
                                                       
  (                                                    
    select                                             
      a.kode_item,                                     
      min(a.harga_mu) harga_akhir,                     
      min(a.diskon) diskon,                            
      min(a.potongan_mu) potongan_mu                   
    from                                               
      tb_d_fdo a                                       
      left join tb_m_fdo b on (b.kode_fdo=a.kode_fdo)  
      left join                                        
(                                                      
   select                                              
      a.kode_item,                                     
      max(b.tgl_fdo) max_tgl                           
    from                                               
      tb_d_fdo a                                       
      left join tb_m_fdo b on (b.kode_fdo=a.kode_fdo)  
    where                                              
       b.approval=1                                 
    group by a.kode_item                               
) c on (c.kode_item=a.kode_item)                       
    where                                              
       b.tgl_fdo=max_tgl                            
    group by kode_item                                 
                                                       
  ) b on (b.kode_item=a.kode_item)                     
)a  
LEFT OUTER JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb AND b.id_lpb=a.id_lpb 
LEFT OUTER JOIN tb_d_pp c ON c.kode_pp=b.kode_pp AND c.id_pp=b.id_pp  
LEFT OUTER JOIN tb_m_lpb d ON d.kode_lpb=b.kode_lpb 
LEFT OUTER JOIN tb_m_supp e ON e.kode_supp=d.kode_supp 
LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang = e.kode_gudang 
LEFT OUTER JOIN tb_d_prapp g ON g.kode_prapp=c.kode_prapp AND g.id_prapp=c.id_prapp  
LEFT OUTER JOIN tb_d_sp h ON h.kode_sp=b.kode_sp AND h.id_sp=b.id_sp 
WHERE a.status<>"Non Aktif" AND a.tipe="Persediaan"  AND h.kodegrup LIKE "%%" 
 UNION ALL 
 SELECT DISTINCT b.kode_supp,b.kode_gudang,d.nama_gudang, 
 DATEDIFF(NOW(),b.tgl_lpb) AS umur,b.tgl_lpb, 
 e.kode_lpb,e.id_lpb,a.no_kontrak,SUM(a.qty_fdo) AS sisa_kontrak, 
 IFNULL(i.diskon,0) diskon, IFNULL(i.potongan_mu,0) potongan_mu, 
 IFNULL(i.harga_akhir,0) harga_akhir,  
 cast(0 as decimal) harga_bpb,                   
  a.kode_item, 
   h.no_item,  
   h.harga2 AS harga1, 
   h.harga2,  
   h.harga3,  
   h.harga4,  
   h.harga5,  
   udf_berat_item(h.kode_item,-1) AS berat, 
   CONCAT(h.nama_item ," (TEMP)") AS nama_item, 
   h.satuan, 
   h.satuan2, 
   h.satuan3, 
   h.std2,    
   h.konversi2, 
   h.std3,  
   h.konversi3, 
   h.tipe,  
   h.grp,   
   h.kustom10, 
   h.status,  
   h.margin,  
   h.ambil1,  
   h.ambil2,  
   h.min_qty, 
   h.pot_qty, 
   h.potkg_qty, 
   h.min_qty2,  
   h.pot_qty2,  
   h.potkg_qty2, 
   h.berlaku_ms, 
   h.bunga,      
   h.min_tunai,  
   h.min_kredit, 
   h.kustom2,    
   h.kustom3, h.franco, h.tempo_supp, h.marginonly 
 FROM tb_m_fdo_auto a   
 LEFT OUTER JOIN tb_m_lpb b ON b.no_reff = a.no_kontrak 
 LEFT OUTER JOIN tb_m_supp c ON c.kode_supp=b.kode_supp  
 LEFT OUTER JOIN tb_m_gudang d ON d.kode_gudang = b.kode_gudang 
 LEFT OUTER JOIN tb_d_lpb e ON e.kode_lpb=b.kode_lpb 
 LEFT OUTER JOIN tb_d_pp f ON f.kode_pp=e.kode_pp AND f.id_pp=e.id_pp 
 LEFT JOIN tb_m_item h ON h.kode_item=e.kode_item 
 LEFT JOIN 
   (       
     SELECT  
       a.kode_item, 
       MIN(a.harga_mu) harga_akhir, 
       MIN(a.diskon) diskon, 
       MIN(a.potongan_mu) potongan_mu 
     FROM  
       tb_d_fdo a 
       LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo) 
       LEFT JOIN  
 (            
    SELECT    
       a.kode_item, 
       MAX(b.tgl_fdo) max_tgl  
     FROM       
       tb_d_fdo a  
       LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo) 
     WHERE   
         b.approval=1 
     GROUP BY a.kode_item  
 ) c ON (c.kode_item=a.kode_item) 
     WHERE  
         b.tgl_fdo=max_tgl 
     GROUP BY kode_item 
   ) i ON (i.kode_item=e.kode_item) 
 GROUP BY no_kontrak 
 )a 
  LEFT OUTER JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb  
 LEFT OUTER JOIN tb_d_pp c ON c.kode_pp=b.kode_pp AND c.id_pp=b.id_pp 
 LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
        FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp) d  
        ON d.kode_prapp=c.kode_prapp AND d.id_prapp=c.id_prapp 
 LEFT OUTER JOIN (SELECT kode_prapp,id_prapp, SUM(IFNULL(berat_order,0)) AS berat_acc,omit 
                FROM tb_d_prapp GROUP BY kode_prapp,id_prapp) e  
                ON e.kode_prapp=c.kode_prapp AND e.id_prapp=c.id_prapp  
  LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(berat_acc,0)) AS berat_ho 
  FROM tb_d_prapp_break GROUP BY kode_prapp,id_prapp,entitas) f 
  ON f.kode_prapp=c.kode_prapp AND f.id_prapp=c.id_prapp AND f.entitas="898" 
  )a GROUP BY a.no_kontrak,a.kode_item 
  )a 
where `;
  const quPOGroup = `
#DLG PO GRUP
#===========================================================================================
select kodegrup
from tb_cabang_grup
order by kodegrup
  `;
  const quStokHO = `SELECT a.* FROM (
SELECT a.*,SUM(a.qty_fdo) AS sum_qty_fdo, SUM(qty_acc) AS sum_qty_acc, SUM(qty_ho) AS sum_qty_ho FROM (
SELECT a.*, b.kode_pp,b.id_pp,c.kode_prapp,c.id_prapp,
IFNULL(d.qty_fdo,0) AS qty_fdo,IFNULL(ROUND(e.berat_acc/a.berat),0) AS qty_acc,IFNULL(e.omit,"N") AS batal,
IFNULL(ROUND(f.berat_ho/a.berat),0) AS qty_ho
FROM (
SELECT d.kode_supp,e.kode_gudang,f.nama_gudang,DATEDIFF(NOW(),a.tgl_lpb) AS umur,a.* FROM (
SELECT fdo.tgl_lpb,fdo.kode_lpb,fdo.id_lpb,fdo.no_kontrak,fdo.qty_sisa AS sisa_kontrak,
ifnull(b.diskon,0) diskon, ifnull(b.potongan_mu,0) potongan_mu,
ifnull(b.harga_akhir,0) harga_akhir,
cast(0 as decimal) harga_bpb,
a.kode_item,
a.no_item,
a.harga2 As harga1,
a.harga2,
a.harga3,
a.harga4,
a.harga5,
udf_berat_item(a.kode_item,-1) AS berat,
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
FROM (
SELECT tgl_lpb,kode_lpb, id_lpb, no_reff AS no_kontrak, no_item,nama_item AS diskripsi,kode_item,
SUM(qty_masuk) AS qty_masuk,
SUM(qty_keluar) AS qty_keluar,
SUM(qty_sisa) AS qty_sisa
FROM (
#=====================================================================LPB IN Pusat
SELECT a.tgl_lpb,a.kode_lpb, a.id_lpb, no_reff,no_item,nama_item,kode_item,
SUM(IFNULL(qty_masuk,0)) AS qty_masuk,
0 AS qty_keluar,
SUM(IFNULL(qty_sisa,0)) AS qty_sisa
FROM (
SELECT DISTINCT a.tgl_lpb,b.kode_lpb, b.id_lpb, a.no_lpb,a.no_reff,i.no_item,i.nama_item,b.kode_item,
IFNULL(b.qty_std,0) AS qty_masuk,
0 AS qty_keluar,
IFNULL(b.qty_std,0) AS qty_sisa
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=b.kode_lpb AND c.id_lpb=b.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE a.kontrak="Y"
AND DATE_FORMAT(a.tgl_lpb,"%Y%m") >= "202005"
) a
GROUP BY no_reff,kode_item
UNION ALL
#SJ OUT Pusat
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, IFNULL(dps.no_kontrak,c.reff_dokumen) AS no_reff,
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
WHERE IFNULL(a.fdo,"")<>"" AND c.transaksi="K"
GROUP BY c.reff_dokumen,b.kode_item
UNION ALL
#SJ OUT Pusat MANUAL
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, a.no_kontrak AS no_reff,i.no_item,i.nama_item,a.kode_item,
0 AS qty_masuk,
SUM(IFNULL(a.qty_std,0)) AS qty_keluar,
SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE IFNULL(a.no_kontrak,"")<>""
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
#MPB OUT Pusat
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb,a.no_reff,a.no_item,a.nama_item,a.kode_item,
a.qty_masuk,
SUM(a.qty_keluar) AS qty_keluar,
SUM(a.qty_sisa)AS qty_sisa
FROM (
SELECT DISTINCT a.no_reff,i.no_item,i.nama_item,d.kode_item,
0 AS qty_masuk,
IFNULL(d.qty_std,0)AS qty_keluar,
IFNULL(d.qty_std,0)-1 AS qty_sisa
##SUM(IFNULL(d.qty_std,0)) AS qty_keluar,
##SUM(IFNULL(d.qty_std,0))-1 AS qty_sisa
FROM tb_d_mpb d
LEFT JOIN tb_m_mpb b ON b.kode_mpb=d.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_m_lpb a ON a.kode_lpb=d.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=d.kode_lpb AND c.id_lpb=d.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
WHERE a.kontrak="Y" AND ((f.transaksi="K" AND c.kode_fdo IS NOT NULL) OR a.fdo="P")
#DIAMETER#
##GROUP BY a.no_reff,d.kode_item
)a GROUP BY a.no_reff,a.kode_item
UNION ALL
#TTB IN Pusat
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, e.reff_dokumen AS no_reff,i.no_item,i.nama_item,b.kode_item,
SUM(IFNULL(b.qty_std,0)) AS qty_masuk,
0 AS qty_keluar,
SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ttb a
LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb
#LEFT JOIN tb_d_sj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj
LEFT JOIN tb_m_sj d ON d.kode_sj=b.kode_sj
LEFT JOIN tb_m_fdo e ON e.no_fdo=d.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(d.fdo,"")<>"" AND e.transaksi="K"
GROUP BY e.reff_dokumen,b.kode_item
UNION ALL
#PS Kontrak Pusat
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
SUM(IFNULL(b.qty_std,0)) AS qty_masuk,
0 AS qty_keluar,
SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
WHERE IFNULL(b.no_kontrak,"")<>""
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
#Tabel Temporary
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb,
a.no_kontrak AS no_reff,
b.no_item,
b.nama_item ,
a.kode_item,
0 AS qty_masuk,
ifnull(sum(a.qty),0) AS qty_keluar,
ifnull(sum(a.qty)*-1,0) AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item
group by a.no_kontrak,a.kode_item
UNION ALL
#MB OUT Pusat
SELECT "" AS tgl_lpb,"" AS kode_lpb, 0 AS id_lpb, no_reff,no_item,nama_item,kode_item,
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
WHERE ((a.kontrak="Y" AND a.ekspedisi="N") OR (a.jenis_kirim="KL" AND a.ekspedisi="Y"))
AND (IFNULL(b.no_kontrak,"")<>"")
AND (IFNULL(p.fdo,"")<>"")
) a
GROUP BY no_reff,kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0
) fdo
LEFT JOIN tb_m_item a ON a.kode_item=fdo.kode_item
left join(
select
a.kode_item,
min(a.harga_mu) harga_akhir,
min(a.diskon) diskon,
min(a.potongan_mu) potongan_mu
from
tb_d_fdo a
left join tb_m_fdo b on (b.kode_fdo=a.kode_fdo)
left join
(
select
a.kode_item,
max(b.tgl_fdo) max_tgl
from
tb_d_fdo a
left join tb_m_fdo b on (b.kode_fdo=a.kode_fdo)
where
b.approval=1
group by a.kode_item
) c on (c.kode_item=a.kode_item)
where
b.tgl_fdo=max_tgl
group by kode_item) b on (b.kode_item=a.kode_item)
)a
LEFT OUTER JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb AND b.id_lpb=a.id_lpb
LEFT OUTER JOIN tb_d_pp c ON c.kode_pp=b.kode_pp AND c.id_pp=b.id_pp
LEFT OUTER JOIN tb_m_lpb d ON d.kode_lpb=b.kode_lpb
LEFT OUTER JOIN tb_m_supp e ON e.kode_supp=d.kode_supp
LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang = e.kode_gudang
LEFT OUTER JOIN tb_d_prapp g ON g.kode_prapp=c.kode_prapp AND g.id_prapp=c.id_prapp
WHERE a.status<>"Non Aktif" AND a.tipe="Persediaan"
UNION ALL
SELECT DISTINCT b.kode_supp,b.kode_gudang,d.nama_gudang,
DATEDIFF(NOW(),b.tgl_lpb) AS umur,b.tgl_lpb,
e.kode_lpb,e.id_lpb,a.no_kontrak,SUM(a.qty_fdo) AS sisa_kontrak,
IFNULL(i.diskon,0) diskon, IFNULL(i.potongan_mu,0) potongan_mu,
IFNULL(i.harga_akhir,0) harga_akhir,
cast(0 as decimal) harga_bpb,
a.kode_item,
h.no_item,
h.harga2 AS harga1,
h.harga2,
h.harga3,
h.harga4,
h.harga5,
udf_berat_item(h.kode_item,-1) AS berat,
CONCAT(h.nama_item ," (TEMP)") AS nama_item,
h.satuan,
h.satuan2,
h.satuan3,
h.std2,
h.konversi2,
h.std3,
h.konversi3,
h.tipe,
h.grp,
h.kustom10,
h.status,
h.margin,
h.ambil1,
h.ambil2,
h.min_qty,
h.pot_qty,
h.potkg_qty,
h.min_qty2,
h.pot_qty2,
h.potkg_qty2,
h.berlaku_ms,
h.bunga,
h.min_tunai,
h.min_kredit,
h.kustom2,
h.kustom3, h.franco, h.tempo_supp, h.marginonly
FROM tb_m_fdo_auto a
LEFT OUTER JOIN tb_m_lpb b ON b.no_reff = a.no_kontrak
LEFT OUTER JOIN tb_m_supp c ON c.kode_supp=b.kode_supp
LEFT OUTER JOIN tb_m_gudang d ON d.kode_gudang = b.kode_gudang
LEFT OUTER JOIN tb_d_lpb e ON e.kode_lpb=b.kode_lpb
LEFT OUTER JOIN tb_d_pp f ON f.kode_pp=e.kode_pp AND f.id_pp=e.id_pp
LEFT JOIN tb_m_item h ON h.kode_item=e.kode_item
LEFT JOIN
(
SELECT
a.kode_item,
MIN(a.harga_mu) harga_akhir,
MIN(a.diskon) diskon,
MIN(a.potongan_mu) potongan_mu
FROM
tb_d_fdo a
LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)
LEFT JOIN
(
SELECT
a.kode_item,
MAX(b.tgl_fdo) max_tgl
FROM
tb_d_fdo a
LEFT JOIN tb_m_fdo b ON (b.kode_fdo=a.kode_fdo)
WHERE
b.approval=1
GROUP BY a.kode_item
) c ON (c.kode_item=a.kode_item)
WHERE
b.tgl_fdo=max_tgl
GROUP BY kode_item
) i ON (i.kode_item=e.kode_item)
GROUP BY no_kontrak
)a
LEFT OUTER JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT OUTER JOIN tb_d_pp c ON c.kode_pp=b.kode_pp AND c.id_pp=b.id_pp
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,SUM(IFNULL(qty_fdo,0)) AS qty_fdo
FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp) d
ON d.kode_prapp=c.kode_prapp AND d.id_prapp=c.id_prapp
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp, SUM(IFNULL(berat_order,0)) AS berat_acc,omit
FROM tb_d_prapp GROUP BY kode_prapp,id_prapp) e
ON e.kode_prapp=c.kode_prapp AND e.id_prapp=c.id_prapp
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(berat_acc,0)) AS berat_ho
FROM tb_d_prapp_break GROUP BY kode_prapp,id_prapp,entitas) f
ON f.kode_prapp=c.kode_prapp AND f.id_prapp=c.id_prapp AND f.entitas="898"
)a GROUP BY a.no_kontrak,a.kode_item
)a
WHERE  ((a.kode_prapp IS NULL) OR (a.sisa_kontrak > 0 AND a.sum_qty_fdo>=(a.sum_qty_acc-a.sum_qty_ho-1)  ))  OR (a.sisa_kontrak > 0 AND a.batal="Y")  ORDER BY a.tgl_lpb ASC`;
  const quCheckAutoFDO = `SELECT * FROM tb_m_fdo_auto WHERE tipe_export=1 AND no_kontrak = :no_kontrak;`;
  const quDialog1AddTovtView = `select a.*,b.kode_prapp,b.id_prapp from tb_d_lpb a left outer join tb_d_pp b on b.kode_pp=a.kode_pp and b.id_pp=a.id_pp where a.kode_lpb= :kode_lpb and a.kode_item= :kode_item and b.kode_prapp is not null`;
  const quDialog1AddTovtViewStok = `select c.no_prapp,a.*,b.no_item,b.nama_item,b.tebal,udf_berat_item(a.kode_item,-1) as berat, 
IFNULL(d.qty_fdo,0) AS sisa_fdo,ifnull(e.bulan_po,"") as bulan_po, 
 cast( 
 case ifnull(e.bulan_po,"") 
   when 1 then "Januari" 
   when 2 then "Februari"   
   when 3 then "Maret" 
   when 4 then "April" 
   when 5 then "Mei" 
   when 6 then "Juni" 
   when 7 then "Juli" 
   when 8 then "Agustus" 
   when 9 then "September" 
   when 10 then "Oktober" 
   when 11 then "November" 
   when 12 then "Desember"  
 else "" 
 end as char(10) 
 ) nama_bulan ,f.omit 
from tb_d_prapp_break a 
left outer join tb_m_item b on b.kode_item=a.kode_item 
left outer join tb_m_prapp c on c.kode_prapp=a.kode_prapp 
LEFT OUTER JOIN tb_d_preorder e on e.kode_preorder=a.kode_preorder and e.id_preorder=a.id_preorder and e.entitas=a.entitas 
 LEFT OUTER JOIN (SELECT a.kode_prapp,a.id_prapp,a.entitas,SUM(IFNULL(a.qty_fdo,0)) AS qty_fdo,   
 b.bulan_po AS bulan_fdo    
 FROM tb_d_prapp_fdo a   
 LEFT OUTER JOIN tb_m_fdo b ON b.kode_fdo=a.kode_fdo   
 GROUP BY a.kode_prapp,a.id_prapp,a.entitas) d  
 ON d.kode_prapp=a.kode_prapp AND d.id_prapp=a.id_prapp AND d.entitas=a.entitas AND d.bulan_fdo=e.bulan_po 
LEFT OUTER JOIN tb_d_prapp f ON f.kode_prapp=a.kode_prapp AND f.id_prapp=a.id_prapp 
 where a.kode_prapp = :kode_prapp and a.id_prapp = :id_prapp AND f.omit="N"`;
  const quDialog2AddTovtViewStok = `SELECT c.no_prapp,a.*,b.no_item,b.nama_item,b.tebal,udf_berat_item(a.kode_item,-1) AS berat, 
IFNULL(d.qty_fdo,0) AS sisa_fdo ,e.tgl_app,g.no_pp,ifnull(h.bulan_po,"") as bulan_po, 
 cast( 
 case ifnull(h.bulan_po,"") 
   when 1 then "Januari" 
   when 2 then "Februari"   
   when 3 then "Maret" 
   when 4 then "April" 
   when 5 then "Mei" 
   when 6 then "Juni" 
   when 7 then "Juli" 
   when 8 then "Agustus" 
   when 9 then "September" 
   when 10 then "Oktober" 
   when 11 then "November" 
   when 12 then "Desember"  
 else "" 
 end as char(10) 
 ) nama_bulan, j.omit 
FROM tb_d_prapp_break a 
LEFT OUTER JOIN tb_d_pp f ON f.kode_prapp=a.kode_prapp AND f.id_prapp=a.id_prapp 
LEFT OUTER JOIN tb_m_pp g ON g.kode_pp=f.kode_pp 
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item 
LEFT JOIN tb_m_prapp c ON c.kode_prapp=a.kode_prapp 
LEFT JOIN ( 
  SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
  FROM tb_d_prapp_fdo 
  GROUP BY kode_prapp,id_prapp,entitas 
  ) d ON d.kode_prapp=a.kode_prapp AND d.id_prapp=a.id_prapp AND d.entitas=a.entitas 
LEFT JOIN tb_d_prapp e ON e.kode_prapp=a.kode_prapp AND e.id_prapp=a.id_prapp 
LEFT OUTER JOIN tb_d_preorder h on h.kode_preorder=a.kode_preorder and h.id_preorder=a.id_preorder and h.entitas=a.entitas 
LEFT OUTER JOIN tb_d_prapp j ON j.kode_prapp=a.kode_prapp AND j.id_prapp=a.id_prapp 
WHERE j.omit="N" and ((e.app="N" OR e.ambil_stok="Y") OR (e.tgl_app IS NOT NULL AND g.no_pp IS NULL)) AND  b.no_item= :no_item `;
  const quDialog3CheckAutoFDO = `select * from tb_m_fdo_auto where tipe_export= :tipe_export and no_kontrak = :no_kontrak`;
  const cekGudang = `SELECT * FROM tb_m_gudang WHERE nama_gudang = :nama_gudang AND aktif="Y"`;
  const cekSupp = `SELECT b.nama_relasi,a.kode_relasi FROM tb_m_supp a LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi= a.kode_relasi WHERE a.kode_supp = :kode_supp`;
  const cekItem = `SELECT * FROM tb_m_item WHERE kode_item = :kode_item`;
  const setingSAC = `
        SELECT m.*, 
            #================= Sales Order ====================
            a.no_cust, b.nama_relasi, a.harga_def,
            a.diskon_def, a.kode_pajak,
            CONCAT(IFNULL(a.alamat_kirim1,''),IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
                    IFNULL(a.alamat_kirim2,''),IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
                    UPPER(IFNULL(a.kota_kirim,'')),IF(IFNULL(a.kota_kirim,'')='','',CHAR(13)),
                    UPPER(IFNULL(a.propinsi_kirim,'')),IF(IFNULL(a.propinsi_kirim,'')='','',CHAR(13)),
                    UPPER(IFNULL(a.negara_kirim,''))
            ) AS alamat_kirim,
            a.aktif, a.tipe, a.kelas, 
            a.kode_relasi, a.kode_akun_piutang, a.kode_pajak,  
            a.kode_termin,c.nama_termin, c.hari, c.persen, c.tempo, c.cod,
            a.kode_mu, d.kurs, d.kurs_pajak, a.beban_dikirim, a.beban_diambil, 
            e.kode_akun_pajakjual, e.nilai AS nilai_pajak, 
            f.kode_sales,f.nama_sales,
            k.nama_kirim, k.kirim1, k.kirim2, k.kirim3, k.kirim4, k.biaya
      FROM tb_setting_ac m
      LEFT JOIN tb_m_cust a ON a.kode_cust=m.fdo_kode_cust       
      LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
      LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
      LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
      LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
      LEFT JOIN tb_m_area ar ON ar.kode_area=a.kode_area
      LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales 
      LEFT JOIN tb_m_areakirim k ON k.kode_kirim=m.fdo_kode_kirim  

      WHERE m.kodecabang = :kodecabang
      ORDER BY m.kodecabang
      LIMIT 1
    `;
  const quPRAPPFDO = `INSERT INTO tb_d_prapp_fdo (kode_prapp,id_prapp,entitas,kode_fdo,id_fdo,kode_item,qty_fdo) VALUES (?,?,?,?,?,?,?)`;
  const quDPraPP = `update tb_d_prapp set app= ?, ambil_stok= ? where kode_prapp= ? and id_prapp = ? `;
  const quFdoAutoDel = `delete from tb_m_fdo_auto where tipe_export= :tipe_export and no_kontrak=:no_kontrak`;
  const quFDOAuto = `INSERT INTO tb_m_fdo_auto ( no_kontrak,id_auto,entitas,kode_item,no_item,nama_item,tebal,berat, berat_acc,qty_prapp,qty_fdo,kode_supp,kode_gudang,nama_gudang, no_prapp,harga_mu,jumlah_mu,satuan,kode_mu,kurs,kurs_pajak, diskon,diskon_mu,potongan_mu,reff_dokumen,kode_lpb,id_lpb, kode_prapp,id_prapp,sisa_fdo,export_ho,export_cabang,kode_fdo,tipe_export) VALUES (?,?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?,?, ?,?,?,?,?,?, ?,?,?, ?)`;
  return {
    select,
    selectCustomer,
    selectCustomerSupp,
    quMSOSingle,
    quDSOSingle,
    selectSalesman,
    selectListGudang,
    selectListEntitas,
    selectListSupplier,
    selectListGudangTemplate,
    selectSettingAcSoFDO,
    selectSettingAcPoFDO,
    quBarangKontrak,
    quBarangNonKontrak,
    quBarangAntarCabang,
    quHargaPembelian,
    quStokPraPP,
    quPOGroup,
    quStokHO,
    quCheckAutoFDO,
    quDialog1AddTovtView,
    quDialog1AddTovtViewStok,
    quDialog2AddTovtViewStok,
    quDialog3CheckAutoFDO,
    cekGudang,
    cekSupp,
    cekItem,
    setingSAC,
    quPRAPPFDO,
    quDPraPP,
    quFdoAutoDel,
    quFDOAuto,
  };
};

const ListFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const relasi = params.param4.split(';');
  const whrRelasi = relasi.map((re) => `(b.kode_cust = "${re}")`).join(' OR ');
  const supplier = params.param5.split(';');
  const whrSupplier = supplier.map((sup) => `(e.kode_supp = "${sup}")`).join(' OR ');
  let conditions = [];
  selectSql = `${quFDO().select} WHERE `;

  if (params.param1 !== 'all') {
    conditions.push(`no_fdo like "${params.param1}%"`);
  }

  if (params.param2 !== 'all') {
    conditions.push(`tgl_fdo between "${params.param2}"`);

    if (params.param3 !== 'all') {
      conditions.push(`"${params.param3} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }

  if (params.param4 !== 'all') {
    conditions.push(`(${whrRelasi})`);
  }

  if (params.param5 !== 'all') {
    conditions.push(`${whrSupplier}`);
  }

  if (params.param6 !== 'all') {
    conditions.push(`no_reff like "${params.param6}%"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`reff_dokumen like "${params.param6}%"`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`a.approval = '${params.param8}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};

const CustomerSuppFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(params.param1 === 'customer' ? quFDO().selectCustomer : quFDO().selectCustomerSupp);
};

const quMSOFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quMSOSingle, { replacements: { kode_fdo: params.param1 } });
};
const quDSOFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quDSOSingle, { replacements: { kode_fdo: params.param1 } });
};

const SalesmanFDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectSalesman);
};

const ListGudangFDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectListGudang);
};

const ListEntitasFDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectListEntitas);
};

const ListSupplierFDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectListSupplier);
};

const ListGudangTemplateFDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectListGudangTemplate);
};

const SettingAcSoFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectSettingAcSoFDO, { replacements: { kodeEntitas: params.param1 } });
};
const SettingAcPoFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().selectSettingAcPoFDO, { replacements: { kodecabang: params.param1 } });
};
const DaftarBarangKontrak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quBarangKontrak, { replacements: { kode_supp: params.param1, kode_cust: params.param2 } });
};
const DaftarBarangNonKontrak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quBarangNonKontrak, { replacements: { kode_cust: params.param1 } });
};
const DaftarBarangAntarCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quBarangAntarCabang, { replacements: { kode_cust: params.param1 } });
};

const ListDaftarHargaPembelian = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quHargaPembelian, {
    replacements: { kode_cust: params.param2, kode_item: params.param1 },
  });
};

const quStokPraPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quStokPraPP + ' a.kode_prapp IS NOT NULL');
};
const quPOGroup = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quPOGroup);
};
const quStokPO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(
    quFDO().quStokPraPP +
      `((a.kode_prapp IS NULL) OR (a.sisa_kontrak > 0 AND a.sum_qty_fdo+1>=(a.sum_qty_acc-a.sum_qty_ho) ))  OR (a.sisa_kontrak > 0 AND a.batal="Y") ORDER BY a.tgl_lpb ASC`,
  );
};
const quStokHO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quStokHO);
};
const quCheckAutoFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(quFDO().quCheckAutoFDO, {
    replacements: { no_kontrak: params.param2 },
  });
};
const CheckDialogFDOAuto = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let quList;
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (params.param1 === 'Dialog1AddTovtView') {
    quList = quFDO().quDialog1AddTovtView;
    return dbEnt.query(quList, {
      replacements: {
        kode_lpb: params.param2,
        kode_item: params.param3,
      },
    });
  } else if (params.param1 === 'Dialog1AddTovtViewStok') {
    quList = quFDO().quDialog1AddTovtViewStok;
    return dbEnt.query(quList, {
      replacements: {
        kode_prapp: params.param2,
        id_prapp: params.param3,
      },
    });
  } else if (params.param1 === 'Dialog2AddTovtViewStok') {
    quList = quFDO().quDialog2AddTovtViewStok;
    if (params.param3 !== 'all') {
      quList += `AND EXISTS(   
                SELECT kode_sp FROM tb_d_prapp_alokasi 
                WHERE kode_prapp=a.kode_prapp AND id_prapp=a.id_prapp AND 
                      entitas=a.entitas AND kode_preorder=a.kode_preorder AND  
                      kode_item=a.kode_item AND kode_sp="${params.param3}")`;
    }
    return dbEnt.query(quList, {
      replacements: {
        no_item: params.param2,
      },
    });
  } else if (params.param1 === 'Dialog3CheckAutoFDO') {
    quList = quFDO().quDialog3CheckAutoFDO;
    return dbEnt.query(quList, {
      replacements: {
        no_kontrak: params.param2,
        tipe_export: params.param3,
      },
    });
  }
};

const GudangFdo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(quFDO().cekGudang, {
    replacements: { nama_gudang: params.param1 },
  });
};
const SuppFdo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(quFDO().cekSupp, {
    replacements: { kode_supp: params.param1 },
  });
};
const ItemFdo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(quFDO().cekItem, {
    replacements: { kode_item: params.param1 },
  });
};

const generateDariPP = async (dbEntPusat, dbEntCabang, transactionPusat, transactionCabang, body) => {
  try {
    const [uCodeFDOPusat] = await getSp_GenerateUcode(body.entitasPusat, 'FDO');
    const [uCodeSOPusat] = await getSp_GenerateUcode(body.entitasPusat, 'SO');
    const [uCodeDOPusat] = await getSp_GenerateUcode(body.entitasPusat, 'DO');
    const [uCodeSJPusat] = await getSp_GenerateUcode(body.entitasPusat, 'SJ');
    const [uCodeFJPusat] = await getSp_GenerateUcode(body.entitasPusat, 'FJ');
    const [uCodePPCabang] = await getSp_GenerateUcode(body.entitasCabang, 'PP');
    const [uCodeSPCabang] = await getSp_GenerateUcode(body.entitasCabang, 'SP');
    const [uCodePBCabang] = await getSp_GenerateUcode(body.entitasCabang, 'PB');
    const [uCodeFBCabang] = await getSp_GenerateUcode(body.entitasCabang, 'FB');
    // PUSAT
    await saveMasterDetailFDO(dbEntPusat, transactionPusat, body.pusat.FDO, uCodeFDOPusat[0]['@pUcode']);
    const valuePraPPFDO = [
      body.pusat.PraPpFdo.kode_prapp,
      body.pusat.PraPpFdo.id_prapp,
      body.pusat.PraPpFdo.entitas,
      uCodeFDOPusat[0]['@pUcode'],
      body.pusat.PraPpFdo.id_fdo,
      body.pusat.PraPpFdo.kode_item,
      body.pusat.PraPpFdo.qty_fdo,
    ];
    await dbEntPusat.query(quFDO().quPRAPPFDO, {
      replacements: valuePraPPFDO,
      transaction: transactionPusat,
    });
    const fieldDPraPP = [
      body.pusat.PraPp.app,
      body.pusat.PraPp.ambil_stok,
      body.pusat.PraPp.kode_prapp,
      body.pusat.PraPp.id_prapp,
    ];
    await dbEntPusat.query(quFDO().quDPraPP, {
      replacements: fieldDPraPP,
      transaction: transactionPusat,
    });
    await SalesOrder(dbEntPusat, transactionPusat, body.pusat.SO, uCodeSOPusat[0]['@pUcode']);
    await SuratPerintahMuat(dbEntPusat, transactionPusat, body.pusat.SPM, uCodeDOPusat[0]['@pUcode']);
    await SuratJalan(dbEntPusat, transactionPusat, body.pusat.SJ, uCodeSJPusat[0]['@pUcode']);
    await FakturPenjualan(dbEntPusat, transactionPusat, body.pusat.FJ, uCodeFJPusat[0]['@pUcode']);
    // CABANG
    await PermintaanPembelian(dbEntCabang, transactionCabang, body.cabang.SO, uCodePPCabang[0]['@pUcode']);
    await PurchaseOrder(dbEntCabang, transactionCabang, body.cabang.SO, uCodeSPCabang[0]['@pUcode']);
    await PenerimaanBarang(dbEntCabang, transactionCabang, body.cabang.SO, uCodePBCabang[0]['@pUcode']);
    await FakturPembelian(dbEntCabang, transactionCabang, body.cabang.SO, uCodeFBCabang[0]['@pUcode']);
    if (body.setApproval) {
      await setApproval(dbEntCabang, transactionCabang, body.setApproval, `80` + moment().format('YYYYMMDDHHmmss'));
    }

    return {
      pUcodePusat: {
        FormDeveliryOrder: uCodeFDOPusat[0]['@pUcode'],
        SalesOrder: uCodeSOPusat[0]['@pUcode'],
        SuratPerintahMuat: uCodeDOPusat[0]['@pUcode'],
        SuratJalan: uCodeSJPusat[0]['@pUcode'],
        FakturPenjualan: uCodeFJPusat[0]['@pUcode'],
      },
      pUcodeCabang: {
        PermintaanPembelian: uCodePPCabang[0]['@pUcode'],
        PurchaseOrder: uCodeSPCabang[0]['@pUcode'],
        PenerimaanBarang: uCodePBCabang[0]['@pUcode'],
        FakturPembelian: uCodeFBCabang[0]['@pUcode'],
      },
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const SimpanFDOAuto = async (body, dbEnt, transaction) => {
  try {
    for (const element of body.data) {
      await dbEnt.query(quFDO().quFdoAutoDel, {
        replacements: { tipe_export: element.Delete, no_kontrak: element.FdoAuto.no_kontrak },
        transaction,
      });
      const FDOAutoValue = [
        element.FdoAuto.no_kontrak,
        element.FdoAuto.id_auto,
        element.FdoAuto.entitas,
        element.FdoAuto.kode_item,
        element.FdoAuto.no_item,
        element.FdoAuto.nama_item,
        element.FdoAuto.tebal,
        element.FdoAuto.berat,
        element.FdoAuto.berat_acc,
        element.FdoAuto.qty_prapp,
        element.FdoAuto.qty_fdo,
        element.FdoAuto.kode_supp,
        element.FdoAuto.kode_gudang,
        element.FdoAuto.nama_gudang,
        element.FdoAuto.no_prapp,
        element.FdoAuto.harga_mu,
        element.FdoAuto.jumlah_mu,
        element.FdoAuto.satuan,
        element.FdoAuto.kode_mu,
        element.FdoAuto.kurs,
        element.FdoAuto.kurs_pajak,
        element.FdoAuto.diskon,
        element.FdoAuto.diskon_mu,
        element.FdoAuto.potongan_mu,
        element.FdoAuto.reff_dokumen,
        element.FdoAuto.kode_lpb,
        element.FdoAuto.id_lpb,
        element.FdoAuto.kode_prapp,
        element.FdoAuto.id_prapp,
        element.FdoAuto.sisa_fdo,
        element.FdoAuto.export_ho,
        element.FdoAuto.export_cabang,
        element.FdoAuto.kode_fdo,
        element.FdoAuto.tipe_export,
      ];
      console.log('FDOAutoValue', FDOAutoValue);
      await dbEnt.query(quFDO().quFDOAuto, {
        replacements: FDOAutoValue,
        transaction,
      });
    }
    throw new Error('Data FDO Auto Berhasil Disimpan');
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const StokKontrakFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Tanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:ptgl,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const KodeItem = `SET @kode_item   = :kdItem;`;
  const KodeGudang = `SET @kode_gudang = :kdGudang; `;
  const NoKontrak = `SET @no_kontrak  = :noKontrak;`;
  let conditions = [];
  selectSql = `
SELECT
  IFNULL(SUM(qty_sisa), 0) AS stok 
FROM
  (
    SELECT
      MAX(tgl_lpb) AS tanggal,
      no_reff AS no_kontrak,
      nama_item AS diskripsi,
      kode_item,
      SUM(qty_masuk) AS qty_masuk,
      SUM(qty_keluar) AS qty_keluar,
      SUM(qty_sisa) AS qty_sisa,
      DATEDIFF(@tanggal, MAX(tgl_lpb)) AS umur_beli 
    FROM
      (#=====================================================================
# LPB IN Pusat
        SELECT
          no_reff,
          nama_item,
          kode_item,
          MAX(tgl_lpb) AS tgl_lpb,
          SUM(IFNULL(qty_masuk, 0)) AS qty_masuk,
          0 AS qty_keluar,
          SUM(IFNULL(qty_sisa, 0)) AS qty_sisa 
        FROM
          (
            SELECT DISTINCT
              a.no_lpb,
              a.no_reff,
              i.nama_item,
              b.kode_item,
              a.tgl_lpb,
              IFNULL(b.qty_std, 0) AS qty_masuk,
              0 AS qty_keluar,
              IFNULL(b.qty_std, 0) AS qty_sisa 
            FROM
              tb_m_lpb a
              LEFT JOIN tb_d_lpb b ON b.kode_lpb = a.kode_lpb
              LEFT JOIN tb_d_fdo c ON c.kode_lpb = b.kode_lpb 
              AND c.id_lpb = b.id_lpb
              LEFT JOIN tb_m_fdo f ON f.kode_fdo = c.kode_fdo
              LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
              LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
            WHERE
              a.kontrak = 'Y' 
              AND ((f.transaksi = 'K' AND c.kode_fdo IS NOT NULL) OR a.fdo = 'P') 
              AND a.tgl_lpb <= @tanggal 
              AND b.kode_item = @kode_item 
          AND a.kode_gudang = @kode_gudang) a 
        GROUP BY
          no_reff,
          kode_item UNION ALL# SJ OUT Pusat
        SELECT
          c.reff_dokumen AS no_reff,
          i.nama_item,
          b.kode_item,
          NULL AS tgl_lpb,
          0 AS qty_masuk,
          SUM(IFNULL(b.qty_std, 0)) AS qty_keluar,
          SUM(IFNULL(b.qty_std, 0)) *- 1 AS qty_sisa 
        FROM
          tb_m_sj a
          LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj
          LEFT JOIN tb_m_fdo c ON c.no_fdo = a.fdo
          LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
          LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
          IFNULL(a.fdo, '') <> '' 
          AND c.transaksi = 'K' 
          AND a.tgl_sj <= @tanggal 
          AND b.kode_item = @kode_item 
          AND a.kode_gudang = @kode_gudang 
        GROUP BY
          c.reff_dokumen,
          b.kode_item UNION ALL# SJ OUT Pusat MANUAL
        SELECT
          a.no_kontrak AS no_reff,
          i.nama_item,
          a.kode_item,
          NULL AS tgl_lpb,
          0 AS qty_masuk,
          SUM(IFNULL(a.qty_std, 0)) AS qty_keluar,
          SUM(IFNULL(a.qty_std, 0)) *- 1 AS qty_sisa 
        FROM
          tb_d_sj a
          LEFT JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
          LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
          LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
        WHERE
          IFNULL(a.no_kontrak, '') <> '' 
          AND b.tgl_sj <= @tanggal 
          AND a.kode_item = @kode_item 
          AND b.kode_gudang = @kode_gudang 
        GROUP BY
          a.no_kontrak,
          a.kode_item UNION ALL# MPB OUT Pusat
        SELECT
          a.no_reff,
          i.nama_item,
          d.kode_item,
          NULL AS tgl_lpb,
          0 AS qty_masuk,
          SUM(IFNULL(d.qty_std, 0)) AS qty_keluar,
          SUM(IFNULL(d.qty_std, 0)) *- 1 AS qty_sisa 
        FROM
          tb_d_mpb d
          LEFT JOIN tb_m_mpb b ON b.kode_mpb = d.kode_mpb
          LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
          LEFT JOIN tb_m_lpb a ON a.kode_lpb = d.kode_lpb
          LEFT JOIN tb_d_fdo c ON c.kode_lpb = d.kode_lpb 
          AND c.id_lpb = d.id_lpb
          LEFT JOIN tb_m_fdo f ON f.kode_fdo = c.kode_fdo
          LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
        WHERE
          a.kontrak = 'Y' 
          AND ((f.transaksi = 'K' AND c.kode_fdo IS NOT NULL) OR a.fdo = 'P') 
          AND b.tgl_mpb <= @tanggal 
          AND d.kode_item = @kode_item 
          AND b.kode_gudang = @kode_gudang 
        GROUP BY
          a.no_reff,
          d.kode_item UNION ALL# TTB IN Pusat
        SELECT
          e.reff_dokumen AS no_reff,
          i.nama_item,
          b.kode_item,
          NULL AS tgl_lpb,
          SUM(IFNULL(b.qty_std, 0)) AS qty_masuk,
          0 AS qty_keluar,
          SUM(IFNULL(b.qty_std, 0)) AS qty_sisa 
        FROM
          tb_m_ttb a
          LEFT JOIN tb_d_ttb b ON b.kode_ttb = a.kode_ttb
          LEFT JOIN tb_d_sj c ON c.kode_sj = b.kode_sj 
          AND c.id_sj = b.id_sj
          LEFT JOIN tb_m_sj d ON d.kode_sj = c.kode_sj
          LEFT JOIN tb_m_fdo e ON e.no_fdo = d.fdo
          LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
          LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
          IFNULL(d.fdo, '') <> '' 
          AND e.transaksi = 'K' 
          AND a.tgl_ttb <= @tanggal 
          AND b.kode_item = @kode_item 
          AND a.kode_gudang = @kode_gudang 
        GROUP BY
          e.reff_dokumen,
          b.kode_item UNION ALL# PS Kontrak Pusat
        SELECT
          b.no_kontrak AS no_reff,
          i.nama_item,
          b.kode_item,
          NULL AS tgl_lpb,
          SUM(IFNULL(b.qty_std, 0)) AS qty_masuk,
          0 AS qty_keluar,
          SUM(IFNULL(b.qty_std, 0)) AS qty_sisa 
        FROM
          tb_m_ps a
          LEFT JOIN tb_d_ps b ON b.kode_ps = a.kode_ps
          LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
          LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
          IFNULL(b.no_kontrak, '') <> '' 
          AND a.tgl_ps <= @tanggal 
          AND b.kode_item = @kode_item 
          AND a.kode_gudang = @kode_gudang 
        GROUP BY
          b.no_kontrak,
          b.kode_item UNION ALL# MB OUT Pusat
        SELECT
          no_reff,
          nama_item,
          kode_item,
          NULL AS tgl_lpb,
          0 AS qty_masuk,
          SUM(IFNULL(qty_keluar, 0)) AS qty_keluar,
          SUM(IFNULL(qty_sisa, 0)) AS qty_sisa 
        FROM
          (
            SELECT DISTINCT
              a.no_mb,
              b.no_kontrak AS no_reff,
              i.no_item,
              i.nama_item,
              b.kode_item,
              IFNULL(b.qty_std, 0) AS qty_keluar,
              IFNULL(b.qty_std, 0) *- 1 AS qty_sisa 
            FROM
              tb_m_mb a
              LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb
              LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
              LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
              LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak 
            WHERE
              (
                (a.kontrak = 'Y' AND a.ekspedisi = 'N') 
              OR (a.jenis_kirim = 'KL' AND a.ekspedisi = 'Y')) 
              AND (IFNULL(b.no_kontrak, '') <> '') 
              AND (IFNULL(p.fdo, '') <> '') 
              AND a.tgl_mb <= @tanggal 
              AND b.kode_item = @kode_item 
          AND a.kode_gudang = @kode_gudang) a 
        GROUP BY
          no_reff,
      kode_item) a 
    GROUP BY
      no_reff,
      nama_item 
    HAVING
      qty_sisa > 0 
    ORDER BY
  umur_beli) a 
WHERE
  no_kontrak = @no_kontrak;
   `;
  return await dbEnt
    .query(Tanggal, {
      replacements: {
        ptgl: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(KodeItem, {
        replacements: {
          kdItem: params.param2,
        },
      }),
    )
    .then(() =>
      dbEnt.query(KodeGudang, {
        replacements: {
          kdGudang: params.param3,
        },
      }),
    )
    .then(() =>
      dbEnt.query(NoKontrak, {
        replacements: {
          noKontrak: params.param4,
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};

const CekKategoriDanKelompokProduk = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT batas_bayar FROM tb_m_insentif WHERE grp_item = :grp_item AND kel_item= :kel_item AND tanggal <= :tanggal ORDER BY tanggal DESC LIMIT 1; `;
  return dbEnt.query(selectSql, {
    replacements: {
      grp_item: params.param2,
      kel_item: params.param3,
      tanggal: params.param4,
    },
  });
};
const CekKategoriDanKelompokProdukFAKTUR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Y = `SELECT * FROM 
( 
SELECT DISTINCT    m.kode_fj, m.no_fj,m.tgl_fj, m.kode_cust, r.nama_relasi,   
(IFNULL(m.netto_mu,0) - IFNULL(m.uang_muka_mu,0) - IFNULL(m.memo_mu,0) -    IFNULL(m.lunas_mu,0)) * m.kurs AS sisa,
ADDDATE(DATE(m.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,    
TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_fj)) * -1 AS umur,   
(TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(m.tgl_fj), INTERVAL t.tempo    DAY))))*-1 AS od, 
t.tempo 
FROM tb_m_fj m 
LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust 
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=m.kode_termin 
WHERE m.kode_cust=:kode_cust 
HAVING sisa > 0 AND od > 0 ) a 
ORDER BY nama_relasi, jatuh_tempo`;
  const N = `SELECT * FROM 
( SELECT b.*,i.grp,i.kustom10,   
IFNULL(     (SELECT batas_bayar FROM tb_m_insentif      
WHERE grp_item=i.grp AND kel_item=i.kustom10         
AND tanggal<=NOW()      
ORDER BY tanggal 
DESC LIMIT 1),          b.od) AS batas 
FROM 
( 
SELECT * FROM 
(
SELECT DISTINCT    m.kode_fj, m.no_fj,m.tgl_fj, m.kode_cust, r.nama_relasi,   
(IFNULL(m.netto_mu,0) - IFNULL(m.uang_muka_mu,0) - IFNULL(m.memo_mu,0) -    IFNULL(m.lunas_mu,0)) * m.kurs AS sisa,    
ADDDATE(DATE(m.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,    
TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_fj)) * -1 AS umur,   
(TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(m.tgl_fj), INTERVAL t.tempo     DAY))))*-1 AS od, 
t.tempo FROM tb_m_fj m LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust 
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=m.kode_termin ) a 
WHERE a.sisa > 0 AND a.kode_cust=:kode_cust 
ORDER BY a.nama_relasi, a.jatuh_tempo ) b 
LEFT OUTER JOIN tb_d_fj d ON d.kode_fj=b.kode_fj 
LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item 
GROUP BY kode_fj ) c 
WHERE umur > batas
;`;
  const selectSql = params.param2 === 'Y' ? Y : N;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_cust: params.param3,
    },
  });
};

const CekAlokasiFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT DISTINCT b.kode_sp
FROM tb_d_lpb a
LEFT JOIN tb_d_prapp_alokasi b ON b.kode_sp=a.kode_sp and b.id_sp=a.id_sp
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
                FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp,entitas) d 
                ON d.kode_prapp=b.kode_prapp AND d.id_prapp=b.id_prapp AND b.entitas=b.entitas

WHERE b.kode_sp IS NOT NULL
  AND a.kode_lpb=:kode_lpb AND a.id_lpb=:id_lpb AND d.qty_fdo<=0`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_lpb: params.param1,
      id_lpb: params.param2,
    },
  });
};

const UpdateCustomerOver75 = (body, dbEnt, t) => {
  try {
    const quCustomer = `update tb_m_cust set aktif="N" where kode_cust= ? and kelas<>"H"`;
    const values = [body.kode_cust];
    dbEnt.query(quCustomer, { replacements: values, transaction: t });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const MasterFdo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
        select * from tb_m_fdo where kode_fdo = :kode_fdo
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_fdo: params.param1,
    },
  });
};
module.exports = {
  ListFDO,
  CustomerSuppFDO,
  quMSOFDO,
  quDSOFDO,
  SalesmanFDO,
  ListGudangFDO,
  ListEntitasFDO,
  ListSupplierFDO,
  ListGudangTemplateFDO,
  SettingAcSoFDO,
  SettingAcPoFDO,
  DaftarBarangKontrak,
  DaftarBarangNonKontrak,
  DaftarBarangAntarCabang,
  ListDaftarHargaPembelian,
  quStokPraPP,
  quPOGroup,
  quStokPO,
  quStokHO,
  quCheckAutoFDO,
  CheckDialogFDOAuto,
  GudangFdo,
  SuppFdo,
  ItemFdo,
  generateDariPP,
  SimpanFDOAuto,
  StokKontrakFDO,
  CekKategoriDanKelompokProduk,
  CekKategoriDanKelompokProdukFAKTUR,
  CekAlokasiFDO,
  UpdateCustomerOver75,
  MasterFdo,
};
