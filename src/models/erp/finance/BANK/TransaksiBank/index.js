const { initializeBranchConnections, fasdbsConnection } = require('../../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../../global');
const ListTransaksiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT a.* FROM tb_m_transaksi_bank a WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`DATE_FORMAT(tgl_transaksi,"%Y-%m-%d" ) BETWEEN "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`"${params.param2} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY no_transaksi, transaksi_bank`;
  return dbEnt.query(selectSql);
};

const quMTrxBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        select * from tb_m_transaksi_bank
where kode_transaksi = :kdTrx
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};
const quDTrxBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        select * from tb_d_transaksi_bank
where kode_transaksi = :kdTrx
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};
const quDTrxBankDetail = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        SELECT
kode_transaksi, id_transaksi,
IFNULL(jenis_pengeluaran,"") AS jenis_pengeluaran,
IFNULL(entitas,"") AS entitas,
IFNULL(nama_bank,"") AS nama_bank,
IFNULL(no_rekening,"") AS no_rekening,
IFNULL(nama_rekening,"") AS nama_rekening,
IFNULL(kode_akun,"") AS kode_akun,
IFNULL(nama_akun,"") AS nama_akun,
IFNULL(keterangan,"") AS keterangan,
IFNULL(sumber,"") AS sumber,
IFNULL(kode_dokumen_sumber,"") AS kode_dokumen_sumber,
IFNULL(no_dokumen_sumber,"") AS no_dokumen_sumber,
IFNULL(kode_vendor,"") AS kode_vendor,
IFNULL(nama_vendor,"") AS nama_vendor,
tgl_jtp,
IFNULL(nominal_tagihan,0) AS nominal_tagihan,
IFNULL(nominal_bayar,0) AS nominal_bayar,
IFNULL(nominal_sisa,0) AS nominal_sisa,
proses_bayar,
kode_eBranch1, IFNULL(nama_bank1,"") AS nama_bank1, IFNULL(no_rekening1,"") AS no_rekening1, IFNULL(nama_rekening1,"") AS nama_rekening1,
IFNULL(nominal1,0) AS nominal1,
kode_eBranch2, IFNULL(nama_bank2,"") AS nama_bank2, IFNULL(no_rekening2,"") AS no_rekening2, IFNULL(nama_rekening2,"") AS nama_rekening2,
IFNULL(nominal2,0) AS nominal2,
kode_eBranch3, IFNULL(nama_bank3,"") AS nama_bank3, IFNULL(no_rekening3,"") AS no_rekening3, IFNULL(nama_rekening3,"") AS nama_rekening3,
IFNULL(nominal3,0) AS nominal3,
kode_eBranch4, IFNULL(nama_bank4,"") AS nama_bank4, IFNULL(no_rekening4,"") AS no_rekening4, IFNULL(nama_rekening4,"") AS nama_rekening4,
IFNULL(nominal4,0) AS nominal4,
kode_eBranch5, IFNULL(nama_bank5,"") AS nama_bank5, IFNULL(no_rekening5,"") AS no_rekening5, IFNULL(nama_rekening5,"") AS nama_rekening5,
IFNULL(nominal5,0) AS nominal5 FROM tb_d_transaksi_bank_detail
where kode_transaksi = :kdTrx
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};

const EntitasTransaksiBank = async (ent, params) => {
  let selectSql = `
        SELECT
kodecabang,
cabang,
keterangan
FROM tb_cabang
WHERE kodecabang REGEXP '^(1|3|898|800|801|6)' AND aktif="Y" AND tampil = "Y"
AND (kodecabang NOT IN("101","108","115","117","118","119","120" ))
   `;

  return fasdbsConnection.query(selectSql);
};
const DaftarBankSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
SELECT r.nama_relasi, a.* FROM tb_d_supp_bank a LEFT JOIN tb_m_supp s ON s.kode_supp = a.kode_supp LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi WHERE r.nama_relasi LIKE :nama_relasi AND a.aktif = 'Y'  order by a.nama_rekening
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      nama_relasi: '%' + params.param1 + '%',
    },
  });
};

const TransaksiBankFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT * 
FROM 
( 
    SELECT (d.tgl_transaksi), d.kode_transaksi, c.proses_bayar, (b.total_rp-bd.bayar) AS nominal_sisa, b.kode_fpp, b.no_fpp, b.nama_bank, b.nama_rekening, 
    b.no_rekening, b.tgl_harus_bayar, b.kode_entitas, b.netto_rp-b.lunas_rp AS total_rp, 
    #b.total_rp, 
    bd.bayar, b.keterangan, 
    DATEDIFF(DATE_FORMAT(tgl_harus_bayar,"%Y-%m-%d"),DATE_FORMAT(NOW(),"%Y-%m-%d"))*-1 AS umur, 
    c.kode_eBranch1, c.nominal1, c.kode_eBranch2, c.nominal2, c.kode_eBranch3, c.nominal3, 
    c.kode_eBranch4, c.nominal4, c.kode_eBranch5, c.nominal5 
    FROM tb_m_fpp b 
    LEFT JOIN tb_d_transaksi_bank_detail c ON c.kode_dokumen_sumber = b.kode_fpp 
    LEFT JOIN ( 
      SELECT kode_dokumen_sumber,SUM(nominal_bayar) AS bayar 
      FROM tb_d_transaksi_bank_detail 
      GROUP BY kode_dokumen_sumber 
    ) bd ON bd.kode_dokumen_sumber=b.kode_fpp 
    LEFT JOIN tb_m_transaksi_bank d ON d.kode_transaksi = c.kode_transaksi 
    WHERE (b.jenis_bayar ="Setor Tunai") AND (b.approval="2") AND (STATUS<>"Lunas") #AND (b.nama_bank = :namaBank) 
      AND IFNULL(b.total_rp,0)<>IFNULL(bd.bayar,0) 
      AND IFNULL(c.nominal_sisa,0)>0 
    UNION ALL 
    SELECT (d.tgl_transaksi), d.kode_transaksi, c.proses_bayar, (b.total_rp-bd.bayar) AS nominal_sisa, b.kode_fpp, b.no_fpp, b.nama_bank, b.nama_rekening, 
    b.no_rekening, b.tgl_harus_bayar, b.kode_entitas,  b.netto_rp-b.lunas_rp AS total_rp, 
    #b.total_rp, 
    bd.bayar, b.keterangan, 
    DATEDIFF(DATE_FORMAT(tgl_harus_bayar,"%Y-%m-%d"),DATE_FORMAT(NOW(),"%Y-%m-%d"))*-1 AS umur, 
    c.kode_eBranch1, c.nominal1, c.kode_eBranch2, c.nominal2, c.kode_eBranch3, c.nominal3, 
    c.kode_eBranch4, c.nominal4, c.kode_eBranch5, c.nominal5 
    FROM tb_m_fpp b 
    LEFT JOIN tb_d_transaksi_bank_detail c ON c.kode_dokumen_sumber = b.kode_fpp 
    LEFT JOIN ( 
      SELECT kode_dokumen_sumber,SUM(nominal_bayar) AS bayar 
      FROM tb_d_transaksi_bank_detail 
      GROUP BY kode_dokumen_sumber 
    ) bd ON bd.kode_dokumen_sumber=b.kode_fpp 
    LEFT JOIN tb_m_transaksi_bank d ON d.kode_transaksi = c.kode_transaksi 
    WHERE (b.jenis_bayar ="Setor Tunai") AND (b.approval="2") AND (STATUS<>"Lunas") #AND (b.nama_bank = :namaBank) 
       AND d.kode_transaksi IS NULL 
) a
   `;
  if (params.param1 === 'BCA') {
    conditions.push(`((a.nama_bank LIKE "%%"))`);
  } else {
    conditions.push(`((a.nama_bank = "BRI" OR a.nama_bank <> "BCA"))`);
  }

  // Handle conditions for umur
  let umurConditions = [];
  if (params.param2 == 1) {
    umurConditions.push(`a.umur > 0`);
  }
  if (params.param3 == 1) {
    umurConditions.push(`a.umur = 0`);
  }
  if (params.param4 == 1) {
    umurConditions.push(`a.umur = 7`);
  }
  if (params.param5 == 1) {
    umurConditions.push(`a.umur > 7`);
  }

  // Join umur conditions with OR if there are any
  if (umurConditions.length > 0) {
    conditions.push(`( ${umurConditions.join(' OR ')} )`);
  }

  // Combine all conditions into the query
  if (conditions.length > 0) {
    selectSql += ` WHERE ` + conditions.join(' AND ');
  }
  return dbEnt.query(selectSql);
};

const TransaksiBankPHE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT a.*,b.no_dokumen,c.no_dokumen AS no_dokumen_rev,
CAST(CASE a.approval
WHEN 'Y' THEN 'Disetujui'
WHEN 'N' THEN 'Ditolak'
WHEN 'C' THEN 'Koreksi'
WHEN 'B' THEN 'Dibatalkan'
ELSE 'Baru'
END
AS CHAR(10)) status_app,
(a.total_mu-bd.bayar) AS nominal_sisa,
d.entitas,d.nama_bank, d.no_rekening, d.nama_rekening, d.proses_bayar,
d.kode_eBranch1, d.nominal1, d.kode_eBranch2, d.nominal2, d.kode_eBranch3, d.nominal3,
d.kode_eBranch4, d.nominal4, d.kode_eBranch5, d.nominal5
FROM tb_m_phe a
LEFT OUTER JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen
LEFT OUTER JOIN tb_m_keuangan c ON c.kode_dokumen=a.kode_dokumen_rev
LEFT JOIN tb_d_transaksi_bank_detail d ON d.kode_dokumen_sumber = a.kode_phe
LEFT JOIN (
SELECT kode_dokumen_sumber,SUM(nominal_bayar) AS bayar
FROM tb_d_transaksi_bank_detail
GROUP BY kode_dokumen_sumber
) bd ON bd.kode_dokumen_sumber=a.kode_phe
WHERE a.approval="Y" and a.status<>"Lunas"
   `;

  return dbEnt.query(selectSql);
};
const TransaksiBankVCH = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT
  b.sisa AS nominal_sisa,
  a.*,
  c.no_supp,
  r.nama_relasi,
IF
  (
    a.jenis = 'P',
    'PHU',
  IF
  ( a.jenis = 'K', 'Kas Keluar', 'Batal' )) AS jns,
IF
  (
    a.carabayar = 'T',
    'Tunai',
  IF
  ( a.carabayar = 'R', 'Transfer', 'Cek/Bilyet Giro' )) AS bayar,
  d.entitas,
  d.nama_bank,
  d.no_rekening,
  d.nama_rekening,
  d.proses_bayar,
  d.kode_eBranch1,
  d.nominal1,
  d.kode_eBranch2,
  d.nominal2,
  d.kode_eBranch3,
  d.nominal3,
  d.kode_eBranch4,
  d.nominal4,
  d.kode_eBranch5,
  d.nominal5 
FROM
  tb_m_vch a
  LEFT JOIN (
  SELECT
    a.kode_vch,
    SUM(
    IFNULL( b.netto_mu, 0 ) - IFNULL( b.memo_mu, 0 ) - IFNULL( b.lunas_mu, 0 )) AS sisa 
  FROM
    tb_d_vch a
    LEFT JOIN tb_m_fb b ON b.kode_fb = a.kode_fb 
  GROUP BY
    a.kode_vch 
  HAVING
    sisa > 0 
  ) b ON b.kode_vch = a.kode_vch
  LEFT JOIN (
  SELECT
    a.no_ttp,
    SUM(
    IFNULL( a.jumlah_mu, 0 )) AS jml 
  FROM
    tb_m_keuangan a 
  WHERE
    dokumen = "BK" 
    AND IFNULL( a.no_ttp, "" )<> "" 
  GROUP BY
    a.no_ttp 
  ) k ON k.no_ttp = a.no_vch
  LEFT JOIN tb_m_supp c ON c.kode_supp = a.kode_supp
  LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi -- LEFT JOIN tb_d_transaksi_bank_detail d ON d.kode_dokumen_sumber = a.kode_vch
  LEFT JOIN (
  SELECT
    entitas,
    nama_bank,
    no_rekening,
    nama_rekening,
    proses_bayar,
    kode_eBranch1,
    nominal1,
    kode_eBranch2,
    nominal2,
    kode_eBranch3,
    nominal3,
    kode_eBranch4,
    nominal4,
    kode_eBranch5,
    nominal5,
    kode_dokumen_sumber,
    SUM( nominal_bayar ) AS bayar 
  FROM
    tb_d_transaksi_bank_detail 
  GROUP BY
    kode_dokumen_sumber 
  ) d ON d.kode_dokumen_sumber = a.kode_vch 
WHERE
  ((
      IFNULL( b.sisa, 0 )> 0 
      AND a.jenis = "P" 
      ) 
  OR ( IFNULL( k.jml, 0 )< a.jumlah_mu AND a.jenis = "K" )) 
  AND ( a.approval = "Y" )`;

  return dbEnt.query(selectSql);
};

const TransaksiBankUM = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT * 
FROM
(
 SELECT  
  d.kode_dokumen,d.dokumen,d.tgl_dokumen,
  (CASE 
    WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen   
    ELSE ''  END) AS no_dokumen,m.status, 
 CAST( IF(IFNULL(d.catatan,"")<>"",d.catatan,IF(IFNULL(m.catatan,"")<>"",m.catatan, 
   udf_catatan(d.dokumen))) AS CHAR(160)) AS catatan, 
   um.kode_um, um.tgl_dok, um.no_um, um.nama_supplier AS nama_relasi, um.no_kontrak, 
   um.total_rp, um.userid, um.approval,
um.no_ju_approve, um.no_ju_bayar, um.no_ju_phu,um.kode_supp, um.no_supp, 
IF((IFNULL(um.no_ju_approve,'N')='N'),'N','Y') AS ju_approve, 
IF((IFNULL(um.no_ju_bayar,'N')='N'),'N','Y') AS ju_bayar, 
IF((IFNULL(um.no_ju_phu,'N')='N'),'N','Y') AS ju_phu,       
       CAST(CASE um.approval
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'K' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) status_app,

         CASE  
           WHEN um.total_rp = um.sudah_dibayar_rp THEN 'Lunas'
            ELSE 'Belum Lunas' 
         END        
         AS status_lunas,

 um.sudah_dibayar_rp, 
 (um.total_rp - um.sudah_dibayar_rp) AS belum_dibayar_rp,
  SUM(d.kredit_rp) AS sudah_diambil_rp,
 ## (um.sudah_dibayar_rp - IFNULL(um.sudah_diambil_rp,0)) AS sisa_rp,
  (um.sudah_dibayar_rp - SUM(d.kredit_rp)) AS sisa_rp,
   um.po_pabrik, 
 um.status_dok
FROM tb_d_jurnal d 
LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
LEFT OUTER JOIN tb_m_uang_muka um ON um.kode_um = m.kode_um
LEFT JOIN tb_m_akun ak ON ak.kode_akun = d.kode_akun

 ## where kode_akun="AK0000000041" and kode_subledger="SS0000001947" and (um.no_kontrak like "%INV 56072023 PO 8902.1112.00003 NON PKP%") and  d.tgl_dokumen between "2023-07-01" and "2023-10-20 23:59:59"  
 WHERE ak.nama_akun LIKE '%Uang Muka Pembelian%' AND IFNULL(um.no_kontrak,'')<>''-- d.kode_akun="AK0000000041" -- and (m.kode_um LIKE "%UM0000000004%")
  GROUP BY m.kode_um
 ## ORDER BY tgl_dokumen

UNION ALL 
 
SELECT  
  '' AS kode_dokumen, '' AS dokumen, '' AS tgl_dokumen,
  '' AS no_dokumen, '' AS STATUS, 
  '' AS catatan, 
   um.kode_um, um.tgl_dok, um.no_um, um.nama_supplier AS nama_relasi, um.no_kontrak, 
   um.total_rp, um.userid, um.approval,
um.no_ju_approve, um.no_ju_bayar, um.no_ju_phu,um.kode_supp, um.no_supp, 
IF((IFNULL(um.no_ju_approve,'N')='N'),'N','Y') AS ju_approve, 
IF((IFNULL(um.no_ju_bayar,'N')='N'),'N','Y') AS ju_bayar, 
IF((IFNULL(um.no_ju_phu,'N')='N'),'N','Y') AS ju_phu,       
       CAST(CASE um.approval
              WHEN 'Y' THEN 'Disetujui'
              WHEN 'N' THEN 'Ditolak'
              WHEN 'K' THEN 'Koreksi'
              ELSE 'Baru'
            END
         AS CHAR(10)) status_app,

         CASE  
           WHEN um.total_rp = um.sudah_dibayar_rp THEN 'Lunas'
            ELSE 'Belum Lunas' 
         END        
         AS status_lunas,

 um.sudah_dibayar_rp, 
 (um.total_rp - um.sudah_dibayar_rp) AS belum_dibayar_rp,
 0 AS sudah_diambil_rp,
 0 AS sisa_rp,
 um.po_pabrik, 
 um.status_dok
          
 FROM tb_m_uang_muka um
 WHERE um.approval NOT IN('Y','K')

) a

WHERE a.total_rp <> a.sudah_dibayar_rp AND a.approval = "Y" AND a.status_dok <>'Batal'`;
  return dbEnt.query(selectSql);
};

const CheckExistTransaksiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ` SELECT * FROM tb_m_transaksi_bank WHERE DATE_FORMAT(tgl_transaksi, "%Y-%m-%d") = DATE_FORMAT(NOW(),"%Y-%m-%d") AND jenis_transaksi = :jenisTrx `;
  return dbEnt.query(selectSql, {
    replacements: {
      jenisTrx: params.param1,
    },
  });
};

const ListRekeningTransaksiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT "" AS entitas, 
a.kode_akun, a.nama_bank, a.no_rekening, a.nama_rekening,
a.aktif, a.tgl_update, a.userid, 
IFNULL(a.keterangan,"") AS keterangan,
IFNULL(a.saldo_endap,0) AS saldo_endap, 
IFNULL(a.saldo_akhir,0) AS saldo_akhir,
IFNULL(a.saldo_real,0) AS saldo_real,
##IFNULL(a.nominal_ready,0) AS nominal_ready,
CAST(IFNULL(a.tgl_buka_rek,"") AS DATE) AS tgl_buka_rek,
CAST(IFNULL(a.tgl_tutup_rek,"") AS DATE)  AS tgl_tutup_rek,
b.no_akun,b.nama_akun,
## if(ifnull(a.nominal_ready,0)=0,0,(IFNULL(a.nominal_ready,0)DIV 500000)*500000) as nominal_ready1,
CAST(IF((IFNULL(a.saldo_akhir,0)>=IFNULL(a.saldo_endap,0)),((IFNULL(a.saldo_akhir,0)-IFNULL(a.saldo_endap,0))DIV 500000)*500000,
(IFNULL(a.saldo_akhir,0)DIV 500000)*500000) AS DECIMAL(18,2)) AS nominal_ready
FROM tb_m_akun_bank a
LEFT JOIN tb_m_akun b ON b.kode_akun=a.kode_akun
#where nama_bank like "BRI" or nama_bank like "BCA"
WHERE a.nama_bank = :Namabank  AND a.aktif ="Y" AND a.keterangan <> "Rekening PKP" -- AND no_rekening ='1763335511'
ORDER BY a.nama_bank,a.no_rekening;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      Namabank: params.param1,
    },
  });
};

const CheckBayarTrxBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
              SELECT kode_dokumen_sumber,nominal_tagihan,SUM(nominal_bayar) AS bayar 
      FROM tb_d_transaksi_bank_detail 
      WHERE kode_transaksi = :kode_transaksi AND id_transaksi = :id_transaksi
      GROUP BY kode_dokumen_sumber;

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_transaksi: params.param1,
      id_transaksi: params.param2,
    },
  });
};

const SimpanTrxBank = async (body, dbEnt, t) => {
  let kodeTrx;
  try {
    const quMTrxBank = `INSERT INTO tb_m_transaksi_bank (kode_transaksi, no_transaksi, userid, tgl_transaksi, nominal_ready, total_bayar, transaksi_bank, jenis_transaksi, transaksi_ke, status_jurnal, warna, status_form) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDTrxBank = `INSERT INTO tb_d_transaksi_bank (kode_transaksi, id_transaksi, id_tab, entitas, no_rekening, nama_rekening, nama_bank, kode_akun, nama_akun, saldo_endap, saldo_akhir, saldo_real, nominal_ready, deskripsi, tgl_update, kode_eBranch1, nominal1, kode_eBranch2, nominal2, kode_eBranch3, nominal3, kode_eBranch4, nominal4, kode_eBranch5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDTrxBankDetail = `INSERT INTO tb_d_transaksi_bank_detail (kode_transaksi, id_transaksi, jenis_pengeluaran, entitas, nama_bank, no_rekening, nama_rekening, kode_akun, nama_akun, keterangan, sumber, kode_dokumen_sumber, no_dokumen_sumber, kode_vendor, nama_vendor, tgl_jtp, nominal_tagihan, nominal_bayar, nominal_sisa, proses_bayar, kode_eBranch1, nama_bank1, no_rekening1, nama_rekening1, nominal1, kode_eBranch2, nama_bank2, no_rekening2, nama_rekening2, nominal2, kode_eBranch3, nama_bank3, no_rekening3, nama_rekening3, nominal3, kode_eBranch4, nama_bank4, no_rekening4, nama_rekening4, nominal4, kode_eBranch5, nama_bank5, no_rekening5, nama_rekening5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    await getSp_GenerateUcode(body.entitas, 'TX').then((result) => {
      kodeTrx = result[0];
    });
    const quMTrxBankParams = [
      kodeTrx[0]['@pUcode'],
      body.no_transaksi,
      body.userid,
      body.tgl_transaksi,
      body.nominal_ready,
      body.total_bayar,
      body.transaksi_bank,
      body.jenis_transaksi,
      body.transaksi_ke,
      body.status_jurnal,
      body.warna,
      body.status_form,
    ];
    console.log(quMTrxBankParams);
    await dbEnt.query(quMTrxBank, {
      replacements: quMTrxBankParams,
      transaction: t,
    });

    for (const detail of body.detail) {
      const quDTrxBankParams = [
        kodeTrx[0]['@pUcode'],
        detail.id_transaksi,
        detail.id_tab,
        detail.entitas,
        detail.no_rekening,
        detail.nama_rekening,
        detail.nama_bank,
        detail.kode_akun,
        detail.nama_akun,
        detail.saldo_endap,
        detail.saldo_akhir,
        detail.saldo_real,
        detail.nominal_ready,
        detail.deskripsi,
        detail.tgl_update,
        detail.kode_eBranch1,
        detail.nominal1,
        detail.kode_eBranch2,
        detail.nominal2,
        detail.kode_eBranch3,
        detail.nominal3,
        detail.kode_eBranch4,
        detail.nominal4,
        detail.kode_eBranch5,
        detail.nominal5,
      ];

      await dbEnt.query(quDTrxBank, {
        replacements: quDTrxBankParams,
        transaction: t,
      });
    }
    for (const pay of body.pay) {
      const quDTrxBankDetailParams = [
        kodeTrx[0]['@pUcode'],
        pay.id_transaksi,
        pay.jenis_pengeluaran,
        pay.entitas,
        pay.nama_bank,
        pay.no_rekening,
        pay.nama_rekening,
        pay.kode_akun,
        pay.nama_akun,
        pay.keterangan,
        pay.sumber,
        pay.kode_dokumen_sumber,
        pay.no_dokumen_sumber,
        pay.kode_vendor,
        pay.nama_vendor,
        pay.tgl_jtp,
        pay.nominal_tagihan,
        pay.nominal_bayar,
        pay.nominal_sisa,
        pay.proses_bayar,
        pay.kode_eBranch1,
        pay.nama_bank1,
        pay.no_rekening1,
        pay.nama_rekening1,
        pay.nominal1,
        pay.kode_eBranch2,
        pay.nama_bank2,
        pay.no_rekening2,
        pay.nama_rekening2,
        pay.nominal2,
        pay.kode_eBranch3,
        pay.nama_bank3,
        pay.no_rekening3,
        pay.nama_rekening3,
        pay.nominal3,
        pay.kode_eBranch4,
        pay.nama_bank4,
        pay.no_rekening4,
        pay.nama_rekening4,
        pay.nominal4,
        pay.kode_eBranch5,
        pay.nama_bank5,
        pay.no_rekening5,
        pay.nama_rekening5,
        pay.nominal5,
      ];

      await dbEnt.query(quDTrxBankDetail, {
        replacements: quDTrxBankDetailParams,
        transaction: t,
      });
    }
    return {
      kode_dokumen: kodeTrx[0]['@pUcode'],
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const quDTrxBankNew = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_d_transaksi_bank
where ((nominal1 > 0) OR IFNULL(nominal1,0)) and kode_transaksi = :kdTrx`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};
const quDTrxBankDetailNew = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_d_transaksi_bank_detail
where kode_transaksi = :kdTrx`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};
const quDJurnalTrxNew = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_d_jurnal_trxbank
where kode_transaksi = :kdTrx`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};
const quDJurnalTrxDetailNew = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT a.*, b.nominal_sisa
FROM tb_d_jurnal_trxbank_detail a
LEFT JOIN tb_d_transaksi_bank_detail b 
  ON a.kode_transaksi = b.kode_transaksi AND a.id_transaksi = b.id_transaksi
WHERE a.kode_transaksi = :kdTrx;`;
  return dbEnt.query(selectSql, {
    replacements: {
      kdTrx: params.param1,
    },
  });
};

const SimpanTransaksiBankJurnal = async (body, dbEnt, t) => {
  try {
    const quUpdateTrxBank = `UPDATE tb_m_transaksi_bank SET status_jurnal = ? WHERE kode_transaksi = ?;`;
    const quDJurnalTrx = `INSERT INTO tb_d_jurnal_trxbank (kode_transaksi, id_transaksi, entitas, no_rekening, nama_rekening, nama_bank, tgl_jurnal, nominal1, nominal2, nominal3, nominal4, nominal5, jurnal_ho, jurnal_cabang, keterangan_jurnal, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDJurnalTrxDetail = `INSERT INTO tb_d_jurnal_trxbank_detail (kode_transaksi, id_transaksi, entitas, jenis_pengeluaran, deskripsi, nama_bank, no_rekening, nama_rekening, sumber, kode_dokumen_sumber, no_dokumen_sumber, kode_vendor, nama_vendor, nominal_bayar, jurnal_ho, jurnal_cabang, keterangan_jurnal, userid, tgl_jurnal, kode_eBranch1, nama_bank1, no_rekening1, nama_rekening1, nominal1, kode_eBranch2, nama_bank2, no_rekening2, nama_rekening2, nominal2, kode_eBranch3, nama_bank3, no_rekening3, nama_rekening3, nominal3, kode_eBranch4, nama_bank4, no_rekening4, nama_rekening4, nominal4, kode_eBranch5, nama_bank5, no_rekening5, nama_rekening5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdateTrxBankValue = [body.status_jurnal, body.kode_transaksi];
    for (const jurnal of body.jurnal) {
      const quDJurnalTrxValue = [
        jurnal.kode_transaksi,
        jurnal.id_transaksi,
        jurnal.entitas,
        jurnal.no_rekening,
        jurnal.nama_rekening,
        jurnal.nama_bank,
        jurnal.tgl_jurnal,
        jurnal.nominal1,
        jurnal.nominal2,
        jurnal.nominal3,
        jurnal.nominal4,
        jurnal.nominal5,
        jurnal.jurnal_ho,
        jurnal.jurnal_cabang,
        jurnal.keterangan_jurnal,
        jurnal.userid,
      ];
      await dbEnt.query(quDJurnalTrx, {
        replacements: quDJurnalTrxValue,
        transaction: t,
      });
    }
    for (const jurnalDetail of body.jurnalDetail) {
      const quDJurnalTrxDetailValue = [
        jurnalDetail.kode_transaksi,
        jurnalDetail.id_transaksi,
        jurnalDetail.entitas,
        jurnalDetail.jenis_pengeluaran,
        jurnalDetail.deskripsi,
        jurnalDetail.nama_bank,
        jurnalDetail.no_rekening,
        jurnalDetail.nama_rekening,
        jurnalDetail.sumber,
        jurnalDetail.kode_dokumen_sumber,
        jurnalDetail.no_dokumen_sumber,
        jurnalDetail.kode_vendor,
        jurnalDetail.nama_vendor,
        jurnalDetail.nominal_bayar,
        jurnalDetail.jurnal_ho,
        jurnalDetail.jurnal_cabang,
        jurnalDetail.keterangan_jurnal,
        jurnalDetail.userid,
        jurnalDetail.tgl_jurnal,
        jurnalDetail.kode_eBranch1,
        jurnalDetail.nama_bank1,
        jurnalDetail.no_rekening1,
        jurnalDetail.nama_rekening1,
        jurnalDetail.nominal1,
        jurnalDetail.kode_eBranch2,
        jurnalDetail.nama_bank2,
        jurnalDetail.no_rekening2,
        jurnalDetail.nama_rekening2,
        jurnalDetail.nominal2,
        jurnalDetail.kode_eBranch3,
        jurnalDetail.nama_bank3,
        jurnalDetail.no_rekening3,
        jurnalDetail.nama_rekening3,
        jurnalDetail.nominal3,
        jurnalDetail.kode_eBranch4,
        jurnalDetail.nama_bank4,
        jurnalDetail.no_rekening4,
        jurnalDetail.nama_rekening4,
        jurnalDetail.nominal4,
        jurnalDetail.kode_eBranch5,
        jurnalDetail.nama_bank5,
        jurnalDetail.no_rekening5,
        jurnalDetail.nama_rekening5,
        jurnalDetail.nominal5,
      ];
      await dbEnt.query(quDJurnalTrxDetail, {
        replacements: quDJurnalTrxDetailValue,
        transaction: t,
      });
    }

    await dbEnt.query(quUpdateTrxBank, {
      replacements: quUpdateTrxBankValue,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateTrxBank = async (body, dbEnt, t) => {
  try {
    const quMTrxBank = `UPDATE tb_m_transaksi_bank SET no_transaksi = ?, userid = ?, tgl_transaksi = ?, nominal_ready = ?, total_bayar = ?, transaksi_bank = ?, jenis_transaksi = ?, transaksi_ke = ?, status_jurnal = ?, warna = ?, status_form = ? WHERE kode_transaksi = ?`;
    const quDTrxBank = `INSERT INTO tb_d_transaksi_bank (kode_transaksi, id_transaksi, id_tab, entitas, no_rekening, nama_rekening, nama_bank, kode_akun, nama_akun, saldo_endap, saldo_akhir, saldo_real, nominal_ready, deskripsi, tgl_update, kode_eBranch1, nominal1, kode_eBranch2, nominal2, kode_eBranch3, nominal3, kode_eBranch4, nominal4, kode_eBranch5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDTrxBankDetail = `INSERT INTO tb_d_transaksi_bank_detail (kode_transaksi, id_transaksi, jenis_pengeluaran, entitas, nama_bank, no_rekening, nama_rekening, kode_akun, nama_akun, keterangan, sumber, kode_dokumen_sumber, no_dokumen_sumber, kode_vendor, nama_vendor, tgl_jtp, nominal_tagihan, nominal_bayar, nominal_sisa, proses_bayar, kode_eBranch1, nama_bank1, no_rekening1, nama_rekening1, nominal1, kode_eBranch2, nama_bank2, no_rekening2, nama_rekening2, nominal2, kode_eBranch3, nama_bank3, no_rekening3, nama_rekening3, nominal3, kode_eBranch4, nama_bank4, no_rekening4, nama_rekening4, nominal4, kode_eBranch5, nama_bank5, no_rekening5, nama_rekening5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDeleteDTrxBank = `DELETE FROM tb_d_transaksi_bank WHERE kode_transaksi = ? AND id_transaksi = ?`;
    const quDeleteDTrxBankDetail = `DELETE FROM tb_d_transaksi_bank_detail WHERE kode_transaksi = ? AND id_transaksi = ?`;
    const quMTrxBankValue = [
      body.no_transaksi,
      body.userid,
      body.tgl_transaksi,
      body.nominal_ready,
      body.total_bayar,
      body.transaksi_bank,
      body.jenis_transaksi,
      body.transaksi_ke,
      body.status_jurnal,
      body.warna,
      body.status_form,
      body.kode_transaksi,
    ];
    await dbEnt.query(quMTrxBank, {
      replacements: quMTrxBankValue,
      transaction: t,
    });
    for (const detail of body.detail) {
      const quDeleteDTrxBankValue = [body.kode_transaksi, detail.id_transaksi];
      await dbEnt.query(quDeleteDTrxBank, {
        replacements: quDeleteDTrxBankValue,
        transaction: t,
      });

      const quDTrxBankParams = [
        body.kode_transaksi,
        detail.id_transaksi,
        detail.id_tab,
        detail.entitas,
        detail.no_rekening,
        detail.nama_rekening,
        detail.nama_bank,
        detail.kode_akun,
        detail.nama_akun,
        detail.saldo_endap,
        detail.saldo_akhir,
        detail.saldo_real,
        detail.nominal_ready,
        detail.deskripsi,
        detail.tgl_update,
        detail.kode_eBranch1,
        detail.nominal1,
        detail.kode_eBranch2,
        detail.nominal2,
        detail.kode_eBranch3,
        detail.nominal3,
        detail.kode_eBranch4,
        detail.nominal4,
        detail.kode_eBranch5,
        detail.nominal5,
      ];

      await dbEnt.query(quDTrxBank, {
        replacements: quDTrxBankParams,
        transaction: t,
      });
    }
    for (const pay of body.pay) {
      const quDeleteDTrxBankDetailValue = [body.kode_transaksi, pay.id_transaksi];
      await dbEnt.query(quDeleteDTrxBankDetail, {
        replacements: quDeleteDTrxBankDetailValue,
        transaction: t,
      });

      const quDTrxBankDetailParams = [
        body.kode_transaksi,
        pay.id_transaksi,
        pay.jenis_pengeluaran,
        pay.entitas,
        pay.nama_bank,
        pay.no_rekening,
        pay.nama_rekening,
        pay.kode_akun,
        pay.nama_akun,
        pay.keterangan,
        pay.sumber,
        pay.kode_dokumen_sumber,
        pay.no_dokumen_sumber,
        pay.kode_vendor,
        pay.nama_vendor,
        pay.tgl_jtp,
        pay.nominal_tagihan,
        pay.nominal_bayar,
        pay.nominal_sisa,
        pay.proses_bayar,
        pay.kode_eBranch1,
        pay.nama_bank1,
        pay.no_rekening1,
        pay.nama_rekening1,
        pay.nominal1,
        pay.kode_eBranch2,
        pay.nama_bank2,
        pay.no_rekening2,
        pay.nama_rekening2,
        pay.nominal2,
        pay.kode_eBranch3,
        pay.nama_bank3,
        pay.no_rekening3,
        pay.nama_rekening3,
        pay.nominal3,
        pay.kode_eBranch4,
        pay.nama_bank4,
        pay.no_rekening4,
        pay.nama_rekening4,
        pay.nominal4,
        pay.kode_eBranch5,
        pay.nama_bank5,
        pay.no_rekening5,
        pay.nama_rekening5,
        pay.nominal5,
      ];

      await dbEnt.query(quDTrxBankDetail, {
        replacements: quDTrxBankDetailParams,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateTransaksiBankJurnal = async (body, dbEnt, t) => {
  try {
    const quUpdateTrxBank = `UPDATE tb_m_transaksi_bank SET  status_jurnal = ? WHERE kode_transaksi = ? ;`;
    // const quUpdateTrxBank = `UPDATE tb_m_transaksi_bank SET nominal_ready = ? AND total_bayar = ? AND status_jurnal = ? WHERE kode_transaksi = ? ;`;
    const quDJurnalTrx = `INSERT INTO tb_d_jurnal_trxbank (kode_transaksi, id_transaksi, entitas, no_rekening, nama_rekening, nama_bank, tgl_jurnal, nominal1, nominal2, nominal3, nominal4, nominal5, jurnal_ho, jurnal_cabang, keterangan_jurnal, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDJurnalTrxDetail = `INSERT INTO tb_d_jurnal_trxbank_detail (kode_transaksi, id_transaksi, entitas, jenis_pengeluaran, deskripsi, nama_bank, no_rekening, nama_rekening, sumber, kode_dokumen_sumber, no_dokumen_sumber, kode_vendor, nama_vendor, nominal_bayar, jurnal_ho, jurnal_cabang, keterangan_jurnal, userid, tgl_jurnal, kode_eBranch1, nama_bank1, no_rekening1, nama_rekening1, nominal1, kode_eBranch2, nama_bank2, no_rekening2, nama_rekening2, nominal2, kode_eBranch3, nama_bank3, no_rekening3, nama_rekening3, nominal3, kode_eBranch4, nama_bank4, no_rekening4, nama_rekening4, nominal4, kode_eBranch5, nama_bank5, no_rekening5, nama_rekening5, nominal5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDJurnalTrxDelete = ` DELETE FROM tb_d_jurnal_trxbank WHERE kode_transaksi = ?`;
    const quDJurnalTrxDetailDelete = `DELETE FROM tb_d_jurnal_trxbank_detail WHERE kode_transaksi = ?`;
    const quUpdateTrxBankValue = [body.status_jurnal, body.kode_transaksi];
    const quDJurnalTrxDeleteValue = [body.kode_transaksi];
      await dbEnt.query(quDJurnalTrxDelete, {
        replacements: quDJurnalTrxDeleteValue,
        transaction: t,
      });
    for (const jurnal of body.jurnal) {
      

      const quDJurnalTrxValue = [
        jurnal.kode_transaksi,
        jurnal.id_transaksi,
        jurnal.entitas,
        jurnal.no_rekening,
        jurnal.nama_rekening,
        jurnal.nama_bank,
        jurnal.tgl_jurnal,
        jurnal.nominal1,
        jurnal.nominal2,
        jurnal.nominal3,
        jurnal.nominal4,
        jurnal.nominal5,
        jurnal.jurnal_ho,
        jurnal.jurnal_cabang,
        jurnal.keterangan_jurnal,
        jurnal.userid,
      ];
      await dbEnt.query(quDJurnalTrx, {
        replacements: quDJurnalTrxValue,
        transaction: t,
      });
    }
    const quDJurnalTrxDetailDeleteValue = [body.kode_transaksi];
      await dbEnt.query(quDJurnalTrxDetailDelete, {
        replacements: quDJurnalTrxDetailDeleteValue,
        transaction: t,
      });
    for (const jurnalDetail of body.jurnalDetail) {
      
      const quDJurnalTrxDetailValue = [
        jurnalDetail.kode_transaksi,
        jurnalDetail.id_transaksi,
        jurnalDetail.entitas,
        jurnalDetail.jenis_pengeluaran,
        jurnalDetail.deskripsi,
        jurnalDetail.nama_bank,
        jurnalDetail.no_rekening,
        jurnalDetail.nama_rekening,
        jurnalDetail.sumber,
        jurnalDetail.kode_dokumen_sumber,
        jurnalDetail.no_dokumen_sumber,
        jurnalDetail.kode_vendor,
        jurnalDetail.nama_vendor,
        jurnalDetail.nominal_bayar,
        jurnalDetail.jurnal_ho,
        jurnalDetail.jurnal_cabang,
        jurnalDetail.keterangan_jurnal,
        jurnalDetail.userid,
        jurnalDetail.tgl_jurnal,
        jurnalDetail.kode_eBranch1,
        jurnalDetail.nama_bank1,
        jurnalDetail.no_rekening1,
        jurnalDetail.nama_rekening1,
        jurnalDetail.nominal1,
        jurnalDetail.kode_eBranch2,
        jurnalDetail.nama_bank2,
        jurnalDetail.no_rekening2,
        jurnalDetail.nama_rekening2,
        jurnalDetail.nominal2,
        jurnalDetail.kode_eBranch3,
        jurnalDetail.nama_bank3,
        jurnalDetail.no_rekening3,
        jurnalDetail.nama_rekening3,
        jurnalDetail.nominal3,
        jurnalDetail.kode_eBranch4,
        jurnalDetail.nama_bank4,
        jurnalDetail.no_rekening4,
        jurnalDetail.nama_rekening4,
        jurnalDetail.nominal4,
        jurnalDetail.kode_eBranch5,
        jurnalDetail.nama_bank5,
        jurnalDetail.no_rekening5,
        jurnalDetail.nama_rekening5,
        jurnalDetail.nominal5,
      ];
      await dbEnt.query(quDJurnalTrxDetail, {
        replacements: quDJurnalTrxDetailValue,
        transaction: t,
      });
    }

    await dbEnt.query(quUpdateTrxBank, {
      replacements: quUpdateTrxBankValue,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListTransaksiBank,
  quMTrxBank,
  quDTrxBank,
  quDTrxBankDetail,
  EntitasTransaksiBank,
  DaftarBankSupplier,
  TransaksiBankFPP,
  TransaksiBankPHE,
  TransaksiBankVCH,
  TransaksiBankUM,
  CheckExistTransaksiBank,
  ListRekeningTransaksiBank,
  CheckBayarTrxBank,
  SimpanTrxBank,
  quDTrxBankNew,
  quDTrxBankDetailNew,
  quDJurnalTrxNew,
  quDJurnalTrxDetailNew,
  SimpanTransaksiBankJurnal,
  UpdateTrxBank,
  UpdateTransaksiBankJurnal,
};
