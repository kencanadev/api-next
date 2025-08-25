const { initializeBranchConnections } = require('../../../../../config/orm');

const buRefreshKelompokProdukClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select * from tb_m_kelompok
  order by kelompok`;
  return dbEnt.query(selectSql);
};

// const SimpanKelompokProduk = async (body, dbEnt, t) => {
//   try {
//     if (!Array.isArray(body.kelompok)) {
//       throw new Error("Data 'kelompok' tidak valid atau tidak tersedia.");
//     }

//     // Ambil semua kelompok lama dari DB
//     const kelompokLamaDb = await dbEnt.query(`SELECT kelompok FROM tb_m_kelompok ORDER BY kelompok`, {
//       type: dbEnt.QueryTypes.SELECT,
//       transaction: t,
//     });
//     const kelompokLamaArray = kelompokLamaDb.map((item) => item.kelompok);

//     // Hapus data yang tidak ada di input body (sinkronisasi)
//     const kelompokUntukHapus = kelompokLamaArray.filter((k) => {
//       return !body.kelompok.some((item) => item.kelompok === k || item.kelompok_lama === k);
//     });

//     if (kelompokUntukHapus.length > 0) {
//       await dbEnt.query('DELETE FROM tb_m_kelompok WHERE kelompok IN (:kelompok)', {
//         replacements: { kelompok: kelompokUntukHapus },
//         transaction: t,
//       });
//     }

//     // Proses Insert/Update/Rename
//     for (const item of body.kelompok) {
//       const { kelompok, kelompok_lama, userid, tgl_update } = item;

//       if (kelompok_lama && kelompok_lama !== kelompok) {
//         // Rename primary key: hapus yang lama, insert yang baru
//         await dbEnt.query('DELETE FROM tb_m_kelompok WHERE kelompok = :kelompok_lama', {
//           replacements: { kelompok_lama },
//           transaction: t,
//         });

//         await dbEnt.query(
//           `INSERT INTO tb_m_kelompok
//            (kelompok, userid, tgl_update)
//            VALUES (?, ?, ?)`,
//           {
//             replacements: [kelompok, userid, tgl_update],
//             transaction: t,
//           },
//         );
//       } else {
//         // Normal upsert
//         const query = `
//           INSERT INTO tb_m_kelompok
//           (kelompok, userid, tgl_update)
//           VALUES (?, ?, ?)
//           ON DUPLICATE KEY UPDATE
//             userid = VALUES(userid),
//             tgl_update = VALUES(tgl_update)
//         `;
//         const values = [kelompok, userid, tgl_update];
//         await dbEnt.query(query, {
//           replacements: values,
//           transaction: t,
//         });
//       }
//     }
//   } catch (error) {
//     console.error('Error syncing data:', error);
//     throw new Error(`Error syncing data: ${error.original ?? error.message}`);
//   }
// };
const SimpanKelompokProduk = async (body, dbEnt, t) => {
  try {
    if (!Array.isArray(body.kelompok)) {
      throw new Error("Data 'kelompok' tidak valid atau tidak tersedia.");
    }

    const kelompokLamaDb = await dbEnt.query(`SELECT * FROM tb_m_kelompok ORDER BY kelompok`, {
      type: dbEnt.QueryTypes.SELECT,
      transaction: t,
    });
    const kelompokLamaArray = kelompokLamaDb.map((item) => item.kelompok);

    const kelompokUntukHapus = kelompokLamaArray.filter((kelompok) => {
      return !body.kelompok.some((item) => item.kelompok === kelompok || item.kelompok_lama === kelompok);
    });

    const kelompokTidakBisaDihapus = [];
    const kelompokUntukHapusValid = [];

    for (const k of kelompokUntukHapus) {
      const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE kustom10 = ?`, {
        replacements: [k],
        transaction: t,
        type: dbEnt.QueryTypes.SELECT,
      });
      if (result.count === 0) {
        kelompokUntukHapusValid.push(k);
      } else {
        kelompokTidakBisaDihapus.push(k);
      }
    }

    if (kelompokUntukHapusValid.length > 0) {
      await dbEnt.query(`DELETE FROM tb_m_kelompok WHERE kelompok IN (:kelompok)`, {
        replacements: { kelompok: kelompokUntukHapusValid },
        transaction: t,
      });
    }

    const gagalRename = [];

    for (const item of body.kelompok) {
      const { kelompok, kelompok_lama, userid, tgl_update } = item;

      if (kelompok_lama && kelompok_lama !== kelompok) {
        const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE kustom10 = ?`, {
          replacements: [kelompok_lama],
          transaction: t,
          type: dbEnt.QueryTypes.SELECT,
        });
        if (result.count > 0) {
          gagalRename.push(kelompok_lama);
          continue; // skip insert
        }

        await dbEnt.query(`DELETE FROM tb_m_kelompok WHERE kelompok = :kelompok_lama`, {
          replacements: { kelompok_lama },
          transaction: t,
        });

        await dbEnt.query(`INSERT INTO tb_m_kelompok (kelompok, userid, tgl_update) VALUES (?, ?, ?)`, {
          replacements: [kelompok, userid, tgl_update],
          transaction: t,
        });
      } else {
        const query = `
          INSERT INTO tb_m_kelompok 
          (kelompok, userid, tgl_update)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            kelompok = VALUES(kelompok),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update)
        `;
        const values = [kelompok, userid, tgl_update];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }

    // Tambahkan logging jika ada yang gagal
    if (kelompokTidakBisaDihapus.length > 0 || gagalRename.length > 0) {
      const msg = [];
      if (kelompokTidakBisaDihapus.length > 0) {
        msg.push(`❌ Tidak bisa menghapus kelompok karena masih digunakan: ${kelompokTidakBisaDihapus.join(', ')}`);
      }
      if (gagalRename.length > 0) {
        msg.push(`⚠️ Tidak bisa rename kelompok karena masih digunakan: ${gagalRename.join(', ')}`);
      }
      console.warn(msg.join('\n'));
    }
  } catch (error) {
    console.error('Error syncing data:', error);
    throw new Error(`Error syncing data: ${error.message ?? error}`);
  }
};

module.exports = {
  buRefreshKelompokProdukClick,
  SimpanKelompokProduk,
};
