const { initializeBranchConnections } = require("../../../../config/orm");

const ListDivisiPenjualan = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `select * from tb_m_areajual order by kode_jual`;
    return dbEnt.query(selectSql);
}

const SimpanDivisiPenjualan = async (body, dbEnt, t) => {
    try {
        if (!Array.isArray(body.divisJual)) {
        throw new Error("Data 'divisi' tidak valid atau tidak tersedia.");
        }
        const divisiLamaDb = await dbEnt.query(`SELECT * FROM tb_m_areajual`, {
            type: dbEnt.QueryTypes.SELECT,
            transaction: t,
        });
        const divisiLamaArray = divisiLamaDb.map((item) => item.kode_jual);
        const divisiUntukHapus = divisiLamaArray.filter((k) => {
            return !body.divisJual.some((item) => item.kode_jual === k || item.kode_jual_lama === k);
        });

        const divisiTidakBisaDihapus = [];
        const divisiUntukHapusValid = [];

        for (const kode of divisiUntukHapus) {
            const [cekPenggunaanJurnal] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_d_jurnal WHERE kode_jual = ?`, {replacements: [kode], type: dbEnt.QueryTypes.SELECT, transaction: t });
            const [cekPenggunaanSO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_so WHERE kode_jual = ?`, {replacements: [kode], type: dbEnt.QueryTypes.SELECT, transaction: t });
            const [cekPenggunaanFDO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_fdo WHERE kodecabang = ? OR kode_jual = ?`, {replacements: [kode, kode], type: dbEnt.QueryTypes.SELECT, transaction: t });
            if (cekPenggunaanJurnal.count > 0 || cekPenggunaanSO.count > 0 || cekPenggunaanFDO.count > 0) {
                divisiTidakBisaDihapus.push(kode);
            } else {
                divisiUntukHapusValid.push(kode);
            }
        }

        if (divisiUntukHapusValid.length > 0) {
            const query = `DELETE FROM tb_m_areajual WHERE kode_jual IN (?)`;
            await dbEnt.query(query, {
                replacements: [divisiUntukHapusValid],
                transaction: t,
            });
        }

        const gagalRename = [];
        for(const item of body.divisJual) {
            const { kode_jual, kode_jual_lama, nama_jual, aktif } = item;

            if (kode_jual_lama && kode_jual_lama !== kode_jual) {
                const [cekPenggunaanJurnal] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_d_jurnal WHERE kode_jual = ?`, {replacements: [kode_jual_lama], type: dbEnt.QueryTypes.SELECT, transaction: t });
                const [cekPenggunaanSO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_so WHERE kode_jual = ?`, {replacements: [kode_jual_lama], type: dbEnt.QueryTypes.SELECT, transaction: t });
                const [cekPenggunaanFDO] = await dbEnt.query(`SELECT COUNT(*) as count FROM tb_m_fdo WHERE kodecabang = ? OR kode_jual = ?`, {replacements: [kode_jual_lama, kode_jual_lama], type: dbEnt.QueryTypes.SELECT, transaction: t });
                
                if (cekPenggunaanJurnal.count > 0 || cekPenggunaanSO.count > 0 || cekPenggunaanFDO.count > 0) {
                    gagalRename.push(kode_jual_lama);
                    continue;
                }

                await dbEnt.query(`DELETE FROM tb_m_areajual WHERE kode_jual = ?`, {replacements: [kode_jual_lama], transaction: t });
                await dbEnt.query(`INSERT INTO tb_m_areajual (kode_jual, nama_jual, aktif) VALUES (?, ?, ?)`, {replacements: [kode_jual, nama_jual, aktif], transaction: t });
            } else {
                const query = `INSERT INTO tb_m_areajual (kode_jual, nama_jual, aktif) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE kode_jual = VALUES(kode_jual), nama_jual = VALUES(nama_jual), aktif = VALUES(aktif)`;
                const values = [kode_jual, nama_jual, aktif];
                await dbEnt.query(query, {replacements: values, transaction: t });
            }
        }

        //logging
        if (divisiUntukHapusValid.length > 0 || gagalRename.length > 0) {
            const msg = [];
            if (divisiTidakBisaDihapus.length > 0) {
                msg.push(`❌ Tidak bisa menghapus divisi penjualan karena masih digunakan: ${divisiTidakBisaDihapus.join(', ')}`);
            }
            if (gagalRename.length > 0) {
                msg.push(`⚠️ Tidak bisa rename kode divisi penjualan karena masih digunakan: ${gagalRename.join(', ')}`);
            }
            console.warn(msg.join('\n'));
        }
        
    } catch (error) {
        console.error('Error saving data', error);
        throw new Error(`Error saving data: ${error.original ?? error}`);        
    }
}
module.exports = {
    ListDivisiPenjualan,
    SimpanDivisiPenjualan,
}