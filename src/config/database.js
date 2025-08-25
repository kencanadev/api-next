const mysql = require("mysql2"); // import MYSQL2

// Create the connection pool. The pool-specific settings are the defaults
const dbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  // waitForConnections: true,
  // connectionLimit: 10,
  // maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
  // queueLimit: 0,
  // enableKeepAlive: true,
  // keepAliveInitialDelay: 0
});

// Database Training
const dbPool999 = mysql.createPool({
  host: process.env.DB1_HOST,
  user: process.env.DB1_USERNAME,
  password: process.env.DB1_PASSWORD,
  database: process.env.DB1_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database Lokal
const xdbPool911 = mysql.createPool({
  host: process.env.XDB_HOST,
  user: process.env.XDB_USERNAME,
  password: process.env.XDB_PASSWORD,
  database: process.env.XDB_NAME,
  multipleStatements: true,
  timezone: process.env.XDB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database Sales db
const dbPoolSales = mysql.createPool({
  host: process.env.DB2_HOST,
  user: process.env.DB2_USERNAME,
  password: process.env.DB2_PASSWORD,
  database: process.env.DB2_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database Fasdbs
const dbPoolFasdbs = mysql.createPool({
  host: process.env.DB3_HOST,
  user: process.env.DB3_USERNAME,
  password: process.env.DB3_PASSWORD,
  database: process.env.DB3_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 100 Bandung
const dbPool100 = mysql.createPool({
  host: process.env.DB4_HOST,
  user: process.env.DB4_USERNAME,
  password: process.env.DB4_PASSWORD,
  database: process.env.DB4_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 114 Tuban
const dbPool114 = mysql.createPool({
  host: process.env.DB5_HOST,
  user: process.env.DB5_USERNAME,
  password: process.env.DB5_PASSWORD,
  database: process.env.DB5_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 102 Solo
const dbPool102 = mysql.createPool({
  host: process.env.DB6_HOST,
  user: process.env.DB6_USERNAME,
  password: process.env.DB6_PASSWORD,
  database: process.env.DB6_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 103 Yogyakarta
const dbPool103 = mysql.createPool({
  host: process.env.DB8_HOST,
  user: process.env.DB8_USERNAME,
  password: process.env.DB8_PASSWORD,
  database: process.env.DB8_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 106 Kudus
const dbPool106 = mysql.createPool({
  host: process.env.DB9_HOST,
  user: process.env.DB9_USERNAME,
  password: process.env.DB9_PASSWORD,
  database: process.env.DB9_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 111 Semarang
const dbPool111 = mysql.createPool({
  host: process.env.DB10_HOST,
  user: process.env.DB10_USERNAME,
  password: process.env.DB10_PASSWORD,
  database: process.env.DB10_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 104 Tegal
const dbPool104 = mysql.createPool({
  host: process.env.DB11_HOST,
  user: process.env.DB11_USERNAME,
  password: process.env.DB11_PASSWORD,
  database: process.env.DB11_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 110 Cirebon
const dbPool110 = mysql.createPool({
  host: process.env.DB12_HOST,
  user: process.env.DB12_USERNAME,
  password: process.env.DB12_PASSWORD,
  database: process.env.DB12_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 113 Purwokerto
const dbPool113 = mysql.createPool({
  host: process.env.DB13_HOST,
  user: process.env.DB13_USERNAME,
  password: process.env.DB13_PASSWORD,
  database: process.env.DB13_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 800 Kcn CERICE
const dbPool800 = mysql.createPool({
  host: process.env.DB14_HOST,
  user: process.env.DB14_USERNAME,
  password: process.env.DB14_PASSWORD,
  database: process.env.DB14_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 898 PUSAT
const dbPool898 = mysql.createPool({
  host: process.env.DB898_HOST,
  user: process.env.DB898_USERNAME,
  password: process.env.DB898_PASSWORD,
  database: process.env.DB898_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 301 MDP JABAR
const dbPool301 = mysql.createPool({
  host: process.env.DB301_HOST,
  user: process.env.DB301_USERNAME,
  password: process.env.DB301_PASSWORD,
  database: process.env.DB301_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 302 MDP Jateng
const dbPool302 = mysql.createPool({
  host: process.env.DB15_HOST,
  user: process.env.DB15_USERNAME,
  password: process.env.DB15_PASSWORD,
  database: process.env.DB15_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 303 MDP JATIM
const dbPool303 = mysql.createPool({
  host: process.env.DB7_HOST,
  user: process.env.DB7_USERNAME,
  password: process.env.DB7_PASSWORD,
  database: process.env.DB7_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 105 KCNCAKRA
const dbPool105 = mysql.createPool({
  host: process.env.DB16_HOST,
  user: process.env.DB16_USERNAME,
  password: process.env.DB16_PASSWORD,
  database: process.env.DB16_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 109 JCSDB
const dbPool109 = mysql.createPool({
  host: process.env.DB17_HOST,
  user: process.env.DB17_USERNAME,
  password: process.env.DB17_PASSWORD,
  database: process.env.DB17_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 118 JCS 02 DB
const dbPool118 = mysql.createPool({
  host: process.env.DB18_HOST,
  user: process.env.DB18_USERNAME,
  password: process.env.DB18_PASSWORD,
  database: process.env.DB18_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 119 JCS 03 DB
const dbPool119 = mysql.createPool({
  host: process.env.DB19_HOST,
  user: process.env.DB19_USERNAME,
  password: process.env.DB19_PASSWORD,
  database: process.env.DB19_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 120 JCS 04 DB
const dbPool120 = mysql.createPool({
  host: process.env.DB20_HOST,
  user: process.env.DB20_USERNAME,
  password: process.env.DB20_PASSWORD,
  database: process.env.DB20_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 116 GARUT
const dbPool116 = mysql.createPool({
  host: process.env.DB21_HOST,
  user: process.env.DB21_USERNAME,
  password: process.env.DB21_PASSWORD,
  database: process.env.DB21_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 121 Cianjur
const dbPool121 = mysql.createPool({
  host: process.env.DB22_HOST,
  user: process.env.DB22_USERNAME,
  password: process.env.DB22_PASSWORD,
  database: process.env.DB22_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 107 Ciamis
const dbPool107 = mysql.createPool({
  host: process.env.DB23_HOST,
  user: process.env.DB23_USERNAME,
  password: process.env.DB23_PASSWORD,
  database: process.env.DB23_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 112 Surabaya
const dbPool112 = mysql.createPool({
  host: process.env.DB24_HOST,
  user: process.env.DB24_USERNAME,
  password: process.env.DB24_PASSWORD,
  database: process.env.DB24_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 122 Malang
const dbPool122 = mysql.createPool({
  host: process.env.DB25_HOST,
  user: process.env.DB25_USERNAME,
  password: process.env.DB25_PASSWORD,
  database: process.env.DB25_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database 300 SK DB
const dbPool300 = mysql.createPool({
  host: process.env.DB26_HOST,
  user: process.env.DB26_USERNAME,
  password: process.env.DB26_PASSWORD,
  database: process.env.DB26_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database HRIS
const dbPoolHris = mysql.createPool({
  host: process.env.DB27_HOST,
  user: process.env.DB27_USERNAME,
  password: process.env.DB27_PASSWORD,
  database: process.env.DB27_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database KMS CS HRD 14
const dbPoolKms = mysql.createPool({
  host: process.env.DBCS14_HOST,
  user: process.env.DBCS14_USERNAME,
  password: process.env.DBCS14_PASSWORD,
  database: process.env.DBCS14_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

// Database KMS CS HRD 14
const dbPool201 = mysql.createPool({
  host: process.env.DB201_HOST,
  user: process.env.DB201_USERNAME,
  password: process.env.DB201_PASSWORD,
  database: process.env.DB201_NAME,
  multipleStatements: true,
  timezone: process.env.DB72_TIMEZONE || "+07:00",
  idleTimeout: 300000, // idle connections timeout, in milliseconds, the default value 60000
});

module.exports = {
  dbPool: dbPool.promise(),
  dbPool999: dbPool999.promise(),
  xdbPool911: xdbPool911.promise(),
  dbPoolSales: dbPoolSales.promise(),
  dbPoolFasdbs: dbPoolFasdbs.promise(),
  dbPool100: dbPool100.promise(),
  dbPool114: dbPool114.promise(),
  dbPool102: dbPool102.promise(),
  dbPool103: dbPool103.promise(),
  dbPool104: dbPool104.promise(),
  dbPool105: dbPool105.promise(),
  dbPool106: dbPool106.promise(),
  dbPool107: dbPool107.promise(),
  dbPool109: dbPool109.promise(),
  dbPool110: dbPool110.promise(),
  dbPool111: dbPool111.promise(),
  dbPool112: dbPool112.promise(),
  dbPool113: dbPool113.promise(),
  dbPool116: dbPool116.promise(),
  dbPool118: dbPool118.promise(),
  dbPool119: dbPool119.promise(),
  dbPool120: dbPool120.promise(),
  dbPool121: dbPool121.promise(),
  dbPool122: dbPool122.promise(),
  dbPool300: dbPool300.promise(),
  dbPool301: dbPool301.promise(),
  dbPool302: dbPool302.promise(),
  dbPool303: dbPool303.promise(),
  dbPool800: dbPool800.promise(),
  dbPool898: dbPool898.promise(), //PUSAT
  dbPoolHris: dbPoolHris.promise(),
  dbPoolKms: dbPoolKms.promise(),
  dbPool201: dbPool201.promise(),
};
