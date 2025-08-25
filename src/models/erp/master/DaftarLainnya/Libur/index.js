const { initializeBranchConnections } = require('../../../../../config/orm');

const buRefreshLiburClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_m_libur
       WHERE YEAR(tgl_libur) = YEAR(NOW())`;
  return dbEnt.query(selectSql);
};

const SimpanLibur = async (body, dbEnt, t) => {
  try {
    // console.log('body', body);
    if (!Array.isArray(body.libur)) {
      throw new Error("Data 'libur' tidak valid atau tidak tersedia.");
    }

    // Ambil semua tanggal libur lama dari DB (hanya tahun berjalan)
    const liburLamaDb = await dbEnt.query(
      `SELECT tgl_libur FROM tb_m_libur
       WHERE YEAR(tgl_libur) = YEAR(NOW())`,
      {
        type: dbEnt.QueryTypes.SELECT,
        transaction: t,
      },
    );
    const tglLiburLamaArray = liburLamaDb.map((item) => item.tgl_libur);

    // Hapus data yang tidak ada di input body (sinkronisasi)
    const tglLiburUntukHapus = tglLiburLamaArray.filter((tglLibur) => {
      return !body.libur.some((item) => item.tgl_libur === tglLibur || item.tgl_libur_lama === tglLibur);
    });

    if (tglLiburUntukHapus.length > 0) {
      await dbEnt.query('DELETE FROM tb_m_libur WHERE tgl_libur IN (:tgl_libur)', {
        replacements: { tgl_libur: tglLiburUntukHapus },
        transaction: t,
      });
    }

    // Proses Insert/Update/Rename
    for (const item of body.libur) {
      const { tgl_libur, tgl_libur_lama, keterangan, userid, tgl_update } = item;

      if (tgl_libur_lama && tgl_libur_lama !== tgl_libur) {
        // Rename primary key: hapus yang lama, insert yang baru
        await dbEnt.query('DELETE FROM tb_m_libur WHERE tgl_libur = :tgl_libur_lama', {
          replacements: { tgl_libur_lama },
          transaction: t,
        });

        await dbEnt.query(
          `INSERT INTO tb_m_libur 
           (tgl_libur, keterangan, userid, tgl_update) 
           VALUES (?, ?, ?, ?)`,
          {
            replacements: [tgl_libur, keterangan, userid, tgl_update],
            transaction: t,
          },
        );
      } else {
        // Normal upsert
        const query = `
          INSERT INTO tb_m_libur 
          (tgl_libur, keterangan, userid, tgl_update)
          VALUES (?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            keterangan = VALUES(keterangan),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update)
        `;
        const values = [tgl_libur, keterangan, userid, tgl_update];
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

module.exports = {
  buRefreshLiburClick,
  SimpanLibur,
};
