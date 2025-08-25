const { initializeBranchConnections } = require('../../../../../config/orm');
const moment = require('moment');
const ListKategori = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select *, 
 EXISTS(SELECT grp FROM tb_m_item WHERE grp=kategori) AS ada
from tb_m_kategori
order by kategori
   `;
  return dbEnt.query(selectSql);
};
const SimpanKategori = async (body, dbEnt, t) => {
  try {
    if (!Array.isArray(body.kategori)) {
      throw new Error("Data 'kategori' tidak valid atau tidak tersedia.");
    }

    const kategoriLamaDb = await dbEnt.query(`SELECT * FROM tb_m_kategori ORDER BY kategori`, {
      type: dbEnt.QueryTypes.SELECT,
      transaction: t,
    });
    const kategoriLamaArray = kategoriLamaDb.map((item) => item.kategori);

    const kategoriUntukHapus = kategoriLamaArray.filter((kategori) => {
      return !body.kategori.some((item) => item.kategori === kategori || item.kategori_lama === kategori);
    });

    const kategoriTidakBisaDihapus = [];
    const kategoriUntukHapusValid = [];

    for (const k of kategoriUntukHapus) {
      const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE grp = ?`, {
        replacements: [k],
        transaction: t,
        type: dbEnt.QueryTypes.SELECT,
      });
      if (result.count === 0) {
        kategoriUntukHapusValid.push(k);
      } else {
        kategoriTidakBisaDihapus.push(k);
      }
    }

    if (kategoriUntukHapusValid.length > 0) {
      await dbEnt.query(`DELETE FROM tb_m_kategori WHERE kategori IN (:kategori)`, {
        replacements: { kategori: kategoriUntukHapusValid },
        transaction: t,
      });
    }

    const gagalRename = [];

    for (const item of body.kategori) {
      const { kategori, kategori_lama, userid, tgl_update, prioritas, rumus, kali } = item;

      if (kategori_lama && kategori_lama !== kategori) {
        const [result] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_item WHERE grp = ?`, {
          replacements: [kategori_lama],
          transaction: t,
          type: dbEnt.QueryTypes.SELECT,
        });
        if (result.count > 0) {
          gagalRename.push(kategori_lama);
          continue; // skip insert
        }

        await dbEnt.query(`DELETE FROM tb_m_kategori WHERE kategori = :kategori_lama`, {
          replacements: { kategori_lama },
          transaction: t,
        });

        await dbEnt.query(`INSERT INTO tb_m_kategori (kategori, userid, tgl_update) VALUES (?, ?, ?)`, {
          replacements: [kategori, userid, tgl_update],
          transaction: t,
        });
      } else {
        const query = `
          INSERT INTO tb_m_kategori 
          (kategori, userid, tgl_update, prioritas, rumus, kali)
          VALUES (?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            kategori = VALUES(kategori),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update),
            prioritas = VALUES(prioritas),
            rumus = VALUES(rumus),
            kali = VALUES(kali)
        `;
        const values = [kategori, userid, tgl_update, prioritas, rumus, kali];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }

    // Tambahkan logging jika ada yang gagal
    if (kategoriTidakBisaDihapus.length > 0 || gagalRename.length > 0) {
      const msg = [];
      if (kategoriTidakBisaDihapus.length > 0) {
        msg.push(`❌ Tidak bisa menghapus kategori karena masih digunakan: ${kategoriTidakBisaDihapus.join(', ')}`);
      }
      if (gagalRename.length > 0) {
        msg.push(`⚠️ Tidak bisa rename kategori karena masih digunakan: ${gagalRename.join(', ')}`);
      }
      console.warn(msg.join('\n'));
    }
  } catch (error) {
    console.error('Error syncing data:', error);
    throw new Error(`Error syncing data: ${error.message ?? error}`);
  }
};

const UpdateKategoriSemuaEntitas = async (body, dbEnt, t) => {
  const trxCabangAll = [];
  try {
    await SimpanKategori(body, dbEnt, t);
    // Update item sesuai dengan pengkali di master kategori
    await dbEnt.query(
      `UPDATE tb_m_item i LEFT JOIN tb_m_kategori k ON k.kategori=i.grp SET i.kali_harga=IFNULL(k.kali,"N");`,
      {
        transaction: t,
      },
    );
    // Update harga dasar
    await dbEnt.query(
      `UPDATE tb_m_item i
      SET
        i.harga5 =
        IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0),
        IF(IFNULL(i.harga_kontrak,0)=0,0,
          (
           IFNULL(i.harga_kontrak,0)+
           IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00)
           ) * IF(i.kali_harga="B",udf_berat_item(i.kode_item,-1),i.panjang)
        )),
        i.harga_kontrak2 =
        IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0),
        IF(IFNULL(i.harga_kontrak,0)=0,0,
          (
           IFNULL(i.harga_kontrak,0)+
           IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00)
           )
        )),
        i.tgl_hms= NOW(),
        i.userid_hms= ? ;`,
      {
        replacements: [body.userid.toUpperCase()],
        transaction: t,
      },
    );
    // Masukkan dalam histori harga dasar
    await dbEnt.query(
      `INSERT INTO tb_hms_hargakontrak
      SELECT i.no_item, NOW() AS tgl_revisi, ? AS userid_revisi,i.harga5 AS harga
      FROM tb_m_item i;`,
      {
        replacements: [body.userid.toUpperCase()],
        transaction: t,
      },
    );
    //Sesuaikan prioritas di target penjualan
    await dbEnt.query(
      `UPDATE tb_m_targetjual a 
      LEFT JOIN tb_m_kategori b ON b.kategori=a.kategori 
      SET a.prioritas=b.prioritas 
      WHERE a.prioritas<>b.prioritas AND a.tahun=YEAR(NOW())`,
      {
        transaction: t,
      },
    );
    await dbEnt.query(
      `UPDATE tb_m_targetjual 
      SET prioritas=999 
      WHERE prioritas=0 AND tahun=YEAR(NOW())`,
      {
        transaction: t,
      },
    );

    for (const entitas of body.entitas_export) {
      const dbPoolsCabang = await initializeBranchConnections();
      const dbEntCabang = dbPoolsCabang.pools[entitas];
      if (!dbEntCabang) {
        throw new Error(`Database entitas ${entitas} tidak ditemukan`);
      }
      const trxCabang = await dbEntCabang.transaction();
      trxCabangAll.push(trxCabang);
      for (const kategori of body.kategori) {
        console.log('kategori.userid ', kategori.userid);
        const kategoriValues = [
          kategori.kategori,
          kategori.userid ? kategori.userid.toUpperCase() : null,
          kategori.prioritas,
          kategori.rumus.toString(),
          kategori.kali,
          kategori.userid ? kategori.userid.toUpperCase() : null,
          kategori.prioritas,
          kategori.rumus.toString(),
          kategori.kali,
        ];

        await dbEntCabang.query(
          `INSERT INTO tb_m_kategori 
            SET 
             kategori= ?, 
             userid= ?, 
             tgl_update=NOW(), 
             prioritas= ?, 
             rumus= ?, 
             kali= ? 
            ON DUPLICATE KEY UPDATE 
             userid= ?, 
             tgl_update=NOW(), 
             prioritas= ?, 
             rumus= ?, 
             kali= ?`,
          {
            replacements: kategoriValues,
            transaction: trxCabang,
          },
        );
      }
      // Update item sesuai dengan pengkali di master kategori
      await dbEntCabang.query(
        `UPDATE tb_m_item i LEFT JOIN tb_m_kategori k ON k.kategori=i.grp SET i.kali_harga=IFNULL(k.kali,"N");`,
        {
          transaction: trxCabang,
        },
      );
      // Update harga dasar
      await dbEntCabang.query(
        `UPDATE tb_m_item i
      SET
        i.harga5 =
        IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0),
        IF(IFNULL(i.harga_kontrak,0)=0,0,
          (
           IFNULL(i.harga_kontrak,0)+
           IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00)
           ) * IF(i.kali_harga="B",udf_berat_item(i.kode_item,-1),i.panjang)
        )),
        i.harga_kontrak2 =
        IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0),
        IF(IFNULL(i.harga_kontrak,0)=0,0,
          (
           IFNULL(i.harga_kontrak,0)+
           IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00)
           )
        )),
        i.tgl_hms= ?,
        i.userid_hms= ? ;`,
        {
          replacements: [moment().format('YYYY-MM-DD HH:mm:ss'), body.userid.toUpperCase()],
          transaction: trxCabang,
        },
      );
      // Masukkan dalam histori harga dasar
      await dbEntCabang.query(
        `INSERT INTO tb_hms_hargakontrak
      SELECT i.no_item, ? AS tgl_revisi, ? AS userid_revisi,i.harga5 AS harga
      FROM tb_m_item i;`,
        {
          replacements: [moment().format('YYYY-MM-DD HH:mm:ss'), body.userid.toUpperCase()],
          transaction: trxCabang,
        },
      );
    }
    
    await trxCabangAll.forEach((trx) => trx.commit());
  } catch (error) {
    trxCabangAll.forEach((trx) => trx.rollback());
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListKategori,
  SimpanKategori,
  UpdateKategoriSemuaEntitas,
};
