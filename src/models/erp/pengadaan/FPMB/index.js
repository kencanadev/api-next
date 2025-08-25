const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const ListFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT 
        DISTINCT 
        IF(r.jenis_pengajuan=0,'Ekspedisi',
        IF(r.jenis_pengajuan=1,'Mobil Sendiri Kirim Gudang',
        IF(r.jenis_pengajuan=2,'Mobil Sendiri Kirim Langsung',
        IF(r.jenis_pengajuan=3,'GV Customer',
        IF(r.jenis_pengajuan=4,'GV TTB',
        IF(r.jenis_pengajuan=5,'Mutasi Full','')))))) jenis, 
        IF(r.pengajuan=0,'Batal',
        IF(r.pengajuan=1,'Baru',
        IF(r.pengajuan=2,'Koreksi',
        IF(r.pengajuan=3,'-','')))) pengajuan, r.*, 
        mb.finalisasi,
        mb.ekspedisi,
        mb.via AS nama_ekspedisi,
        mb.nopol,
        rs.nama_relasi AS pabrik_asal
        FROM tb_rencek_fpmb r
        LEFT JOIN tb_rencek rc ON rc.kode_dokumen_reff = r.kode_mb
        LEFT JOIN tb_m_mb mb ON mb.kode_mb = r.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = mb.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi WHERE 
   `;

  if (params.param1 !== 'all') {
    conditions.push(`r.no_fpmb = '${params.param1}'`);
  }

  if (params.param2 !== 'all') {
    conditions.push(` rs.nama_relasi LIKE '${params.param2}%'`);
  }

  if (params.param3 !== 'all') {
    conditions.push(`r.tgl_fpmb BETWEEN '${params.param3}'`);
    if (params.param4 !== 'all') {
      conditions.push(`'${params.param4} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`r.tgl_approval BETWEEN '${params.param5}'`);
    if (params.param6 !== 'all') {
      conditions.push(`'${params.param6} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`r.jenis_pengajuan in (${params.param7})`);
  }

  if (params.param8 !== 'all') {
    conditions.push(` r.no_mb like '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(` rc.nama_ekspedisi like '${params.param9}%'  `);
  }

  if (params.param10 !== 'all') {
    conditions.push(`rc.nopol like '${params.param10}%'`);
  }

  if (params.param11 !== 'all') {
    conditions.push(`r.pengajuan IN (${params.param11})`); // "0,1"
  }
  if (params.param12 !== 'all') {
    const approvals = params.param12.split(',').map((val) => `'${val.trim()}'`);
    conditions.push(`r.approval IN (${approvals.join(', ')})`); // "Y", "N"
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY r.no_fpmb; `;
  return dbEnt.query(selectSql);
};
const DlgDaftarRencenkFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let selectSql;
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  if (params.param1 === 'FPMBKG') {
    selectSql = `SELECT 
DISTINCTROW 
e.kode_mb,e.no_mb,e.tgl_mb,e.via,e.nopol,r.nama_relasi, e.finalisasi, e.pengajuan ## , a.* 
FROM tb_d_mb a 
LEFT JOIN tb_m_mb e ON e.kode_mb=a.kode_mb 
LEFT JOIN tb_m_supp s ON s.kode_supp=e.kode_supp 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
WHERE e.ekspedisi="Y" 
  AND e.finalisasi="Y" 
  AND e.pengajuan="0" 
  ##AND e.jenis_kirim="KG" 
  AND IFNULL(e.jenis_mb ,"")<>"MKG" 
  AND IFNULL(e.jenis_mb ,"")<>"MKL" 
  AND e.tgl_mb <= NOW() 
  AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm)) 
  AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE  
 kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK") 
ORDER BY tgl_mb DESC;`;
  } else if (params.param1 === 'FPMBLKG') {
    selectSql = `SELECT
DISTINCTROW
e.kode_mb,e.no_mb,e.tgl_mb,e.via,e.nopol,r.nama_relasi, e.finalisasi, e.pengajuan ## , a.*
FROM tb_d_mb a
LEFT JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT JOIN tb_m_supp s ON s.kode_supp=e.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
WHERE e.ekspedisi="Y"
AND e.finalisasi="Y"
AND e.pengajuan="0"
##AND e.jenis_kirim="KG"
AND IFNULL(e.jenis_mb ,"")="MKG"
AND e.tgl_mb <= NOW()
AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm))
AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE
kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")
ORDER BY tgl_mb DESC`;
  } else if (params.param1 === 'FPMBLKL') {
    selectSql = `SELECT
DISTINCTROW
e.kode_mb,e.no_mb,e.tgl_mb,e.via,e.nopol,r.nama_relasi, e.finalisasi, e.pengajuan ## , a.*
FROM tb_d_mb a
LEFT JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT JOIN tb_m_supp s ON s.kode_supp=e.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
WHERE
e.pengajuan="0"
##AND e.jenis_kirim="KG"
AND IFNULL(e.jenis_mb ,"")="MKL"
AND e.tgl_mb <= NOW()
AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm))
AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE
kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")
AND NOT EXISTS(SELECT kode_mb FROM tb_rencek_fpmb WHERE
kode_mb=a.kode_mb )
ORDER BY tgl_mb DESC;`;
  }
  return dbEnt.query(selectSql);
};
const DetailFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let selectSql;
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setToleransi = `SET @toleransi=0.1;`;

  if (params.param1 === 'MKL') {
    selectSql = `SELECT DISTINCTROW
    e.tgl_mb, e.nopol, r.nama_relasi,
       e.no_mb,a.kode_mb,a.id_mb,a.kode_item,
       b.no_item,
       IF(IFNULL(b.kustom3,'')='',b.nama_item,b.kustom3) AS nama_item,
       b.grp,
       b.kustom10,
       b.kustom9,
       a.qty_std,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))
       AS DECIMAL(16,2)) AS berat,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))       
       AS DECIMAL(16,2))* a.qty_std AS total_berat,
       IFNULL(t.timbang,0) AS timbang,                             
       IF(IFNULL(t.timbang,0)>0,'Y','N') AS hasil,
       t.finalisasi, t.rencek 
FROM tb_d_mb a
LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb 
LEFT JOIN (
  SELECT kode_dokumen,id_dokumen,SUM(berat) AS timbang, finalisasi, rencek FROM tb_timbang
  WHERE hitung="Y" AND kode_dokumen= "${params.param2}"
  GROUP BY kode_dokumen,id_dokumen
) t ON t.kode_dokumen=a.kode_mb AND t.id_dokumen=a.id_mb     
 LEFT JOIN tb_m_supp s ON s.kode_supp=e.kode_supp 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
WHERE e.ekspedisi="Y" 
  AND e.jenis_mb="MKL" 
  AND e.tgl_mb <= NOW()  
#  AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm)) 
  AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")
  AND a.kode_mb= "${params.param2}" 
ORDER BY a.kode_mb,a.id_mb`;
  } else if (params.param1 === 'KG' || params.param1 === 'MKG') {
    selectSql = `SELECT DISTINCTROW
    e.tgl_mb, e.nopol, r.nama_relasi,
       e.no_mb,a.kode_mb,a.id_mb,a.kode_item,
       b.no_item,
       IF(IFNULL(b.kustom3,'')='',b.nama_item,b.kustom3) AS nama_item,
       b.grp,
       b.kustom10,
       b.kustom9,
       a.qty_std,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))
       AS DECIMAL(16,2)) AS berat,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))       
       AS DECIMAL(16,2))* a.qty_std AS total_berat,
       IFNULL(t.timbang,0) AS timbang,                             
       IF(IFNULL(t.timbang,0)>0,'Y','N') AS hasil,
       t.finalisasi, t.rencek 
FROM tb_d_mb a
LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb 
LEFT JOIN (
  SELECT kode_dokumen,id_dokumen,SUM(berat) AS timbang, finalisasi, rencek FROM tb_timbang
  WHERE hitung="Y" AND kode_dokumen= "${params.param2}"
  GROUP BY kode_dokumen,id_dokumen
) t ON t.kode_dokumen=a.kode_mb AND t.id_dokumen=a.id_mb 
 LEFT JOIN tb_m_supp s ON s.kode_supp=e.kode_supp 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi   
WHERE e.ekspedisi="Y" 
  AND e.jenis_kirim="KG" 
  AND e.tgl_mb <= NOW()  
#  AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm)) 
  AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")
  AND a.kode_mb= "${params.param2}" 
ORDER BY a.kode_mb,a.id_mb`;
  }
  return dbEnt.query(setToleransi).then(() => dbEnt.query(selectSql));
};
const DetailDialogFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setToleransi = `SET @toleransi=0.1;`;

  const selectSql = `
SELECT DISTINCTROW
       a.kode_mb, e.no_mb, a.id_mb,a.kode_item,
       b.no_item,
       IF(IFNULL(b.kustom3,'')='',b.nama_item,b.kustom3) AS nama_item,
       b.grp,
       b.kustom10,
       b.kustom9,
       a.qty_std,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))
       AS DECIMAL(16,2)) AS berat,
       CAST(
        IF(IFNULL(b.tebal,0)>0 AND IFNULL(b.panjang,0)>0, 
        (IFNULL(b.tebal,0)-@toleransi)*(IFNULL(b.tebal,0)-@toleransi)*0.006165*IFNULL(b.panjang,0),
        IFNULL(b.berat,0))       
       AS DECIMAL(16,2))* a.qty_std AS total_berat,
       IFNULL(t.timbang,0) AS timbang,                             
       IF(IFNULL(t.timbang,0)>0,'Y','N') AS hasil,
       t.finalisasi, t.rencek 
FROM tb_d_mb a
LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb 
LEFT JOIN (
  SELECT tb.kode_dokumen, tb.id_dokumen, SUM(tb.berat) AS timbang, tb.finalisasi, tb.rencek FROM tb_timbang tb
  LEFT JOIN tb_m_mb mb ON mb.kode_mb = tb.kode_dokumen
  WHERE tb.hitung="Y" 
  AND mb.no_mb= "${params.param1}"
  GROUP BY kode_dokumen,id_dokumen
) t ON t.kode_dokumen=a.kode_mb AND t.id_dokumen=a.id_mb     
WHERE 
# e.ekspedisi="Y" 
#  AND e.jenis_kirim="KG" 
#  AND 
  e.tgl_mb <= NOW()  
  AND NOT (e.no_mb IN (SELECT no_mb FROM tb_m_fbm)) 
  AND NOT EXISTS(SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang=a.kode_mb AND nama_gudang_cabang="BATAL DO PABRIK")

  AND e.no_mb= "${params.param1}"
ORDER BY a.kode_mb,a.id_mb
`;

  return dbEnt.query(setToleransi).then(() => dbEnt.query(selectSql));
};

const RencekPatahFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        
select * from tb_rencek_patah
where kode_rencek = :kode_rencek

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_rencek: params.param1,
    },
  });
};

const RencekFpmb = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select * from tb_rencek_fpmb where kode_mb = :kode_mb`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_mb: params.param1,
    },
  });
};

const SimpanFPMB = async (body, dbEnt, t) => {
  let kodeFPMB;
  try {
    const qumFPMB = `INSERT INTO tb_rencek_fpmb ( kode_fpmb, no_fpmb, kode_mb, no_mb, tgl_fpmb, entitas, pengajuan, tgl_pengajuan, user_pengajuan, approval, tgl_approval, user_approval, jenis_pengajuan, jenis_fpmb, tgl_do_sj ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quRencekPatah = `INSERT INTO tb_rencek_patah ( kode_rencek, id_patah, panjang_patah ) VALUES (?, ?, ?)`;
    const quRencek = `INSERT INTO tb_rencek ( kode_rencek, dokumen, kode_dokumen_reff, no_dokumen_reff, id_dokumen, tgl_do, tgl_sampai_gudang, tgl_selesai_hitung, nopol, nama_ekspedisi, pabrik_asal, kode_item, nama_barang, qty_sj, qty_utuh, qty_kurang, qty_patah, qty_lebih_utuh, qty_lebih_patah, tot_qty_panjang, tot_qty_panjang_bagi12, userid, tgl_rencek, alasan_koreksi, no_item, total_berat, hasil ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const [resultPUCODE] = await getSp_GenerateUcode(body.entitas, 'RC');
    kodeFPMB = resultPUCODE[0]['@pUcode'];

    const valuesFPMB = [
      kodeFPMB,
      body.no_fpmb,
      body.kode_mb,
      body.no_mb,
      body.tgl_fpmb,
      body.entitas,
      body.pengajuan,
      body.tgl_pengajuan,
      body.user_pengajuan,
      body.approval,
      body.tgl_approval,
      body.user_approval,
      body.jenis_pengajuan,
      body.jenis_fpmb,
      body.tgl_do_sj,
    ];

    await dbEnt.query(qumFPMB, {
      replacements: valuesFPMB,
      transaction: t,
    });

    if (body.jenis_fpmb === 'MKL' || body.jenis_fpmb === 'KL') {
      for (const rencek of body.rencek) {
        const valueRencek = [
          rencek.kode_rencek,
          rencek.dokumen,
          rencek.kode_dokumen_reff,
          rencek.no_dokumen_reff,
          rencek.id_dokumen,
          rencek.tgl_do,
          rencek.tgl_sampai_gudang,
          rencek.tgl_selesai_hitung,
          rencek.nopol,
          rencek.nama_ekspedisi,
          rencek.pabrik_asal,
          rencek.kode_item,
          rencek.nama_barang,
          rencek.qty_sj,
          rencek.qty_utuh,
          rencek.qty_kurang,
          rencek.qty_patah,
          rencek.qty_lebih_utuh,
          rencek.qty_lebih_patah,
          rencek.tot_qty_panjang,
          rencek.tot_qty_panjang_bagi12,
          rencek.userid,
          rencek.tgl_rencek,
          rencek.alasan_koreksi,
          rencek.no_item,
          rencek.total_berat,
          rencek.hasil,
        ];
        await dbEnt.query(quRencek, {
          replacements: valueRencek,
          transaction: t,
        });
      }
      for (const patah of body.rencek_patah) {
        const valueRencekPatah = [patah.kode_rencek, patah.id_patah, patah.panjang_patah];
        await dbEnt.query(quRencekPatah, {
          replacements: valueRencekPatah,
          transaction: t,
        });
      }
    }
    
    await dbEnt.query(
      `UPDATE tb_m_mb 
        SET pengajuan = "1", 
        tgl_pengajuan = NOW(), 
        user_pengajuan = ? 
        WHERE kode_mb= ?;`,
      {
        replacements: [body.user_pengajuan, body.kode_mb],
        transaction: t,
      },
    );
     
    return {
      kodeFPMB: kodeFPMB,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateFpmb = async (body, dbEnt, t) => {

  try {
    const qumFPMB = `UPDATE tb_rencek_fpmb SET no_fpmb = ?, kode_mb = ?, no_mb = ?, tgl_fpmb = ?, entitas = ?, pengajuan = ?, tgl_pengajuan = ?, user_pengajuan = ?, approval = ?, tgl_approval = ?, user_approval = ?, jenis_pengajuan = ?, jenis_fpmb = ?, tgl_do_sj = ? WHERE kode_fpmb = ?;`;
    const quRencekPatah = `INSERT INTO tb_rencek_patah ( kode_rencek, id_patah, panjang_patah ) VALUES (?, ?, ?)`;
    const quRencek = `UPDATE tb_rencek SET dokumen = ?, kode_dokumen_reff = ?, no_dokumen_reff = ?, tgl_do = ?, tgl_sampai_gudang = ?, tgl_selesai_hitung = ?, nopol = ?, nama_ekspedisi = ?, pabrik_asal = ?, kode_item = ?, nama_barang = ?, qty_sj = ?, qty_utuh = ?, qty_kurang = ?, qty_patah = ?, qty_lebih_utuh = ?, qty_lebih_patah = ?, tot_qty_panjang = ?, tot_qty_panjang_bagi12 = ?, userid = ?, tgl_rencek = ?, alasan_koreksi = ?, no_item = ?, total_berat = ?, hasil = ? WHERE kode_rencek = ? AND  id_dokumen = ?;`;

    const valuesFPMB = [
      body.no_fpmb,
      body.kode_mb,
      body.no_mb,
      body.tgl_fpmb,
      body.entitas,
      body.pengajuan,
      body.tgl_pengajuan,
      body.user_pengajuan,
      body.approval,
      body.tgl_approval,
      body.user_approval,
      body.jenis_pengajuan,
      body.jenis_fpmb,
      body.tgl_do_sj,
      body.kode_fpmb,
    ];

    await dbEnt.query(qumFPMB, {
      replacements: valuesFPMB,
      transaction: t,
    });
    for (const rencek of body.rencek) {
      const valueRencek = [
        rencek.dokumen,
        rencek.kode_dokumen_reff,
        rencek.no_dokumen_reff,
        
        rencek.tgl_do,
        rencek.tgl_sampai_gudang,
        rencek.tgl_selesai_hitung,
        rencek.nopol,
        rencek.nama_ekspedisi,
        rencek.pabrik_asal,
        rencek.kode_item,
        rencek.nama_barang,
        rencek.qty_sj,
        rencek.qty_utuh,
        rencek.qty_kurang,
        rencek.qty_patah,
        rencek.qty_lebih_utuh,
        rencek.qty_lebih_patah,
        rencek.tot_qty_panjang,
        rencek.tot_qty_panjang_bagi12,
        rencek.userid,
        rencek.tgl_rencek,
        rencek.alasan_koreksi,
        rencek.no_item,
        rencek.total_berat,
        rencek.hasil,
        rencek.kode_rencek,
        rencek.id_dokumen,
      ];
      
      await dbEnt.query(quRencek, {
        replacements: valueRencek,
        transaction: t,
      });
    }
    for (const patah of body.rencek_patah) {
      await dbEnt.query(`DELETE FROM tb_rencek_patah WHERE kode_rencek = ? AND id_patah = ?;`, {
        replacements: [patah.kode_rencek, patah.id_patah],
        transaction: t,
      });
      const valueRencekPatah = [patah.kode_rencek, patah.id_patah, patah.panjang_patah];
      await dbEnt.query(quRencekPatah, {
        replacements: valueRencekPatah,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ApprovalFpmb = async (body, connection, t) => {
  try {
    const quUpdateMB = `UPDATE tb_m_mb SET approval = 'Y', tgl_update_app = NOW(), user_approval = ? WHERE kode_mb = ?;`;
    const valuesMB = [body.user_approval, body.kode_mb];
    await UpdateFpmb(body, connection, t).then(() => {
      connection.query(quUpdateMB, {
        replacements: valuesMB,
        transaction: t,
      });
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const unApprovalFPMB = async (body, connection, t) => {
  try {
    const quUpdateTimbang = `UPDATE tb_timbang SET rencek = 'N' WHERE kode_dokumen = ?;`;
    const quUpdateMB = `UPDATE tb_m_mb SET finalisasi = "N", tgl_finalisasi = NULL, pengajuan = "2", tgl_pengajuan = NOW(), user_pengajuan = ?, tgl_update_app = NULL, approval ="N", user_approval = "" WHERE kode_mb= ?;`;
    const quUpdateRencek = `UPDATE tb_rencek_fpmb SET pengajuan = "0", tgl_pengajuan = NOW(), user_pengajuan = ?, tgl_approval = NULL, approval ="N", user_approval = "" WHERE kode_mb= ?`;
    await UpdateFpmb(body, connection, t).then(async () => {
      await connection.query(quUpdateTimbang, {
        replacements: [body.kode_mb],
        transaction: t,
      });
      await connection.query(quUpdateMB, {
        replacements: [body.user_pengajuan, body.kode_mb],
        transaction: t,
      });
      await connection.query(quUpdateRencek, {
        replacements: [body.user_pengajuan, body.kode_mb],
        transaction: t,
      });
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const koreksiFPMB = async (body, connection, t) => {
  try {
    const quUpdateTimbang = `UPDATE tb_timbang SET rencek = 'N' WHERE kode_dokumen = ?;`;
    const quUpdateMB = `UPDATE tb_m_mb SET finalisasi = "N", tgl_finalisasi = NULL, pengajuan = "2", tgl_pengajuan = NOW(), user_pengajuan = ? WHERE kode_mb= ?;`;
    const quUpdateRencek = `UPDATE tb_rencek_fpmb SET pengajuan = "2", tgl_pengajuan = NOW(), user_pengajuan = ? WHERE kode_mb= ?;`;
    await UpdateFpmb(body, connection, t).then(async () => {
      await connection.query(quUpdateTimbang, {
        replacements: [body.kode_mb],
        transaction: t,
      });
      await connection.query(quUpdateMB, {
        replacements: [body.user_pengajuan, body.kode_mb],
        transaction: t,
      });
      await connection.query(quUpdateRencek, {
        replacements: [body.user_pengajuan, body.kode_mb],
        transaction: t,
      });
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListFpmb,
  DlgDaftarRencenkFpmb,
  DetailFpmb,
  DetailDialogFpmb,
  RencekPatahFpmb,
  RencekFpmb,
  SimpanFPMB,
  UpdateFpmb,
  ApprovalFpmb,
  unApprovalFPMB,
  koreksiFPMB
};
