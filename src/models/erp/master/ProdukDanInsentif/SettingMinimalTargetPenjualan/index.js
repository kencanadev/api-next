const { initializeBranchConnections } = require("../../../../../config/orm");

const ListMinimalTargetPenjualan = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const selectSql = `select * from tb_m_target_minimal order by bulan`;
    return dbEnt.query(selectSql);
};

const SimpanMinimalTargetPenjualan = async (body, dbEnt, t) => {
    try {
        if (!Array.isArray(body.target)) {
            throw new Error("Data 'target' tidak valid atau tidak tersedia.");
        }
        const targetLamaDb = await dbEnt.query(`SELECT * FROM tb_m_target_minimal`, {
            type: dbEnt.QueryTypes.SELECT,
            transaction: t,
        });

        const targetLamaArray = targetLamaDb.map((item) => item.bulan);
        const targetUntukHapus = targetLamaArray.filter((b) => {
            return !body.target.some((item) => item.bulan === b || item.bulan_lama === b);
        });

        // const targetTidakBisaDihapus = [];
        // const targetUntukHapusValid = [];

        // for (const bulan of targetUntukHapus) {
        //     const [cekPenggunaanJurnal] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_d_jurnal WHERE bulan = ?`, { replacements: [bulan], type: dbEnt.QueryTypes.SELECT, transaction: t });
        //     const [cekPenggunaanSO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_so WHERE bulan = ?`, { replacements: [bulan], type: dbEnt.QueryTypes.SELECT, transaction: t });
        //     const [cekPenggunaanFDO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_fdo WHERE bulan = ?`, { replacements: [bulan], type: dbEnt.QueryTypes.SELECT, transaction: t });
        //     if (cekPenggunaanJurnal.count > 0 || cekPenggunaanSO.count > 0 || cekPenggunaanFDO.count > 0) {
        //         targetTidakBisaDihapus.push(bulan);
        //     } else {
        //         targetUntukHapusValid.push(bulan);
        //     }
        // }
        if (targetUntukHapus.length > 0) {
            const query = `DELETE FROM tb_m_target_minimal WHERE bulan IN (?)`;
            return await dbEnt.query(query, {
                replacements: [targetUntukHapus],
                transaction: t,
            });
        }

        // const gagalRename = [];
        for (const item of body.target) {
            const { bulan, bulan_lama, target, userid, tgl_update } = item;
            if (bulan_lama && bulan_lama !== bulan) {
                // const [cekData] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_target_minimal WHERE bulan = ?`, { replacements: [item.bulan], type: dbEnt.QueryTypes.SELECT, transaction: t });
                // if (cekData.count > 0) {
                //     gagalRename.push(item.bulan);
                // }
    
                await dbEnt.query(`DELETE FROM tb_m_target_minimal WHERE bulan = ?`, { replacements: [bulan_lama], transaction: t });
                await dbEnt.query(`INSERT INTO tb_m_target_minimal (bulan, target, userid, tgl_update) VALUES (?, ?, ?, ?)`, { replacements: [bulan, target, userid, tgl_update], transaction: t });
            } else {
                const query = `INSERT INTO tb_m_target_minimal (bulan, target, userid, tgl_update) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE bulan = VALUES(bulan), target = VALUES(target), userid = VALUES(userid), tgl_update = VALUES(tgl_update)`;
                const values = [bulan, target, userid, tgl_update];
                await dbEnt.query(query, {
                    replacements: values,
                    transaction: t,
                });
            }
        }

        //logging
        // if(targetTidakBisaDihapus.length > 0 || gagalRename.length > 0){
        //     const msg = [];
        //     if (targetTidakBisaDihapus.length > 0) {
        //         msg.push(`❌ Tidak bisa menghapus divisi penjualan karena masih digunakan: ${divisiTidakBisaDihapus.join(', ')}`);
        //     }
        //     if (gagalRename.length > 0) {
        //         msg.push(`⚠️ Tidak bisa rename kode divisi penjualan karena masih digunakan: ${gagalRename.join(', ')}`);
        //     }
        //     console.warn(msg.join('\n'));
        // }
    } catch (error) {
        throw new Error(error);
    }
};

module.exports = { 
    ListMinimalTargetPenjualan,
    SimpanMinimalTargetPenjualan
};