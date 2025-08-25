const mysql = require('mysql2'); // Import MySQL2
let cachedDbPools = null; // Variabel untuk menyimpan dbPools di memori

const dbPoolFasdbs = mysql.createPool({
  host: process.env.DB3_HOST,
  user: process.env.DB3_USERNAME,
  password: process.env.DB3_PASSWORD,
  database: process.env.DB3_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || '+07:00',
  idleTimeout: 300000, // Idle connections timeout, in milliseconds, the default value is 60000
  port: process.env.DB3_PORT || 3306,
});
const dbMysqlHRIS = mysql.createPool({
  host: process.env.DB27_HOST,
  user: process.env.DB27_USERNAME,
  password: process.env.DB27_PASSWORD,
  database: process.env.DB27_NAME,
  multipleStatements: true,
  timezone: process.env.DB27_TIMEZONE || '+00:00',
  idleTimeout: 300000, // Idle connections timeout, in milliseconds, the default value is 60000
});
const dbKCNAPI = mysql.createPool({
  host: process.env.DB2_HOST,
  user: process.env.DB2_USERNAME,
  password: process.env.DB2_PASSWORD,
  database: 'kcnapi',
  multipleStatements: true,
  timezone: process.env.DB2_TIMEZONE || '+00:00',
  idleTimeout: 300000, // Idle connections timeout, in milliseconds, the default value is 60000
});
const getActiveBranchConfigurations = async () => {
  try {
    const [results] = await dbPoolFasdbs.promise().query(`SELECT * FROM tb_cabang WHERE aktif = "Y"`);
    return results;
  } catch (error) {
    throw error;
  }
};
const createBranchDBPools = async () => {
  try {
    // Lakukan pengecekan apakah dbPools sudah tersimpan di memori atau belum
    if (cachedDbPools !== null) {
      // Objek dbPools sudah tersimpan di memori
      console.log('Menggunakan dbPools yang sudah tersimpan di memori');
      return cachedDbPools;
    }

    // Objek dbPools belum tersimpan di memori
    console.log('Membuat dbPools baru');

    const activeBranches = await getActiveBranchConfigurations();
    const dbPools = {};

    activeBranches.forEach((branch) => {
      dbPools[branch.kodecabang] = mysql
        .createPool({
          host: branch.mysqlserver,
          user: branch.mysqluser,
          password: branch.mysqlpassword,
          database: branch.mysqldatabase,
          port: branch.mysqlport,
          multipleStatements: true,
          timezone: process.env.DB72_TIMEZONE || '+07:00',
          
        })
        .promise();
    });
    const modifiedResponse = {
      totalBranches: activeBranches.length,
      pools: dbPools,
      message: 'Connection pools created successfully.',
    };
    cachedDbPools = modifiedResponse;
    return modifiedResponse;
  } catch (error) {
    throw error;
  }
};
module.exports = {
  dbPoolFasdbs,
  getActiveBranchConfigurations,
  createBranchDBPools,
  dbMysqlHRIS,
  dbKCNAPI,
};

// const { Sequelize } = require('sequelize');

// let cachedDbPools = null;

// // Database Connections
// const dbPoolFasdbs = new Sequelize(process.env.DB3_NAME, process.env.DB3_USERNAME, process.env.DB3_PASSWORD, {
//   host: process.env.DB3_HOST,
//   dialect: 'mysql',
//   port: process.env.DB3_PORT || 3306,
//   timezone: process.env.DB72_TIMEZONE || '+07:00',
//   pool: {
//     max: 5, // Maximum number of connections in pool
//     min: 0, // Minimum number of connections in pool
//     acquire: 30000, // Time to wait before throwing error
//     idle: 300000, // Idle time before connection is released
//   },
//   logging: false, // Disable logging of SQL queries
// });

// const dbMysqlHRIS = new Sequelize(process.env.DB27_NAME, process.env.DB27_USERNAME, process.env.DB27_PASSWORD, {
//   host: process.env.DB27_HOST,
//   dialect: 'mysql',
//   timezone: process.env.DB27_TIMEZONE || '+00:00',
//   pool: {
//     max: 5,
//     min: 0,
//     acquire: 30000,
//     idle: 300000,
//   },
//   logging: false, // Disable logging of SQL queries
// });

// const dbKCNAPI = new Sequelize('kcnapi', process.env.DB2_USERNAME, process.env.DB2_PASSWORD, {
//   host: process.env.DB2_HOST,
//   dialect: 'mysql',
//   timezone: process.env.DB2_TIMEZONE || '+00:00',
//   pool: {
//     max: 5,
//     min: 0,
//     acquire: 30000,
//     idle: 300000,
//   },
//   logging: false, // Disable logging of SQL queries
// });

// // Mendapatkan konfigurasi cabang aktif
// const getActiveBranchConfigurations = async () => {
//   try {
//     const [results] = await dbPoolFasdbs.query('SELECT * FROM tb_cabang WHERE aktif = "Y"');
//     return results;
//   } catch (error) {
//     throw error;
//   }
// };

// // Membuat koneksi pool per cabang
// const createBranchDBPools = async () => {
//   try {
//     if (cachedDbPools !== null) {
//       console.log('Menggunakan dbPools yang sudah tersimpan di memori');
//       return cachedDbPools;
//     }

//     console.log('Membuat dbPools baru');

//     const activeBranches = await getActiveBranchConfigurations();
//     const dbPools = {};

//     // Menggunakan Sequelize untuk setiap cabang aktif
//     for (const branch of activeBranches) {
//       const sequelizeInstance = new Sequelize(branch.mysqldatabase, branch.mysqluser, branch.mysqlpassword, {
//         host: branch.mysqlserver,
//         dialect: 'mysql',
//         port: branch.mysqlport,
//         timezone: process.env.DB72_TIMEZONE || '+07:00',
//         pool: {
//           max: 5,
//           min: 0,
//           acquire: 30000,
//           idle: 300000,
//         },
//         logging: false, // Disable logging of SQL queries
//       });
//       dbPools[branch.kodecabang] = sequelizeInstance;
//     }

//     const modifiedResponse = {
//       totalBranches: activeBranches.length,
//       pools: dbPools,
//       message: 'Connection pools created successfully.',
//     };

//     cachedDbPools = modifiedResponse;
//     return modifiedResponse;
//   } catch (error) {
//     throw error;
//   }
// };

// module.exports = {
//   dbPoolFasdbs,
//   getActiveBranchConfigurations,
//   createBranchDBPools,
//   dbMysqlHRIS,
//   dbKCNAPI,
// };
