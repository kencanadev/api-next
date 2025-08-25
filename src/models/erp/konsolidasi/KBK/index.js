const { initializeBranchConnections } = require('../../../../config/orm');

const quDataKbkFBM = async (dbEnt, body) => {
  selectSql = `
        SELECT a.* FROM (
SELECT "FBM" AS tipe,
	a.kode_cust_pabrik,
	a.pabrik,
	a.kode_ba, 
	a.tgl_fbm,
	a.tgl_fbm_filter,
	a.nama_gudang, 
	a.no_ba, 
	a.no_fj,
	a.tgl_fj, 
	a.jatuh_tempo, 
	a.umur, a.nominal, IF(a.no_fj<>'',a.pelunasan,'Tanpa Faktur') AS pelunasan,
	a.sisa_nominal, a.no_rba, a.tgl_rba,
	a.kode_fbm, a.kode_entitas, a.tgl_ba_dikirim, a.pu_serah, a.no_fbm, a.pu_tanggal, a.pu_userid, pu_keterangan, a.ku_terima, a.ku_tanggal, a.ku_userid, 
        a.ku_keterangan,a.komplit, a.tgl_update, a.userid, a.ku_ket_tanggal, a.ku_ket_userid, a.pu_ket_tanggal, a.pu_ket_userid,
	a.entitas_master
 FROM (
# Data Faktur Dari FBM
SELECT 
m.kode_cust_pabrik, 
r.nama_relasi AS pabrik,
m.kode_fbm AS kode_ba, DATE_FORMAT(m.tgl_fbm,"%d-%m-%Y") AS tgl_fbm,
m.tgl_fbm AS tgl_fbm_filter,
g.nama_gudang,CONCAT(m.kode_entitas,".",m.no_fbm) AS no_ba, f.no_fj, 
TIMESTAMPDIFF (DAY, DATE (NOW()), DATE (f.tgl_fj)) * - 1 AS umur,
DATE_FORMAT(f.tgl_fj,"%d-%m-%Y") AS tgl_fj,
DATE_FORMAT((f.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,
CAST(IFNULL(f.netto_mu,f.netto_rp) AS DECIMAL(18,2)) AS nominal,
IF(IFNULL(f.lunas_mu,0)=0 AND IFNULL(f.memo_mu,0)=0,"Belum lunas",IF((IFNULL(f.netto_mu,0)-IFNULL(f.lunas_mu,0)-IFNULL(f.memo_mu,0))<=0,"Lunas semua","Lunas sebagian")) AS pelunasan,
CAST(IFNULL(f.netto_mu,f.netto_rp)-IFNULL(f.lunas_mu,0) AS DECIMAL(18,2)) AS sisa_nominal,
# DATE_FORMAT(m.tgl_fbm, "%d-%m-%Y") AS tgl_ba_dikirim,
rba.no_rpeba AS no_rba,
rba.tgl_rpeba AS tgl_rba,
k.*,
m.kode_entitas AS entitas_master
FROM tb_m_fbm m
LEFT JOIN tb_d_fbm d ON d.kode_fbm=m.kode_fbm
LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust_pabrik
LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
LEFT JOIN tb_m_fj f ON f.kode_fj=m.kode_fj
LEFT JOIN tb_m_termin t ON t.kode_termin=f.kode_termin
LEFT JOIN tb_m_rpeba rba ON rba.kode_fbm=m.kode_fbm
LEFT JOIN tb_m_kbk k ON k.kode_fbm = m.kode_fbm -- AND k.kode_entitas = @entitas
WHERE (d.qty_pabrik_split>0 OR d.qty_pabrik_real>0) -- AND f.kode_fj = 'FJ0000105444'
GROUP BY m.kode_fbm
) a

UNION ALL

# Data Faktur bukan dari FBM dan Kode Sales nya PABRIK
SELECT 
"Faktur" AS tipe,
m.kode_cust AS kode_cust_pabrik, 
r.nama_relasi AS pabrik,
NULL AS kode_ba, NULL AS tgl_fbm,
NULL AS tgl_fbm_filter,
NULL AS nama_gudang,
NULL AS no_ba, 
m.no_fj, 
DATE_FORMAT(m.tgl_fj,"%d-%m-%Y") AS tgl_fj,
DATE_FORMAT((m.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,
TIMESTAMPDIFF (DAY, DATE (NOW()), DATE (m.tgl_fj)) * - 1 AS umur,
CAST(IFNULL(m.netto_mu,m.netto_rp) AS DECIMAL(18,2)) AS nominal,
IF(IFNULL(m.lunas_mu,0)=0 AND IFNULL(m.memo_mu,0)=0,"Belum lunas",IF((IFNULL(m.netto_mu,0)-IFNULL(m.lunas_mu,0)-IFNULL(m.memo_mu,0))<=0,"Lunas semua","Lunas sebagian")) AS pelunasan,
CAST(IFNULL(m.netto_mu,m.netto_rp)-IFNULL(m.lunas_mu,0) AS DECIMAL(18,2)) AS sisa_nominal,
# DATE_FORMAT(m.tgl_fbm, "%d-%m-%Y") AS tgl_ba_dikirim,
NULL AS no_rba,
NULL AS tgl_rba,
NULL AS kode_fbm, NULL AS kode_entitas, NULL AS tgl_ba_dikirim, NULL AS pu_serah, NULL AS no_fbm, NULL AS pu_tanggal, NULL AS pu_userid, NULL AS pu_keterangan, NULL AS ku_terima, NULL AS ku_tanggal, 
NULL AS ku_userid, NULL AS ku_keterangan, NULL AS komplit, m.tgl_update, m.userid, NULL AS ku_ket_tanggal, NULL AS ku_ket_userid, NULL AS pu_ket_tanggal, NULL AS pu_ket_userid,
 :entitas AS entitas_master
FROM tb_m_fj m
LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
LEFT JOIN tb_m_termin t ON t.kode_termin=m.kode_termin
LEFT JOIN tb_m_sales s ON s.kode_sales = m.kode_penjual
WHERE IFNULL(m.fbm,'') = '' AND s.nama_sales = 'PABRIK'
GROUP BY m.kode_fj
) a
where  a.kode_ba= :kode_ba 
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      entitas: body.entitas,
      kode_ba: body.kode_ba,
    },
  });
};
const quDataKbk = async (dbEnt, body) => {
  selectSql = `
        SELECT a.* FROM ( 
SELECT "FBM" AS tipe, 
  a.kode_cust_pabrik, 
  a.pabrik, 
  a.kode_ba, 
  a.tgl_fbm, 
  a.tgl_fbm_filter, 
  a.nama_gudang, 
  a.no_ba, 
  a.no_fj, 
  a.tgl_fj, 
  a.jatuh_tempo, 
  a.umur, a.nominal, IF(a.no_fj<>'',a.pelunasan,"Tanpa Faktur") AS pelunasan, 
  a.sisa_nominal, a.no_rba, a.tgl_rba, 
  a.kode_fbm, a.kode_entitas, a.tgl_ba_dikirim, a.pu_serah, a.no_fbm, a.pu_tanggal, a.pu_userid, pu_keterangan, a.ku_terima, a.ku_tanggal, a.ku_userid, 
        a.ku_keterangan,a.komplit, a.tgl_update, a.userid, a.ku_ket_tanggal, a.ku_ket_userid, a.pu_ket_tanggal, a.pu_ket_userid, 
  a.entitas_master 
 FROM ( 
# Data Faktur Dari FBM 
SELECT  
m.kode_cust_pabrik, 
r.nama_relasi AS pabrik, 
m.kode_fbm AS kode_ba, DATE_FORMAT(m.tgl_fbm,"%d-%m-%Y") AS tgl_fbm, 
m.tgl_fbm AS tgl_fbm_filter, 
g.nama_gudang,CONCAT(m.kode_entitas,".",m.no_fbm) AS no_ba, f.no_fj, 
TIMESTAMPDIFF (DAY, DATE (NOW()), DATE (f.tgl_fj)) * - 1 AS umur, 
DATE_FORMAT(f.tgl_fj,"%d-%m-%Y") AS tgl_fj, 
DATE_FORMAT((f.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo, 
CAST(IFNULL(f.netto_mu,f.netto_rp) AS DECIMAL(18,2)) AS nominal, 
IF(IFNULL(f.lunas_mu,0)=0 AND IFNULL(f.memo_mu,0)=0,"Belum lunas",IF((IFNULL(f.netto_mu,0)-IFNULL(f.lunas_mu,0)-IFNULL(f.memo_mu,0))<=0,"Lunas semua","Lunas sebagian")) AS pelunasan, 
CAST(IFNULL(f.netto_mu,f.netto_rp)-IFNULL(f.lunas_mu,0) AS DECIMAL(18,2)) AS sisa_nominal, 
# DATE_FORMAT(m.tgl_fbm, "%d-%m-%Y") AS tgl_ba_dikirim, 
rba.no_rpeba AS no_rba,  
rba.tgl_rpeba AS tgl_rba, 
k.*, 
m.kode_entitas AS entitas_master 
FROM tb_m_fbm m 
LEFT JOIN tb_d_fbm d ON d.kode_fbm=m.kode_fbm 
LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust_pabrik 
LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang 
LEFT JOIN tb_m_fj f ON f.kode_fj=m.kode_fj 
LEFT JOIN tb_m_termin t ON t.kode_termin=f.kode_termin 
LEFT JOIN tb_m_rpeba rba ON rba.kode_fbm=m.kode_fbm  
LEFT JOIN tb_m_kbk k ON k.kode_fbm = m.kode_fbm -- AND k.kode_entitas = @entitas 
WHERE (d.qty_pabrik_split>0 OR d.qty_pabrik_real>0) 
GROUP BY m.kode_fbm 
) a  
UNION ALL 
# Data Faktur bukan dari FBM dan Kode Sales nya PABRIK 
SELECT  
"Faktur" AS tipe, 
m.kode_cust AS kode_cust_pabrik, 
r.nama_relasi AS pabrik,  
NULL AS kode_ba, NULL AS tgl_fbm,  
NULL AS tgl_fbm_filter,  
NULL AS nama_gudang,  
NULL AS no_ba, 
m.no_fj,  
DATE_FORMAT(m.tgl_fj,"%d-%m-%Y") AS tgl_fj,  
DATE_FORMAT((m.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,   
TIMESTAMPDIFF (DAY, DATE (NOW()), DATE (m.tgl_fj)) * - 1 AS umur, 
CAST(IFNULL(m.netto_mu,m.netto_rp) AS DECIMAL(18,2)) AS nominal,  
IF(IFNULL(m.lunas_mu,0)=0 AND IFNULL(m.memo_mu,0)=0,"Belum lunas",IF((IFNULL(m.netto_mu,0)-IFNULL(m.lunas_mu,0)-IFNULL(m.memo_mu,0))<=0,"Lunas semua","Lunas sebagian")) AS pelunasan, 
CAST(IFNULL(m.netto_mu,m.netto_rp)-IFNULL(m.lunas_mu,0) AS DECIMAL(18,2)) AS sisa_nominal, 
# DATE_FORMAT(m.tgl_fbm, "%d-%m-%Y") AS tgl_ba_dikirim, 
NULL AS no_rba, 
NULL AS tgl_rba, 
NULL AS kode_fbm, NULL AS kode_entitas, NULL AS tgl_ba_dikirim, NULL AS pu_serah, NULL AS no_fbm, NULL AS pu_tanggal, NULL AS pu_userid, NULL AS pu_keterangan, NULL AS ku_terima, NULL AS ku_tanggal, 
NULL AS ku_userid, NULL AS ku_keterangan, NULL AS komplit, m.tgl_update, m.userid, NULL AS ku_ket_tanggal, NULL AS ku_ket_userid, NULL AS pu_ket_tanggal, NULL AS pu_ket_userid, 
 :entitas AS entitas_master 
FROM tb_m_fj m  
LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust  
LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
LEFT JOIN tb_m_termin t ON t.kode_termin=m.kode_termin  
LEFT JOIN tb_m_sales s ON s.kode_sales = m.kode_penjual  
WHERE IFNULL(m.fbm,'') = '' AND s.nama_sales = "PABRIK" 
GROUP BY m.kode_fj 
) a 
where  a.no_fj= :no_fj   
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      entitas: body.entitas,
      no_fj: body.no_fj,
    },
  });
};

const UpdateKlaimBarangKurangKonsolidasiFBM = async (body, dbEnt, t) => {
  try {
    const quDataKbk = `INSERT INTO tb_m_kbk SET kode_fbm = ?, no_fbm = ?, kode_entitas = ?, tgl_ba_dikirim = ?, pu_serah = ?, pu_tanggal = ?, pu_userid = ?, pu_keterangan = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, ku_keterangan = ?, komplit = ?, tgl_update = ?, userid = ?, ku_ket_tanggal = ?, ku_ket_userid = ?, pu_ket_tanggal = ?, pu_ket_userid = ?, tipe = ?, no_fj_kbk = ?, tgl_fbm_kbk = ?, tgl_rba_kbk = ? ON DUPLICATE KEY UPDATE tgl_ba_dikirim = ?, pu_serah = ?, pu_tanggal = ?, pu_userid = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, pu_keterangan = ?, ku_keterangan = ?, komplit = ?, tgl_update = ?, userid = ?, ku_ket_tanggal = ?, ku_ket_userid = ?, pu_ket_tanggal = ?, pu_ket_userid = ?, tipe = ?, no_fj_kbk = ?, tgl_fbm_kbk = ?, tgl_rba_kbk = ?`;
    const valueDataKbk = [
      body.kode_ba,
      body.no_ba,
      body.entitas_master,
      body.tgl_ba_dikirim,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.pu_keterangan,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.ku_keterangan,
      body.komplit,
      body.tgl_update,
      body.userid,
      body.ku_ket_tanggal,
      body.ku_ket_userid,
      body.pu_ket_tanggal,
      body.pu_ket_userid,
      body.tipe,
      body.no_fj,
      body.tgl_fbm,
      body.tgl_rba,
      // On DUplicate Update
      body.tgl_ba_dikirim,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.pu_keterangan,
      body.ku_keterangan,
      body.komplit,
      body.tgl_update,
      body.userid,
      body.ku_ket_tanggal,
      body.ku_ket_userid,
      body.pu_ket_tanggal,
      body.pu_ket_userid,
      body.tipe,
      body.no_fj,
      body.tgl_fbm,
      body.tgl_rba,
    ];
    await dbEnt.query(quDataKbk, {
      replacements: valueDataKbk,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateKlaimBarangKurangKonsolidasi = async (body, dbEnt, t) => {
  try {
    const quDataKbk = `INSERT INTO tb_m_kbk SET kode_fbm = ?, no_fbm = ?, kode_entitas = ?, tgl_ba_dikirim = ?, pu_serah = ?, pu_tanggal = ?, pu_userid = ?, pu_keterangan = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, ku_keterangan = ?, komplit = ?, tgl_update = ?, userid = ?, ku_ket_tanggal = ?, ku_ket_userid = ?, pu_ket_tanggal = ?, pu_ket_userid = ?, tipe = ?, no_fj_kbk = ?, tgl_fbm_kbk = ?, tgl_rba_kbk = ?, no_rba_kbk = ? ON DUPLICATE KEY UPDATE no_fbm = ?, tgl_ba_dikirim = ?, pu_serah = ?, pu_tanggal = ?, pu_userid = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, pu_keterangan = ?, ku_keterangan = ?, komplit = ?, tgl_update = ?, userid = ?, ku_ket_tanggal = ?, ku_ket_userid = ?, pu_ket_tanggal = ?, pu_ket_userid = ?, tipe = ?, no_fj_kbk = ?, tgl_fbm_kbk = ?, tgl_rba_kbk = ?, no_rba_kbk = ? `;
    const valueDataKbk = [
      body.kode_ba,
      body.no_ba,
      body.entitas_master,
      body.tgl_ba_dikirim,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.pu_keterangan,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.ku_keterangan,
      body.komplit,
      body.tgl_update,
      body.userid,
      body.ku_ket_tanggal,
      body.ku_ket_userid,
      body.pu_ket_tanggal,
      body.pu_ket_userid,
      body.tipe,
      body.no_fj,
      body.tgl_fbm,
      body.tgl_rba,
      body.no_rba,
      body.no_ba,
      body.tgl_ba_dikirim,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.pu_keterangan,
      body.ku_keterangan,
      body.komplit,
      body.tgl_update,
      body.userid,
      body.ku_ket_tanggal,
      body.ku_ket_userid,
      body.pu_ket_tanggal,
      body.pu_ket_userid,
      body.tipe,
      body.no_fj,
      body.tgl_fbm,
      body.tgl_rba,
      body.no_rba,
    ];
    console.log(valueDataKbk);
    await dbEnt.query(quDataKbk, {
      replacements: valueDataKbk,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const HistoryBayarKonsolidasiKBK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
        SELECT * 
          FROM 
          ( 
          ( 
          SELECT b.no_dokumen,b.tgl_dokumen, c.nama_sales, b.no_warkat, 
                 CAST(IF((b.kosong<>"B" AND b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL, NULL, DATE(tgl_valuta)) AS DATETIME) tgl_tempo, 
                 CAST(IF((b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL,NULL, DATE(tgl_pengakuan)) AS DATETIME) tgl_real, 
                 IF(b.kosong="B","Warkat",IF(b.kosong="T","Tolak",IF(b.kosong="C","Cair", 
                   IF(TRIM(IFNULL(b.no_warkat,""))<>"","Transfer","Tunai")))) AS st, 
                 b.jumlah_mu nilai_dokumen, 
                 a.bayar_mu nilai_pelunasan, 
                 d.netto_mu, IFNULL(d.uang_Muka_mu,0)+IFNULL(d.memo_mu,0) AS muka, e.jml_bayar, e.jml_warkat, e.jml_tolak, e.jml_lunas, 
                 ROUND(IFNULL(d.netto_mu,0)-(IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0)+IFNULL(d.uang_muka_mu,0)),2) AS sisa, 
                 IF((ROUND(IFNULL(d.netto_mu,0),2)<=ROUND(IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0)+IFNULL(d.uang_muka_mu,0),2)), "Lunas","Belum Lunas") AS lunas, 
                 d.kode_cust 
          FROM tb_d_penerimaan a 
          LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen 
          LEFT JOIN tb_m_sales c ON c.kode_sales=b.kode_sales 
          LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj 
          LEFT JOIN (SELECT kode_fj, 
                       COUNT(kode_fj) AS jml_bayar, 
                       CAST(SUM(IF((b.kosong<>"B" AND b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL,0,1)) AS SIGNED) AS jml_warkat, 
                       CAST(SUM(IF(IFNULL(b.kosong,"")="T",1,0)) AS SIGNED)AS jml_tolak, 
                       SUM(IF(IFNULL(b.kosong,"")<>"T",a.bayar_mu,0)) AS jml_lunas 
                     FROM tb_d_penerimaan a 
                     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen 
                     GROUP BY kode_fj) e ON e.kode_fj=a.kode_fj 
          WHERE d.no_fj = :no_fj 
          ORDER BY b.tgl_dokumen 
          ) 
          UNION ALL 
          ( 
          SELECT a.no_mk AS no_dokumen, a.tgl_mk AS tgl_dokumen, c.nama_sales, NULL AS no_warkat, 
                 NULL tgl_tempo, 
                 NULL tgl_real, 
                 IF(LEFT(a.kode_mk,2)="MP","Memo Potongan","Memo Kredit") AS st, 
                 a.netto_mu nilai_dokumen, 
                 a.netto_mu nilai_pelunasan, 
                 d.netto_mu, IFNULL(d.uang_Muka_mu,0)+IFNULL(d.memo_mu,0) AS muka, e.jml_bayar, e.jml_warkat, e.jml_tolak, e.jml_lunas, 
                 ROUND(IFNULL(d.netto_mu,0)-(IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0)+IFNULL(d.uang_muka_mu,0)),2) AS sisa, 
                 IF((ROUND(IFNULL(d.netto_mu,0),2)<=ROUND(IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0)+IFNULL(d.uang_muka_mu,0),2) ), "Lunas","Belum Lunas") AS lunas, 
                 d.kode_cust 
          FROM tb_m_mk a 
          LEFT JOIN tb_m_sales c ON c.kode_sales=a.kode_sales 
          LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj 
          LEFT JOIN (SELECT kode_fj, 
                       COUNT(kode_fj) AS jml_bayar, 
                       CAST(SUM(IF((b.kosong<>"B" AND b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL,0,1)) AS SIGNED) AS jml_warkat, 
                       CAST(SUM(IF(IFNULL(b.kosong,"")="T",1,0)) AS SIGNED)AS jml_tolak, 
                       SUM(IF(IFNULL(b.kosong,"")<>"T",a.bayar_mu,0)) AS jml_lunas 
                     FROM tb_d_penerimaan a 
                     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen 
                     GROUP BY kode_fj) e ON e.kode_fj=a.kode_fj 
          WHERE d.no_fj = :no_fj 
          ORDER BY a.tgl_mk 
          ) 
          ) a 
          ORDER BY tgl_dokumen 
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      no_fj: params.param1,
    },
  });
};

const DetailKlaimBarangKurangKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT a.*,
       b.no_item,b.nama_item,   
       #(ifnull(tebal,0)-c.toleransi)*(ifnull(tebal,0)-c.toleransi)*
       #0.006165 * 
       #ifnull(panjang,0) as brtsat,
       #cast(
       #(ifnull(tebal,0)-c.toleransi)*(ifnull(tebal,0)-c.toleransi)*
       #0.006165 * 
       #ifnull(panjang,0)*
       #a.qty_std 
       #as decimal(18,4)) brt,      
       CASE WHEN d.produk='BESI' THEN 
         (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	  0.006165 * 
	  IFNULL(panjang,0) 
       ELSE
          b.berat + c.toleransi 
       END                
       AS brtsat,
       CASE WHEN d.produk='BESI' THEN 
	       CAST(
	       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	       0.006165 * 
	       IFNULL(panjang,0)*
	       a.qty_std 
	       AS DECIMAL(18,4))
       ELSE
               CAST(
	       (b.berat + c.toleransi) *
	       a.qty_std 
	       AS DECIMAL(18,4))
       END 
       AS brt,
       b.berat bobot, 
       IFNULL(a.qty_std,0) AS qty_old,
       IFNULL(d.produk,'') AS jenis_produk,
       b.kode_akun_persediaan, 
       CASE WHEN       
       b.nama_cetak IS NULL THEN b.nama_item
       WHEN
       b.nama_cetak ='' THEN b.nama_item
       ELSE
       b.nama_cetak
       END AS nama_cetak, IFNULL(da.qty_pabrik_acc,'') AS qty_acc
   
FROM tb_d_fbm a 
LEFT OUTER JOIN tb_m_fbm c ON c.kode_fbm=a.kode_fbm
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_d_insentif_jenis d ON d.grp=b.grp AND d.kelompok=b.kustom10
LEFT JOIN tb_d_mb bb ON bb.kode_mb=a.kode_mb AND bb.id_mb=a.id_mb
LEFT JOIN tb_d_rpeba da ON da.kode_mb=bb.kode_mb AND da.id_mb=bb.id_mb

WHERE a.kode_fbm= :kode_ba AND (a.qty_pabrik_split > 0 OR a.qty_pabrik_real > 0)
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_ba: params.param1,
    },
  });
};

const DetailKlaimBarangKurangKonsolidasiFaktur = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT 
IF(IFNULL(b.kode_fbm,'') <> '', IFNULL(b.kode_fbm,''), m.no_fj ) AS kode_fbm,
IF(IFNULL(b.id_fbm,0) <> 0, IFNULL(b.id_fbm,0), a.id_fj ) AS id_fbm,
IF(IFNULL(b.no_ba,'') <> '', IFNULL(b.no_ba,''), "" ) AS no_ba,
IF(IFNULL(b.no_barang,'') <> '', IFNULL(b.no_barang,''), i.no_item ) AS no_barang,
IF(IFNULL(b.nama_barang,'') <> '', IFNULL(b.nama_barang,''), a.diskripsi) AS nama_barang,
IF(IFNULL(b.qty_fj,0.00) <> 0.00, IFNULL(b.qty_fj,0.00), a.qty ) AS qty_fj,
IF(IFNULL(b.qty_acc,0.00) <> 0.00, IFNULL(b.qty_acc,0.00), 0.00 ) AS qty_acc,
IF(IFNULL(b.tipe,'') <> '', IFNULL(b.tipe,''), "" ) AS tipe,
IF(IFNULL(b.tgl_update,'') <> '', IFNULL(b.tgl_update,''), NOW() ) AS tgl_update,
IF(IFNULL(b.userid,'') <> '', IFNULL(b.userid,''), "" ) AS userid,
 i.no_item, a.kode_fj, a.id_fj, a.kode_item, a.diskripsi, a.satuan, a.qty FROM tb_d_fj a 
LEFT JOIN tb_m_fj m ON m.kode_fj = a.kode_fj
LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
LEFT JOIN tb_d_kbk b ON b.kode_fbm = m.no_fj AND b.nama_barang= a.diskripsi

WHERE 
  (m.no_fj = :kode_ba) 
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_ba: params.param1,
    },
  });
};
module.exports = {
  quDataKbkFBM,
  quDataKbk,
  UpdateKlaimBarangKurangKonsolidasiFBM,
  UpdateKlaimBarangKurangKonsolidasi,
  HistoryBayarKonsolidasiKBK,
  DetailKlaimBarangKurangKonsolidasi,
  DetailKlaimBarangKurangKonsolidasiFaktur,
};
