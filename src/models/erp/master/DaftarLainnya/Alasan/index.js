const { initializeBranchConnections } = require('../../../../../config/orm');

const buRefreshAlasanClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_m_alasan ORDER BY alasan`;
  return dbEnt.query(selectSql);
};
const buEditAlasanClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_m_alasan
WHERE alasan =:alasan 
`;
  return dbEnt.query(selectSql, {
    replacements: {
      alasan: params.param1,
    },
  });
};
const SimpanAlasan = async (body, dbEnt, t) => {
  try {
    // Ambil semua alasan lama dari DB
    const alasanLamaDb = await dbEnt.query('SELECT alasan FROM tb_m_alasan', {
      type: dbEnt.QueryTypes.SELECT,
      transaction: t,
    });
    const alasanLamaArray = alasanLamaDb.map((item) => item.alasan);
    // const alasanBaruArray = body.alasan.map((item) => item.alasan);

    // Hapus data yang tidak ada di input body (sinkronisasi)
    const alasanUntukHapus = alasanLamaArray.filter((alasan) => {
      return !body.alasan.some((item) => item.alasan === alasan || item.alasan_lama === alasan);
    });

    if (alasanUntukHapus.length > 0) {
      await dbEnt.query('DELETE FROM tb_m_alasan WHERE alasan IN (:alasan)', {
        replacements: { alasan: alasanUntukHapus },
        transaction: t,
      });
    }

    // Proses Insert/Update/Rename
    for (const item of body.alasan) {
      const { alasan, alasan_lama, dok, hitung_kpi, userid, tgl_update } = item;

      if (alasan_lama && alasan_lama !== alasan) {
        // Rename primary key: hapus yang lama, insert yang baru
        await dbEnt.query('DELETE FROM tb_m_alasan WHERE alasan = :alasan_lama', {
          replacements: { alasan_lama },
          transaction: t,
        });

        await dbEnt.query(
          `INSERT INTO tb_m_alasan 
            (alasan, dok, hitung_kpi, userid, tgl_update) 
           VALUES (?, ?, ?, ?, ?)`,
          {
            replacements: [alasan, dok, hitung_kpi, userid, tgl_update],
            transaction: t,
          },
        );
      } else {
        // Normal upsert
        const query = `
          INSERT INTO tb_m_alasan 
          (alasan, dok, hitung_kpi, userid, tgl_update)
          VALUES (?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            dok = VALUES(dok),
            hitung_kpi = VALUES(hitung_kpi),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update)
        `;
        const values = [alasan, dok, hitung_kpi, userid, tgl_update];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error syncing data:', error);
    throw new Error(`Error syncing data: ${error.original ?? error}`);
  }
};

const UpdateAlasan = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_alasan SET alasan = ?, dok = ?, hitung_kpi = ?, userid = ?, tgl_update = ?`;
    const values = [body.alasan, body.dok, body.hitung_kpi, body.userid, body.tgl_update];

    await dbEnt.query(query, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  buRefreshAlasanClick,
  buEditAlasanClick,
  SimpanAlasan,
  UpdateAlasan,
};
