const { createBranchDBPools } = require('../../../../config/fasdbs');
const moment = require('moment');
const { initializeBranchConnections } = require('../../../../config/orm');

const getListSupplier = async (ent, param1, param2, param3, param4, param5, param6) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    let conditions = [];
    selectSql = `
    SELECT
        m.*,
    CASE
            m.kelas_barang 
            WHEN 'A' THEN
            'Semua' 
            WHEN 'B' THEN
            'Besi' 
            WHEN 'N' THEN
            'Non Besi' 
        END AS kelompok_supplier,
        r.nama_relasi,
        r.personal,
        r.telp,
        0.0000 AS balance 
    FROM
        tb_m_supp m
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi 
        
    WHERE
   `;
    if (param1 !== 'N') {
        conditions.push(`aktif LIKE "Y"`);
    } else if (param1 !== 'Y') {
        conditions.push(`aktif LIKE "N"`);
    }
    if (param2 !== 'all') {
        conditions.push(`m.kelas LIKE "${param2}"`);
    }
    if (param3 !== 'all') {
        conditions.push(`m.kelas_barang LIKE "${param3}"`);
    }
    if (param4 !== 'all') {
        conditions.push(`no_supp LIKE "${param4}"`);
    }
    if (param5 !== 'all') {
        conditions.push(`nama_relasi LIKE "${param5}"`);
    }
    if (param6 !== 'all') {
        conditions.push(`personal LIKE "${param6}"`);
    }
    if (conditions.length > 0) {
        selectSql += conditions.join(' AND ');
    } else {
        selectSql += '1'; // If all parameters are 'all', then query for all records
    }
    selectSql += `
    ORDER BY
        no_supp;
    `;
    return dbEnt.query(selectSql);
};
const postSimpanSupplier = async (body, dbEnt, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // SQL Queries
        const sqlQuSup = `INSERT INTO tb_m_supp ( kode_supp, kode_relasi, no_supp, aktif, tgl_supp, kode_akun_hutang, kode_termin, kode_mu, tipe, diskon_def, kode_pajak, tipe_pajak, catatan, userid, tgl_update, kode_akun_beban, beban_dikirim, beban_diambil, plafond, kode_gudang, alias_nama, alias_alamat, alias_alamat2, singkat, kelas, jenis_pabrik, kelas_barang ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;

        const sqlQuItem = `INSERT INTO tb_item_supp ( kode_supp, id_supp, kode_jenis, nama_jenis_supp, nama_item, ukuran, merk, harga, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const sqlQuRekening = `INSERT INTO tb_d_supp_bank ( kode_supp, nama_bank, no_rekening, nama_rekening, pkp, aktif, tgl_update, userid ) VALUES (?, ?, ?, ?, ?, ?, ?, ? )`;
        const sqlQuKatSupp = `INSERT INTO tb_kategori_supp ( kode_supp, k1, k2, k3, k4, k5, k6, k7, k8, k9, k10, k11, k12, k13, k14, k15, k16, k17, k18, k19, k20, jenis_pajak, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
        // Values
        const quSupValue = [
            pUcode,
            body.kode_relasi,
            body.no_supp,
            body.aktif,
            body.tgl_supp,
            body.kode_akun_hutang,
            body.kode_termin,
            body.kode_mu,
            body.tipe,
            body.diskon_def,
            body.kode_pajak,
            body.tipe_pajak,
            body.catatan,
            body.userid,
            body.tgl_update,
            body.kode_akun_beban,
            body.beban_dikirim,
            body.beban_diambil,
            body.plafond,
            body.kode_gudang,
            body.alias_nama,
            body.alias_alamat,
            body.alias_alamat2,
            body.singkat,
            body.kelas,
            body.jenis_pabrik,
            body.kelas_barang,
        ];

        // query queries
        const sqlQuSupResult = await connection.query(sqlQuSup, quSupValue);

        if (!sqlQuSupResult) throw new Error('Gagal menyimpan Detail Customer');

        // Loop through 'produk' array and query corresponding query
        for (const item of body.item) {
            const sqlQuItemValue = [
                pUcode,
                item.id_supp,
                item.kode_jenis,
                item.nama_jenis_supp,
                item.nama_item,
                item.ukuran,
                item.merk,
                item.harga,
                item.userid,
                item.tgl_update,
            ];
            const sqlQuItemResult = await connection.query(sqlQuItem, sqlQuItemValue);
            if (!sqlQuItemResult) throw new Error('Gagal menyimpan Produk Customer');
        }

        // Loop through 'rekening' array and query corresponding query
        for (const rekening of body.rekening) {
            const sqlQuRekeningValue = [
                pUcode,
                rekening.nama_bank,
                rekening.no_rekening,
                rekening.nama_rekening,
                rekening.pkp,
                rekening.aktif,
                rekening.tgl_update,
                rekening.userid,
            ];

            const sqlQuRekeningResult = await connection.query(sqlQuRekening, sqlQuRekeningValue);
            if (!sqlQuRekeningResult) throw new Error('Gagal menyimpan Rekening Customer');
        }
        for (const kategori of body.kategori) {
            const quKatSuppValue = [
                pUcode,
                kategori.k1,
                kategori.k2,
                kategori.k3,
                kategori.k4,
                kategori.k5,
                kategori.k6,
                kategori.k7,
                kategori.k8,
                kategori.k9,
                kategori.k10,
                kategori.k11,
                kategori.k12,
                kategori.k13,
                kategori.k14,
                kategori.k15,
                kategori.k16,
                kategori.k17,
                kategori.k18,
                kategori.k19,
                kategori.k20,
                kategori.jenis_pajak,
                kategori.userid,
            ];
            const sqlQuKatSupResult = await connection.query(sqlQuKatSupp, quKatSuppValue);
            if (!sqlQuKatSupResult) throw new Error('Gagal menyimpan Detail Customer');
        }
        // Commit transaction if all queries are successful
        await connection.commit();
        return sqlQuSupResult;
    } catch (error) {
        // Rollback transaction if any query fails
        if (connection) await connection.rollback();
        throw error;
    } finally {
        // Always release connection after transaction is complete
        if (connection) connection.release();
    }
};
const getListJenisVendor = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = `
    SELECT * FROM tb_jenis_supp ORDER BY kode_jenis
  `;
    return dbEnt.query(selectSql);
};
const getAkuHutangSupplier = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = `
    SELECT DISTINCT
    kode_akun,
    nama_akun, no_akun
    FROM
    tb_m_akun 
    WHERE
    aktif = "Y" 
    AND header = "N" order by nama_akun
   `;
    return dbEnt.query(selectSql);
};

const generateNoSupplier = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }

    const selectSql = `SELECT MAX(no_supp) strnum FROM tb_m_supp`;
    return dbEnt.query(selectSql);
};
const getDetailSupplier = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = `
        SELECT
        a.*,
        ifnull((
            ifnull( a.plafond, 0 ) - ifnull( a.hutang_supplier, 0 ) - ifnull( a.hutang_bg, 0 )- ifnull( a.sp_outstanding, 0 )),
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
            m.tipe = 'Cabang',
            udf_saldogl (
                m.kode_akun_hutang,
            curdate())*- 1,
            udf_saldobalancesubledger (
                m.kode_akun_hutang,
                m.kode_supp,
            curdate())*- 1 
            ) AS hutang_supplier,
            udf_saldobalancesubledger ((
            SELECT
                kode_akun_hutang_bg 
            FROM
                tb_preferensi 
                ),
            m.kode_supp,
            curdate())*- 1 AS hutang_Bg,
            (
            SELECT
            ifnull( sum( d.jumlah_mu / qty_std * qty_sisa ), 0 ) 
            FROM
            tb_d_sp d
            LEFT OUTER JOIN tb_m_sp m ON m.kode_sp = d.kode_sp 
            WHERE
            qty_sisa > 0 
            AND m.approval = 'Y' 
            AND kode_supp ="${param1}"
            ) AS sp_outstanding,
        IF
            ( m.aktif <> 'Y', 'Non Aktif', '' ) AS st 
        FROM
            tb_m_supp m
            LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
        WHERE
        kode_supp ="${param1}"
        ) a;
   `;
    return dbEnt.query(selectSql);
};
const getKategoriSupplier = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = `SELECT * FROM tb_kategori_supp WHERE kode_supp = "${param1}"`;
    return dbEnt.query(selectSql);
};
const getRekeningSupplier = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = `SELECT * FROM tb_d_supp_bank WHERE kode_supp = "${param1}"`;
    return dbEnt.query(selectSql);
};
const getItemSupp = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error('Invalid \'ent\' Value');
    }
    const selectSql = ` select * from tb_item_supp where kode_supp="${param1}" `;
    return dbEnt.query(selectSql);
};
const patchUpdateSupplier = async (body, dbEnt) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        // Delete from tb_item
        const sqlDeleteItemSupp = `DELETE FROM tb_item_supp WHERE kode_supp = ?`;
        const sqlDeleteItemSuppResult = await connection.query(sqlDeleteItemSupp, [body.kode_supp]);
        if (!sqlDeleteItemSuppResult) {
            throw new Error('Gagal menghapus detail');
        }

        // Delete from tb_rekening
        const sqlDeleteRekening = `DELETE FROM tb_d_supp_bank WHERE kode_supp = ?`;
        const deleteResultSqlQuKirim = await connection.query(sqlDeleteRekening, [body.kode_supp]);
        if (!deleteResultSqlQuKirim) {
            throw new Error('Gagal menghapus detail');
        }
        const sqlDeleteKatSupp = `DELETE FROM tb_kategori_supp WHERE kode_supp = ?`;
        const deleteResultSqlKatSupp = await connection.query(sqlDeleteKatSupp, [body.kode_supp]);
        if (!deleteResultSqlKatSupp) {
            throw new Error('Gagal menghapus detail');
        }
        // SQL Queries
        const sqlQuSupp = `UPDATE tb_m_supp SET kode_relasi = ?, no_supp = ?, aktif = ?, tgl_supp = ?, kode_akun_hutang = ?, kode_termin = ?, kode_mu = ?, tipe = ?, diskon_def = ?, kode_pajak = ?, tipe_pajak = ?, catatan = ?, userid = ?, tgl_update = ?, kode_akun_beban = ?, beban_dikirim = ?, beban_diambil = ?, plafond = ?, kode_gudang = ?, alias_nama = ?, alias_alamat = ?, alias_alamat2 = ?, singkat = ?, kelas = ?, jenis_pabrik = ?, kelas_barang = ? WHERE kode_supp = ?`;

        const sqlQuItem = `INSERT INTO tb_item_supp ( kode_supp, id_supp, kode_jenis, nama_jenis_supp, nama_item, ukuran, merk, harga, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const sqlQuRekening = `INSERT INTO tb_d_supp_bank ( kode_supp, nama_bank, no_rekening, nama_rekening, pkp, aktif, tgl_update, userid ) VALUES (?, ?, ?, ?, ?, ?, ?, ? )`;
        const sqlQuKatSupp = `INSERT INTO tb_kategori_supp ( kode_supp, k1, k2, k3, k4, k5, k6, k7, k8, k9, k10, k11, k12, k13, k14, k15, k16, k17, k18, k19, k20, jenis_pajak, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;

        // Values
        const quSuppValue = [
            body.kode_relasi,
            body.no_supp,
            body.aktif,
            body.tgl_supp,
            body.kode_akun_hutang,
            body.kode_termin,
            body.kode_mu,
            body.tipe,
            body.diskon_def,
            body.kode_pajak,
            body.tipe_pajak,
            body.catatan,
            body.userid,
            body.tgl_update,
            body.kode_akun_beban,
            body.beban_dikirim,
            body.beban_diambil,
            body.plafond,
            body.kode_gudang,
            body.alias_nama,
            body.alias_alamat,
            body.alias_alamat2,
            body.singkat,
            body.kelas,
            body.jenis_pabrik,
            body.kelas_barang,
            body.kode_supp,
        ];
        // query queries
        const sqlQuSupResult = await connection.query(sqlQuSupp, quSuppValue);

        if (!sqlQuSupResult) throw new Error('Gagal menyimpan Detail Customer');

        // Loop through 'produk' array and query corresponding query
        for (const item of body.item) {
            const sqlQuItemValue = [
                body.kode_supp,
                item.id_supp,
                item.kode_jenis,
                item.nama_jenis_supp,
                item.nama_item,
                item.ukuran,
                item.merk,
                item.harga,
                item.userid,
                item.tgl_update,
            ];
            const sqlQuItemResult = await connection.query(sqlQuItem, sqlQuItemValue);
            if (!sqlQuItemResult) throw new Error('Gagal menyimpan Produk Customer');
        }

        // Loop through 'rekening' array and query corresponding query
        for (const rekening of body.rekening) {
            const sqlQuRekeningValue = [
                body.kode_supp,
                rekening.nama_bank,
                rekening.no_rekening,
                rekening.nama_rekening,
                rekening.pkp,
                rekening.aktif,
                rekening.tgl_update,
                rekening.userid,
            ];

            const sqlQuRekeningResult = await connection.query(sqlQuRekening, sqlQuRekeningValue);
            if (!sqlQuRekeningResult) throw new Error('Gagal menyimpan Rekening Customer');
        }
        for (const kategori of body.kategori) {
            const quKatSuppValue = [
                body.kode_supp,
                kategori.k1,
                kategori.k2,
                kategori.k3,
                kategori.k4,
                kategori.k5,
                kategori.k6,
                kategori.k7,
                kategori.k8,
                kategori.k9,
                kategori.k10,
                kategori.k11,
                kategori.k12,
                kategori.k13,
                kategori.k14,
                kategori.k15,
                kategori.k16,
                kategori.k17,
                kategori.k18,
                kategori.k19,
                kategori.k20,
                kategori.jenis_pajak,
                kategori.userid,
            ];
            const sqlQuKatSupResult = await connection.query(sqlQuKatSupp, quKatSuppValue);
            if (!sqlQuKatSupResult) throw new Error('Gagal menyimpan Detail Customer');
        }
        // Commit transaction if all queries are successful
        await connection.commit();
        return sqlQuSupResult;
    } catch (error) {
        // Rollback transaction if any query fails
        if (connection) await connection.rollback();
        throw error;
    } finally {
        // Always release connection after transaction is complete
        if (connection) connection.release();
    }
};

module.exports = {
    getListSupplier,
    postSimpanSupplier,
    getListJenisVendor,
    getAkuHutangSupplier,
    generateNoSupplier,
    getDetailSupplier,
    getRekeningSupplier,
    getKategoriSupplier,
    getItemSupp,
    patchUpdateSupplier,
};
