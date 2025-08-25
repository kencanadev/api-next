const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../global');
const quTask = async (ent, params) => {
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
-- reminder LPB
SELECT kode_lpb AS kode_dokumen,
       1 AS id, 'Penerimaan Barang' AS dokumen, 
       b.no_supp AS kode, c.nama_relasi,
       no_lpb AS no_dokumen, tgl_lpb AS tanggal,
       status AS status_app,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_lpb)) * -1 AS od,
       a.netto_rp,
       null as proses
FROM tb_m_lpb a
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
WHERE STATUS<>'Faktur'
)
) a
ORDER BY id,tanggal,no_dokumen
;
   `;
  return dbEnt.query(selectSql);
};

const quHutang = async (ent, params, settings) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        -- Reminder Hutang
SELECT 
       mv.carabayar, IFNULL(mv.no_vch,'')AS no_vch, 
       CAST(IFNULL(DATE_FORMAT(mv.tgl_vch,"%Y-%m-%d"),'') AS DATE) AS tgl_vch, 
       IFNULL(mv.jenis,'') AS jenis, IFNULL(mv.jenis_pkp,'')AS jenis_pkp, IFNULL(mv.kode_vch,'')AS kode_vch, 
       gd.nama_gudang, mv.userid AS user_buat, mv.approval AS status_approval, 
       mv.user_app, l.no_reff AS no_sj, 
       lm.no_faktur AS no_invoice, lm.no_pajak AS no_fp, l.no_lpb, 
       a.kode_supp, c.no_supp,r.nama_relasi,c.kelas,
       a.kode_fb, a.no_fb, a.tgl_fb, 
       ADDDATE(DATE(IFNULL(a.tgl_trxfb,a.tgl_fb)), INTERVAL t.tempo DAY) AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fb)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1
       AS od,
       (IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) AS sisa,
       mv.no_vch AS voucher, 
       IFNULL(mv.lunas,0) AS lunas,
       IFNULL(a.netto_mu,0)-IFNULL(mv.lunas,0) AS otd,
       a.nota, lm.filesj, lm.filefaktur, lm.filepajak,
	  IF(IFNULL(lm.filesj,'')='','N','Y') AS tombol1,  
	  IF(IFNULL(lm.filefaktur,'')='','N','Y') AS tombol2,  
	  IF(IFNULL(lm.filepajak,'')='','N','Y') AS tombol3        
FROM tb_m_fb a
LEFT JOIN tb_m_lpb l ON l.kode_lpb = a.kode_lpb
LEFT JOIN tb_m_gudang gd ON gd.kode_gudang = l.kode_gudang
LEFT JOIN tb_m_lpb_monitor lm ON lm.kode_lpb=l.kode_lpb
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_supp c ON c.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN 
 (SELECT b.carabayar, b.tgl_vch, b.jenis, b.jenis_pkp, b.kode_vch, b.userid, b.approval, b.user_app, 
         a.kode_fb, SUM(a.jumlah_mu) AS lunas, max(b.no_vch) AS no_vch 
  FROM tb_d_vch a
  LEFT JOIN tb_m_vch b ON b.kode_vch=a.kode_vch
  WHERE b.jenis<>"B"
  GROUP BY a.kode_fb) mv ON mv.kode_fb=a.kode_fb
WHERE
   `;
  if (params.param9 == 0) {
    conditions.push(
      `((IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) >= 0) AND (((TIMESTAMPDIFF(DAY,DATE(NOW()), (ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1)+  ${settings.hari_hutang} > 0)`,
    );
  } else if (params.param9 == 1) {
    conditions.push(
      `((IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) > 0)  AND 
             (((TIMESTAMPDIFF(DAY,DATE(NOW()),
              (ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1)+ ${settings.hari_hutang} > 0)`,
    );
  } else if (params.param9 == 2) {
    conditions.push(
      `((IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) = 0)  AND (((TIMESTAMPDIFF(DAY,DATE(NOW()), (ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1)+ ${settings.hari_hutang} > 0)`,
    );
  }
  if (params.param2 !== 'all') {
    conditions.push(`a.tgl_fb between "${params.param2}"`);
    if (params.param3 !== 'all') {
      conditions.push(`"${params.param3} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-DD-MM')} 23:59:59"`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`r.nama_relasi like "${params.param4}%"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`a.no_fb  like "${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`mv.no_vch  like "${params.param6}%"`);
  }
  if (params.param7 == 0) {
    conditions.push(`IFNULL(mv.no_vch,"") like "%"`);
  } else if (params.param7 == 1) {
    conditions.push(`IFNULL(mv.no_vch,"") = ""`);
  } else if (params.param7 == 2) {
    conditions.push(`IFNULL(mv.no_vch,"") <> ""`);
  }
  if (params.param8 == 0) {
    conditions.push(`IFNULL(mv.approval,"") like "%"`);
  } else if (params.param8 == 1) {
    conditions.push(`IFNULL(mv.approval,"") = "N"`);
  } else if (params.param8 == 2) {
    conditions.push(`IFNULL(mv.approval,"") = "Y"`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY c.no_supp,r.nama_relasi,(TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fb)) * -1) DESC,no_fb`;
  return dbEnt.query(selectSql);
};
const quWarkat = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        -- Reminder Warkat
SELECT a.kode_dokumen, 
       IF(a.dokumen="BK","BK","PHU") AS jns,
       IFNULL(c.no_cust,d.no_supp) AS no_relasi,
       IFNULL(IFNULL(r.nama_relasi,re.nama_relasi),a.kepada) AS nama_relasi,
       a.no_dokumen, a.tgl_dokumen, a.no_warkat, a.tgl_valuta,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1
       AS od,
       ABS(a.jumlah_mu) AS sisa   
FROM tb_m_keuangan a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_supp d ON d.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_relasi re ON re.kode_relasi=d.kode_relasi
WHERE
  ((a.dokumen="BB") OR (a.dokumen="BK")) AND
  (a.kosong="B" OR a.kosong="W" OR
  (a.kosong="0" AND TRIM(IFNULL(a.no_warkat,''))<>''))
  AND    
  ((TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1)+ :hari > 0)  
;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      hari: params.hari_warkat,
    },
  });
};

const quAR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
     SELECT
       a.kode_cust,s.no_cust,r.nama_relasi AS nama_cust,a.no_fj,a.tgl_fj,
       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,
       SUM(a.kurang) AS sisa_piutang,
       sl.no_sales,sl.nama_sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS wilayah,
       t.tempo,t.nama_termin
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj,

#  IF(DATEDIFF(:akhir,a.tgl_fJ)>=0,
#  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
#  (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
#  IFNULL(a.lunas_mu,0), 0))))
#  , 0)
#  AS kurang
  
  IF(DATEDIFF(:akhir,a.tgl_fJ)>=0,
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
WHERE (a.bd<>"Y") AND (a.tgl_fj <= :akhir) AND (LOWER(s.tipe)<>"grup")
  AND (TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1)>= :hari
  AND ((TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1)>=0
HAVING (kurang>0) 
) AS a
LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT OUTER JOIN tb_m_area sa ON sa.kode_area=s.kode_area
GROUP BY a.no_fj
HAVING (sisa_piutang>0) LIMIT 10
   
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      akhir: params.param2 + ' 23:59:59',
      hari: params.param3,
    },
  });
};
const quAP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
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
ORDER BY s.no_supp,p.tgl_sj,m.no_fb LIMIT 10

   
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      akhir: params.param2 + ' 23:59:59',
    },
  });
};
const SimpanVoucher = async (body, dbEnt, t) => {
  try {
    const quMaster = `INSERT INTO tb_m_vch (kode_vch, no_vch, tgl_vch, tgl_bayar, kode_supp, jenis, carabayar, jumlah_mu, catatan, cetak, cetid, userid, tgl_update, approval,kodecabang,jenis_pkp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDetail = `INSERT INTO tb_d_vch (kode_vch, id_vch, kode_fb, jumlah_mu, keterangan) VALUES (?, ?, ?, ?, ?)`;
    const [uCodeVoucher] = await getSp_GenerateUcode(body.entitas, 'VC');
    const valuesMaster = [
      uCodeVoucher[0]['@pUcode'],
      body.no_vch,
      body.tgl_vch,
      body.tgl_bayar,
      body.kode_supp,
      body.jenis,
      body.carabayar,
      body.jumlah_mu,
      body.catatan,
      body.cetak,
      body.cetid,
      body.userid,
      body.tgl_update,
      body.approval,
      body.kodecabang,
      body.jenis_pkp,
    ];
    await dbEnt.query(quMaster, {
      replacements: valuesMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valuesDetail = [
        uCodeVoucher[0]['@pUcode'],
        detail.id_vch,
        detail.kode_fb,
        detail.jumlah_mu,
        detail.keterangan,
      ];
      await dbEnt.query(quDetail, {
        replacements: valuesDetail,
        transaction: t,
      });
    }
    return {
      KodeVoucher: uCodeVoucher[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const MasterVCH = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select m.*,
  r.nama_relasi,
  ca.nama_cabang
from tb_m_vch m
left join tb_m_supp s on s.kode_supp=m.kode_supp
left join tb_m_relasi r on r.kode_relasi=s.kode_relasi
left join tb_cabang ca on ca.kodecabang=m.kodecabang

where kode_vch= :kode_vch
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param2,
    },
  });
};
const DetailVCH = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT d.*,
       a.no_fb, a.tgl_fb, a.netto_mu, b.no_reff AS no_sj,
       ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fb)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1
       AS od,
       (IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) AS sisanya,
       IFNULL(a.netto_mu,0)-IFNULL(mv.lunas,0) AS sisa            
FROM tb_d_vch d
LEFT JOIN tb_m_fb a ON a.kode_fb=d.kode_fb
LEFT JOIN tb_m_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN 
 (SELECT a.kode_vch, a.kode_fb, SUM(a.jumlah_mu) AS lunas 
  FROM tb_d_vch a
  LEFT JOIN tb_m_vch b ON b.kode_vch=a.kode_vch
  WHERE b.jenis<>"B"
  GROUP BY a.kode_vch, a.kode_fb) mv ON mv.kode_vch<>d.kode_vch and mv.kode_fb=a.kode_fb
where d.kode_vch= :kode_vch
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param2 === '<Voucher Pembayaran Baru>' ? null : params.param2,
    },
  });
};
const FBVoucher = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT 
       a.no_fb, a.tgl_fb, a.netto_mu, b.no_reff AS no_sj,
       ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fb)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1
       AS od,
       (IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) AS sisa,            
       IFNULL(a.netto_mu,0)-IFNULL(mv.lunas,0) AS otd            
FROM tb_m_fb a 
LEFT JOIN tb_m_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN 
 (SELECT a.kode_fb, SUM(a.jumlah_mu) AS lunas 
  FROM tb_d_vch a
  LEFT JOIN tb_m_vch b ON b.kode_vch=a.kode_vch
  WHERE b.jenis<>"B"
  GROUP BY a.kode_fb) mv ON mv.kode_fb=a.kode_fb
WHERE a.kode_fb= :kode_fb
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_fb: params.param3 === '<Voucher Pembayaran Baru>' ? null : params.param3,
    },
  });
};
const QUListVoucher = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const fbField = params.param3.split(';');
  const fbCode = fbField.map((code) => `"${code}"`).join(',');
  selectSql = `
        SELECT DISTINCT b.kodecabang,c.nama_cabang FROM tb_d_fb a 
                      LEFT OUTER JOIN tb_d_sp b ON b.kode_sp=a.kode_sp 
                      LEFT OUTER JOIN tb_cabang c ON c.kodecabang=b.kodecabang 
                      WHERE a.kode_fb in (${fbCode})
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_fb: params.param3 === '<Voucher Pembayaran Baru>' ? null : params.param3,
    },
  });
};

const updateVoucher = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_vch SET no_vch = ?, tgl_vch = ?, tgl_bayar = ?, kode_supp = ?, jenis = ?, carabayar = ?, jumlah_mu = ?, catatan = ?, cetak = ?, cetid = ?, userid = ?, tgl_update = ?, approval = ?, kodecabang = ?, jenis_pkp = ?, user_app = ? WHERE kode_vch = ?`;
    const quDetail = `INSERT INTO tb_d_vch (kode_vch, id_vch, kode_fb, jumlah_mu, keterangan) VALUES (?, ?, ?, ?, ?)`;
    const quDeleteDetail = `DELETE FROM tb_d_vch WHERE kode_vch = ? AND id_vch = ?`;

    const valuesMaster = [
      body.no_vch,
      body.tgl_vch,
      body.tgl_bayar,
      body.kode_supp,
      body.jenis,
      body.carabayar,
      body.jumlah_mu,
      body.catatan,
      body.cetak,
      body.cetid,
      body.userid,
      body.tgl_update,
      body.approval,
      body.kodecabang,
      body.jenis_pkp,
      body.user_app,
      body.kode_vch,
    ];
    await dbEnt.query(quMaster, {
      replacements: valuesMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      await dbEnt.query(quDeleteDetail, {
        replacements: [body.kode_vch, detail.id_vch],
        transaction: t,
      });
      const valuesDetail = [body.kode_vch, detail.id_vch, detail.kode_fb, detail.jumlah_mu, detail.keterangan];
      await dbEnt.query(quDetail, {
        replacements: valuesDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const quMV = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT m.*,
  IF(m.carabayar='T','Tunai',IF(m.carabayar='R','Transfer','Cek/Bilyet Giro')) AS bayar,
  c.no_supp,r.nama_relasi,k.nama_cabang
FROM tb_m_vch m
LEFT JOIN tb_m_supp c ON c.kode_supp=m.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT OUTER JOIN tb_cabang k ON k.kodecabang=m.kodecabang
WHERE m.kode_vch LIKE  :kode_vch`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param1,
    },
  });
};
const quDV = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT d.*,
       a.no_fb, a.tgl_fb, b.no_reff AS no_sj,
       ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fb)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fb), INTERVAL t.tempo DAY))))*-1
       AS od,
       (IFNULL(a.netto_mu,0) - IFNULL(a.memo_mu,0) - IFNULL(a.lunas_mu,0)) AS sisa            
FROM tb_d_vch d
LEFT JOIN tb_m_fb a ON a.kode_fb=d.kode_fb
LEFT JOIN tb_m_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
where d.kode_vch=:kode_vch`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param1,
    },
  });
};
const quItemPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT DISTINCT f.diskripsi AS nama_barang
FROM tb_d_vch d
LEFT OUTER JOIN tb_d_fb e ON e.kode_fb=d.kode_fb
LEFT OUTER JOIN tb_d_lpb f ON f.kode_lpb=e.kode_lpb
WHERE d.kode_vch = :kode_vch`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param1,
    },
  });
};
const quBankSupp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT CONCAT(c.nama_bank," ",no_rekening," ",nama_rekening) AS bank 
FROM tb_m_vch m
LEFT JOIN tb_d_supp_bank c ON c.kode_supp=m.kode_supp AND c.aktif="Y"
WHERE m.kode_vch LIKE :kode_vch AND c.pkp = :pkp `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param1,
      pkp: params.param2,
    },
  });
};
const quGudangPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT DISTINCT h.nama_gudang AS nama_gudang
FROM tb_d_vch d
LEFT OUTER JOIN tb_d_fb e ON e.kode_fb=d.kode_fb
LEFT OUTER JOIN tb_d_lpb f ON f.kode_lpb=e.kode_lpb
LEFT OUTER JOIN tb_m_lpb g ON g.kode_lpb=f.kode_lpb
LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang=g.kode_gudang
WHERE d.kode_vch = :kode_vch`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_vch: params.param1,
    },
  });
};
module.exports = {
  quTask,
  quHutang,
  quWarkat,
  quAR,
  quAP,
  SimpanVoucher,
  MasterVCH,
  DetailVCH,
  FBVoucher,
  QUListVoucher,
  updateVoucher,
  quGudangPB,
  quBankSupp,
  quItemPB,
  quMV,
  quDV,
};
