const moment = require('moment');
const { dbPoolKms, dbPoolFasdbs } = require('../../../config/database');
const globalModels = require('../../../models/erp/global/index');
const { createBranchDBPools, getActiveBranchConfigurations } = require('../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../config/orm');

const getMasterGudang = async (ent) => {
  const selectSql = `SELECT * FROM tb_m_gudang`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return dbEnt.query(selectSql);
};

const getIdMasterGudang = async (ent, kode_gudang) => {
  const selectSql = `SELECT * FROM tb_m_gudang WHERE kode_gudang = '${kode_gudang}'`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(selectSql);
};

const getSp_GenerateUcode = async (ent) => {
  const selectSql = `CALL sp_generateucode('GD', @pUcode);`;
  const upCodeku = `SELECT @pUcode`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return dbEnt.query(selectSql).then(() => dbEnt.query(upCodeku));
};
const postSimpanMasterGudang = async (body, pUcode) => {
  const ent = body.entitas;
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const SqlQuery = `
          INSERT INTO tb_m_gudang (kode_gudang, nama_gudang, alamat, alamat2, personal, catatan, aktif, userid, tgl_update, jenis, kpi)
          VALUES ('${pUcode}', '${body.nama_gudang}', '${body.alamat}', '${body.alamat2}', '${body.personal}', '${body.catatan}', '${body.aktif}', '${body.userid}', '${body.tgl_update}', '${body.jenis}', '${body.kpi}');
        `;

  return dbEnt.query(SqlQuery);
};

const patchUpdateMasterGudang = async (body) => {
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[body.entitas];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const ent = body.entitas;
  const SqlQuery = `UPDATE tb_m_gudang SET nama_gudang = '${body.nama_gudang}',alamat = '${body.alamat}',alamat2 = '${body.alamat2}',personal = '${body.personal}',catatan = '${body.catatan}',aktif = '${body.aktif}',userid = '${body.userid}',tgl_update = '${body.tgl_update}',jenis = '${body.jenis}',kpi = '${body.kpi}' WHERE kode_gudang = '${body.kode_gudang}'`;

  return dbEnt.query(SqlQuery);
};

const deleteMasterGudang = async (ent, kode_gudang) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const SqlQuery = `
      DELETE FROM tb_m_gudang
      WHERE kode_gudang = '${kode_gudang}'
    `;
  return dbEnt.query(SqlQuery);
};

const getUserMenu = async (ent, kode) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const selectSql = `SELECT * FROM tb_users_menu where kode_user = '${kode}'`;

  return dbEnt.query(selectSql);
};

const getUserMenuHeader = async (ent, kode) => {
  let selectSql;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  if(kode === 'all'){
    selectSql = `SELECT DISTINCT 'ADMIN' as kode_user, kode_menu, baru, edit, hapus, cetak
    FROM tb_users_menu`
  }else{
    selectSql = `SELECT * FROM tb_users_menu where kode_user = '${kode}'`;
  }

  return dbEnt.query(selectSql);
};

const getMasterUser = async (body) => {
  const ent = body.entitas;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const selectSql = `SELECT * FROM tb_users ${body.param}`;

  return dbEnt.query(selectSql);
};

const postSimpanUser = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Eksekusi query header di sini menggunakan connection
    const SqlQueryHeader = `INSERT INTO tb_users(kode_user, userid, password, nama_user, aktif, grup, kode_entitas, kode_kry, nip, kode_jabatan, nama_jabatan, level)
      VALUES ('${body.kode_user}','${body.userid}','${body.password}','${body.nama_user}','${body.aktif}','${body.grup}','${body.kode_entitas}','${body.kode_kry}',
      '${body.nip}','${body.kode_jabatan}','${body.nama_jabatan}','${body.level}')`;

    // // Eksekusi query header di sini menggunakan connection
    // const SqlQueryHeader1 = `INSERT INTO tb_users_menu(kode_user, kode_menu, baru, edit, hapus, cetak)
    //   VALUES ('${body.kode_user}','${body.kode_menu}','${body.baru}','${body.edit}','${body.hapus}','${body.cetak}')`;
    const headerResult = await connection.query(SqlQueryHeader);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail1 of body.detail) {
      const SqlQueryDetail2 = `INSERT INTO tb_users_menu(kode_user, kode_menu, baru, edit, hapus, cetak)
      VALUES ('${detail1.kode_user}','${detail1.kode_menu}','${detail1.baru}','${detail1.edit}','${detail1.hapus}','${detail1.cetak}')`;

      // Eksekusi query detail di sini menggunakan connection2
      const detailResult2 = await connection.query(SqlQueryDetail2);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult2) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail');
      }
    }

    await connection.commit();
    return headerResult;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getDaftarJabatan = async () => {
  const selectSql = `SELECT * FROM tb_users_jabatan`;

  const dbEnt = dbPoolFasdbs;
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(selectSql);
};

const getMasterUserById = async (ent, kode_user) => {
  const SqlQuery = `
  SELECT * FROM tb_users WHERE kode_user = '${kode_user}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(SqlQuery);
};

const getMasterUserMenuById = async (ent, kode_user) => {
  const SqlQuery = `
  SELECT * FROM tb_users_menu WHERE kode_user = '${kode_user}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return dbEnt.query(SqlQuery);
};

const patchUpdateMasterUser = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Eksekusi query header di sini menggunakan connection
    const SqlQueryHeader = `UPDATE tb_users SET userid = '${body.userid}', password = '${body.password}', nama_user = '${body.nama_user}', aktif = '${body.aktif}', grup = '${body.grup}', kode_entitas = '${body.kode_entitas}', 
    kode_kry = '${body.kode_kry}', nip = '${body.nip}', kode_jabatan = '${body.kode_jabatan}', nama_jabatan = '${body.nama_jabatan}', level = '${body.level}' WHERE kode_user = '${body.kode_user}'`;

    // // Eksekusi query header di sini menggunakan connection
    // const SqlQueryHeader1 = `INSERT INTO tb_users_menu(kode_user, kode_menu, baru, edit, hapus, cetak)
    //   VALUES ('${body.kode_user}','${body.kode_menu}','${body.baru}','${body.edit}','${body.hapus}','${body.cetak}')`;
    const headerResult = await connection.query(SqlQueryHeader);

    const SqlQueryDelete = `DELETE FROM tb_users_menu WHERE kode_user = '${body.kode_user}'`;
    const DeleteResult = await connection.query(SqlQueryDelete);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail1 of body.detail) {
      // const SqlQueryDetail2 = `UPDATE tb_users_menu SET baru = '${detail1.baru}', edit = '${detail1.edit}', hapus = '${detail1.hapus}', cetak = '${detail1.cetak}' WHERE kode_user = '${body.kode_user}' AND kode_menu = '${detail1.kode_menu}'`;
      const SqlQueryDetail2 = `INSERT INTO tb_users_menu(kode_user, kode_menu, baru, edit, hapus, cetak)
      VALUES ('${detail1.kode_user}','${detail1.kode_menu}','${detail1.baru}','${detail1.edit}','${detail1.hapus}','${detail1.cetak}')`;

      // Eksekusi query detail di sini menggunakan connection2
      const detailResult2 = await connection.query(SqlQueryDetail2);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult2) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail');
      }
    }

    await connection.commit();
    return headerResult, DeleteResult;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getListUserKms = () => {
  const selectSql = `SELECT * FROM users WHERE active = 'Y'`;

  return dbPoolKms.query(selectSql);
};

const postSendTextInsertMysql = async (body) => {
  const SqlQuery = `INSERT INTO msg_out (fromid, toid, depid, content,\`status\`, msg_status, is_process, created_by, created_at, updated_at, msgid, msgstatus) 
VALUES ('${body.fromid}', '${body.toid}', '${body.depid}', '${body.content}', '${body.status}', '${body.msg_status}', '${body.is_process}', '${body.created_by}', '${body.created_at}', '${body.updated_at}', '${body.msgid}', '${body.msgstatus}')`;

  var dbEnt = dbPoolKms;
  return dbEnt.query(SqlQuery);
};

const postSendFileInsertMysql = async (body) => {
  const SqlQuery = `INSERT INTO msg_out (fromid, toid, depid, content,\`status\`, msg_status, is_process, created_by, created_at, updated_at, msg_attach, msg_attach2, msg_url, msgid, msgstatus) 
VALUES ('${body.fromid}', '${body.toid}', '${body.depid}', '${body.content}', '${body.status}', '${body.msg_status}', '${body.is_process}', '${body.created_by}', '${body.created_at}', '${body.updated_at}', '${body.msg_attach}', '${body.msg_attach2}', '${body.msg_url}', '${body.msgid}', '${body.msgstatus}')`;

  var dbEnt = dbPoolKms;
  return dbEnt.query(SqlQuery);
};
const getListMasterDaftarRelasi = async (ent, param1, param2, param3, paramLimit) => {
  // Param Detail
  // param 1 = kode_relasi
  // param2 = nama_relasi
  // param3 = tipe

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  let selectSql = `SELECT *
            FROM tb_m_relasi
            WHERE `;
  let conditions = [];

  if (param1 !== 'all') {
    conditions.push(`kode_relasi LIKE '${param1}%'`);
  }

  if (param2 !== 'all') {
    conditions.push(`nama_relasi LIKE '${param2}%'`);
  }

  if (param3 !== 'all') {
    conditions.push(`tipe = '${param3}'`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  selectSql += `
            ORDER BY kode_relasi
            LIMIT ${paramLimit};`;

  return dbEnt.query(selectSql);
};
const getListWilayahDaftarRelasi = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  if (param1 === 'provinsi') {
    let selectProvinsi = `
        SELECT
            * 
        FROM
            tb_m_propinsi
        `;
    return dbEnt.query(selectProvinsi);
  }
  if (param1 === 'kota') {
    let selectSQLKota = `
        SELECT
            *
        FROM
            tb_m_kota ${param2 && `WHERE ${param2}`}
       `;
    return dbEnt.query(selectSQLKota);
  }
  if (param1 === 'kecamatan') {
    let selectSQLKecamatan = `
        SELECT
            *
        FROM
            tb_m_kecamatan ${param2 && `WHERE ${param2}`}
        `;
    return dbEnt.query(selectSQLKecamatan);
  }
  if (param1 === 'negara') {
    let selectSQLKelurahan = `
        select distinct negara from tb_m_relasi order by negara
        `;
    return dbEnt.query(selectSQLKelurahan);
  }
  if (param1 === 'kelurahan') {
    let selectSQLKelurahan = `
        SELECT
            *
        FROM
            tb_m_kelurahan ${param2 && `WHERE ${param2}`}
        `;
    return dbEnt.query(selectSQLKelurahan);
  }
};

const getListDetailDaftarRelasi = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_d_relasi 
    WHERE
        kode_relasi ="${param1}"
   `;
  return dbEnt.query(selectSql);
};
const postSimpanRelasi = async (body, dbEnt, pUcode) => {
  let connection;
  const currentDate = new Date();
  const year = currentDate.getFullYear().toString().slice(-2);
  const [info] = await globalModels.getInfo(body.entitas);
  const registerNumber = info[0].kode.trim() + year;
  const codeLength = 12 - registerNumber.length;
  const codeRelasi = registerNumber + pUcode.slice(-codeLength);
  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `INSERT INTO tb_m_relasi ( kode_relasi, tipe, nama_relasi, alamat, alamat2, kota, propinsi, kodepos, negara, telp, telp2, hp, hp2, fax, email, website, npwp, siup, personal, ktp, sim, tgl_relasi, catatan, userid, tgl_update, kecamatan, kelurahan ) VALUES (   ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const headerValues = [
      codeRelasi,
      'tipe',
      'nama_relasi',
      'alamat',
      'alamat2',
      'kota',
      'propinsi',
      'kodepos',
      'negara',
      'telp',
      'telp2',
      'hp',
      'hp2',
      'fax',
      'email',
      'website',
      'npwp',
      'siup',
      'personal',
      'ktp',
      'sim',
      'tgl_relasi',
      'catatan',
      'userid',
      'tgl_update',
      'kecamatan',
      'kelurahan',
    ];
    const headerValuesMapped = headerValues.map((a) => {
      if (a === codeRelasi) {
        return codeRelasi;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (body.detail) {
      for (const detail of body.detail) {
        const sqlQueryDetail = ` INSERT INTO tb_d_relasi ( kode_relasi, id_relasi, nama_lengkap, nama_person, jab, hubungan, bisnis, bisnis2, telp, hp, hp2, fax, email, catatan, file_kuasa, file_ktp, file_ttd, aktif_kontak ) VALUES (  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const detailValues = [
          codeRelasi,
          'id_relasi',
          'nama_lengkap',
          'nama_person',
          'jab',
          'hubungan',
          'bisnis',
          'bisnis2',
          'telp',
          'hp',
          'hp2',
          'fax',
          'email',
          'catatan',
          'file_kuasa',
          'file_ktp',
          'file_ttd',
          'aktif_kontak',
        ];
        const detailValuesMapped = detailValues.map((a) => {
          if (a === codeRelasi) {
            return codeRelasi;
          } else {
            return detail[a] !== undefined ? detail[a] : null;
          }
        });
        const detailResult = await connection.query(sqlQueryDetail, detailValuesMapped);
        if (!detailResult) {
          throw new Error('Gagal menyimpan detail');
        }
      }
    }

    await connection.commit();
    return headerValuesMapped;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const patchEditRelasi = async (body, dbEnt, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_d_relasi WHERE kode_relasi = '${body.kode_relasi}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    const SqlQueryHeader = `UPDATE tb_m_relasi 
    SET tipe = ?,
    nama_relasi = ?,
    alamat = ?,
    alamat2 = ?,
    kota = ?,
    propinsi = ?,
    kodepos = ?,
    negara = ?,
    telp = ?,
    telp2 = ?,
    hp = ?,
    hp2 = ?,
    fax = ?,
    email = ?,
    website = ?,
    npwp = ?,
    siup = ?,
    personal = ?,
    ktp = ?,
    sim = ?,
    tgl_relasi = ?,
    catatan = ?,
    userid = ?,
    tgl_update = ?,
    kecamatan = ?,
    kelurahan = ? 
    WHERE
        kode_relasi = ?`;
    const headerValues = [
      'tipe',
      'nama_relasi',
      'alamat',
      'alamat2',
      'kota',
      'propinsi',
      'kodepos',
      'negara',
      'telp',
      'telp2',
      'hp',
      'hp2',
      'fax',
      'email',
      'website',
      'npwp',
      'siup',
      'personal',
      'ktp',
      'sim',
      'tgl_relasi',
      'catatan',
      'userid',
      'tgl_update',
      'kecamatan',
      'kelurahan',
      'kode_relasi',
    ];
    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (body.detail) {
      for (const detail of body.detail) {
        const sqlQueryDetail = `
                INSERT INTO tb_d_relasi (
                  kode_relasi,
                  id_relasi,
                  nama_lengkap,
                  nama_person,
                  jab,
                  hubungan,
                  bisnis,
                  bisnis2,
                  telp,
                  hp,
                  hp2,
                  fax,
                  email,
                  catatan,
                  file_kuasa,
                  file_ktp,
                  file_ttd,
                  aktif_kontak 
                )
                VALUES
                  (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const detailValues = [
          'kode_relasi',
          'id_relasi',
          'nama_lengkap',
          'nama_person',
          'jab',
          'hubungan',
          'bisnis',
          'bisnis2',
          'telp',
          'hp',
          'hp2',
          'fax',
          'email',
          'catatan',
          'file_kuasa',
          'file_ktp',
          'file_ttd',
          'aktif_kontak',
        ];
        const detailValuesMapped = detailValues.map((a) => {
          return detail[a] !== undefined ? detail[a] : null;
        });
        const detailResult = await connection.query(sqlQueryDetail, detailValuesMapped);
        if (!detailResult) {
          throw new Error('Gagal menyimpan detail');
        }
      }
    }

    await connection.commit();
    return headerResult;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getListMasterCustomer = async (
  ent,
  param1,
  param2,
  param3,
  param4,
  param5,
  param6,
  param7,
  param8,
  param9,
  param10,
  param11,
  param12,
  param13,
  param14,
  param15,
  param16,
  param17,
  param18,
  param19,
  param20,
  param21,
  param22,
  param23,
  param24,
) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `
    SELECT
        m.*,
        ar.lokasi,
        ar.area,
        asb.subarea,
        s.nama_sales,
        r.nama_relasi,
        r.personal,
        r.alamat,
        r.telp,
        r.hp,
        r.hp2,
        r.kecamatan,
        kelurahan,
        0.0000 AS balance,
        rb.nama_bank,
        rb.no_rekening,
        rb.nama_rekening,
        t.nama_termin,
        u.tgl_selesai 
    FROM
        tb_m_cust m
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi
        LEFT JOIN tb_m_area ar ON ar.kode_area = m.kode_area
        LEFT JOIN tb_m_area_sub asb ON ( asb.kode_sub_area = m.kode_sub_area )
        LEFT JOIN tb_m_sales s ON ( s.kode_sales = m.kode_sales )
        LEFT JOIN tb_m_termin t ON ( t.kode_termin = m.kode_termin )
        LEFT JOIN tb_m_cust_tanggal u ON ( u.kode_cust = m.kode_cust )
        LEFT JOIN ( SELECT kode_cust, nama_bank, no_rekening, nama_rekening FROM tb_d_cust_bank WHERE aktif = 'Y' GROUP BY kode_cust ) rb ON rb.kode_cust = m.kode_cust 
    WHERE
   `;
  let conditions = [];
  if (param1 === 'all') {
    conditions.push(`m.kelas LIKE "%"`);
  } else if (param1 === 'A-F') {
    conditions.push(`(m.kelas BETWEEN "A" AND "F")`);
  } else {
    conditions.push(`m.kelas = "${param1}"`);
  }
  if (param2 !== 'all') {
    conditions.push(`no_cust LIKE '${param2}%' `);
  }
  if (param3 !== 'all') {
    conditions.push(`nama_relasi LIKE '${param3}%'`);
  }
  if (param4 !== 'all') {
    conditions.push(`personal LIKE '${param4}%' `);
  }
  if (param5 !== 'all') {
    conditions.push(`m.kode_area LIKE '${param5}%' `);
  }
  if (param6 !== 'all') {
    conditions.push(`s.nama_sales LIKE "${param6}%"`);
  }
  if (param7 !== 'all') {
    conditions.push(`m.tipe2 = '${param7}'`);
  }
  if (param9 !== 'all') {
    var param9Modified = `AND kelompok = "${param9}"`;
  } else {
    var param9Modified = ``;
  }
  if (param8 !== 'all') {
    conditions.push(
      `m.kode_cust IN ( SELECT kode_cust FROM tb_d_potensial WHERE kategori = "${param8}" ${param9Modified} )`,
    );
  }

  if (param10 !== 'all') {
    conditions.push(`m.rks LIKE '${param10}%' `);
  }
  if (param11 !== 'all') {
    conditions.push(`m.aktif <> '${param11}' `);
  }

  if (param12 !== 'all') {
    conditions.push(`m.tgl_cust BETWEEN "${param12}"`);
    if (param13 !== 'all') {
      conditions.push(`"${param13} 23:59:59"`);
    } else {
      conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
    }
  }

  if (param14 === 'N') {
    conditions.push(`ifnull( m.plafond, 0 )= 0 `);
  } else if (param14 === 'Y') {
    conditions.push(`ifnull( m.plafond, 0 )> 0 `);
  }
  if (param15 === 'Y') {
    conditions.push(`m.bayar_tunai = "Y"`);
  } else if (param15 === 'N') {
    conditions.push(`m.bayar_tunai = "N"`);
  }
  if (param16 !== 'all') {
    conditions.push(`m.terima_dokumen LIKE "${param16}"`);
  }

  if (param17 !== 'all') {
    conditions.push(`r.propinsi LIKE '${param17}%'`);
  }
  if (param18 !== 'all') {
    conditions.push(`r.kota LIKE '${param18}%'`);
  }
  if (param19 !== 'all') {
    conditions.push(`r.kecamatan LIKE '${param19}%'`);
  }
  if (param20 !== 'all') {
    conditions.push(`r.kelurahan LIKE '${param20}%'`);
  }
  if (param21 !== 'all') {
    conditions.push(`rb.no_rekening LIKE '${param21}%'`);
  }
  if (param22 !== 'all') {
    conditions.push(`rb.nama_rekening LIKE '${param21}%'`);
  }
  if (param23 !== 'all') {
    conditions.push(`r.hp2 LIKE '${param23}%'`);
  }
  if (param24 === 'Y') {
    conditions.push(`EXISTS ( SELECT DISTINCT so.kode_cust FROM tb_m_so so WHERE so.kode_cust = m.kode_cust )`);
  } else if (param24 === 'N') {
    conditions.push(`NOT EXISTS ( SELECT DISTINCT so.kode_cust FROM tb_m_so so WHERE so.kode_cust = m.kode_cust )`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
   
    ORDER BY
	    no_cust`;
  return dbEnt.query(selectSql);
};

const getListKlasifikasiCustomer = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            kelas,
            "Y" AS rks,
            "Y" AS kredit,
            "Y" AS tunai,
            plafond_atas AS plafond,
            "" AS ket 
        FROM
            tb_m_plafond UNION ALL
        SELECT
            "G-Blacklist" AS kelas,
            "N" AS rks,
            "N" AS kredit,
            "Y" AS tunai,
            0 AS plafond,
            " Masih bisa RKS/HKS kalau ada AR" AS ket UNION ALL
        SELECT
            "H-Internal/Cabang" AS kelas,
            "N" AS rks,
            "N" AS kredit,
            "N" AS tunai,
            0 AS plafond,
            " Hanya untuk FPAC" AS ket UNION ALL
        SELECT
            "N-Calon NOO" AS kelas,
            "Y" AS rks,
            "N" AS kredit,
            "Y" AS tunai,
            0 AS plafond,
            "" AS ket UNION ALL
        SELECT
            "M-Batal NOO" AS kelas,
            "N" AS rks,
            "N" AS kredit,
            "Y" AS tunai,
            0 AS plafond,
            "" AS ket UNION ALL
        SELECT
            "L-Tidak Digarap" AS kelas,
            "N" AS rks,
            "N" AS kredit,
            "N" AS tunai,
            0 AS plafond,
            "" AS ket 
        ) a 
    ORDER BY
        kelas
   `;
  return dbEnt.query(selectSql);
};
const getInfoDetailCustomer = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET collation_connection = "latin1_general_ci"`;
  const selectSql = `
    SELECT
        a.*,
        IFNULL((
                IFNULL( a.plafond, 0 ) - IFNULL( a.piutang_pelanggan, 0 ) - IFNULL( a.piutang_bg, 0 ) - IFNULL( a.so_outstanding, 0 )),
            0 
        ) AS sisa 
    FROM
        (
        SELECT
            m.*,
            r.nama_relasi,
            r.alamat,
            r.alamat2,
            r.kodepos,
            r.kota,
            r.kelurahan,
            r.kecamatan,
            r.propinsi,
            r.negara,
            r.npwp,
            r.siup,
            r.personal,
            r.ktp,
            r.sim,
            r.telp,
            r.telp2,
            r.hp,
            r.hp2,
            r.fax,
            r.email,
            r.website,
            t.nama_termin,
        IF
            (
                LOWER( m.tipe )= 'cabang',
                udf_saldogl (
                    m.kode_akun_piutang,
                NOW()),
                udf_saldobalancesubledger (
                    m.kode_akun_piutang,
                    m.kode_cust,
                NOW()) 
            ) AS piutang_pelanggan,
            CAST(
                udf_saldobalancesubledger (
                    ( SELECT kode_akun_piutang_bg FROM tb_preferensi LIMIT 1 ),
                    m.kode_cust,
                NOW()) AS DECIMAL ( 18, 4 )) AS piutang_bg,
            udf_saldo_uangmukajual (
                m.kode_cust,
            NOW()) AS uang_muka,
            (
            SELECT
                IFNULL( SUM( d.jumlah_mu / qty_std * qty_sisa ), 0 ) 
            FROM
                tb_d_so d
                LEFT JOIN tb_m_so m ON m.kode_so = d.kode_so
                LEFT JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
            WHERE
                d.qty_sisa > 0 
                AND m.approval = 1 
                AND m.kode_cust = '${param1}' 
                AND NOT ( t.nama_termin = 'COD' OR t.nama_termin = 'CBD' ) 
                ) + (
            SELECT
                IFNULL( SUM( d.jumlah_mu / qty_std * qty_sisa ), 0 ) 
            FROM
                tb_d_do d
                LEFT JOIN tb_m_do m ON m.kode_do = d.kode_do
                LEFT JOIN tb_m_so ms ON ms.kode_so = d.kode_so
                LEFT JOIN tb_m_termin t ON t.kode_termin = ms.kode_termin 
            WHERE
                d.qty_sisa > 0 
                AND m.kode_cust = '${param1}' 
                AND NOT ( t.nama_termin = 'COD' OR t.nama_termin = 'CBD' ) 
                ) + (
            SELECT
            IF
                ( b.a < 0, 0, a ) 
            FROM
                (
                SELECT
                    IFNULL( SUM( d.jumlah_mu / qty_std * ( qty_sisa - qty_retur )), 0 ) AS a 
                FROM
                    tb_d_sj d
                    LEFT JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                    LEFT JOIN tb_m_so ms ON ms.kode_so = d.kode_so
                    LEFT JOIN tb_m_termin t ON t.kode_termin = ms.kode_termin 
                WHERE
                    ( d.qty_sisa - d.qty_retur ) > 0 
                    AND m.kode_cust = '${param1}' 
                    AND NOT ( t.nama_termin = 'COD' OR t.nama_termin = 'CBD' ) 
                ) b 
            ) AS so_outstanding,
        IF
            (
                m.kelas = 'G',
                'BLACKLIST',
            IF
            ( m.aktif <> 'Y', 'NON AKTIF', 'AKTIF' )) AS st,
        IF
            (
                m.dikontak = 'T',
                'Customer bisa dikonfirmasi by Telepon saja',
            IF
                (
                    m.dikontak = 'W',
                    'Customer tidak berkenan untuk ditelepon, cukup konfirmasi by WhatsApp',
                IF
                ( m.dikontak = 'N', 'Customer tidak berkenan untuk dihubungi', 'Customer bisa dikonfirmasi by Telepon dan WhatsApp' ))) AS dikonfirmasi 
        FROM
            tb_m_cust m
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi
            LEFT JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
        WHERE
            kode_cust = '${param1}' 
        ) a`;
  return dbEnt.query(setCollation).then(() => dbEnt.query(selectSql));
};
const getPersonDetailCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        *,
        IF(IFNULL(file_kuasa, '') = '', 'N', 'Y') AS tombol_kuasa,
        IF(IFNULL(file_ktp, '') = '', 'N', 'Y') AS tombol_ktp,
        IF(IFNULL(file_ttd, '') = '', 'N', 'Y') AS tombol_ttd
    FROM
        tb_d_relasi
    WHERE
        kode_relasi = '${param1}'
   `;
  return dbEnt.query(selectSql);
};
const getJamOpsCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_jam_operasional 
    WHERE
        kode_cust = '${param1}'
   `;
  return dbEnt.query(selectSql);
};
const getHistoryPlafondCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_history_plafond 
    WHERE
        kode_cust = '${param1}'
   `;
  return dbEnt.query(selectSql);
};
const getDetailCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_d_cust 
    WHERE
        kode_cust = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getListCustomerDlg = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
    IF
        (
            a.kelas = 'N',
            'NOO',
        IF
            (
                a.kelas = 'G',
                'BlackList-G',
            IF
                (
                    a.kelas = 'M',
                    'Batal NOO',
                IF
                    (
                        a.kelas = 'L',
                        'Tidak Digarap',
                    IF
                    ( a.aktif = 'Y', 'Aktif', 'Non Aktif' ))))) AS status_warna,
        a.kode_cust,
        a.kode_relasi,
        a.kode_mu,
        a.no_cust,
        a.kode_termin,
        a.harga_def,
        a.diskon_def,
        a.kode_pajak,
        CAST(
            CONCAT(
                TRIM(
                IFNULL( a.alamat_kirim1, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim1, '' )= '',
                    '',
                CHAR ( 13 )),
                TRIM(
                IFNULL( a.alamat_kirim2, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim2, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '',
                    '',
                    CONCAT(
                        'KEC.',
                        TRIM(
                        IFNULL( a.kecamatan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kecamatan_kirim, '' )= '', '', ' ' ),
                        'KEL.',
                        TRIM(
                        IFNULL( a.kelurahan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '' 
                    AND IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kota_kirim, '' )= '',
                    '',
                    TRIM(
                    IFNULL( a.kota_kirim, '' ))),
            IF
                (
                    IFNULL( a.propinsi_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kota_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.propinsi_kirim, '' )))),
            IF
                (
                    IFNULL( a.negara_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.propinsi_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.negara_kirim, '' )))),
            IF
                (
                    IFNULL( a.kodepos_kirim, '' )= '' 
                    OR IFNULL( a.kodepos_kirim, '' )= '-',
                    '',
                    CONCAT(
                        CHAR ( 13 ),
                        'KODEPOS ',
                        TRIM(
                        IFNULL( a.kodepos_kirim, '' )))) 
            ) AS BINARY 
        ) AS alamat_kirim1,
        a.catatan,
        a.aktif,
        a.tipe,
        a.kelas,
        a.kode_akun_piutang,
        ak.nama_akun nama_akun_piutang,
        ak.no_akun no_akun_piutang,
        concat( no_cust, '-', nama_relasi ) AS subledger,
        b.nama_relasi,
        b.alamat,
        c.nama_termin,
        c.hari,
        c.persen,
        c.tempo,
        c.cod,
        d.kurs,
        d.kurs_pajak,
        e.nilai AS nilai_pajak,
        f.kode_sales,
        f.no_sales,
        f.nama_sales,
        f.hp2 AS wa_sales,
        a.tipe,
        a.kode_akun_beban,
        a.beban_dikirim,
        a.beban_diambil,
        s.kode_sales AS kode_salesman,
        s.no_sales AS no_salesman,
        s.nama_sales AS nama_salesman,
        s.hp2 AS wa_salesman,
        a.tgl_sales,
        a.kode_sales_lama,
        t.nama_sales AS nama_sales_lama 
    FROM
        tb_m_cust a
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
        LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
        LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
        LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
        LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang 
    WHERE 
   `;
  if (param1 !== 'all') {
    conditions.push(`no_cust like "${param1}%"`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_relasi like "${param2}%"`);
  }
  if (param3 !== 'all') {
    conditions.push(`f.nama_sales like "${param3}%"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  selectSql += `
    ORDER BY
        nama_relasi 
        LIMIT 25`;
  return dbEnt.query(selectSql);
};

const getListPersonCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        *,
    IF
        ( IFNULL( file_kuasa, '' )= '', 'N', 'Y' ) AS tombol_kuasa,
    IF
        ( IFNULL( file_ktp, '' )= '', 'N', 'Y' ) AS tombol_ktp,
    IF
        ( IFNULL( file_ttd, '' )= '', 'N', 'Y' ) AS tombol_ttd 
    FROM
        tb_d_relasi 
    WHERE
        kode_relasi ='${param1}'
   `;
  return dbEnt.query(selectSql);
};
const getListDetailOutstandingPesananCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        'Sales Order' AS jenis,
        m.no_so AS dokumen,
        m.tgl_so AS tanggal,
        r.nama_relasi,
        IFNULL( SUM( d.jumlah_mu / qty_std * qty_sisa ), 0 ) AS sisa 
    FROM
        tb_d_so d
        LEFT OUTER JOIN tb_m_so m ON m.kode_so = d.kode_so
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
    WHERE
        qty_sisa > 0 
        AND m.approval = 1 
        AND m.kode_cust = "${param1}" 
    GROUP BY
        d.kode_so UNION ALL
    SELECT
        'Surat Perintah Muat' AS jenis,
        m.no_do AS dokumen,
        m.tgl_do AS tanggal,
        r.nama_relasi,
        IFNULL( SUM( d.jumlah_mu / qty_std * qty_sisa ), 0 ) sisa 
    FROM
        tb_d_do d
        LEFT OUTER JOIN tb_m_do m ON m.kode_do = d.kode_do
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
    WHERE
        qty_sisa > 0 
        AND m.kode_cust = "${param1}" 
    GROUP BY
        d.kode_do UNION ALL
    SELECT
        'Surat Jalan' AS jenis,
        m.no_sj AS dokumen,
        m.tgl_sj AS tanggal,
        r.nama_relasi,
        IFNULL( SUM( d.jumlah_mu / qty_std * ( qty_sisa - qty_retur )), 0 ) sisa 
    FROM
        tb_d_sj d
        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
    WHERE
        ( qty_sisa - qty_retur ) > 0 
        AND m.kode_cust = "${param1}" 
    GROUP BY
        d.kode_sj
   `;
  return dbEnt.query(selectSql);
};

const getPotensialProdukCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_d_potensial 
    WHERE
        kode_cust ="${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getFasmapCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_fasmap 
    WHERE
        kode_cust = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getListInfoKirimCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        CAST(
            CONCAT(
                TRIM(
                IFNULL( alamat_kirim1, '' )),
            IF
                (
                    IFNULL( alamat_kirim1, '' )= '',
                    '',
                CHAR ( 13 )),
                TRIM(
                IFNULL( alamat_kirim2, '' )),
            IF
                (
                    IFNULL( alamat_kirim2, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( kecamatan_kirim, '' )= '',
                    '',
                    CONCAT(
                        'KEC.',
                        TRIM(
                        IFNULL( kecamatan_kirim, '' )))),
            IF
                (
                    IFNULL( kelurahan_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( kecamatan_kirim, '' )= '', '', ' ' ),
                        'KEL.',
                        TRIM(
                        IFNULL( kelurahan_kirim, '' )))),
            IF
                (
                    IFNULL( kecamatan_kirim, '' )= '' 
                    AND IFNULL( kelurahan_kirim, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( kota_kirim, '' )= '',
                    '',
                    TRIM(
                    IFNULL( kota_kirim, '' ))),
            IF
                (
                    IFNULL( propinsi_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( kota_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( propinsi_kirim, '' )))),
            IF
                (
                    IFNULL( negara_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( propinsi_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( negara_kirim, '' )))),
            IF
                (
                    IFNULL( kodepos_kirim, '' )= '' 
                    OR IFNULL( kodepos_kirim, '' )= '-',
                    '',
                    CONCAT(
                        CHAR ( 13 ),
                        'KODEPOS ',
                        TRIM(
                        IFNULL( kodepos_kirim, '' )))) 
            ) AS BINARY 
        ) AS alamat_lengkap 
    FROM
        tb_d_alamatkirim a 
    WHERE a.kode_cust='${param1}'
    ORDER BY
        a.id_cust
   `;
  return dbEnt.query(selectSql);
};
const getListHistoryPlafond = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_history_plafond 
    WHERE
        kode_cust = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getVtFile = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    SELECT *   
    FROM tb_setting_filecust
    WHERE id=1
   `;
  return dbEnt.query(selectSql);
};

const getListFilePendukungCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_images 
    WHERE
        kode_dokumen = "${param1}" 
    ORDER BY
        id_dokumen;
   `;
  return dbEnt.query(selectSql);
};

const getRekeningCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_d_cust_bank 
    WHERE
        kode_cust="${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getListHistoryFollowupAR = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        SELECT
        a.*,
        b.no_fj,
        b.tgl_fj,
        r.nama_relasi,
        (
        IFNULL( b.netto_mu, 0 ) - IFNULL( b.uang_muka_mu, 0 ) - IFNULL( b.memo_mu, 0 ) - IFNULL( b.lunas_mu, 0 )) AS sisa 
    FROM
        tb_followup a
        LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi 
    WHERE
        a.kode_fj = "${param1}"
    ORDER BY
        a.tgl_buat DESC,
        a.tgl_followup DESC;
   `;
  return dbEnt.query(selectSql);
};
const getListHistoryKunjunganSales = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const currentDate = moment().format('YYYY-MM-DD');
  const endOfMonth = moment().endOf('month').format('YYYY-MM-DD');
  const setRn = `    SET @rn = 0;`;
  let conditions = [];
  selectSql = `
    SELECT
    CASE
            
        WHEN
            DATE_FORMAT( m.tanggal, '%w' ) = 0 THEN
                'AHAD' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 1 THEN
                'SENIN' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 2 THEN
                'SELASA' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 3 THEN
                'RABU' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 4 THEN
                'KAMIS' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 5 THEN
                'JUMAT' 
                WHEN DATE_FORMAT( m.tanggal, '%w' ) = 6 THEN
                'SABTU' 
            END AS NamaHari,
            hk.no_hks,
            s.nama_sales,
            rk.no_rks,
            CAST( @rn := IFNULL( @rn, 0 )+ 1 AS SIGNED ) AS id,
            m.*,
            c.kelas,
            c.no_cust,
            r.nama_relasi,
            r.alamat,
            DAY ( m.tanggal ) AS hari,
        IF
            ( IFNULL( m.filegambar, '' )= '', 'N', 'Y' ) AS tombol,
            c.manual_hks_mobile,
            CAST(
            NULL AS CHAR ( 1 )) AS tombolmap 
        FROM
            tb_dsp_rks m
            LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
            LEFT JOIN tb_msp_hks hk ON hk.kode_rks = m.kode_rks
            LEFT JOIN tb_msp_rks rk ON rk.kode_rks = m.kode_rks
            LEFT JOIN tb_m_sales s ON s.kode_sales = rk.kode_sales 
        WHERE
            m.validasi = 'Y' AND
   `;
  if (param1 !== 'all') {
    conditions.push(` m.kode_cust = "${param1}" `);
  }
  if (param2 !== 'all') {
    conditions.push(`m.tanggal BETWEEN  "${param2}"`);
  } else {
    conditions.push(`m.tanggal BETWEEN  "${currentDate}"`);
  }
  if (param3 !== 'all') {
    conditions.push(` '${param3}'`);
  } else {
    conditions.push(` '${endOfMonth}'`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
    ORDER BY
        m.tanggal,
        m.rowid;`;
  return dbEnt.query(setRn).then(() => dbEnt.query(selectSql));
};

const getOrderTransaksiCustomer = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_so,
        a.no_so,
        DATE_FORMAT( a.tgl_so, '%d-%m-%Y' ) AS tanggal,
        a.netto_rp 
    FROM
        tb_m_so a 
    WHERE
        a.kode_sales LIKE "${param1}" 
        AND a.kode_cust = "${param2}" 
        AND MONTH ( a.tgl_so )= "${moment().format('M')}" 
        AND YEAR ( a.tgl_so )= "${moment().format('YYYY')}"
   `;
  return dbEnt.query(selectSql);
};
const getOrderDetailTransaksiCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        a.qty_std - a.qty_sisa - a.qty_batal AS ddo,
        c.kode_cust,--  d.nama_relasi,
        b.no_item,
        b.kode_item 
    FROM
        tb_d_so a
        LEFT OUTER JOIN tb_m_so c ON c.kode_so = a.kode_so
        LEFT OUTER JOIN tb_m_cust e ON e.kode_cust = c.kode_cust -- left outer join tb_m_relasi d on d.kode_relasi=e.kode_relasi
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item 
    WHERE
        a.kode_so ="${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getFakturTransaksiCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setKodeCust = `SET @kode_cust="${param1}"`;
  const setAkhir = 'SET @Akhir=NOW();';
  const selectSql = `
    SELECT a.*
    FROM
    (
    (
    # PIUTANG PELANGGAN =====================================================================
    SELECT
        r.nama_relasi, s.no_cust, a.kode_cust,
        a.no_fj,a.tgl_fj,

        ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
        AS jatuh_tempo,
        NULL AS bg_tempo,
        t.tempo,
        TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
        AS umur,
        (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
        AS od,

        SUM(a.kurang) AS sisa_piutang, 0 AS sisa_warkat,
        sl.no_sales,sl.nama_sales

    FROM
    (
    SELECT
    a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj,
    IF(DATEDIFF(@Akhir,a.tgl_fJ)>=0,
    (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
    (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
    IFNULL(a.lunas_mu,0), 0))))
    , 0)
    AS kurang
    FROM tb_m_fj a
    LEFT JOIN
    (
        SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
        FROM tb_d_penerimaan a
        LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
        LEFT JOIN tb_m_fj c ON (c.kode_fj=a.kode_fj)
        WHERE (b.tgl_dokumen <= @Akhir) AND IF(DATE(@Akhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
            AND (c.kode_cust = @kode_cust)
        GROUP BY a.kode_fj
    ) b ON (b.kode_fj=a.kode_fj)
    LEFT JOIN
    (
        SELECT kode_fj, SUM(netto_mu) memo_mu
        FROM tb_m_mk  
        WHERE tgl_mk <= @Akhir
        GROUP BY kode_fj
    ) c ON (c.kode_fj=a.kode_fj)
    LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
    WHERE (a.tgl_fj <= @Akhir)  
        AND (a.kode_cust = @kode_cust)
    ) AS a
    LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
    LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
    LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
    LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
    LEFT JOIN (
    SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj 
    WHERE (a.kurang > 0) AND (a.tgl_fj <= @Akhir)  
        AND (a.kode_cust = @kode_cust)
    GROUP BY a.no_fj
    )

    UNION ALL

    # WARKAT ==========================================================================
    (
    SELECT
        r.nama_relasi, s.no_cust, a.kode_cust,
        a.no_fj,a.tgl_fj,

        ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
        AS jatuh_tempo,
        CAST(a.tgl_valuta AS DATE) AS bg_tempo,
        t.tempo,
        TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
        AS umur,
        (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
        AS od,

        0 AS sisa_piutang, SUM(a.kurang) AS sisa_warkat,

        sl.no_sales,sl.nama_sales
    FROM
    (
    SELECT
    c.kode_fj, c.kode_cust, c.kode_sales, c.kode_termin, c.no_fj, c.tgl_fj, a.tgl_valuta,
    IF(DATEDIFF(@Akhir,c.tgl_fj) >= 0,
        IFNULL(b.bayar_mu,0)
    , 0)
    AS kurang
    FROM
    tb_m_keuangan a
    LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
    LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
    LEFT JOIN tb_m_cust s ON (s.kode_cust = c.kode_cust)
    LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi) 
    LEFT JOIN tb_m_termin t ON (t.kode_termin=c.kode_termin)
    WHERE a.dokumen="PU"
        AND
        (
            a.kosong="B"
            OR (a.kosong="T" AND tgl_pengakuan > @Akhir)
            OR (a.kosong="C" AND tgl_pengakuan > @Akhir)
        )
        AND (a.tgl_dokumen <= @Akhir)  
        AND (c.kode_cust = @kode_cust)
    ) AS a

    LEFT JOIN tb_m_cust s ON (s.kode_cust=a.kode_cust)
    LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)
    LEFT JOIN tb_m_sales sl ON (sl.kode_sales=a.kode_sales)
    LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
    WHERE (a.kurang > 0) AND (a.tgl_fj <= @Akhir)   
        AND (a.kode_cust = @kode_cust)
    GROUP BY a.no_fj, a.tgl_valuta
    )    

    ) a

    WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0)
    AND (a.kode_cust = @kode_cust)
    AND (a.tgl_fj <= @Akhir) 
    ORDER BY a.no_sales,a.nama_relasi,a.jatuh_tempo;
   `;
  return dbEnt
    .query(setAkhir)
    .then(() => dbEnt.query(setKodeCust))
    .then(() => dbEnt.query(selectSql));
};
const getTargetTransaksiCustomer = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setKodeSales = `SET @kode_sales="${param1}"`;
  const setKodeCust = `SET @kode_cust="${param2}"`;
  const setRetur = 'SET @retur = "Y";';
  const setBulan = `SET @bulan = '${moment().format('M')}';`;
  const setTahun = `SET @Tahun = '${moment().format('YYYY')}';`;
  const selectSql = `
    SELECT
        kategori,
        kelompok,
        CAST(
        AVG( berat ) AS DECIMAL ( 16, 2 )) AS berat,
        prioritas,
        MAX( id ) AS id,
        SUM( qty_target ) AS qty_target,
        SUM( berat_target ) AS berat_target,
        SUM( nilai_target ) AS nilai_target,
        SUM( qty_real ) AS qty_real,
        SUM( berat_real ) AS berat_real,
        SUM( nilai_real ) AS nilai_real,
        ROUND( IFNULL( SUM( berat_real )/ SUM( berat_target )* 100, 0 ), 2 ) AS persen 
    FROM
        (
        SELECT
            no_item,
            nama_item,
            kategori,
            kelompok,
            nama_sales,
            customer,
            wilayah,
            kota,
            kecamatan,
            kelurahan,
            jenis,
            jenis AS prioritas,
            id,
            berat,
            qty_target,
            berat_target,
            nilai_target,
            qty_real,
            berat_real,
            nilai_real 
        FROM
            (
            SELECT
                i.no_item,
                i.nama_item,
                i.grp AS kategori,
                i.kustom10 AS kelompok,
                s.nama_sales,
                r.nama_relasi AS customer,
                IFNULL( ar.lokasi, "" ) wilayah,
                IFNULL( r.kota, "" ) AS kota,
                IFNULL( r.kecamatan, "" ) AS kecamatan,
                IFNULL( r.kelurahan, "" ) AS kelurahan,
                IFNULL( ji.produk, "NON BESI" ) AS jenis,
            IF
                ( k.prioritas = 0, 999, k.prioritas ) id,
                CAST(
                IF
                    (
                        IFNULL( i.tebal, 0 )> 0 
                        AND IFNULL( i.panjang, 0 )> 0,
                        IFNULL( i.tebal, 0 )* IFNULL( i.tebal, 0 )* 0.006165 * IFNULL( i.panjang, 0 ),
                    IFNULL( i.berat, 0 )) AS DECIMAL ( 16, 2 )) AS berat,
                SUM(
                IF
                ( a.jenis = "T", a.qty, 0 )) AS qty_target,
                SUM(
                IF
                ( a.jenis = "T", a.berat, 0 )) AS berat_target,
                SUM(
                IF
                ( a.jenis = "T", a.nilai, 0 )) AS nilai_target,
                SUM(
                IF
                ( a.jenis = "R", a.qty, 0 )) AS qty_real,
                SUM(
                IF
                ( a.jenis = "R", a.berat, 0 )) AS berat_real,
                SUM(
                IF
                ( a.jenis = "R", a.nilai, 0 )) AS nilai_real 
            FROM
                (# Target Penjualan  ====================================================
                SELECT
                    "T" AS jenis,
                    b.kode_item,
                    d.kode_sales,
                    c.kode_cust,
                    SUM(
                        IFNULL( b.qty, 0 ))*(
                    IFNULL( c.qty, 1 )/ IFNULL( f.qty, 1 )) AS qty,
                    SUM(
                        IFNULL( b.qty, 0 ))*(
                    IFNULL( c.qty, 1 )/ IFNULL( f.qty, 1 ))* IFNULL( t.berat, 0 ) AS berat,
                    (
                        SUM(
                            IFNULL( b.qty, 0 ))*(
                        IFNULL( c.qty, 1 )/ IFNULL( f.qty, 1 ))) * (
                    CASE
                            
                            WHEN d.bulan = "1" THEN
                            IFNULL( m.harga_b1, 0 ) 
                            WHEN d.bulan = "2" THEN
                            IFNULL( m.harga_b2, 0 ) 
                            WHEN d.bulan = "3" THEN
                            IFNULL( m.harga_b3, 0 ) 
                            WHEN d.bulan = "4" THEN
                            IFNULL( m.harga_b4, 0 ) 
                            WHEN d.bulan = "5" THEN
                            IFNULL( m.harga_b5, 0 ) 
                            WHEN d.bulan = "6" THEN
                            IFNULL( m.harga_b6, 0 ) 
                            WHEN d.bulan = "7" THEN
                            IFNULL( m.harga_b7, 0 ) 
                            WHEN d.bulan = "8" THEN
                            IFNULL( m.harga_b8, 0 ) 
                            WHEN d.bulan = "9" THEN
                            IFNULL( m.harga_b9, 0 ) 
                            WHEN d.bulan = "10" THEN
                            IFNULL( m.harga_b10, 0 ) 
                            WHEN d.bulan = "11" THEN
                            IFNULL( m.harga_b11, 0 ) 
                            WHEN d.bulan = "12" THEN
                            IFNULL( m.harga_b12, 0 ) 
                        END 
                        ) AS nilai 
                    FROM
                        tb_m_targetglobal m
                        LEFT JOIN tb_m_targetdetail d ON d.tahun = m.tahun 
                        AND d.grp_item = m.grp_item 
                        AND d.kel_item = m.kel_item
                        LEFT JOIN tb_d_targetbarang b ON b.kode_tgtdetail_sale = d.kode_tgtdetail_sale
                        LEFT JOIN tb_d_targetdetail c ON c.kode_tgtdetail_sale = d.kode_tgtdetail_sale
                        LEFT JOIN (
                        SELECT
                            a.kode_tgtdetail_sale,
                            COUNT( a.kode_tgtdetail_sale ) AS jml,
                            SUM( a.qty ) AS qty 
                        FROM
                            tb_d_targetdetail a
                            LEFT JOIN tb_m_targetdetail b ON b.kode_tgtdetail_sale = a.kode_tgtdetail_sale 
                        WHERE
                            b.tahun = @tahun 
                            AND b.bulan = @bulan 
                        GROUP BY
                            kode_tgtdetail_sale 
                        ) f ON f.kode_tgtdetail_sale = d.kode_tgtdetail_sale
                        LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                        LEFT JOIN tb_m_targetjual t ON t.tahun = m.tahun 
                        AND t.kategori = m.grp_item 
                        AND t.kelompok = m.kel_item 
                    WHERE
                        m.tahun = @tahun 
                        AND d.bulan = @bulan 
                        AND b.kode_item IS NOT NULL 
                        AND d.kode_sales = @kode_sales 
                        AND c.kode_cust = @kode_cust 
                    GROUP BY
                        d.kode_sales,
                        b.kode_item,
                        c.kode_cust UNION ALL# Realisasi Penjualan 1 bulan ============================================
                    SELECT
                        "R" AS jenis,
                        i.kode_item,
                        m.kode_sales,
                        m.kode_cust,
                        SUM(
                        IFNULL( d.qty_std, 0 )) AS qty,
                        SUM(
                            CAST(
                            udf_berat_item ( d.kode_item, 0 )* d.qty_std AS DECIMAL ( 16, 2 ))) AS berat,
                        SUM(
                        IFNULL( d.jumlah_mu, 0 )) AS nilai #ROUND(SUM(IFNULL(d.qty_std,0)),0) AS qty,
    #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0) AS nilai
    #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0) AS nilai
                        
                    FROM
                        tb_d_fj d
                        LEFT JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
                        LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
                    WHERE
                        YEAR ( m.tgl_fj )= @tahun 
                        AND MONTH ( m.tgl_fj )= @bulan #  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H"
                        
                        AND m.kode_sales = @kode_sales 
                        AND m.kode_cust = @kode_cust 
                    GROUP BY
                        d.kode_item,
                        m.kode_sales,
                        m.kode_cust UNION ALL
                    SELECT
                        "R" AS jenis,
                        i.kode_item,
                        m.kode_sales,
                        m.kode_cust,
                        SUM(
                        IFNULL( d.qty_std, 0 ))*- 1 AS qty,
                        SUM(
                            CAST(
                            udf_berat_item ( d.kode_item, 0 )* d.qty_std AS DECIMAL ( 16, 2 )))*- 1 AS berat,
                        SUM(
                        IFNULL( d.jumlah_mu, 0 ))*- 1 AS nilai #ROUND(SUM(IFNULL(d.qty_std,0)),0)*-1 AS qty,
    #ROUND(SUM(IFNULL(d.jumlah_mu,0)),0)*-1 AS nilai
    #ROUND(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1)),0)*-1 AS nilai
                        
                    FROM
                        tb_d_mk d
                        LEFT JOIN tb_m_mk m ON m.kode_mk = d.kode_mk
                        LEFT JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
                    WHERE
                        YEAR ( m.tgl_mk )= @tahun 
                        AND MONTH ( m.tgl_mk )= @bulan #  AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H"
                        
                        AND ( @retur = "Y" ) 
                        AND m.kode_sales = @kode_sales 
                        AND m.kode_cust = @kode_cust 
                    GROUP BY
                        d.kode_item,
                        m.kode_sales,
                        m.kode_cust 
                    ) a
                    LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
                    LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
                    LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
                    LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
                    LEFT JOIN tb_m_area ar ON ar.kode_area = c.kode_area
                    LEFT JOIN tb_m_kategori k ON k.kategori = i.grp
                    LEFT JOIN tb_d_insentif_jenis ji ON ji.grp = i.grp 
                    AND ji.kelompok = i.kustom10 
                GROUP BY
                    a.kode_item,
                    a.kode_sales,
                    a.kode_cust 
                ORDER BY
                IF
                    ( k.prioritas = 0, 999, k.prioritas ),
                    i.nama_item 
                ) a #WHR#
                
            ) a 
        GROUP BY
            kategori,
            kelompok 
        ORDER BY
        kategori,
        kelompok;
   `;
  return dbEnt
    .query(setKodeSales)
    .then(() => dbEnt.query(setKodeCust))
    .then(() => dbEnt.query(setRetur))
    .then(() => dbEnt.query(setBulan))
    .then(() => dbEnt.query(setTahun))
    .then(() => dbEnt.query(selectSql));
};
const getListSalesman = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        kode_sales,
        no_sales,
        nama_sales,
        aktif,
        nama_om,
        nama_spv,
        jabatan,
        concat( "[", no_sales, "]  ", nama_sales ) AS salesman,
        hp2 AS wa_sales 
    FROM
        tb_m_sales 
    WHERE
   `;

  if (param1 !== 'all') {
    conditions.push(`no_sales LIKE "%${param1}%"`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_sales LIKE "%${param2}%"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    AND aktif = 'Y'`;
  return dbEnt.query(selectSql);
};

const getListRelasiDlg = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT kode_relasi, nama_relasi, alamat, alamat2, kodepos, kota, kelurahan, kecamatan, propinsi, negara, npwp, siup, personal, ktp, sim, telp, telp2, hp, hp2, fax, email, website 
    FROM
        tb_m_relasi 
    WHERE    
   `;
  if (param1 !== 'all') {
    conditions.push(`kode_relasi LIKE "%${param1}%"`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_relasi LIKE "%${param2}%"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        nama_relasi 
    LIMIT 0,25`;
  return dbEnt.query(selectSql);
};

const generateNoCustomer = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        ( a.no_cust ) AS strnum 
    FROM
        ( SELECT kode_cust, no_cust, MAX( kode_cust ) strnum FROM tb_m_cust WHERE NOT LEFT ( no_cust, 1 ) REGEXP "^[a-z A-Z.]+$" GROUP BY 1 ) a 
    ORDER BY
        a.strnum DESC 
        LIMIT 1
   `;
  return dbEnt.query(selectSql);
};
const postSimpanCustomer = async (body, connection, t) => {
  let kodeCust;
  try {
    const [resultKodeCust] = await globalModels.getSp_GenerateUcode(body.entitas, 'CS');
    kodeCust = resultKodeCust[0]['@pUcode'];
    const sqlQuCust = `INSERT INTO tb_m_cust (kode_cust, kode_relasi, no_cust, prospek, aktif, tgl_cust, kode_akun_piutang, kode_area, kode_sub_area, kode_termin, kode_mu, plafond, pemakaian, kode_sales, tipe, harga_def, diskon_def, kode_pajak, tipe_pajak, alamat_kirim1, alamat_kirim2, kota_kirim, propinsi_kirim, negara_kirim, pesan, cetak_pesan, catatan, userid, tgl_update, kode_akun_beban, beban_dikirim, beban_diambil, plafond_atas, filegambar, filegambar2, filegambar3, filegambar4, filepdf, filepdf2, kelas, rks, kode_termin2, filegambar5, tipe2, status_wa, kecamatan_kirim, kelurahan_kirim, kodepos_kirim, lat_kirim, long_kirim, kelas_lama, bayar_tunai, tgl_sales, kode_sales_lama, dikontak, terima_dokumen, manual_hks_mobile, alasan, kode_termin_lama, kode_termin_lama2, tgl_register, user_register, pabrik) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const sqlQuDCust = `INSERT INTO tb_d_cust (kode_cust, alamat_pemilik1, alamat_pemilik2, kodepos_pemilik, kota_pemilik, propinsi_pemilik, negara_pemilik, status_rumah, tinggal_sejak, tempat_lahir, tanggal_lahir, jenis_kelamin, status_perkawinan, warganegara, telp_toko, luas_toko, status_toko, luas_gudang, usaha_sejak, jumlah_karyawan, jarak_dari_gudang, omzet, jenis_usahalain, usahalain_sejak, bayar_transfer, bayar_giro, bayar_tunai, hari_kunjungan, kelurahan_pemilik, kecamatan_pemilik, order_cbd, order_cod, order_kredit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const sqlQuJamOps = `INSERT INTO tb_jam_operasional (kode_cust, jam_buka_1, jam_buka_2, jam_buka_3, jam_buka_4, jam_buka_5, jam_buka_6, jam_buka_7, jam_tutup_1, jam_tutup_2, jam_tutup_3, jam_tutup_4, jam_tutup_5, jam_tutup_6, jam_tutup_7, hari_libur, buka_1, buka_2, buka_3, buka_4, buka_5, buka_6, buka_7, tgl_update, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const sqlQuKirim = `INSERT INTO tb_d_alamatkirim (kode_cust, id_cust, alamat_kirim1, alamat_kirim2, kota_kirim, kecamatan_kirim, kelurahan_kirim, kodepos_kirim, propinsi_kirim, negara_kirim, utama, lat_kirim, long_kirim, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const sqlQuFasMap = `INSERT INTO tb_fasmap (kode_cust, latitude, longitude) VALUES (?, ?, ?)`;
    const sqlQuProduk = `INSERT INTO tb_d_potensial (kode_cust, kategori, kelompok, catatan) VALUES (?, ?, ?, ?)`;
    const sqlQuRekening = `INSERT INTO tb_d_cust_bank (kode_cust, nama_bank, no_rekening, nama_rekening, aktif, tgl_update, userid) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const sqlQuPerson = ` INSERT INTO tb_d_relasi ( kode_relasi, id_relasi, nama_lengkap, nama_person, jab, hubungan, bisnis, bisnis2, telp, hp, hp2, fax, email, catatan, file_kuasa, file_ktp, file_ttd, aktif_kontak ) VALUES (  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quCustValue = [
      kodeCust,
      body.kode_relasi,
      body.no_cust,
      body.prospek,
      body.aktif,
      body.tgl_cust,
      body.kode_akun_piutang,
      body.kode_area,
      body.kode_sub_area,
      body.kode_termin,
      body.kode_mu,
      body.plafond,
      body.pemakaian,
      body.kode_sales,
      body.tipe,
      body.harga_def,
      body.diskon_def,
      body.kode_pajak,
      body.tipe_pajak,
      body.alamat_kirim1,
      body.alamat_kirim2,
      body.kota_kirim,
      body.propinsi_kirim,
      body.negara_kirim,
      body.pesan,
      body.cetak_pesan,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_akun_beban,
      body.beban_dikirim,
      body.beban_diambil,
      body.plafond_atas,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.filepdf,
      body.filepdf2,
      body.kelas,
      body.rks,
      body.kode_termin2,
      body.filegambar5,
      body.tipe2,
      body.status_wa,
      body.kecamatan_kirim,
      body.kelurahan_kirim,
      body.kodepos_kirim,
      body.lat_kirim,
      body.long_kirim,
      body.kelas_lama,
      body.bayar_tunai,
      body.tgl_sales,
      body.kode_sales_lama,
      body.dikontak,
      body.terima_dokumen,
      body.manual_hks_mobile,
      body.alasan,
      body.kode_termin_lama,
      body.kode_termin_lama2,
      body.tgl_register,
      body.user_register,
      body.pabrik,
    ];
    console.log(quCustValue);
    const sqlQuDCustValue = [
      kodeCust,
      body.detail.alamat_pemilik1,
      body.detail.alamat_pemilik2,
      body.detail.kodepos_pemilik,
      body.detail.kota_pemilik,
      body.detail.propinsi_pemilik,
      body.detail.negara_pemilik,
      body.detail.status_rumah,
      body.detail.tinggal_sejak,
      body.detail.tempat_lahir,
      body.detail.tanggal_lahir,
      body.detail.jenis_kelamin,
      body.detail.status_perkawinan,
      body.detail.warganegara,
      body.detail.telp_toko,
      body.detail.luas_toko,
      body.detail.status_toko,
      body.detail.luas_gudang,
      body.detail.usaha_sejak,
      body.detail.jumlah_karyawan,
      body.detail.jarak_dari_gudang,
      body.detail.omzet,
      body.detail.jenis_usahalain,
      body.detail.usahalain_sejak,
      body.detail.bayar_transfer,
      body.detail.bayar_giro,
      body.detail.bayar_tunai,
      body.detail.hari_kunjungan,
      body.detail.kelurahan_pemilik,
      body.detail.kecamatan_pemilik,
      body.detail.order_cbd,
      body.detail.order_cod,
      body.detail.order_kredit,
    ];

    const sqlQuJamOpsValue = [
      kodeCust,
      body.jamops.jam_buka_1,
      body.jamops.jam_buka_2,
      body.jamops.jam_buka_3,
      body.jamops.jam_buka_4,
      body.jamops.jam_buka_5,
      body.jamops.jam_buka_6,
      body.jamops.jam_buka_7,
      body.jamops.jam_tutup_1,
      body.jamops.jam_tutup_2,
      body.jamops.jam_tutup_3,
      body.jamops.jam_tutup_4,
      body.jamops.jam_tutup_5,
      body.jamops.jam_tutup_6,
      body.jamops.jam_tutup_7,
      body.jamops.hari_libur,
      body.jamops.buka_1,
      body.jamops.buka_2,
      body.jamops.buka_3,
      body.jamops.buka_4,
      body.jamops.buka_5,
      body.jamops.buka_6,
      body.jamops.buka_7,
      body.jamops.tgl_update,
      body.jamops.userid,
    ];
    const sqlQuFasMapValue = [kodeCust, body.fasmap.latitude, body.fasmap.longitude];
    await connection.query(sqlQuCust, {
      replacements: quCustValue,
      transaction: t,
    });
    await connection.query(sqlQuDCust, {
      replacements: sqlQuDCustValue,
      transaction: t,
    });
    await connection.query(sqlQuJamOps, {
      replacements: sqlQuJamOpsValue,
      transaction: t,
    });
    await connection.query(sqlQuFasMap, {
      replacements: sqlQuFasMapValue,
      transaction: t,
    });

    for (const kirim of body.kirim) {
      const sqlQuKirimValue = [
        kodeCust,
        kirim.id_cust,
        kirim.alamat_kirim1,
        kirim.alamat_kirim2,
        kirim.kota_kirim,
        kirim.kecamatan_kirim,
        kirim.kelurahan_kirim,
        kirim.kodepos_kirim,
        kirim.propinsi_kirim,
        kirim.negara_kirim,
        kirim.utama,
        kirim.lat_kirim,
        kirim.long_kirim,
        kirim.userid,
        kirim.tgl_update,
      ];
      await connection.query(sqlQuKirim, {
        replacements: sqlQuKirimValue,
        transaction: t,
      });
    }
    for (const produk of body.produk) {
      const sqlQuProdukValue = [kodeCust, produk.kategori, produk.kelompok, produk.catatan];
      await connection.query(sqlQuProduk, {
        replacements: sqlQuProdukValue,
        transaction: t,
      });
    }
    for (const rekening of body.rekening) {
      const sqlQuRekeningValue = [
        kodeCust,
        rekening.nama_bank,
        rekening.no_rekening,
        rekening.nama_rekening,
        rekening.aktif,
        rekening.tgl_update,
        rekening.userid,
      ];
      await connection.query(sqlQuRekening, {
        replacements: sqlQuRekeningValue,
        transaction: t,
      });
    }
    await connection.query('DELETE FROM tb_d_relasi WHERE kode_relasi = ?', {
      replacements: [body.kode_relasi],
      transaction: t,
    });
    for (const person of body.person) {
      const valueQuPerson = [
        person.kode_relasi,
        person.id_relasi,
        person.nama_lengkap,
        person.nama_person,
        person.jab,
        person.hubungan,
        person.bisnis,
        person.bisnis2,
        person.telp,
        person.hp,
        person.hp2,
        person.fax,
        person.email,
        person.catatan,
        person.file_kuasa,
        person.file_ktp,
        person.file_ttd,
        person.aktif_kontak,
      ];
      await connection.query(sqlQuPerson, {
        replacements: valueQuPerson,
        transaction: t,
      });
    }
    return {
      kodeCust: kodeCust,
      ...body,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const patchUpdateCustomer = async (body, dbEnt) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Delete from tb_jam_operasional
    const sqlQuJamOpsDelete = `DELETE FROM tb_jam_operasional WHERE kode_cust = ?`;
    const sqlQuJamOpsResultDelete = await connection.query(sqlQuJamOpsDelete, [body.kode_cust]);
    if (!sqlQuJamOpsResultDelete) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete from tb_d_alamatkirim
    const sqlQuKirimDelete = `DELETE FROM tb_d_alamatkirim WHERE kode_cust = ?`;
    const deleteResultSqlQuKirim = await connection.query(sqlQuKirimDelete, [body.kode_cust]);
    if (!deleteResultSqlQuKirim) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete from tb_fasmap
    const sqlQuFasMapDelete = `DELETE FROM tb_fasmap WHERE kode_cust = ?`;
    const sqlQuFasMapDeleteResult = await connection.query(sqlQuFasMapDelete, [body.kode_cust]);
    if (!sqlQuFasMapDeleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete from tb_d_potensial
    const sqlQuProdukDelete = `DELETE FROM tb_d_potensial WHERE kode_cust = ?`;
    const sqlQuProdukDeleteResult = await connection.query(sqlQuProdukDelete, [body.kode_cust]);
    if (!sqlQuProdukDeleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete from tb_d_cust_bank
    const sqlQuRekeningDelete = `DELETE FROM tb_d_cust_bank WHERE kode_cust = ?`;
    const sqlQuRekeningDeleteResult = await connection.query(sqlQuRekeningDelete, [body.kode_cust]);
    if (!sqlQuRekeningDeleteResult) {
      throw new Error('Gagal menghapus detail');
    }
    // SQL Queries
    const sqlQuCust = `UPDATE tb_m_cust SET kode_relasi = ?, no_cust = ?, prospek = ?, aktif = ?, tgl_cust = ?, kode_akun_piutang = ?, kode_area = ?, kode_sub_area = ?, kode_termin = ?, kode_mu = ?, plafond = ?, pemakaian = ?, kode_sales = ?, tipe = ?, harga_def = ?, diskon_def = ?, kode_pajak = ?, tipe_pajak = ?, alamat_kirim1 = ?, alamat_kirim2 = ?, kota_kirim = ?, propinsi_kirim = ?, negara_kirim = ?, pesan = ?, cetak_pesan = ?, catatan = ?, userid = ?, tgl_update = ?, kode_akun_beban = ?, beban_dikirim = ?, beban_diambil = ?, plafond_atas = ?, filegambar = ?, filegambar2 = ?, filegambar3 = ?, filegambar4 = ?, filepdf = ?, filepdf2 = ?, kelas = ?, rks = ?, kode_termin2 = ?, filegambar5 = ?, tipe2 = ?, status_wa = ?, kecamatan_kirim = ?, kelurahan_kirim = ?, kodepos_kirim = ?, lat_kirim = ?, long_kirim = ?, kelas_lama = ?, bayar_tunai = ?, tgl_sales = ?, kode_sales_lama = ?, dikontak = ?, terima_dokumen = ?, manual_hks_mobile = ?, alasan = ?, kode_termin_lama = ?, kode_termin_lama2 = ?, tgl_register = ?, user_register = ?, pabrik = ? WHERE kode_cust = ? `;

    const sqlQuDCust = `UPDATE tb_d_cust SET alamat_pemilik1 = ?, alamat_pemilik2 = ?, kodepos_pemilik = ?, kota_pemilik = ?, propinsi_pemilik = ?, negara_pemilik = ?, status_rumah = ?, tinggal_sejak = ?, tempat_lahir = ?, tanggal_lahir = ?, jenis_kelamin = ?, status_perkawinan = ?, warganegara = ?, telp_toko = ?, luas_toko = ?, status_toko = ?, luas_gudang = ?, usaha_sejak = ?, jumlah_karyawan = ?, jarak_dari_gudang = ?, omzet = ?, jenis_usahalain = ?, usahalain_sejak = ?, bayar_transfer = ?, bayar_giro = ?, bayar_tunai = ?, hari_kunjungan = ?, kelurahan_pemilik = ?, kecamatan_pemilik = ?, order_cbd = ?, order_cod = ?, order_kredit = ? WHERE kode_cust = ?`;

    const sqlQuJamOps = `INSERT INTO tb_jam_operasional (kode_cust, jam_buka_1, jam_buka_2, jam_buka_3, jam_buka_4, jam_buka_5, jam_buka_6, jam_buka_7, jam_tutup_1, jam_tutup_2, jam_tutup_3, jam_tutup_4, jam_tutup_5, jam_tutup_6, jam_tutup_7, hari_libur, buka_1, buka_2, buka_3, buka_4, buka_5, buka_6, buka_7, tgl_update, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const sqlQuKirim = `INSERT INTO tb_d_alamatkirim (kode_cust, id_cust, alamat_kirim1, alamat_kirim2, kota_kirim, kecamatan_kirim, kelurahan_kirim, kodepos_kirim, propinsi_kirim, negara_kirim, utama, lat_kirim, long_kirim, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const sqlQuFasMap = `INSERT INTO tb_fasmap (kode_cust, latitude, longitude) VALUES (?, ?, ?)`;

    const sqlQuProduk = `INSERT INTO tb_d_potensial (kode_cust, kategori, kelompok, catatan) VALUES (?, ?, ?, ?)`;

    const sqlQuRekening = `INSERT INTO tb_d_cust_bank (kode_cust, nama_bank, no_rekening, nama_rekening, aktif, tgl_update, userid) VALUES (?, ?, ?, ?, ?, ?, ?)`;

    // Values
    const quCustValue = [
      body.kode_relasi,
      body.no_cust,
      body.prospek,
      body.aktif,
      body.tgl_cust,
      body.kode_akun_piutang,
      body.kode_area,
      body.kode_sub_area,
      body.kode_termin,
      body.kode_mu,
      body.plafond,
      body.pemakaian,
      body.kode_sales,
      body.tipe,
      body.harga_def,
      body.diskon_def,
      body.kode_pajak,
      body.tipe_pajak,
      body.alamat_kirim1,
      body.alamat_kirim2,
      body.kota_kirim,
      body.propinsi_kirim,
      body.negara_kirim,
      body.pesan,
      body.cetak_pesan,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_akun_beban,
      body.beban_dikirim,
      body.beban_diambil,
      body.plafond_atas,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.filepdf,
      body.filepdf2,
      body.kelas,
      body.rks,
      body.kode_termin2,
      body.filegambar5,
      body.tipe2,
      body.status_wa,
      body.kecamatan_kirim,
      body.kelurahan_kirim,
      body.kodepos_kirim,
      body.lat_kirim,
      body.long_kirim,
      body.kelas_lama,
      body.bayar_tunai,
      body.tgl_sales,
      body.kode_sales_lama,
      body.dikontak,
      body.terima_dokumen,
      body.manual_hks_mobile,
      body.alasan,
      body.kode_termin_lama,
      body.kode_termin_lama2,
      body.tgl_register,
      body.user_register,
      body.pabrik,
      body.kode_cust,
    ];

    const sqlQuDCustValue = [
      body.detail.alamat_pemilik1,
      body.detail.alamat_pemilik2,
      body.detail.kodepos_pemilik,
      body.detail.kota_pemilik,
      body.detail.propinsi_pemilik,
      body.detail.negara_pemilik,
      body.detail.status_rumah,
      body.detail.tinggal_sejak,
      body.detail.tempat_lahir,
      body.detail.tanggal_lahir,
      body.detail.jenis_kelamin,
      body.detail.status_perkawinan,
      body.detail.warganegara,
      body.detail.telp_toko,
      body.detail.luas_toko,
      body.detail.status_toko,
      body.detail.luas_gudang,
      body.detail.usaha_sejak,
      body.detail.jumlah_karyawan,
      body.detail.jarak_dari_gudang,
      body.detail.omzet,
      body.detail.jenis_usahalain,
      body.detail.usahalain_sejak,
      body.detail.bayar_transfer,
      body.detail.bayar_giro,
      body.detail.bayar_tunai,
      body.detail.hari_kunjungan,
      body.detail.kelurahan_pemilik,
      body.detail.kecamatan_pemilik,
      body.detail.order_cbd,
      body.detail.order_cod,
      body.detail.order_kredit,
      body.kode_cust,
    ];

    const sqlQuJamOpsValue = [
      body.kode_cust,
      body.jamops.jam_buka_1,
      body.jamops.jam_buka_2,
      body.jamops.jam_buka_3,
      body.jamops.jam_buka_4,
      body.jamops.jam_buka_5,
      body.jamops.jam_buka_6,
      body.jamops.jam_buka_7,
      body.jamops.jam_tutup_1,
      body.jamops.jam_tutup_2,
      body.jamops.jam_tutup_3,
      body.jamops.jam_tutup_4,
      body.jamops.jam_tutup_5,
      body.jamops.jam_tutup_6,
      body.jamops.jam_tutup_7,
      body.jamops.hari_libur,
      body.jamops.buka_1,
      body.jamops.buka_2,
      body.jamops.buka_3,
      body.jamops.buka_4,
      body.jamops.buka_5,
      body.jamops.buka_6,
      body.jamops.buka_7,
      body.jamops.tgl_update,
      body.jamops.userid,
    ];

    const sqlQuFasMapValue = [body.kode_cust, body.fasmap.latitude, body.fasmap.longitude];
    // query queries
    const sqlQuCustResult = await connection.query(sqlQuCust, quCustValue);
    const sqlQuDCustResult = await connection.query(sqlQuDCust, sqlQuDCustValue);
    const sqlQuJamOpsResult = await connection.query(sqlQuJamOps, sqlQuJamOpsValue);
    const sqlQuFasMapResult = await connection.query(sqlQuFasMap, sqlQuFasMapValue);

    if (!sqlQuCustResult[0] || !sqlQuDCustResult[0] || !sqlQuJamOpsResult[0] || !sqlQuFasMapResult[0]) {
      throw new Error('Gagal menyimpan beberapa detail');
    }

    // Loop through 'kirim' array and query corresponding query
    for (const kirim of body.kirim) {
      const sqlQuKirimValue = [
        body.kode_cust,
        kirim.id_cust,
        kirim.alamat_kirim1,
        kirim.alamat_kirim2,
        kirim.kota_kirim,
        kirim.kecamatan_kirim,
        kirim.kelurahan_kirim,
        kirim.kodepos_kirim,
        kirim.propinsi_kirim,
        kirim.negara_kirim,
        kirim.utama,
        kirim.lat_kirim,
        kirim.long_kirim,
        kirim.userid,
        kirim.tgl_update,
      ];

      const kirimResult = await connection.query(sqlQuKirim, sqlQuKirimValue);
      if (!kirimResult) throw new Error('Gagal menyimpan Alamat Kirim Customer');
    }

    // Loop through 'produk' array and query corresponding query
    for (const produk of body.produk) {
      const sqlQuProdukValue = [body.kode_cust, produk.kategori, produk.kelompok, produk.catatan];
      const sqlQuProdukResult = await connection.query(sqlQuProduk, sqlQuProdukValue);
      if (!sqlQuProdukResult) throw new Error('Gagal menyimpan Produk Customer');
    }

    // Loop through 'rekening' array and query corresponding query
    for (const rekening of body.rekening) {
      const sqlQuRekeningValue = [
        body.kode_cust,
        rekening.nama_bank,
        rekening.no_rekening,
        rekening.nama_rekening,
        rekening.aktif,
        rekening.tgl_update,
        rekening.userid,
      ];
      const sqlQuRekeningResult = await connection.query(sqlQuRekening, sqlQuRekeningValue);
      if (!sqlQuRekeningResult) throw new Error('Gagal menyimpan Rekening Customer');
    }

    // Commit transaction if all queries are successful
    await connection.commit();
    return sqlQuCustResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};

const getListAkunPiutang = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
        kode_akun,
        nama_akun,
        no_akun
    FROM
        tb_m_akun 
    WHERE
        aktif = "Y" 
        AND header ="N";
   `;
  return dbEnt.query(selectSql);
};
const getMasterCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT  m.*,
            p.plafond_atas AS master_plafond,
            a1.no_akun no_piutang, a1.nama_akun nama_piutang, a1.tipe tipe_piutang,
            a2.no_akun no_beban, a2.nama_akun nama_beban, a1.tipe tipe_beban, 
            r.nama_relasi,r.alamat,r.alamat2,r.kodepos,r.kelurahan,r.kecamatan,r.kota,r.propinsi,r.negara,
            r.npwp,r.siup,r.personal,r.ktp,r.sim,r.telp,r.telp2,r.hp,r.hp2,r.fax,r.email,r.website
            #s.nama_sales
    FROM tb_m_cust m
            LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
        LEFT OUTER JOIN tb_m_akun a1 ON a1.kode_akun=m.kode_akun_piutang
        LEFT OUTER JOIN tb_m_akun a2 ON a2.kode_akun=m.kode_akun_beban
        LEFT OUTER JOIN tb_m_plafond p ON p.kelas=m.kelas
        #LEFT OUTER JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
    where kode_cust="${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getPlafondCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_m_plafond 
    WHERE
        kelas = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getListKategoriProduk = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
        upper( kategori ) grp 
    FROM
        tb_m_kategori 
    WHERE
        ifnull( kategori, "" )<> "" 
    ORDER BY
        kategori
   `;
  return dbEnt.query(selectSql);
};
const getListKelompokProduk = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
        upper( kelompok ) kel 
    FROM
        tb_m_kelompok 
    WHERE
        ifnull( kelompok, "" )<> "" 
    ORDER BY
        kelompok
   `;
  return dbEnt.query(selectSql);
};

const cekTargetJualApp = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_m_targetjual_app 
    WHERE
        tahun = ${param1} 
        LIMIT 1;
   `;
  return dbEnt.query(selectSql);
};

const getListFakturLimpahan = async (ent, param1, param2, param3, param4, param5) => {
  console.log(param5);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        kode_fj,
        no_fj,
        tgl_fj,
        a.kode_cust,
        a.no_cust,
        b.nama_relasi,
        tgl_limpahan,
        s.nama_sales,
        t.nama_sales AS nama_tagih,
        u.nama_sales AS nama_jual,
        CONVERT (
            'Y',
        CHAR ( 1 )) AS simpan 
    FROM
        tb_m_fj m
        LEFT JOIN tb_m_cust a ON a.kode_cust = m.kode_cust
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales = m.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = m.kode_tagih
        LEFT JOIN tb_m_sales u ON u.kode_sales = m.kode_penjual 
    WHERE
        ( ifnull( m.netto_mu, 0 )>( ifnull( m.lunas_mu, 0 )+ ifnull( m.memo_mu, 0 )+ ifnull( m.uang_muka_mu, 0 ))) AND
   `;
  if (param5 == 0) {
    conditions.push(`(m.tgl_fj between "${param1}" AND "${param2}") `);
  } else {
    conditions.push(`(m.tgl_fj >= "${param2}") `);
  }
  if (param3) {
    conditions.push(`(a.kode_cust = "${param3}")`);
  }
  if (param4) {
    conditions.push(`(m.kode_sales="${param4}")`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  return dbEnt.query(selectSql);
};

const updateDataSalesman = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
        UPDATE tb_m_fj 
        SET kode_tagih = kode_sales,
        kode_sales = ?, jenis_limpahan = ?, sales_penjual = ?, tgl_limpahan = ?
        WHERE
            kode_fj = ?
`;

    const headerValues = ['kode_sales', 'jenis_limpahan', 'sales_penjual', 'tgl_limpahan', 'kode_fj'];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const patchUpdateSalesmanCustomer = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
        UPDATE tb_m_cust 
        SET kode_sales_lama = kode_sales,
        tgl_sales = ?,
        kode_sales = ?,
        kode_area = ? 
        WHERE
            ${body.kode_cust ? 'kode_cust = ? AND' : ''} 
             kode_sales = ?
`;

    const headerValues = [
      body.tgl_sales, // Corresponds to the first ?
      body.kode_sales, // Corresponds to the second ?
      body.kode_area, // Corresponds to the third ?
      body.kode_cust, // Optional: Corresponds to the fourth ? (if kode_cust is present)
      body.kode_sales_lama, // Corresponds to the fifth ? (the kode_sales in WHERE clause)
    ].filter((value) => value !== undefined);
    const headerResult = await connection.query(SqlQueryHeader, headerValues);

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const patchUpdateTargetPenjualanBaru = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // Eksekusi query tambahan
    await connection.query(
      `
          UPDATE tb_m_targetjual_item a
          LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
          SET a.kode_sales = c.kode_sales
          WHERE a.tahun = ? AND a.bulan >= ? AND a.kode_sales <> c.kode_sales
        `,
      [body.tahun, body.bulan],
    );

    await connection.query(
      `
          DELETE FROM tb_m_targetjual_cust WHERE tahun = ? AND bulan >= ?
        `,
      [body.tahun, body.bulan],
    );

    await connection.query(
      `
          INSERT INTO tb_m_targetjual_cust
          SELECT tahun, bulan, kategori, kelompok, kode_sales, kode_cust, SUM(qty) AS qty, jenis, "A" AS transaksi, SUM(qty) AS jml_item
          FROM tb_m_targetjual_item
          WHERE tahun = ? AND bulan >= ?
          GROUP BY tahun, bulan, kategori, kelompok, kode_sales, kode_cust, jenis
          ORDER BY tahun, bulan, kategori, kelompok, kode_sales, kode_cust, jenis
        `,
      [body.tahun, body.bulan],
    );

    await connection.query(
      `
          DELETE FROM tb_m_targetjual_sales WHERE tahun = ? AND bulan >= ?
        `,
      [body.tahun, body.bulan],
    );

    await connection.query(
      `
          INSERT INTO tb_m_targetjual_sales
          SELECT tahun, bulan, kategori, kelompok, kode_sales, SUM(qty) AS qty, jenis
          FROM tb_m_targetjual_item
          WHERE tahun = ? AND bulan >= ?
          GROUP BY tahun, bulan, kategori, kelompok, kode_sales, jenis
          ORDER BY tahun, bulan, kategori, kelompok, kode_sales, jenis
        `,
      [body.tahun, body.bulan],
    );

    await connection.commit();
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const insertHistoryPeralihanSalesCust = async (dbEnt, body) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
        INSERT INTO tb_history_peralihan_salescust (
                kode_cust,
                nama_cust,
                kode_sales_baru,
                nama_sales_baru,
                kode_area_baru,
                kode_sales_lama,
                nama_sales_lama,
                kode_area_lama,
                bulan_peralihan,
                tahun_peralihan,
                tgl_peralihan,
                userid,
                entitas 
            )
            VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )
`;

    const headerValues = [
      'kode_cust',
      'nama_cust',
      'kode_sales_baru',
      'nama_sales_baru',
      'kode_area_baru',
      'kode_sales_lama',
      'nama_sales_lama',
      'kode_area_lama',
      'bulan_peralihan',
      'tahun_peralihan',
      'tgl_peralihan',
      'userid',
      'entitas',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const generateGlobalDetail = async (body, dbEnt) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const [quTargetJual] = await connection.query(
      `
                SELECT m.*
                FROM tb_m_targetjual m
                LEFT JOIN tb_m_kategori k ON k.kategori=m.kategori
                WHERE m.tahun= ?
                ORDER BY m.kategori,m.kelompok
            `,
      [body.tahun],
    );
    const [quLists] = await connection.query(
      ` SELECT kode_tgtdetail_sale FROM tb_m_targetdetail WHERE tahun= ?  AND bulan= ?`,
      [body.tahun, body.bulan],
    );

    for (const quList of quLists) {
      await connection.query(`delete from tb_d_targetbarang where kode_tgtdetail_sale= ? `, [
        quList.kode_tgtdetail_sale,
      ]);
      await connection.query(`delete from tb_d_targetdetail where kode_tgtdetail_sale=?`, [quList.kode_tgtdetail_sale]);
    }
    await connection.query(`delete from tb_m_targetdetail where tahun= ? AND bulan= ? `, [body.tahun, body.bulan]);
    await connection.query(
      `update tb_m_targetglobal set 
                b${body.bulan}=0, 
                target_b${body.bulan}=0,
                harga_b${body.bulan}=0  where tahun = ?`,
      [body.tahun],
    );
    for (const quTargetJualItem of quTargetJual) {
      const tahunValue = body.tahun;
      const grp_itemValue = quTargetJualItem.kategori;
      const kel_itemValue = quTargetJualItem.kelompok;

      const [quGlobal] = await connection.query(
        `SELECT * FROM tb_m_targetglobal WHERE tahun= ? AND grp_item= ? AND kel_item= ? ORDER BY tahun,grp_item,kel_item ORDER BY tahun,grp_item,kel_item`,
        [tahunValue, grp_itemValue, kel_itemValue],
      );

      // Initialize objects to hold the monthly values
      let b = {};
      let target_b = {};
      let harga_b = {};

      if (!quGlobal.length) {
        // If no existing data in quGlobal, initialize the fields
        for (let i = 1; i <= 12; i++) {
          if (i == body.bulan) {
            b[`b${i}`] = quTargetJualItem[`qtyfi${i}`] || 0;
            target_b[`target_b${i}`] = 0;
            harga_b[`harga_b${i}`] = quTargetJualItem[`harga${i}`] || 0;
          } else {
            b[`b${i}`] = 0;
            target_b[`target_b${i}`] = 0;
            harga_b[`harga_b${i}`] = 0;
          }
        }

        const userid = 'System';
        const tgl_update = new Date();
        const target_edit = 0;

        // Insert the new target global
        await connection.query(
          `INSERT INTO tb_m_targetglobal (tahun, grp_item, kel_item, qty, harga_1, harga, userid, tgl_update, target_edit, ${Object.keys(
            b,
          ).join(', ')}, ${Object.keys(target_b).join(', ')}, ${Object.keys(harga_b).join(', ')})
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${Object.values(b)
                       .map(() => '?')
                       .join(', ')}, ${Object.values(target_b)
            .map(() => '?')
            .join(', ')}, ${Object.values(harga_b)
            .map(() => '?')
            .join(', ')})`,
          [
            tahunValue,
            grp_itemValue,
            kel_itemValue,
            quTargetJualItem.total_qty,
            quTargetJualItem.harga,
            quTargetJualItem.total_nilai,
            userid,
            tgl_update,
            target_edit,
            ...Object.values(b),
            ...Object.values(target_b),
            ...Object.values(harga_b),
          ],
        );
      } else {
        // If data exists, update the specific month
        const bulan = body.bulan;
        b[`b${bulan}`] = quTargetJualItem[`qtyfi${bulan}`] || 0;
        target_b[`target_b${bulan}`] = 0;
        harga_b[`harga_b${bulan}`] = quTargetJualItem[`harga${bulan}`] || 0;

        await connection.query(
          `UPDATE tb_m_targetglobal SET ${Object.keys(b)
            .map((key) => `${key} = ?`)
            .join(', ')}, ${Object.keys(target_b)
            .map((key) => `${key} = ?`)
            .join(', ')}, ${Object.keys(harga_b)
            .map((key) => `${key} = ?`)
            .join(', ')}
                     WHERE tahun = ? AND grp_item = ? AND kel_item = ?`,
          [
            ...Object.values(b),
            ...Object.values(target_b),
            ...Object.values(harga_b),
            tahunValue,
            grp_itemValue,
            kel_itemValue,
          ],
        );
      }

      const [quDetails] = await connection.query(
        `SELECT * FROM tb_m_targetdetail d WHERE tahun= ? AND bulan= ? AND grp_item= ? AND kel_item= ? ORDER BY tahun,bulan,grp_item,kel_item,kode_sales`,
        [tahunValue, body.bulan, grp_itemValue, kel_itemValue],
      );
      const [quListData] = await connection.query(
        `SELECT a.tahun,a.bulan,a.kategori,a.kelompok,a.kode_sales,SUM(a.qty) AS qty, (CASE WHEN a.bulan="1" THEN b.harga1 WHEN a.bulan="2" THEN b.harga2 WHEN a.bulan="3" THEN b.harga3 WHEN a.bulan="4" THEN b.harga4 WHEN a.bulan="5" THEN b.harga5 WHEN a.bulan="6" THEN b.harga6 WHEN a.bulan="7" THEN b.harga7 WHEN a.bulan="8" THEN b.harga8 WHEN a.bulan="9" THEN b.harga9 WHEN a.bulan="10" THEN b.harga10 WHEN a.bulan="11" THEN b.harga11 WHEN a.bulan="12" THEN b.harga12 END) AS harga FROM tb_m_targetjual_item a LEFT JOIN tb_m_targetjual b ON b.tahun=a.tahun AND b.kategori=a.kategori AND b.kelompok=a.kelompok WHERE a.qty>0 AND a.jenis="F" AND a.tahun=? AND a.bulan= ? AND a.kategori= ? AND a.kelompok= ? GROUP BY a.tahun,a.bulan,a.kategori,a.kelompok,a.kode_sales;`,
        [tahunValue, body.bulan, grp_itemValue, kel_itemValue],
      );

      for (const quListItem of quListData) {
        const [pUcode] = await globalModels.getSp_GenerateUcode(body.entitas, 'TD');
        console.log(pUcode);
        const kode_tgtdetail_sale = pUcode[0]['@pUcode'];
        const tahun = tahunValue;
        const bulan = body.bulan;
        const grp_item = grp_itemValue;
        const kel_item = kel_itemValue;
        const kode_sales = quListItem.kode_sales;
        const qty = quListItem.qty;
        const userid = 'System';
        const tgl_update = new Date();
        const status = 'Terbuka';
        const harga = quListItem.harga;
        const app = '2';

        await connection.query(
          `INSERT INTO tb_m_targetdetail (kode_tgtdetail_sale, tahun, bulan, grp_item, kel_item, kode_sales, qty, userid, tgl_update, status, harga, app) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            kode_tgtdetail_sale,
            tahun,
            bulan,
            grp_item,
            kel_item,
            kode_sales,
            qty,
            userid,
            tgl_update,
            status,
            harga,
            app,
          ],
        );
      }

      for (const quDetail of quDetails) {
        const [quCD] = await connection.query(
          `SELECT * FROM tb_d_targetdetail WHERE kode_tgtdetail_sale= ? ORDER BY kode_tgtdetail_sale,kode_cust `,
          [quDetail.kode_tgtdetail_sale],
        );

        const [quListData2] = await connection.query(
          `SELECT tahun,bulan,kategori,kelompok,kode_sales,kode_cust,SUM(qty) AS qty FROM tb_m_targetjual_item WHERE qty>0 AND jenis="F" AND tahun= ? AND bulan= ? AND kategori= ? AND kelompok= ? AND kode_sales= ? GROUP BY tahun,bulan,kategori,kelompok,kode_sales,kode_cust ORDER BY kode_cust`,
          [tahunValue, body.bulan, grp_itemValue, kel_itemValue, quDetail.kode_sales],
        );

        for (const quListItem of quListData2) {
          const kode_tgtdetail_sale = quDetail.kode_tgtdetail_sale;
          const kode_cust = quListItem.kode_cust;
          const qty = quListItem.qty;

          await connection.query(
            `INSERT INTO tb_d_targetdetail (kode_tgtdetail_sale, kode_cust, qty) VALUES (?, ?, ?)`,
            [kode_tgtdetail_sale, kode_cust, qty],
          );
        }

        const [quCiData] = await connection.query(
          `SELECT * FROM tb_d_targetbarang WHERE kode_tgtdetail_sale= ? ORDER BY kode_tgtdetail_sale,kode_item`,
          [quDetail.kode_tgtdetail_sale],
        );

        const [quListData3] = await connection.query(
          `SELECT tahun,bulan,kategori,kelompok,kode_sales,kode_item,SUM(qty) AS qty FROM tb_m_targetjual_item WHERE qty>0 AND jenis="F" AND tahun= ? AND bulan= ? AND kategori= ? AND kelompok= ? AND kode_sales= ? GROUP BY tahun,bulan,kategori,kelompok,kode_sales,kode_item ORDER BY kode_item`,
          [tahunValue, body.bulan, grp_itemValue, kel_itemValue, quDetail.kode_sales],
        );

        for (quListItem3 of quListData3) {
          const kode_tgtdetail_sale = quDetail.kode_tgtdetail_sale;
          const kode_item = quListItem3.kode_item;
          const qty = quListItem3.qty;
          const tonase = 0;

          await connection.query(
            `INSERT INTO tb_d_targetbarang (kode_tgtdetail_sale, kode_item, qty, tonase) VALUES (?, ?, ?, ?) `,
            [kode_tgtdetail_sale, kode_item, qty, tonase],
          );
        }
      }
    }

    await connection.query(
      `update tb_m_targetglobal set qty=ifnull(b1,0)+ifnull(b2,0)+ifnull(b3,0)+ifnull(b4,0)+ ifnull(b5,0)+ifnull(b6,0)+ifnull(b7,0)+ifnull(b8,0)+ ifnull(b9,0)+ifnull(b10,0)+ifnull(b11,0)+ifnull(b12,0)
            where tahun= ?`,
      [body.tahun],
    );
    await connection.query(`update tb_m_targetglobal set harga=ifnull(qty,0)*ifnull(harga_1,0) where tahun=?`, [
      body.tahun,
    ]);
    await connection.query(`delete from tb_m_targetglobal where tahun = ? AND ifnull(qty,0)=0`, [body.tahun]);
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const getListCustomerSalesman = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        c.kode_cust,
        r.nama_relasi,
        c.kode_sales,
        c.kode_area,
        s1.nama_sales,
        c.kode_sales_lama,
        s2.nama_sales AS nama_sales_lama,
        CONVERT (
            'N',
        CHAR ( 1 )) AS simpan 
    FROM
        tb_m_cust c
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_sales s1 ON s1.kode_sales = c.kode_sales
        LEFT JOIN tb_m_sales s2 ON s2.kode_sales = c.kode_sales_lama 
    WHERE
        c.kode_sales = "${param1}" 
        
    ORDER BY
        r.nama_relasi

   `;
  return dbEnt.query(selectSql);
};

const postHistoryPeralihan = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `INSERT INTO tb_history_peralihan_salescust ( kode_cust, nama_cust, kode_sales_baru, nama_sales_baru, kode_area_baru, kode_sales_lama, nama_sales_lama, kode_area_lama, bulan_peralihan, tahun_peralihan, tgl_peralihan, userid, entitas ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;

    const headerValues = [
      'kode_cust',
      'nama_cust',
      'kode_sales_baru',
      'nama_sales_baru',
      'kode_area_baru',
      'kode_sales_lama',
      'nama_sales_lama',
      'kode_area_lama',
      'bulan_peralihan',
      'tahun_peralihan',
      'tgl_peralihan',
      'userid',
      'entitas',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const getCekBlacklistApp = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        e.no_sales,
        e.nama_sales,
        b.kode_entitas 
    FROM
        tb_users b
        LEFT JOIN tb_users_app a ON ( a.kode_user = b.kode_user )
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales ) 
    WHERE
        b.kode_user = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const postUpdateKlasifikasi = async (body, dbEnt, pUcode) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // SQL Queries
    const sqlQuCust = `UPDATE tb_m_cust SET aktif = ?, kode_termin = ?, kelas = ?, rks = ?, kode_termin2 = ?, alasan = ?, kode_termin_lama = ?, kode_termin_lama2 = ?, kelas_lama = ? WHERE kode_cust = ?`;

    // Values
    const quCustValue = [
      body.aktif,
      body.kode_termin,
      body.kelas,
      body.rks,
      body.kode_termin2,
      body.alasan,
      body.kode_termin_lama,
      body.kode_termin_lama2,
      body.kelas_lama,
      body.kode_cust,
    ];

    // query queries
    const sqlQuCustResult = await connection.query(sqlQuCust, quCustValue);

    // Commit transaction if all queries are successful
    await connection.commit();
    return sqlQuCustResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
const getMonitorFilePendukung = async (
  ent,
  param1,
  param2,
  param3,
  param4,
  param5,
  param6,
  param7,
  param8,
  param9,
  param10,
  param11,
  param12,
  param13,
  param14,
  param15,
  param16,
  param17,
  param18,
  param19,
  param20,
) => {
  const dbPools = await initializeBranchConnections();

  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
    m.kode_cust,
    m.no_cust,
    r.nama_relasi,
    CAST(
    m.kelas AS CHAR ( 1 )) AS kelas,
    m.plafond,
    r.ktp,
    r.hp2 AS whatsapp,
    m.aktif,
    m.terima_dokumen,
    m.tgl_register,
    IF
    ( g1.kode_dokumen IS NULL, 'N', 'Y' ) AS f1,
    IF
    ( g2.kode_dokumen IS NULL, 'N', 'Y' ) AS f2,
    IF
    ( g3.kode_dokumen IS NULL, 'N', 'Y' ) AS f3,
    IF
    ( g4.kode_dokumen IS NULL, 'N', 'Y' ) AS f4,
    IF
    ( g5.kode_dokumen IS NULL, 'N', 'Y' ) AS f5,
    IF
    ( g6.kode_dokumen IS NULL, 'N', 'Y' ) AS f6,
    IF
    ( g7.kode_dokumen IS NULL, 'N', 'Y' ) AS f7,
    IF
    ( g8.kode_dokumen IS NULL, 'N', 'Y' ) AS f8,
    IF
    ( g9.kode_dokumen IS NULL, 'N', 'Y' ) AS f9,
    IF
    ( g10.kode_dokumen IS NULL, 'N', 'Y' ) AS f10,
    IF
    ( g11.kode_dokumen IS NULL, 'N', 'Y' ) AS f11,
    IF
    ( g12.kode_dokumen IS NULL, 'N', 'Y' ) AS f12,
    IF
    ( g13.kode_dokumen IS NULL, 'N', 'Y' ) AS f13,
    IF
    ( g14.kode_dokumen IS NULL, 'N', 'Y' ) AS f14,
    IF
    ( g15.kode_dokumen IS NULL, 'N', 'Y' ) AS f15,
    IF
    ( g16.kode_dokumen IS NULL, 'N', 'Y' ) AS f16,
    IF
    ( g17.kode_dokumen IS NULL, 'N', 'Y' ) AS f17,
    IF
    ( g18.kode_dokumen IS NULL, 'N', 'Y' ) AS f18,
    IF
    ( g19.kode_dokumen IS NULL, 'N', 'Y' ) AS f19,
    IF
    ( g20.kode_dokumen IS NULL, 'N', 'Y' ) AS f20,
    IF
    ((
        IF
        ( IFNULL( sf.file1, 'N' )= 'Y', IF ( g1.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file2, 'N' )= 'Y', IF ( g2.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file3, 'N' )= 'Y', IF ( g3.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file4, 'N' )= 'Y', IF ( g4.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file5, 'N' )= 'Y', IF ( g5.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file6, 'N' )= 'Y', IF ( g6.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file7, 'N' )= 'Y', IF ( g7.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file8, 'N' )= 'Y', IF ( g8.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file9, 'N' )= 'Y', IF ( g9.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file10, 'N' )= 'Y', IF ( g10.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file11, 'N' )= 'Y', IF ( g11.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file12, 'N' )= 'Y', IF ( g12.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file13, 'N' )= 'Y', IF ( g13.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file14, 'N' )= 'Y', IF ( g14.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file15, 'N' )= 'Y', IF ( g15.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file16, 'N' )= 'Y', IF ( g16.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file17, 'N' )= 'Y', IF ( g17.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file18, 'N' )= 'Y', IF ( g18.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file19, 'N' )= 'Y', IF ( g19.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        AND
        IF
        ( IFNULL( sf.file20, 'N' )= 'Y', IF ( g20.kode_dokumen IS NULL, 'N', 'Y' ), 'Y' )= 'Y' 
        ),
        'Y',
        'N' 
    ) AS komplit,
    IFNULL((
        SELECT
        COUNT( a.ktp ) 
        FROM
        tb_m_relasi a
        LEFT JOIN tb_m_cust b ON b.kode_relasi = a.kode_relasi 
        WHERE
        a.kode_relasi <> m.kode_relasi 
        AND a.ktp = r.ktp 
        AND b.kode_cust IS NOT NULL 
        ),
        0 
    ) AS nktp,
    IFNULL((
        SELECT
        COUNT( a.hp2 ) 
        FROM
        tb_m_relasi a
        LEFT JOIN tb_m_cust b ON b.kode_relasi = a.kode_relasi 
        WHERE
        a.kode_relasi <> m.kode_relasi 
        AND a.hp2 = r.hp2 
        AND b.kode_cust IS NOT NULL 
        ),
        0 
    ) AS nhp2,
    IFNULL( da.ku, 'N' ) AS ku1,
    IFNULL( da.kt, 'N' ) AS kt1,
    IFNULL( da.kd, 'N' ) AS kd1,
    IFNULL( db.ku, 'N' ) AS ku2,
    IFNULL( db.kt, 'N' ) AS kt2,
    IFNULL( db.kd, 'N' ) AS kd2 
    FROM
    tb_m_cust m
    LEFT JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi
    LEFT JOIN tb_m_area ar ON ar.kode_area = m.kode_area
    LEFT JOIN tb_m_area_sub asb ON ( asb.kode_sub_area = m.kode_sub_area )
    LEFT JOIN tb_m_sales s ON ( s.kode_sales = m.kode_sales )
    LEFT JOIN tb_images g1 ON g1.kode_dokumen = m.kode_cust 
    AND g1.id_dokumen = 1
    LEFT JOIN tb_images g2 ON g2.kode_dokumen = m.kode_cust 
    AND g2.id_dokumen = 2
    LEFT JOIN tb_images g3 ON g3.kode_dokumen = m.kode_cust 
    AND g3.id_dokumen = 3
    LEFT JOIN tb_images g4 ON g4.kode_dokumen = m.kode_cust 
    AND g4.id_dokumen = 4
    LEFT JOIN tb_images g5 ON g5.kode_dokumen = m.kode_cust 
    AND g5.id_dokumen = 5
    LEFT JOIN tb_images g6 ON g6.kode_dokumen = m.kode_cust 
    AND g6.id_dokumen = 6
    LEFT JOIN tb_images g7 ON g7.kode_dokumen = m.kode_cust 
    AND g7.id_dokumen = 7
    LEFT JOIN tb_images g8 ON g8.kode_dokumen = m.kode_cust 
    AND g8.id_dokumen = 8
    LEFT JOIN tb_images g9 ON g9.kode_dokumen = m.kode_cust 
    AND g9.id_dokumen = 9
    LEFT JOIN tb_images g10 ON g10.kode_dokumen = m.kode_cust 
    AND g10.id_dokumen = 10
    LEFT JOIN tb_images g11 ON g11.kode_dokumen = m.kode_cust 
    AND g11.id_dokumen = 11
    LEFT JOIN tb_images g12 ON g12.kode_dokumen = m.kode_cust 
    AND g12.id_dokumen = 12
    LEFT JOIN tb_images g13 ON g13.kode_dokumen = m.kode_cust 
    AND g13.id_dokumen = 13
    LEFT JOIN tb_images g14 ON g14.kode_dokumen = m.kode_cust 
    AND g14.id_dokumen = 14
    LEFT JOIN tb_images g15 ON g15.kode_dokumen = m.kode_cust 
    AND g15.id_dokumen = 15
    LEFT JOIN tb_images g16 ON g16.kode_dokumen = m.kode_cust 
    AND g16.id_dokumen = 16
    LEFT JOIN tb_images g17 ON g17.kode_dokumen = m.kode_cust 
    AND g17.id_dokumen = 17
    LEFT JOIN tb_images g18 ON g18.kode_dokumen = m.kode_cust 
    AND g18.id_dokumen = 18
    LEFT JOIN tb_images g19 ON g19.kode_dokumen = m.kode_cust 
    AND g19.id_dokumen = 19
    LEFT JOIN tb_images g20 ON g20.kode_dokumen = m.kode_cust 
    AND g20.id_dokumen = 20
    LEFT JOIN tb_setting_filecust sf ON sf.id = 1
    LEFT JOIN (
    SELECT
        kode_relasi,
    IF
        ( IFNULL( file_kuasa, '' )= '', 'N', 'Y' ) AS ku,
    IF
        ( IFNULL( file_ktp, '' )= '', 'N', 'Y' ) AS kt,
    IF
        ( IFNULL( file_ttd, '' )= '', 'N', 'Y' ) AS kd 
    FROM
        tb_d_relasi 
    WHERE
        id_relasi = 1 
    ) da ON da.kode_relasi = m.kode_relasi
    LEFT JOIN (
    SELECT
        kode_relasi,
    IF
        ( IFNULL( file_kuasa, '' )= '', 'N', 'Y' ) AS ku,
    IF
        ( IFNULL( file_ktp, '' )= '', 'N', 'Y' ) AS kt,
    IF
        ( IFNULL( file_ttd, '' )= '', 'N', 'Y' ) AS kd 
    FROM
        tb_d_relasi 
    WHERE
        id_relasi = 2 
    ) db ON db.kode_relasi = m.kode_relasi 
    WHERE 
   `;
  if (param1 !== 'all') {
    conditions.push(`no_cust LIKE '${param1}%'`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_relasi LIKE '${param2}%'`);
  }
  if (param3 !== 'all') {
    conditions.push(`personal LIKE '${param3}%'`);
  }
  if (param4 !== 'all') {
    conditions.push(`r.ktp LIKE '${param4}%'`);
  }
  if (param5 !== 'all') {
    conditions.push(`r.hp2 LIKE '${param5}%'`);
  }
  if (param6 !== 'all') {
    conditions.push(`m.kode_area = '${param6}'`);
  }
  if (param7 !== 'all') {
    conditions.push(`s.nama_sales = '${param7}'`);
  }
  if (param8 !== 'all') {
    conditions.push(`m.tipe = '${param8}'`);
  }
  if (param9 !== 'all') {
    conditions.push(`m.tgl_cust BETWEEN "${param9}"`);
    if (param10 !== 'all') {
      conditions.push(`"${param10} 23:59:59"`);
    } else {
      conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (param11 !== 'all') {
    conditions.push(`r.kota LIKE "${param11}" `);
  }
  if (param12 !== 'all') {
    conditions.push(`r.kecamatan LIKE "${param12}" `);
  }
  if (param13 !== 'all') {
    conditions.push(`r.kelurahan LIKE "${param13}" `);
  }
  if (param14 !== 'all') {
    conditions.push(`r.propinsi LIKE "${param14}" `);
  }

  if (param15 === 'Y') {
    conditions.push(`m.aktif LIKE 'N'`);
  } else if (param15 === 'N') {
    conditions.push(`m.aktif LIKE 'Y'`);
  }
  if (param16 !== 'all') {
    if (param16 === 'AF') {
      conditions.push(`(m.kelas between "A" and "F")`);
    } else {
      conditions.push(`m.kelas like "${param16}%"`);
    }
  }
  if (param17 !== 'all') {
    if (param17 === '0') {
      conditions.push(`ifnull(m.plafond,0)>0`);
    } else if (param17 === '1') {
      conditions.push(`ifnull(m.plafond,0)=0`);
    }
  }
  if (param18 !== 'all') {
    if (param18 === '0') {
      conditions.push(`m.bayar_tunai="Y"`);
    } else if (param18 === '1') {
      conditions.push(`m.bayar_tunai<>"Y"`);
    }
  }
  if (param19 !== 'all') {
    if (param19 === '0') {
      conditions.push(`m.terima_dokumen= "Y"`);
    } else if (param19 === '1') {
      conditions.push(`m.terima_dokumen = "N"`);
    }
  }
  if (param20 !== 'all') {
    if (param20 === '0') {
      conditions.push(`
            (
            IF
                ((
                IF
                    ( IFNULL( sf.file1, "N" )= "Y", IF ( g1.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file2, "N" )= "Y", IF ( g2.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file3, "N" )= "Y", IF ( g3.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file4, "N" )= "Y", IF ( g4.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file5, "N" )= "Y", IF ( g5.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file6, "N" )= "Y", IF ( g6.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file7, "N" )= "Y", IF ( g7.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file8, "N" )= "Y", IF ( g8.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file9, "N" )= "Y", IF ( g9.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file10, "N" )= "Y", IF ( g10.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file11, "N" )= "Y", IF ( g11.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file12, "N" )= "Y", IF ( g12.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file13, "N" )= "Y", IF ( g13.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file14, "N" )= "Y", IF ( g14.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file15, "N" )= "Y", IF ( g15.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file16, "N" )= "Y", IF ( g16.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file17, "N" )= "Y", IF ( g17.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file18, "N" )= "Y", IF ( g18.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file19, "N" )= "Y", IF ( g19.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                AND
                IF
                    ( IFNULL( sf.file20, "N" )= "Y", IF ( g20.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    ),
                "Y",
                "N"
                )= "N"
            ) `);
    } else if (param20 === '1') {
      conditions.push(`
                (
                IF
                    ((
                    IF
                        ( IFNULL( sf.file1, "N" )= "Y", IF ( g1.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file2, "N" )= "Y", IF ( g2.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file3, "N" )= "Y", IF ( g3.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file4, "N" )= "Y", IF ( g4.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file5, "N" )= "Y", IF ( g5.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file6, "N" )= "Y", IF ( g6.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file7, "N" )= "Y", IF ( g7.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file8, "N" )= "Y", IF ( g8.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file9, "N" )= "Y", IF ( g9.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file10, "N" )= "Y", IF ( g10.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file11, "N" )= "Y", IF ( g11.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file12, "N" )= "Y", IF ( g12.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file13, "N" )= "Y", IF ( g13.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file14, "N" )= "Y", IF ( g14.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file15, "N" )= "Y", IF ( g15.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file16, "N" )= "Y", IF ( g16.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file17, "N" )= "Y", IF ( g17.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file18, "N" )= "Y", IF ( g18.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file19, "N" )= "Y", IF ( g19.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                    AND
                    IF
                        ( IFNULL( sf.file20, "N" )= "Y", IF ( g20.kode_dokumen IS NULL, "N", "Y" ), "Y" )= "Y"
                        ),
                    "Y",
                    "N"
                    )= "Y"
                )`);
    }
  }

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        no_cust`;

  return dbEnt.query(selectSql);
};

const getPreparingDataBlacklist = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    ${param1}
   `;

  return dbEnt.query(selectSql);
};

const getListGudangUtama = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select a.*
    from tb_m_gudang a 
    where a.aktif="Y" and (a.nama_gudang like "GU%" 
        or a.nama_gudang like "GB%" or a.nama_gudang like "GV%");
   `;
  return dbEnt.query(selectSql);
};

const quExecCommand = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const decryptBase64 = (encoded) => {
    return decodeURIComponent(escape(atob(encoded)));
  };
  return dbEnt.query(decryptBase64(params.param1));
};

const testingQuery = async (body, dbEnt, t) => {
  let vperiodetahun = parseInt(moment().format('YY')) - 12;
  let vperiodebulan = parseInt(moment().format('MM')) + 5;
  let sKode;
  try {
    await globalModels.getInfo(body.entitas).then(([res]) => (sKode = res[0].kode));
    const [checkLastNum] = await globalModels.getNU_sp_generatedokumenSequlize(
      dbEnt,
      0,
      '16',
      moment().format('YYYYMM'),
      t,
    );
    const [newNum] = await globalModels.getNU_sp_generatedokumenSequlize(
      dbEnt,
      checkLastNum[0].pNewnum.toString(),
      '16',
      moment().format('YYYYMM'),
      t,
    );
    newNoDOKBK =
      sKode +
      '16' +
      '.' +
      vperiodetahun.toString().padStart(2, '0') +
      vperiodebulan.toString().padStart(2, '0') +
      '.' +
      newNum[0].pNewnum.toString().padStart(5, '0');
    return {
      lastNum: checkLastNum[0].pNewnum.toString(),
      newNum: newNum[0].pNewnum.toString(),
      newNoDOKBK: newNoDOKBK,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const getDataKirimWaCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSQL;
  if (params.param1 == 1) {
    selectSQL = `SELECT
  r.hp2,
  r.nama_lengkap 
FROM
  tb_m_cust m
  LEFT JOIN tb_d_relasi r ON r.kode_relasi = m.kode_relasi 
WHERE
  LENGTH(IFNULL(r.hp2, "")) > 9 
  AND m.kode_cust = :kode_cust`;
  } else {
    selectSQL = `SELECT DISTINCT
  hp2,
  nama_lengkap 
FROM
  (
    SELECT
      r.hp2,
      "" AS nama_lengkap 
    FROM
      tb_m_cust m
      LEFT JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi 
    WHERE
      LENGTH(IFNULL(r.hp2, "")) > 9 
      AND m.kode_cust = :kode_cust UNION ALL
    SELECT
      r.hp2,
      r.nama_lengkap 
    FROM
      tb_m_cust m
      LEFT JOIN tb_d_relasi r ON r.kode_relasi = m.kode_relasi 
    WHERE
      LENGTH(IFNULL(r.hp2, "")) > 9 
  AND m.kode_cust = :kode_cust ) a;`;
  }
  return dbEnt.query(selectSQL, {
    replacements: {
      kode_cust: params.param2,
    },
  });
};
module.exports = {
  getMasterGudang,
  getIdMasterGudang,
  getSp_GenerateUcode,
  postSimpanMasterGudang,
  patchUpdateMasterGudang,
  deleteMasterGudang,
  getUserMenu,
  getMasterUser,
  postSimpanUser,
  getDaftarJabatan,
  getMasterUserById,
  getMasterUserMenuById,
  patchUpdateMasterUser,
  getListUserKms,
  postSendTextInsertMysql,
  postSendFileInsertMysql,
  getListMasterDaftarRelasi,
  getListWilayahDaftarRelasi,
  getListDetailDaftarRelasi,
  postSimpanRelasi,
  patchEditRelasi,
  getListMasterCustomer,
  getListKlasifikasiCustomer,
  getInfoDetailCustomer,
  getPersonDetailCustomer,
  getJamOpsCustomer,
  getHistoryPlafondCustomer,
  getDetailCustomer,
  getListCustomerDlg,
  getListPersonCustomer,
  getListDetailOutstandingPesananCustomer,
  getPotensialProdukCustomer,
  getFasmapCustomer,
  getListInfoKirimCustomer,
  getListHistoryPlafond,
  getVtFile,
  getListFilePendukungCustomer,
  getRekeningCustomer,
  getListHistoryFollowupAR,
  getListHistoryKunjunganSales,
  getOrderTransaksiCustomer,
  getOrderDetailTransaksiCustomer,
  getFakturTransaksiCustomer,
  getTargetTransaksiCustomer,
  getListSalesman,
  getListRelasiDlg,
  generateNoCustomer,
  postSimpanCustomer,
  getListAkunPiutang,
  getMasterCustomer,
  getPlafondCustomer,
  getListKategoriProduk,
  getListKelompokProduk,
  patchUpdateCustomer,
  cekTargetJualApp,
  getListFakturLimpahan,
  updateDataSalesman,
  patchUpdateSalesmanCustomer,
  patchUpdateTargetPenjualanBaru,
  insertHistoryPeralihanSalesCust,
  generateGlobalDetail,
  getListCustomerSalesman,
  postHistoryPeralihan,
  getCekBlacklistApp,
  postUpdateKlasifikasi,
  getMonitorFilePendukung,
  getPreparingDataBlacklist,
  getListGudangUtama,
  testingQuery,
  quExecCommand,
  getDataKirimWaCustomer,
  getUserMenuHeader,
};
