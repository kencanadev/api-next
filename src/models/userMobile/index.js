const {
	dbPool,
	dbPool999,
	xdbPool911,
	dbPoolSales,
	dbPoolFasdbs,
	dbPool100,
	dbPool114,
	dbPool102,
	dbPool103,
	dbPool104,
	dbPool105,
	dbPool106,
	dbPool107,
	dbPool109,
	dbPool110,
	dbPool111,
	dbPool112,
	dbPool113,
	dbPool116,
	dbPool118,
	dbPool119,
	dbPool120,
	dbPool121,
	dbPool122,
	dbPool300,
	dbPool301,
	dbPool302,
	dbPool303,
	dbPool800,
	dbPool898,
	dbPool201,
} = require("../../config/database");
const bcrypt = require("bcrypt");
const { createBranchDBPools } = require("../../config/fasdbs");
const { initializeBranchConnections } = require("../../config/orm");

const getListUser = (ent, is_active) => {
	const selectSql = `
      SELECT DISTINCT a.id, a.entitas, a.nip, 
                  a.name, b.role_name AS role, IF(a.is_active = 'Y','Aktif','Non Aktif') AS aktif   
                  FROM users a 
                  LEFT JOIN roles b ON b.role_id = a.role_id 
              WHERE a.entitas LIKE '%${ent}%' 
                  AND a.nip NOT IN ('00000000','00001122')
                  AND a.is_active = '${is_active}'
                  ORDER BY a.entitas, a.name ASC`;

	const dbEnt = dbPoolSales;
	return dbEnt.query(selectSql);
};

const getListEntitas = () => {
	const selectSql = `
      SELECT kodecabang, cabang FROM tb_cabang WHERE SUBSTRING(kodecabang,1,1) <> 2
      AND cabang NOT LIKE '%DUMMY%'`;

	const dbEnt = dbPoolFasdbs;
	return dbEnt.query(selectSql);
};

const getListRole = () => {
	const selectSql = `
      SELECT * FROM roles where role_id in ('5','6')`;

	const dbEnt = dbPoolSales;
	return dbEnt.query(selectSql);
};

const getListSales = async (ent, role) => {
	const selectSql = `
      SELECT kode_sales, no_sales, nip,
      nama_sales, jabatan, 
      aktif
      FROM tb_m_sales
     WHERE aktif = 'Y'
        AND jabatan = '${role}'-- 'Salesman'
       ORDER BY nama_sales`;
	const dbPools = await initializeBranchConnections();
	const dbEnt = dbPools.pools[ent];

	if (!dbEnt) {
		throw new Error("Invalid 'ent' value");
	}
	return dbEnt.query(selectSql);
};

const getListSalesSpv = async (ent) => {
	const selectSql = `
        SELECT kode_sales, no_sales, nip,
                nama_sales, jabatan, 
                aktif
                FROM tb_m_sales
               WHERE aktif = 'Y'
                    AND jabatan = 'Sales Supervisor'
                 ORDER BY nama_sales`;

	const dbPools = await initializeBranchConnections();
	const dbEnt = dbPools.pools[ent];

	if (!dbEnt) {
		throw new Error("Invalid 'ent' value");
	}

	return dbEnt.query(selectSql);
};

const postSimpanRegister = async (body, dbPoolSales) => {
	let connection2;
	const plainPassword = body.password; // Ganti ini dengan kata sandi yang ingin dihash
	const saltRounds = 10; // Jumlah putaran salt (biasanya disarankan antara 10 hingga 12)

	try {
		connection2 = await dbPoolSales.getConnection();
		await connection2.beginTransaction();

		// Menggunakan bcrypt untuk menghash kata sandi dan mengembalikan promise
		const hash1 = await new Promise((resolve, reject) => {
			bcrypt.hash(plainPassword, saltRounds, (err, hash) => {
				if (err) {
					reject(err);
				} else {
					resolve(hash);
				}
			});
		});

		const handlekutipname = body.name.replace(/['"]/g, "");

		// Eksekusi query header di sini menggunakan connection2
		const SqlQueryHeader2 = `INSERT INTO users (
        nip, kode_sales, userid, no_sales, name, password, role_id,
        kode_sales_spv, created_at, updated_at, created_by, updated_by, entitas, menu, gender
      ) VALUES ('${body.nip}', '${body.kode_sales}', '${body.userid}', '${body.no_sales}',
          '${handlekutipname}', '${hash1}', '${body.role_id}',
          '${body.kode_sales_spv}', '${body.created_at}', '${body.updated_at}',
          '${body.created_by}', '${body.updated_by}', '${body.entitas}', '${body.menu}', '${body.gender}'
        );`;

		const headerResult2 = await connection2.query(SqlQueryHeader2);

		await connection2.commit();
		return headerResult2;
	} catch (error) {
		if (connection2) {
			await connection2.rollback();
		}
		throw error;
	} finally {
		if (connection2) {
			connection2.release();
		}
	}
};

const getListRoleOm = () => {
	const selectSql = `
      SELECT * FROM roles where role_id not in ('5','6')`;

	const dbEnt = dbPoolSales;
	return dbEnt.query(selectSql);
};

const getUserId = async (ent, nip, nama_user) => {
	const selectSql = `
    SELECT kode_user, userid, nama_user FROM tb_users 
      WHERE nip = '${nip}' AND nama_user = '${nama_user}' AND aktif = 'Y'
      ORDER BY login_last DESC LIMIT 1`;

	const dbPools = await initializeBranchConnections();
	const dbEnt = dbPools.pools[ent];

	if (!dbEnt) {
		throw new Error("Invalid 'ent' value");
	}

	return dbEnt.query(selectSql);
};

const patchHapusUser = (body) => {
	const SqlQuery = `UPDATE users SET is_active = '${body.is_active}', updated_at = '${body.updated_at}', updated_by = '${body.updated_by}' WHERE entitas = '${body.entitas}' AND nip = '${body.nip}' AND name = '${body.name}' AND id = '${body.id}'`;

	return dbPoolSales.query(SqlQuery);
};

const getListUserById = (ent, id) => {
	const selectSql = `
  SELECT a.*, (SELECT NAME FROM users aa WHERE aa.kode_sales = a.kode_sales_spv AND aa.entitas = a.entitas) AS nama_spv FROM users a
      WHERE a.id = ${id}`;

	const dbEnt = dbPoolSales;

	return dbEnt.query(selectSql);
};

const patchEditUser = async (body) => {
	const plainPassword = body.password; // Ganti ini dengan kata sandi yang ingin dihash
	const saltRounds = 10; // Jumlah putaran salt (biasanya disarankan antara 10 hingga 12)

	let SqlQuery;
	const handlekutipname = body.name.replace(/['"]/g, "");

	if (body.password === "") {
		SqlQuery = `UPDATE users SET nip = '${body.nip}', kode_sales = '${body.kode_sales}', no_sales = '${body.no_sales}', userid = '${body.userid}', name = '${handlekutipname}',
        role_id = '${body.role_id}', kode_sales_spv = '${body.kode_sales_spv}', updated_at = '${body.updated_at}', updated_by = '${body.updated_by}', entitas = '${body.entitas}',
        menu = '${body.menu}', gender = '${body.gender}'
        WHERE id = '${body.id}'`;
	} else {
		// Menggunakan bcrypt untuk menghash kata sandi dan mengembalikan promise
		const hash1 = await new Promise((resolve, reject) => {
			bcrypt.hash(plainPassword, saltRounds, (err, hash) => {
				if (err) {
					reject(err);
				} else {
					resolve(hash);
				}
			});
		});

		SqlQuery = `UPDATE users SET nip = '${body.nip}', kode_sales = '${body.kode_sales}', no_sales = '${body.no_sales}', userid = '${body.userid}', name = '${handlekutipname}', password = '${hash1}',
      role_id = '${body.role_id}', kode_sales_spv = '${body.kode_sales_spv}', updated_at = '${body.updated_at}', updated_by = '${body.updated_by}', entitas = '${body.entitas}',
      menu = '${body.menu}', gender = '${body.gender}'
    WHERE id = '${body.id}'`;
	}

	return dbPoolSales.query(SqlQuery);
};

module.exports = {
	getListUser,
	getListEntitas,
	getListRole,
	getListSales,
	getListSalesSpv,
	postSimpanRegister,
	getListRoleOm,
	getUserId,
	patchHapusUser,
	getListUserById,
	patchEditUser,
};
