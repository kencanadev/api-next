const { initializeBranchConnections } = require('../../../../../config/orm');

const ListMerek = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_merek order by merek `;
  return dbEnt.query(selectSql);
};
const SimpanMerek = async (body, dbEnt, t) => {
  try {
    if (!Array.isArray(body.merek)) {
      throw new Error("Data 'merek' tidak valid atau tidak tersedia.");
    }

    const merekLamaDb = await dbEnt.query(`SELECT * FROM tb_m_merek ORDER BY merek`, {
      type: dbEnt.QueryTypes.SELECT,
      transaction: t,
    });
    const merekLamaArray = merekLamaDb.map((item) => item.merek);

    const merekUntukHapus = merekLamaArray.filter((merek) => {
      return !body.merek.some((item) => item.merek === merek || item.merek_lama === merek);
    });

    const merekTidakBisaDihapus = [];
    const merekUntukHapusValid = [];

    for (const k of merekUntukHapus) {
      const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE kustom4 = ?`, {
        replacements: [k],
        transaction: t,
        type: dbEnt.QueryTypes.SELECT,
      });
      if (result.count === 0) {
        merekUntukHapusValid.push(k);
      } else {
        merekTidakBisaDihapus.push(k);
      }
    }

    if (merekUntukHapusValid.length > 0) {
      await dbEnt.query(`DELETE FROM tb_m_merek WHERE merek IN (:merek)`, {
        replacements: { merek: merekUntukHapusValid },
        transaction: t,
      });
    }

    const gagalRename = [];

    for (const item of body.merek) {
      const { merek, merek_lama, userid, tgl_update } = item;

      if (merek_lama && merek_lama !== merek) {
        const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE kustom4 = ?`, {
          replacements: [merek_lama],
          transaction: t,
          type: dbEnt.QueryTypes.SELECT,
        });
        if (result.count > 0) {
          gagalRename.push(merek_lama);
          continue; // skip insert
        }

        await dbEnt.query(`DELETE FROM tb_m_merek WHERE merek = :merek_lama`, {
          replacements: { merek_lama },
          transaction: t,
        });

        await dbEnt.query(`INSERT INTO tb_m_merek (merek, userid, tgl_update) VALUES (?, ?, ?)`, {
          replacements: [merek, userid, tgl_update],
          transaction: t,
        });
      } else {
        const query = `
          INSERT INTO tb_m_merek 
          (merek, userid, tgl_update)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            merek = VALUES(merek),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update)
        `;
        const values = [merek, userid, tgl_update];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }

    // Tambahkan logging jika ada yang gagal
    if (merekTidakBisaDihapus.length > 0 || gagalRename.length > 0) {
      const msg = [];
      if (merekTidakBisaDihapus.length > 0) {
        msg.push(`❌ Tidak bisa menghapus merek karena masih digunakan: ${merekTidakBisaDihapus.join(', ')}`);
      }
      if (gagalRename.length > 0) {
        msg.push(`⚠️ Tidak bisa rename merek karena masih digunakan: ${gagalRename.join(', ')}`);
      }
      console.warn(msg.join('\n'));
    }
  } catch (error) {
    console.error('Error syncing data:', error);
    throw new Error(`Error syncing data: ${error.message ?? error}`);
  }
};

module.exports = {
  ListMerek,
  SimpanMerek,
};
