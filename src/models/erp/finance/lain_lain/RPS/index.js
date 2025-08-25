const { moment } = require('moment');
const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../global');

const ListPembebenanSelisihBarang = async (connection, params) => {
  let conditions = [];
  selectSql = `
        SELECT a.*,
   /*IFNULL(a.jml_perusahaan,0)+*/IFNULL(a.jml_beban,0) as nilai_beban,
   IFNULL(a.jml_perusahaan,0)+IFNULL(a.jml_beban,0) as jumlah,
   CONCAT(a.level_app," / 6") AS status_app,
   #IF(user_app1 IS NOT NULL,"Y","N") AS status_hitung,
   a.app AS status_hitung,
   b.no_dokumen,b.tgl_dokumen 
FROM tb_m_rps a
LEFT JOIN tb_m_keuangan b ON b.kode_rps=a.kode_rps WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_rps LIKE '${params.param1}'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_rps BETWEEN '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
    }
  }

  if (params.param4 !== 'all') {
    if (params.param4 === 'O') {
      conditions.push(`a.posting = 'N'`);
    } else if (params.param4 === 'H') {
      conditions.push(`a.level_app="1" and a.app="N" and a.user_app1 IS NULL`);
    } else if (params.param4 === 'A') {
      conditions.push(`a.app="N" and a.user_app1 IS NOT NULL`);
    } else if (params.param4 === '1') {
      conditions.push(`a.level_app="1" and a.app="N" and a.user_app1 IS NULL`);
    } else if (params.param4 === '2') {
      conditions.push(`a.level_app="2" and a.app="N" and a.user_app2 IS NULL`);
    } else if (params.param4 === '3') {
      conditions.push(`a.level_app="3" and a.app="N" and a.user_app3 IS NULL`);
    } else if (params.param4 === '4') {
      conditions.push(`a.level_app="4" and a.app="N" and a.user_app4 IS NULL`);
    } else if (params.param4 === '5') {
      conditions.push(`a.level_app="5" and a.app="N" and a.user_app5 IS NULL`);
    } else if (params.param4 === '6') {
      conditions.push(`a.level_app="6" and a.app="N" and a.user_app6 IS NULL`);
    } else if (params.param4 === 'F') {
      conditions.push(`a.app="Y" and a.posting="N"`);
    } else if (params.param4 === 'P') {
      conditions.push(`a.posting="Y"`);
    } else if (params.param4 === 'C') {
      conditions.push(`a.app IS NULL and a.posting IS NULL`);
    }
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }

  return connection.query(selectSql);
};
const SimpanProsesPembebenanSelisihBarang = async (body, connection, t) => {
  let kodeRPS;
  try {
    const [result] = await getSp_GenerateUcode(body.entitas, 'JR');
    kodeRPS = result[0]['@pUcode'];
    const quMaster = `INSERT INTO tb_m_rps (kode_rps, no_rps, tgl_rps, jml_perusahaan, jml_beban, level_app, user_app1, tgl_app1, user_app2, tgl_app2, user_app3, tgl_app3, user_app4, tgl_app4, user_app5, tgl_app5, user_app6, tgl_app6, app, posting, user_posting, tgl_posting, catatan, user_pic, tgl_pic, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quDetail = `INSERT INTO tb_d_rps (kode_rps, id_rps, kode_subledger, no_subledger, nama_subledger, jabatan, persen, nilai, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdatePS = `Update tb_d_ps set kode_rps = ? where kode_ps = ? and id_ps = ?`;
    const valueMaster = [
      kodeRPS,
      body.no_rps,
      body.tgl_rps,
      body.jml_perusahaan,
      body.jml_beban,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.user_app3,
      body.tgl_app3,
      body.user_app4,
      body.tgl_app4,
      body.user_app5,
      body.tgl_app5,
      body.user_app6,
      body.tgl_app6,
      body.app,
      body.posting,
      body.user_posting,
      body.tgl_posting,
      body.catatan,
      body.user_pic,
      body.tgl_pic,
      body.userid,
      body.tgl_update,
    ];

    await connection.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDetail = [
        kodeRPS,
        detail.id_rps,
        detail.kode_subledger,
        detail.no_subledger,
        detail.nama_subledger,
        detail.jabatan,
        detail.persen,
        detail.nilai,
        detail.catatan,
      ];
      await connection.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
    for (const ps of body.detail_ps) {
      const valueUpdatePS = [kodeRPS, ps.kode_ps, ps.id_ps];
      await connection.query(quUpdatePS, {
        replacements: valueUpdatePS,
        transaction: t,
      });
    }
    return {
      kodo_dokumen: kodeRPS,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data:  ${error.message}`);
  }
};

const MasterDetailRPS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const quMaster = `select a.*,
  IFNULL(jml_perusahaan,0)+IFNULL(jml_beban,0) as jumlah
from tb_m_rps a
where a.kode_rps = :kode_rps`;
  const quPS = `SELECT
  IF(d.kode_sumber="PS","PS", 
  IF(IFNULL(a.kode_opname,"")<>"","Stok Opname","FBM")) AS dok,
  m.no_ps,m.tgl_ps,i.nama_item,g.nama_gudang,
  d.qty_std*-1 AS qty_std,
  IFNULL(d.catatan,"Manual pembebanan") AS alasan,
  ROUND(d.jumlah_rp,0)*-1 AS nominal,
  d.kode_ps,d.id_ps,
  IF(d.beban IS NULL,"N","Y") AS pilih
FROM tb_d_ps d
LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps 
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
LEFT JOIN tb_opname a ON a.kode_opname=d.kode_sumber
LEFT JOIN tb_m_fbm b ON b.kode_fbm=d.kode_sumber
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE d.kode_rps = :kode_rps
ORDER BY m.tgl_ps DESC`;
  const quDetail = `SELECT a.*
FROM tb_d_rps a
WHERE a.kode_rps=:kode_rps`;

  const [DataPS] = await dbEnt.query(quPS, {
    replacements: {
      kode_rps: params.param1,
    },
  });
  const [master] = await dbEnt.query(quMaster, {
    replacements: {
      kode_rps: params.param1,
    },
  });
  const [detail] = await dbEnt.query(quDetail, {
    replacements: {
      kode_rps: params.param1,
    },
  });
  return {
    master: master[0],
    detail: detail,
    DataPS: DataPS,
  };
};

const UpdatePembebenanSelisihBarang = async (body, connection, t) => {
  try {
    const quMaster = `UPDATE tb_m_rps SET no_rps = ?, tgl_rps = ?, jml_perusahaan = ?, jml_beban = ?, level_app = ?, user_app1 = ?, tgl_app1 = ?, user_app2 = ?, tgl_app2 = ?, user_app3 = ?, tgl_app3 = ?, user_app4 = ?, tgl_app4 = ?, user_app5 = ?, tgl_app5 = ?, user_app6 = ?, tgl_app6 = ?, app = ?, posting = ?, user_posting = ?, tgl_posting = ?, catatan = ?, user_pic = ?, tgl_pic = ?, userid = ?, tgl_update = ? WHERE kode_rps = ?`;
    const quDetail = `INSERT INTO tb_d_rps (kode_rps, id_rps, kode_subledger, no_subledger, nama_subledger, jabatan, persen, nilai, catatan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDelDetail = `DELETE FROM tb_d_rps WHERE kode_rps = ?`;
    const valueMaster = [
      body.no_rps,
      body.tgl_rps,
      body.jml_perusahaan,
      body.jml_beban,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.user_app2,
      body.tgl_app2,
      body.user_app3,
      body.tgl_app3,
      body.user_app4,
      body.tgl_app4,
      body.user_app5,
      body.tgl_app5,
      body.user_app6,
      body.tgl_app6,
      body.app,
      body.posting,
      body.user_posting,
      body.tgl_posting,
      body.catatan,
      body.user_pic,
      body.tgl_pic,
      body.userid,
      body.tgl_update,
      body.kode_rps,
    ];

    await connection.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    await connection.query(quDelDetail, {
      replacements: [body.kode_rps],
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDetail = [
        body.kode_rps,
        detail.id_rps,
        detail.kode_subledger,
        detail.no_subledger,
        detail.nama_subledger,
        detail.jabatan,
        detail.persen,
        detail.nilai,
        detail.catatan,
      ];
      await connection.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data:  ${error.message}`);
  }
};

const PembatalanPSRPS = async (body, connection, t) => {
  try {
    const quUpdateDPS = `UPDATE tb_d_ps SET batal_beban = "Y", batal_alasan = ?, batal_userid = ?, batal_tanggal = NOW() WHERE kode_ps = ? AND id_ps = ?`;
    const valueUpdateDPS = [body.batal_alasan, body.batal_userid, body.kode_ps, body.id_ps];
    await connection.query(quUpdateDPS, {
      replacements: valueUpdateDPS,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data:  ${error.message}`);
  }
};
module.exports = {
  ListPembebenanSelisihBarang,
  SimpanProsesPembebenanSelisihBarang,
  MasterDetailRPS,
  UpdatePembebenanSelisihBarang,
  PembatalanPSRPS,
};
