const { initializeBranchConnections } = require('../../../../../config/orm');

const ListWilayahBiayaKirim = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const lat = `SET @lat = :latitude;`;
  const long = `SET @long = :longitude;`;
  let selectSql = `
SELECT *,
  IFNULL(ROUND(
  (((ACOS(SIN((@lat*PI()/180)) * SIN((latitude*PI()/180)) + 
     COS((@lat*PI()/180)) * COS((latitude*PI()/180)) * 
     COS(((@long - longitude) * PI()/180)))) * 
     180/PI()) * 60 * 1.1515 * 1.609344)
   ,2),0) AS km
FROM tb_m_wilayah order by kode_wilayah
   `;
  await dbEnt.query(lat, {
    replacements: {
      latitude: params.param1,
    },
  });
  await dbEnt.query(long, {
    replacements: {
      longitude: params.param2,
    },
  });
  return dbEnt.query(selectSql);
};
const DetailWilayahBiayaKirim = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `select m.* from tb_m_wilayah m where m.kode_wilayah=:kode_wilayah`;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_wilayah: params.param1,
    },
  });
};
const SimpanWilayahBiayaKirim = async (body, dbEnt, t) => {
  try {
    const quMaster = `INSERT INTO tb_m_wilayah (kode_wilayah, propinsi, kota, kecamatan, latitude, longitude, kirim1, kirim2, kirim3, kirim4, kirim5, kirim6, kirim7, kirim8, biaya, aktif, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      body.kode_wilayah,
      body.propinsi,
      body.kota,
      body.kecamatan,
      body.latitude,
      body.longitude,
      body.kirim1,
      body.kirim2,
      body.kirim3,
      body.kirim4,
      body.kirim5,
      body.kirim6,
      body.kirim7,
      body.kirim8,
      body.biaya,
      body.aktif,
      body.userid,
      body.tgl_update,
    ];

    await dbEnt.query(quMaster, {
      replacements: values,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateWilayahBiayaKirim = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_wilayah SET kode_wilayah = ?, propinsi = ?, kota = ?, kecamatan = ?, latitude = ?, longitude = ?, kirim1 = ?, kirim2 = ?, kirim3 = ?, kirim4 = ?, kirim5 = ?, kirim6 = ?, kirim7 = ?, kirim8 = ?, biaya = ?, aktif = ?, userid = ?, tgl_update = ? WHERE kode_wilayah = ?`;
    const values = [
      body.kode_wilayah,
      body.propinsi,
      body.kota,
      body.kecamatan,
      body.latitude,
      body.longitude,
      body.kirim1,
      body.kirim2,
      body.kirim3,
      body.kirim4,
      body.kirim5,
      body.kirim6,
      body.kirim7,
      body.kirim8,
      body.biaya,
      body.aktif,
      body.userid,
      body.tgl_update,
      body.old_kode_wilayah,
    ];

    await dbEnt.query(quMaster, {
      replacements: values,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const delWilayahBiayaKirim = async (body, dbEnt, t) => {
  try {
    const quMaster = `delete from tb_m_wilayah where kode_wilayah=?`;
    const values = [body.kode_wilayah];

    await dbEnt.query(quMaster, {
      replacements: values,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const WilayahDistinct = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ``;
  if (params.param1 === 'provinsi') {
    selectSql = `select distinct propinsi from tb_m_wilayah order by propinsi`;
  } else if (params.param1 === 'kota') {
    selectSql = `select distinct kota, propinsi from tb_m_wilayah order by kota`;
  } else if (params.param1 === 'kecamatan') {
    selectSql = `select distinct kecamatan, kota,propinsi from tb_m_wilayah order by kecamatan`;
  }
  return dbEnt.query(selectSql);
};
module.exports = {
  ListWilayahBiayaKirim,
  DetailWilayahBiayaKirim,
  SimpanWilayahBiayaKirim,
  UpdateWilayahBiayaKirim,
  delWilayahBiayaKirim,
  WilayahDistinct,
};
