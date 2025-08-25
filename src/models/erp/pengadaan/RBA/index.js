const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../global');
const redisClient = require('../../../../redisClient');
const ListRealisasiBeritaAcara = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT a.*,
  IF(a.user_app1 IS NOT NULL,'Y','N') AS status_app,
  e.pabrik,e.cabang,e.jumlah_pabrik,e.jumlah_cabang,
  b.no_fbm,d.nama_relasi,f.tgl_fj,f.no_fj,g.tgl_mb AS tgl_sj,g.nopol
FROM tb_m_rpeba a
LEFT JOIN tb_m_fbm b ON b.kode_fbm = a.kode_fbm
LEFT JOIN 
( 
SELECT a.kode_rpeba,a.kode_supp,a.kode_fj,a.kode_mb,
  IF(a.jumlah_pusat>0,'Y','N') AS pabrik,
  IF(a.jumlah_mu>a.jumlah_pusat AND a.qty-a.qty_pabrik_acc>0,'Y','N') AS cabang,
  SUM(IF(a.jumlah_pusat>0,IF(c.pph22='P',a.jumlah_pph,a.jumlah_pusat),0)) AS jumlah_pabrik,
  SUM(IF(a.jumlah_mu>a.jumlah_pusat AND a.qty-a.qty_pabrik_acc>0,(a.qty-a.qty_pabrik_acc)*q.harga_mu,0)) AS jumlah_cabang  
FROM tb_d_rpeba a
LEFT JOIN tb_m_rpeba c ON c.kode_rpeba=a.kode_rpeba
LEFT JOIN tb_m_fbm n ON n.kode_fbm=c.kode_fbm
LEFT JOIN tb_d_fbm s ON s.kode_fbm=n.kode_fbm AND s.id_mb=a.id_mb
LEFT JOIN tb_d_fj q ON q.kode_fj = a.kode_fj AND q.kode_item=a.kode_item AND q.id_fj=s.id_fbm
GROUP BY a.kode_rpeba
) e ON e.kode_rpeba=a.kode_rpeba
LEFT JOIN tb_m_supp c ON c.kode_supp = e.kode_supp
LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi
LEFT JOIN tb_m_fj f ON f.kode_fj=e.kode_fj
LEFT JOIN tb_m_mb g ON g.kode_mb=e.kode_mb
WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`a.no_rpeba like "${params.param1}%"`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`b.via like "${params.param2}%"`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.tgl_rpeba between "${params.param3}"`);
    if (params.param4 !== 'all') {
      conditions.push(`"${params.param4} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`d.nama_relasi like "${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`a.no_reff like "${params.param6}%"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`b.no_fbm like "${params.param7}%"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`e.no_fj like "${params.param8}%"`);
  }
  if (params.param9 === 'A') {
    conditions.push('a.app="N"');
  } else if (params.param9 === '1') {
    conditions.push('a.level_app="1" and a.app="N"');
  } else if (params.param9 === '2') {
    conditions.push('a.level_app="2" and a.app="N"');
  } else if (params.param9 === 'F') {
    conditions.push('a.app="Y"');
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
 order by no_rpeba`;
  return dbEnt.query(selectSql);
};

const quMRPEBA = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select a.*,c.nama_relasi,d.no_fbm
from tb_m_rpeba a
left join tb_m_ekspedisi f on f.ekspedisi=a.via
left join tb_m_supp b on b.kode_supp=a.kode_supp
left join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left outer join tb_m_fbm d on d.kode_fbm=a.kode_fbm 
where a.kode_rpeba= :kode_rpeba
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_rpeba: params.param1,
    },
  });
};
const quDRPEBA = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select a.*,c.nama_relasi,d.no_fbm
from tb_m_rpeba a
left join tb_m_ekspedisi f on f.ekspedisi=a.via
left join tb_m_supp b on b.kode_supp=a.kode_supp
left join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left outer join tb_m_fbm d on d.kode_fbm=a.kode_fbm 
where a.kode_rpeba= :kode_rpeba
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_rpeba: params.param1,
    },
  });
};
const quAfterDialog = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
     SELECT                     
       c.kode_fbm,c.id_fbm,c.kode_item,c.qty,c.diskripsi,c.no_kontrak,c.kode_mb,c.id_mb,
       c.qty_sj,c.qty_pabrik_real,c.qty_sj-c.qty_pabrik_real AS qty_terima,        
       #CASE WHEN n.kustom7='BESI' THEN 
       #  (IFNULL(n.tebal,0)-d.toleransi)*(IFNULL(n.tebal,0)-d.toleransi)*
       #  0.006165 * 
       #  IFNULL(panjang,0) 
       #ELSE
       #   n.berat + d.toleransi 
       #END 
       udf_berat_item(c.kode_item,d.toleransi) AS brtsat,   
       c.satuan,
       d.no_fbm,c.qty_ekspedisi_split,d.no_reff,
       c.qty_pabrik_split,
       d.kode_supp,d.no_mb,d.nopol,d.kode_fj,d.toleransi,d.via,
       f.nama_relasi,       
       l.tgl_mb,m.no_fj,m.tgl_fj,
       n.no_item,q.harga_mu,  
       p.produk AS jenis_produk  
FROM  tb_d_fbm c
LEFT OUTER JOIN tb_m_fbm d ON d.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_m_supp e ON e.kode_supp=d.kode_supp
LEFT OUTER JOIN tb_m_relasi f ON f.kode_relasi=e.kode_relasi
LEFT OUTER JOIN tb_m_ekspedisi k ON k.ekspedisi=d.via
LEFT OUTER JOIN tb_m_mb l ON l.no_mb=d.no_mb
LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
LEFT OUTER JOIN tb_m_item n ON n.kode_item=c.kode_item
LEFT OUTER JOIN tb_d_mb o ON o.kode_mb=l.kode_mb AND o.id_mb=c.id_mb
LEFT OUTER JOIN tb_d_insentif_jenis p ON p.grp=n.grp AND p.kelompok=n.kustom10
LEFT OUTER JOIN tb_d_fj q ON q.kode_fj = d.kode_fj AND q.kode_item=c.kode_item AND q.id_fj=c.id_fbm

WHERE d.kode_fbm= :kode_fbm and d.rba='N' AND d.approval='Y' 
      AND c.qty_pabrik_real > 0

ORDER BY c.kode_fbm,c.id_fbm ASC
   
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_fbm: params.param1,
    },
  });
};
const SimpanRealisasiBeritaAcara = async (body, dbEnt, t) => {
  let kodeRBA;
  try {
    const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      return {
        result: 'Token tidak valid atau sudah digunakan.',
        token: body.token,
      };
    }
    await redisClient.del(tokenKey); // hapus token agar one-time
    const quMRPEBA = `INSERT INTO tb_m_rpeba (kode_rpeba, no_rpeba, tgl_rpeba, tgl_acc, via, kode_mu, total_mu, total_pusat, netto_mu, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, realisasi, no_reff, toleransi, kode_supp, kode_fbm, pph22, norek, total_pph, level_app, user_app1, tgl_app1, user_app2, tgl_app2, app, kode_pdf, catatan_keuangan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDRPEBA = `INSERT INTO tb_d_rpeba (kode_rpeba, id_rpeba, kode_item, diskripsi, satuan, qty, qty_pabrik_real, qty_pabrik_acc, kode_mu, harga_mu, harga_pusat, jumlah_mu, jumlah_pusat, kode_mb, id_mb, berat, no_kontrak, kode_fj, kode_supp, harga_pph, jumlah_pph) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdateFBM = `update tb_m_fbm set rba="Y" where kode_fbm = ?`;
    await getSp_GenerateUcode(body.entitas, 'BA').then((result) => {
      kodeRBA = result[0];
    });
    const valueMRPEBA = [
      kodeRBA[0]['@pUcode'],
      body.no_rpeba,
      body.tgl_rpeba,
      body.tgl_acc,
      body.via,
      body.kode_mu,
      body.total_mu,
      body.total_pusat,
      body.netto_mu,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.realisasi,
      body.no_reff,
      body.toleransi,
      body.kode_supp,
      body.kode_fbm,
      body.pph22,
      body.norek,
      body.total_pph,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.app,
      body.kode_pdf,
      body.catatan_keuangan,
    ];
    for (const rba of body.dataRBA) {
      const quSTD = `INSERT INTO tb_cetakttd (kode_dokumen, nip1) VALUES (?, ?)`;
      await dbEnt.query(quSTD, {
        replacements: [kodeRBA[0]['@pUcode'], body.kode_nip],
        transaction: t,
      });
    }

    await dbEnt.query(quMRPEBA, {
      replacements: valueMRPEBA,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDRPEBA = [
        kodeRBA[0]['@pUcode'],
        detail.id_rpeba,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_pabrik_real,
        detail.qty_pabrik_acc,
        detail.kode_mu,
        detail.harga_mu,
        detail.harga_pusat,
        detail.jumlah_mu,
        detail.jumlah_pusat,
        detail.kode_mb,
        detail.id_mb,
        detail.berat,
        detail.no_kontrak,
        detail.kode_fj,
        detail.kode_supp,
        detail.harga_pph,
        detail.jumlah_pph,
      ];

      await dbEnt.query(quDRPEBA, {
        replacements: valueDRPEBA,
        transaction: t,
      });
    }
    if (body.kode_fbm !== '') {
      await dbEnt.query(quUpdateFBM, {
        replacements: [body.kode_fbm],
        transaction: t,
      });
    }
    return {
      ...body,
      kode_rpeba: valueMRPEBA[0],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateRealisasiBeritaAcara = async (body, dbEnt, t) => {
  try {
    const quMRBA = `UPDATE tb_m_rpeba SET no_rpeba = ?, tgl_rpeba = ?, tgl_acc = ?, via = ?, kode_mu = ?, total_mu = ?, total_pusat = ?, netto_mu = ?, total_berat = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, realisasi = ?, no_reff = ?, toleransi = ?, kode_supp = ?, kode_fbm = ?, pph22 = ?, norek = ?, total_pph = ?, level_app = ?, user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, app = ?, kode_pdf = ?, catatan_keuangan = ? WHERE kode_rpeba = ?`;
    const quDRPEBA = `INSERT INTO tb_d_rpeba (kode_rpeba, id_rpeba, kode_item, diskripsi, satuan, qty, qty_pabrik_real, qty_pabrik_acc, kode_mu, harga_mu, harga_pusat, jumlah_mu, jumlah_pusat, kode_mb, id_mb, berat, no_kontrak, kode_fj, kode_supp, harga_pph, jumlah_pph) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDelDRBA = `DELETE FROM tb_d_rpeba WHERE kode_rpeba = ?`;
    const quUpdateFBM = `update tb_m_fbm set rba="Y" where kode_fbm = ?`;

    const valueMRBA = [
      body.no_rpeba,
      body.tgl_rpeba,
      body.tgl_acc,
      body.via,
      body.kode_mu,
      body.total_mu,
      body.total_pusat,
      body.netto_mu,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.realisasi,
      body.no_reff,
      body.toleransi,
      body.kode_supp,
      body.kode_fbm,
      body.pph22,
      body.norek,
      body.total_pph,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.app,
      body.kode_pdf,
      body.catatan_keuangan,
      body.kode_rpeba,
    ];

    await dbEnt.query(quMRBA, {
      replacements: valueMRBA,
      transaction: t,
    });

    await dbEnt.query(quDelDRBA, {
      replacements: [body.kode_rpeba],
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDRPEBA = [
        body.kode_rpeba,
        detail.id_rpeba,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_pabrik_real,
        detail.qty_pabrik_acc,
        detail.kode_mu,
        detail.harga_mu,
        detail.harga_pusat,
        detail.jumlah_mu,
        detail.jumlah_pusat,
        detail.kode_mb,
        detail.id_mb,
        detail.berat,
        detail.no_kontrak,
        detail.kode_fj,
        detail.kode_supp,
        detail.harga_pph,
        detail.jumlah_pph,
      ];

      await dbEnt.query(quDRPEBA, {
        replacements: valueDRPEBA,
        transaction: t,
      });
    }
    if (body.kode_fbm !== '') {
      await dbEnt.query(quUpdateFBM, {
        replacements: [body.kode_fbm],
        transaction: t,
      });
    }

    return {
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListRealisasiBeritaAcara,
  quMRPEBA,
  quDRPEBA,
  SimpanRealisasiBeritaAcara,
  quAfterDialog,
  UpdateRealisasiBeritaAcara,
};
