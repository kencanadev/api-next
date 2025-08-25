const { createBranchDBPools } = require("../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../config/orm");

const getLogin = async (ent, user12, pwd12) => {
    const dbPools = await initializeBranchConnections();
    // console.log(dbPools);
    
    const dbEnt = dbPools.pools[ent];
    const selectSql = `
        SELECT a.* FROM tb_users a WHERE a.userid = '${user12}' AND a.password = '${pwd12}' AND a.aktif = 'Y'`;
    // console.log(dbEnt);
    
    return dbEnt.query(selectSql);
};

module.exports = {
    getLogin,
};
