const getQuery = () => {
  const quKategoriGet = `SELECT * FROM tb_hms_jabatan ORDER BY harga`;
  const quKategoriPost = `INSERT INTO tb_hms_jabatan (jabatan, harga) VALUES (?, ?)`;
  const quKategoriUpdate = `UPDATE tb_hms_jabatan SET jabatan = ?, harga = ? WHERE jabatan = ? `;
  const quKategoriDelete = `DELETE FROM tb_hms_jabatan WHERE jabatan = :jabatan `;
  return {
    quKategoriGet,
    quKategoriPost,
    quKategoriUpdate,
    quKategoriDelete,
  };
};

const quKategori = async (body, dbEnt, t) => {
  try {
    let result;

    if (body.request === 'GET') {
      [result] = await dbEnt.query(getQuery().quKategoriGet);
      return result;
    } else if (body.request === 'POST') {
      if (body.save.length > 0) {
        for (const save of body.save) {
          const value = [save.jabatan, save.harga];
          await dbEnt.query(getQuery().quKategoriPost, {
            replacements: value,
            transaction: t,
          });
        }
      }
      result = body.save;
      return result;
    } else if (body.request === 'PATCH') {
      for (const update of body.update) {
        const value = [update.jabatan, update.harga];
        await dbEnt.query(getQuery().quKategoriDelete, {
          replacements: {
            jabatan: update.jabatan,
          },
          transaction: t,
        });
        await dbEnt.query(getQuery().quKategoriPost, {
          replacements: value,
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
  quKategori,
};
