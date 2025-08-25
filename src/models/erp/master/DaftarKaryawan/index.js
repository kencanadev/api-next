const { default: axios } = require('axios');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode, auditOtomatisSequelize } = require('../../../../models/erp/global');
const moment = require('moment');

const ListKaryawan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  let conditions = [];
  const setAwal = `SET @awal=MAKEDATE(:tahun,1);`;
  const setAkhir = `SET @akhir=ADDDATE(ADDDATE(@awal, INTERVAL 12 MONTH), INTERVAL -1 SECOND);`;
  selectSql = `
        SELECT m.*,CONCAT('[',s.no_sales,'] ', s.nama_sales) AS salesman,a.nilai
        FROM tb_m_kry m
        LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
        LEFT JOIN
        (
        SELECT d.kode_kry,SUM(d.jumlah_mu) AS nilai
        FROM tb_d_jurnal d
        LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
        WHERE d.tgl_dokumen BETWEEN @awal AND @akhir
            AND (a.tipe='Beban' OR a.tipe='Beban Lain-Lain')
        GROUP BY d.kode_kry
        ) a ON a.kode_kry=m.kode_kry WHERE
        `;
  if (params.param2 !== 'all') {
    conditions.push(`m.nama_kry LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`m.aktif LIKE '${params.param3}'`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by nama_kry`;
  await dbEnt.query(setAwal, {
    replacements: {
      tahun: params.param1,
    },
  });
  await dbEnt.query(setAkhir);

  return await dbEnt.query(selectSql);
};

const DetailBeban = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  const setCollation = `SET Collation_Connection='latin1_general_ci';`;
  const setWarning = `SET SQL_WARNINGS=0;`;
  const setKodeKry = `SET @kode_kry=:kode_kry;`;
  const setAwal = 'SET @awal=MAKEDATE(:tahun,1);';
  const setAkhir = `SET @akhir=ADDDATE(ADDDATE(@awal, INTERVAL 12 MONTH), INTERVAL -1 SECOND);`;
  selectSql = `
        SELECT CASE 
                WHEN MONTH(d.tgl_dokumen)=1 THEN 'Januari'
                WHEN MONTH(d.tgl_dokumen)=2 THEN 'Februari'
                WHEN MONTH(d.tgl_dokumen)=3 THEN 'Maret'
                WHEN MONTH(d.tgl_dokumen)=4 THEN 'April'
                WHEN MONTH(d.tgl_dokumen)=5 THEN 'Mei'
                WHEN MONTH(d.tgl_dokumen)=6 THEN 'Juni'
                WHEN MONTH(d.tgl_dokumen)=7 THEN 'Juli'
                WHEN MONTH(d.tgl_dokumen)=8 THEN 'Agustus'
                WHEN MONTH(d.tgl_dokumen)=9 THEN 'September'
                WHEN MONTH(d.tgl_dokumen)=10 THEN 'Oktober'
                WHEN MONTH(d.tgl_dokumen)=11 THEN 'Nopember'
                WHEN MONTH(d.tgl_dokumen)=12 THEN 'Desember'
            END AS bulan,   
            d.tgl_dokumen, b.no_dokumen AS reff, d.catatan,d.jumlah_mu, a.nama_akun
        FROM tb_d_jurnal d
        LEFT JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=d.kode_dokumen
        WHERE d.tgl_dokumen BETWEEN @awal AND @akhir
            AND (a.tipe='Beban' OR a.tipe='Beban Lain-Lain')
            AND IFNULL(d.kode_kry,'') LIKE @kode_kry  
        ORDER BY d.tgl_dokumen
        ;
        `;
  await dbEnt.query(setCollation);
  await dbEnt.query(setWarning);
  await dbEnt.query(setKodeKry, {
    replacements: {
      kode_kry: params.param1,
    },
  });
  await dbEnt.query(setAwal, {
    replacements: {
      tahun: params.param2,
    },
  });
  await dbEnt.query(setAkhir);
  return await dbEnt.query(selectSql);
};

const JabatanKaryawan = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  selectSql = `select distinct jabatan from tb_m_kry order by jabatan`;
  return await dbEnt.query(selectSql);
};

const DetailKaryawan = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  selectSql = `select m.*, s.nama_sales 
        from tb_m_kry m
        left join tb_m_sales s on s.kode_sales=m.kode_sales
        where m.kode_kry=:kode_kry`;
  return await dbEnt.query(selectSql, {
    replacements: {
      kode_kry: param1,
    },
  });
};

const SalesmanKaryawan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let conditions = [];
  selectSql = `SELECT DISTINCT s.kode_sales,s.no_sales,s.nama_sales,s.aktif, s.nama_om, s.nama_spv,
            CONCAT("[", s.no_sales, "]  ", s.nama_sales) AS salesman, s.hp2 as wa_sales FROM tb_m_sales s 
            LEFT JOIN tb_m_kry a ON a.kode_sales=s.kode_sales 
            WHERE ((a.kode_kry IS NULL) OR s.kode_sales = :kode_sales) AND `;
  if (params.param2 !== 'all') {
    conditions.push(`s.no_sales LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`s.nama_sales LIKE '${params.param3}%'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return await dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param1,
    },
  });
};

const SimpanKaryawan = async (body, dbEnt, t) => {
  let result;
  try {
    const quSave = `INSERT INTO tb_m_kry 
            (kode_kry, nama_kry, kode_sales, kode_hrm, jabatan, userid, tgl_update, tgl_gabung, tgl_masuk, tgl_keluar, aktif) 
            VALUES 
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdate = ` UPDATE tb_m_kry SET
            nama_kry = ?, kode_sales = ?, kode_hrm = ?, jabatan = ?, userid = ?, tgl_update = ?, tgl_gabung = ?, tgl_masuk = ?, tgl_keluar = ?, aktif = ?
            WHERE kode_kry = ?`;
    const quSetNullSalesman = `UPDATE tb_m_sales b 
            SET 
            b.kode_kry=null,b.nip=null, b.tgl_efektif=null,b.tgl_in=null,b.tgl_out=null 
            WHERE b.kode_kry=:kode_kry`;
    const quUpdateSalesman = ` UPDATE tb_m_kry a 
            LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales 
            SET b.nama_sales=CONCAT(a.nama_kry,IF(b.aktif<>"Y"," (NA)","")), 
            b.kode_kry=a.kode_kry,b.nip=a.kode_hrm, 
            b.tgl_efektif=a.tgl_gabung,b.tgl_in=a.tgl_masuk,b.tgl_out=a.tgl_keluar 
            WHERE b.kode_sales IS NOT NULL AND a.kode_kry=:kode_kry`;
    if (body.state === 'create') {
      [result] = await getSp_GenerateUcode(body.entitas, 'PG');
      const values = [
        result[0]['@pUcode'],
        body.nama_kry,
        body.kode_sales,
        body.kode_hrm,
        body.jabatan,
        body.userid,
        body.tgl_update,
        body.tgl_gabung,
        body.tgl_masuk,
        body.tgl_keluar,
        body.aktif,
      ];
      await dbEnt.query(quSave, {
        replacements: values,
        transaction: t,
      });
    } else if (body.state === 'update') {
      const values = [
        body.nama_kry,
        body.kode_sales,
        body.kode_hrm,
        body.jabatan,
        body.userid,
        body.tgl_update,
        body.tgl_gabung,
        body.tgl_masuk,
        body.tgl_keluar,
        body.aktif,
        body.kode_kry,
      ];
      await dbEnt.query(quUpdate, {
        replacements: values,
        transaction: t,
      });
    }
    await dbEnt.query(quSetNullSalesman, {
      replacements: {
        kode_kry: body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry,
      },
      transaction: t,
    });
    await dbEnt.query(quUpdateSalesman, {
      replacements: {
        kode_kry: body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry,
      },
      transaction: t,
    });
    const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'AU');
    const auditValues = {
      dokumen: 'PG',
      no_dokumen: body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry,
      tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
      proses: body.state === 'create' ? 'NEW' : 'EDIT',
      diskripsi: `Update Karyawan: ${body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry}`,
      userid: body.userid.toUpperCase(),
      system_user: '',
      system_ip: '',
      system_mac: '',
    };
    await auditOtomatisSequelize(
      auditValues,
      dbEnt,
      kode_audit[0]['@pUcode'],
      body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry,
      t,
    );

    return {
      kode_kry: body.state === 'create' ? result[0]['@pUcode'] : body.kode_kry,
    };
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`${error.original ?? error}`);
  }
};

const HapusKaryawan = async (body, dbEnt, t) => {
  const quDelete = `delete from tb_m_kry where kode_kry = ?`;
  const values = [body.kode_kry];
  await dbEnt.query(quDelete, {
    replacements: values,
    transaction: t,
  });

  const [result] = await getSp_GenerateUcode(body.entitas, 'AU');
  const auditValues = {
    dokumen: 'PG',
    no_dokumen: result[0]['@pUcode'],
    tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
    proses: 'DELETE',
    diskripsi: `Hapus Karyawan`,
    userid: body.userid,
    system_user: '',
    system_ip: '',
    system_mac: '',
  };
  await auditOtomatisSequelize(auditValues, dbEnt, result[0]['@pUcode'], body.kode_kry, t);
};
const UpdateKaryawanHris = async (body, dbEnt, t) => {
  let pTable = [];
  try {
    const queryInsertUpdateKry = `INSERT INTO tb_m_kry SET kode_kry = ?, nama_kry = ?, kode_hrm = ?, jabatan = ?, userid = ?, tgl_gabung = ?, tgl_masuk = ?, tgl_keluar = ?, aktif = ?, tgl_update = now() ON DUPLICATE KEY UPDATE nama_kry = ?, kode_hrm = ?, jabatan = ?, userid = ?, tgl_gabung = ?, tgl_masuk = ?, tgl_keluar = ?, aktif = ?, tgl_update = now() `;
    const queryUpdateKry = `UPDATE tb_m_kry SET kode_kry= ?, nama_kry= ?, kode_hrm= ?, jabatan= ?, userid= ?, tgl_gabung= ?, tgl_masuk= ?, tgl_keluar= ?, aktif= ?, tgl_update=now() WHERE kode_hrm= ?`;
    await axios
      .post('http://10.10.1.109/api/v1/hris/masa_kerja', {
        param2: body.entitas,
      })
      .then((response) => {
        pTable = response.data.data.map((item) => ({
          kode_kry: item.emp_id,
          nip: item.NIP,
          nama_kry: item.Full_Name,
          jabatan: item.pos_name_th,
          tgl_gabung: moment(item.csteffectivedt).format('YYYY-MM-DD'),
          tgl_masuk: moment(item.tgl_masuk).format('YYYY-MM-DD'),
          tgl_keluar: item.tgl_keluar === '' ? null : moment(item.tgl_keluar).format('YYYY-MM-DD'),
          aktif: item.status === 'Aktif' ? 'Y' : 'N',
          userid: body.userid.toUpperCase(),
        }));
      })
      .catch((error) => {
        console.error('Error saving data:', error);
        throw new Error(`${error.original ?? error}`);
      });
    for (const item of pTable) {
      const valueUpsert = [
        item.kode_kry,
        item.nama_kry,
        item.nip,
        item.jabatan,
        item.userid,
        item.tgl_gabung,
        item.tgl_masuk,
        item.tgl_keluar,
        item.aktif,
        item.nama_kry,
        item.nip,
        item.jabatan,
        item.userid,
        item.tgl_gabung,
        item.tgl_masuk,
        item.tgl_keluar,
        item.aktif,
      ];
      await dbEnt.query(queryInsertUpdateKry, {
        replacements: valueUpsert,
        transaction: t,
      });

      const valueUpdate = [
        item.kode_kry,
        item.nama_kry,
        item.nip,
        item.jabatan,
        item.userid,
        item.tgl_gabung,
        item.tgl_masuk,
        item.tgl_keluar,
        item.aktif,
        item.nip,
      ];
      await dbEnt.query(queryUpdateKry, {
        replacements: valueUpdate,
        transaction: t,
      });
    }
    return pTable;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};

const afterUpdate = async (dbEnt, pTable) => {
  let sAda;
  try {
    await dbEnt.query(`UPDATE tb_m_kry a 
      LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales 
      SET b.nama_sales=CONCAT(a.nama_kry,IF(b.aktif<>"Y"," (NA)","")), 
       b.kode_kry=a.kode_kry,b.tgl_efektif=a.tgl_gabung,b.tgl_in=a.tgl_masuk,b.tgl_out=a.tgl_keluar 
      WHERE b.kode_sales IS NOT NULL`);
    const [quKryRes] = await dbEnt.query(
      `select * from tb_m_kry where aktif="Y" and nama_kry not in ("KANTOR","LIE TJEN","SAIMAN","AMIN")`,
    );
    for (const quKry of quKryRes) {
      sAda = 0;
      for (const table of pTable) {
        if (quKry.kode_kry === table.kode_kry) {
          sAda = 1;
        }
      }

      if (sAda === 0) {
        await dbEnt.query(`UPDATE tb_m_kry SET aktif = "N", userid= ?, tgl_update=now() WHERE kode_kry= ?`, {
          replacements: [body.userid.toUpperCase(), quKry.kode_kry],
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};
module.exports = {
  ListKaryawan,
  DetailBeban,
  JabatanKaryawan,
  DetailKaryawan,
  SalesmanKaryawan,
  SimpanKaryawan,
  HapusKaryawan,
  UpdateKaryawanHris,
  afterUpdate,
};
