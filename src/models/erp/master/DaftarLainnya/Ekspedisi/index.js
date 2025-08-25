const { initializeBranchConnections } = require('../../../../../config/orm');

const ListEkspedisi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_ekspedisi
order by ekspedisi
`;
  return dbEnt.query(selectSql);
};
// const SimpanEkspedisi = async (body, dbEnt, t) => {
//   try {
//     const query = `INSERT INTO tb_m_ekspedisi
// (ekspedisi, tonase, pic, hp, npwp, kode_pajak, bank, norek, nama_rek, bank_ppn, norek_ppn, nama_rek_ppn, aktif, userid, tgl_update)
// VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
// ON DUPLICATE KEY UPDATE
// tonase = VALUES(tonase),
// pic = VALUES(pic),
// hp = VALUES(hp),
// npwp = VALUES(npwp),
// kode_pajak = VALUES(kode_pajak),
// bank = VALUES(bank),
// norek = VALUES(norek),
// nama_rek = VALUES(nama_rek),
// bank_ppn = VALUES(bank_ppn),
// norek_ppn = VALUES(norek_ppn),
// nama_rek_ppn = VALUES(nama_rek_ppn),
// aktif = VALUES(aktif),
// userid = VALUES(userid),
// tgl_update = VALUES(tgl_update)`;
//     for (const ekspedisi of body.ekspedisi) {
//       const values = [
//         ekspedisi.ekspedisi,
//         ekspedisi.tonase,
//         ekspedisi.pic,
//         ekspedisi.hp,
//         ekspedisi.npwp,
//         ekspedisi.kode_pajak,
//         ekspedisi.bank,
//         ekspedisi.norek,
//         ekspedisi.nama_rek,
//         ekspedisi.bank_ppn,
//         ekspedisi.norek_ppn,
//         ekspedisi.nama_rek_ppn,
//         ekspedisi.aktif,
//         ekspedisi.userid,
//         ekspedisi.tgl_update,
//       ];
//       await dbEnt.query(query, {
//         replacements: values,
//         transaction: t,
//       });
//     }
//   } catch (error) {
//     console.error('Error saving data:', error);
//     throw new Error(`Error saving data: ${error.original ?? error}`);
//   }
// };
const SimpanEkspedisi = async (body, dbEnt, t) => {
  try {
    // Ambil semua ekspedisi lama dari DB
    const ekspedisiLamaDb = await dbEnt.query('SELECT ekspedisi FROM tb_m_ekspedisi', {
      type: dbEnt.QueryTypes.SELECT,
      transaction: t,
    });
    const ekspedisiLamaArray = ekspedisiLamaDb.map((item) => item.ekspedisi);

    // Hapus data yang tidak ada di input body (sinkronisasi)
    const ekspedisiUntukHapus = ekspedisiLamaArray.filter((ekspedisi) => {
      return !body.ekspedisi.some((item) => item.ekspedisi === ekspedisi || item.ekspedisi_lama === ekspedisi);
    });

    if (ekspedisiUntukHapus.length > 0) {
      await dbEnt.query('DELETE FROM tb_m_ekspedisi WHERE ekspedisi IN (:ekspedisi)', {
        replacements: { ekspedisi: ekspedisiUntukHapus },
        transaction: t,
      });
    }

    // Proses Insert/Update/Rename
    for (const item of body.ekspedisi) {
      const {
        ekspedisi,
        ekspedisi_lama,
        tonase,
        pic,
        hp,
        npwp,
        kode_pajak,
        bank,
        norek,
        nama_rek,
        bank_ppn,
        norek_ppn,
        nama_rek_ppn,
        aktif,
        userid,
        tgl_update,
      } = item;

      if (ekspedisi_lama && ekspedisi_lama !== ekspedisi) {
        // Rename primary key: hapus yang lama, insert yang baru
        await dbEnt.query('DELETE FROM tb_m_ekspedisi WHERE ekspedisi = :ekspedisi_lama', {
          replacements: { ekspedisi_lama },
          transaction: t,
        });

        await dbEnt.query(
          `INSERT INTO tb_m_ekspedisi 
            (ekspedisi, tonase, pic, hp, npwp, kode_pajak, bank, norek, nama_rek, bank_ppn, norek_ppn, nama_rek_ppn, aktif, userid, tgl_update) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          {
            replacements: [
              ekspedisi,
              tonase,
              pic,
              hp,
              npwp,
              kode_pajak,
              bank,
              norek,
              nama_rek,
              bank_ppn,
              norek_ppn,
              nama_rek_ppn,
              aktif,
              userid,
              tgl_update,
            ],
            transaction: t,
          },
        );
      } else {
        // Normal upsert
        const query = `
          INSERT INTO tb_m_ekspedisi 
          (ekspedisi, tonase, pic, hp, npwp, kode_pajak, bank, norek, nama_rek, bank_ppn, norek_ppn, nama_rek_ppn, aktif, userid, tgl_update)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE 
            tonase = VALUES(tonase),
            pic = VALUES(pic),
            hp = VALUES(hp),
            npwp = VALUES(npwp),
            kode_pajak = VALUES(kode_pajak),
            bank = VALUES(bank),
            norek = VALUES(norek),
            nama_rek = VALUES(nama_rek),
            bank_ppn = VALUES(bank_ppn),
            norek_ppn = VALUES(norek_ppn),
            nama_rek_ppn = VALUES(nama_rek_ppn),
            aktif = VALUES(aktif),
            userid = VALUES(userid),
            tgl_update = VALUES(tgl_update)
        `;
        const values = [
          ekspedisi,
          tonase,
          pic,
          hp,
          npwp,
          kode_pajak,
          bank,
          norek,
          nama_rek,
          bank_ppn,
          norek_ppn,
          nama_rek_ppn,
          aktif,
          userid,
          tgl_update,
        ];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

module.exports = {
  ListEkspedisi,
  SimpanEkspedisi,
};
