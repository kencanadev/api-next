const { Sequelize } = require('sequelize');

let cachedConnections = null;

const fasdbsConnection = new Sequelize(process.env.DB3_NAME, process.env.DB3_USERNAME, process.env.DB3_PASSWORD, {
  host: process.env.DB3_HOST,
  dialect: 'mysql',
  port: process.env.DB3_PORT || 3306,
  timezone: process.env.DB72_TIMEZONE || '+07:00',
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 300000,
  },
  logging: process.env.APP_ENV === 'development' ? true : false,
});

const hrisConnection = new Sequelize(process.env.DB27_NAME, process.env.DB27_USERNAME, process.env.DB27_PASSWORD, {
  host: process.env.DB27_HOST,
  dialect: 'mysql',
  timezone: process.env.DB27_TIMEZONE || '+00:00',
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 300000,
  },
  logging: process.env.APP_ENV === 'development' ? true : false,
});

const kcnapiConnection = new Sequelize(
  'kcnapi',
  process.env.APP_ENV === 'development' ? 'root' : process.env.DB2_USERNAME,
  process.env.APP_ENV === 'development' ? 'kcn@123456' : process.env.DB2_PASSWORD,
  {
    host: process.env.APP_ENV === 'development' ? '10.10.1.56' : process.env.DB2_HOST,
    dialect: 'mysql',
    timezone: process.env.DB2_TIMEZONE || '+00:00',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 300000,
    },
    logging: process.env.APP_ENV === 'development' ? true : false,
  },
);
const hrdConnection = new Sequelize(process.env.DBHRD_NAME, process.env.DBHRD_USERNAME, process.env.DBHRD_PASSWORD, {
  host: process.env.DBHRD_HOST,
  dialect: 'mysql',
  timezone: process.env.DB2_TIMEZONE || '+00:00',
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 300000,
  },
  logging: process.env.APP_ENV === 'development' ? true : false,
});

const fetchActiveBranches = async () => {
  try {
    const [results] = await fasdbsConnection.query('SELECT * FROM tb_cabang WHERE aktif = "Y"');
    return results;
  } catch (error) {
    throw error;
  }
};

const initializeBranchConnections = async () => {
  try {
    if (cachedConnections !== null) {
      // console.log('Menggunakan koneksi yang sudah tersimpan di memori');
      return cachedConnections;
    }

    // console.log('Membuat koneksi baru per cabang');

    const activeBranches = await fetchActiveBranches();
    const branchConnections = {};

    for (const branch of activeBranches) {
      const sequelizeInstance = new Sequelize(branch.mysqldatabase, branch.mysqluser, branch.mysqlpassword, {
        host: branch.mysqlserver,
        dialect: 'mysql',
        port: branch.mysqlport,
        timezone: process.env.DB72_TIMEZONE || '+07:00',
        pool: {
          max: 5,
          min: 0,
          acquire: 30000,
          idle: 300000,
        },
        logging: process.env.APP_ENV === 'development' ? true : false,
      });
      branchConnections[branch.kodecabang] = sequelizeInstance;
    }

    const modifiedResponse = {
      totalBranches: activeBranches.length,
      pools: branchConnections,
      message: 'Koneksi cabang berhasil dibuat.',
    };

    cachedConnections = modifiedResponse;
    return modifiedResponse;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  fasdbsConnection,
  fetchActiveBranches,
  initializeBranchConnections,
  hrisConnection,
  kcnapiConnection,
  hrdConnection,
};
