const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const ListRBAKonsolidasi = async (ent, params) => {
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
LEFT JOIN tb_m_mb g ON g.kode_mb=e.kode_mb WHERE
   `;

  if (params.param1 !== 'all') {
    conditions.push(`a.tgl_rpeba  between '${params.param1}'`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.no_rpeba like '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`b.via like '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`d.nama_relasi like '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`a.no_reff like '${params.param6}%'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`b.no_fbm like '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`f.no_fj like '${params.param8}%'`);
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

  if (params.param10 === 'Lunas') {
    conditions.push('(ifnull(f.netto_mu,0)<=ifnull(f.lunas_mu,0)+ifnull(f.memo_mu,0)+ifnull(f.uang_muka_mu,0))');
  } else if (params.param10 === 'Lunas Sebagian') {
    conditions.push(`(ifnull(f.lunas_mu,0)+ifnull(f.memo_mu,0)+ifnull(f.uang_muka_mu,0)>0) and 
      (ifnull(f.netto_mu,0)>ifnull(f.lunas_mu,0)+ifnull(f.memo_mu,0)+ifnull(f.uang_muka_mu,0))`);
  } else if (params.param10 === 'Belum Lunas') {
    conditions.push('(IFNULL(f.lunas_mu,0)+IFNULL(f.memo_mu,0)+IFNULL(f.uang_muka_mu,0)<=0 )');
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }

  selectSql += ` order by no_rpeba`;
  return dbEnt.query(selectSql);
};

const UpdateRBAKonsolidasi = async (body, dbEnt, t) => {
  try {
    if (body.param1 === 'catatan') {
      const quUpdateCatatan = `UPDATE tb_m_rpeba SET catatan_konsol = ? WHERE kode_rpeba = ?`;
      await dbEnt.query(quUpdateCatatan, {
        replacements: [body.catatan, body.kode_rpeba],
        transaction: t,
      });
    } else {
      if (body.kirim_pabrik === 'Y') {
        dbEnt.query(`UPDATE tb_m_rpeba SET kirim_pabrik = "Y", tgl_pabrik = NOW() WHERE kode_rpeba = ?`, {
          replacements: [body.kode_rpeba],
          transaction: t,
        });

        dbEnt.query(
          `UPDATE tb_m_kbk SET pu_serah = "Y", pu_tanggal = NOW(), pu_userid = ? WHERE kode_fbm = ? AND kode_entitas = ?`,
          {
            replacements: [body.userid, body.kode_fbm, body.entitas],
            transaction: t,
          },
        );
      } else {
        dbEnt.query(`UPDATE tb_m_rpeba SET kirim_pabrik = "N", tgl_pabrik = NULL WHERE kode_rpeba = ?`, {
          replacements: [body.kode_rpeba],
          transaction: t,
        });
        dbEnt.query(
          `UPDATE tb_m_kbk SET pu_serah = NULL, pu_tanggal = NULL, pu_userid = NULL WHERE kode_fbm = ? AND kode_entitas = ?`,
          {
            replacements: [body.kode_fbm, body.entitas],
            transaction: t,
          },
        );
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const MasterRBAKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWARNING = `SET SQL_WARNINGS=0;`;
  const selectSql = `
        select a.*,c.nama_relasi,d.no_fbm
from tb_m_rpeba a
left join tb_m_ekspedisi f on f.ekspedisi=a.via
left join tb_m_supp b on b.kode_supp=a.kode_supp
left join tb_m_relasi c on c.kode_relasi=b.kode_relasi
left outer join tb_m_fbm d on d.kode_fbm=a.kode_fbm 
where a.kode_rpeba= :kode_rpeba
   `;
  return dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setSQLWARNING))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: { kode_rpeba: params.param1 },
      }),
    );
};
const DetailRBAKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWARNING = `SET SQL_WARNINGS=0;`;
  const selectSql = `select a.*,
       b.no_item, 
       #CASE WHEN b.kustom7='BESI' THEN 
       #  (IFNULL(b.tebal,0)-c.toleransi)*(IFNULL(b.tebal,0)-c.toleransi)*
       #  0.006165 * 
       #  IFNULL(b.panjang,0) 
       #ELSE
       #   b.berat + c.toleransi 
       #END                
       udf_berat_item(a.kode_item,c.toleransi) AS brtsat,      
       d.no_fj,d.tgl_fj,e.tgl_mb,e.nopol,
       g.nama_relasi as nama_supp   
from tb_d_rpeba a 
left outer join tb_m_rpeba c on c.kode_rpeba=a.kode_rpeba
left outer join tb_m_item b on b.kode_item=a.kode_item
left outer join tb_m_fj d on d.kode_fj=a.kode_fj
left outer join tb_m_mb e on e.kode_mb=a.kode_mb
LEFT OUTER JOIN tb_m_supp f ON f.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi g ON g.kode_relasi=f.kode_relasi
LEFT OUTER JOIN tb_d_insentif_jenis p ON p.grp=b.grp AND p.kelompok=b.kustom10

where a.kode_rpeba= :kode_rpeba
   `;
  return dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setSQLWARNING))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: { kode_rpeba: params.param1 },
      }),
    );
};

const ApprovalRBAKonsolidasi = async (body, dbEnt, t) => {
  try {
    if (body.dataRBA.length > 1) {
      for (const rba of body.dataRBA) {
        const quSTD = `UPDATE tb_cetakttd set nip3 = ? where kode_dokumen = ?`;
        const quApproval = `UPDATE tb_m_rpeba SET user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, level_app = ?, app = ?, approval = ?, tgl_approval = ?, catatan_konsol = ? WHERE kode_rpeba = ? `;
        const quApprovalValues = [
          rba.user_app1,
          rba.tgl_app1,
          rba.user_app2,
          rba.tgl_app2,
          rba.level_app,
          rba.app,
          rba.approval,
          rba.tgl_approval,
          rba.catatan_konsol,
          rba.kode_rpeba,
        ];
        await dbEnt.query(quApproval, {
          replacements: quApprovalValues,
          transaction: t,
        });
        await dbEnt.query(quSTD, {
          replacements: [body.kode_nip, rba.kode_rpeba],
          transaction: t,
        });
      }
    } else {
      for (const rba of body.dataRBA) {
        const quSTD = `UPDATE tb_cetakttd set nip3 = ? where kode_dokumen = ?`;
        const quApproval = `UPDATE tb_m_rpeba SET user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, level_app = ?, app = ?, approval = ?, tgl_approval = ?, catatan_konsol = ? WHERE kode_rpeba = ? `;
        const quApprovalValues = [
          rba.user_app1,
          rba.tgl_app1,
          rba.user_app2,
          rba.tgl_app2,
          rba.level_app,
          rba.app,
          rba.approval,
          rba.tgl_approval,
          rba.catatan_konsol,
          rba.kode_rpeba,
        ];
        await dbEnt.query(quApproval, {
          replacements: quApprovalValues,
          transaction: t,
        });
        await dbEnt.query(quSTD, {
          replacements: [body.kode_nip, rba.kode_rpeba],
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const DialogFBMRBAKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select distinct a.kode_fbm,a.no_fbm,a.tgl_fbm,a.via,a.pph22,a.no_reff 
from tb_m_fbm a
left outer join tb_d_fbm b on b.kode_fbm = a.kode_fbm
where a.rba='N' AND b.qty_pabrik_real > 0 AND a.approval <>'B' order by a.no_fbm
   `;
  return dbEnt.query(selectSql);
};
module.exports = {
  ListRBAKonsolidasi,
  UpdateRBAKonsolidasi,
  MasterRBAKonsolidasi,
  DetailRBAKonsolidasi,
  ApprovalRBAKonsolidasi,
  DialogFBMRBAKonsolidasi,
};
