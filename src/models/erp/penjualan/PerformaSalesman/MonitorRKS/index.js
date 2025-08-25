const { initializeBranchConnections } = require("../../../../../config/orm");

const quBuatRKS = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql = `
        # Daftar toko yang tidak masuk RKS
        SELECT m.kode_cust,m.no_cust,r.nama_relasi,s.nama_sales,m.kelas,
        CAST((SELECT MAX(s.tgl_so) FROM tb_m_so s WHERE s.kode_cust=m.kode_cust) AS DATETIME) AS tgl_so 
        FROM tb_m_cust m
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
        LEFT JOIN
        (SELECT kode_cust FROM tb_dsp_rks dr
        LEFT JOIN tb_msp_rks mr ON mr.kode_rks=dr.kode_rks
        WHERE (mr.tahun='${params.param1}') AND (mr.bulan='${params.param2}') AND (dr.tanggal BETWEEN '${params.param3}' AND '${params.param4} 23:59:59')
        ) d ON d.kode_cust=m.kode_cust
        WHERE (m.rks="Y")
        AND (d.kode_cust IS NULL)
        AND NOT(
            (m.kelas="H") OR
            ((m.kelas="G") AND
            (IF(m.tipe="Cabang", udf_saldogl(m.kode_akun_piutang,CURDATE()),
                    udf_saldobalancesubledger(m.kode_akun_piutang,m.kode_cust,CURDATE()) 
                )<=0))
            );`;

    return await dbEnt.query(selectSql);
}
const quHKS = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql = `
        # Daftar RKS yang tidak dikunjungi
        SELECT dr.tanggal,m.no_cust,r.nama_relasi,s.nama_sales,dr.ket1
        FROM tb_dsp_rks dr
        LEFT JOIN tb_msp_rks mr ON mr.kode_rks=dr.kode_rks
        LEFT JOIN tb_m_cust m ON m.kode_cust=dr.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
        WHERE (mr.tahun='${params.param1}') AND (mr.bulan='${params.param2}') AND (dr.tanggal BETWEEN '${params.param3}' AND '${params.param4} 23:59:59')
        AND (dr.rencana='Y') AND (dr.kunjung<>'Y') 
        ;`;

    return await dbEnt.query(selectSql);
}

const quEdit = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql = `
            SELECT a.kode_audit,a.userid,r.nama_relasi,s.nama_sales,CAST('Y' AS CHAR(1)) AS tampil 
            FROM tb_audit a
            LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_dokumen
            LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
            LEFT JOIN tb_m_sales s ON s.kode_sales=c.kode_sales
            WHERE (diskripsi LIKE "Update RKS Setting:%")
            #AND (dokumen="CST")
            ;`;

    return await dbEnt.query(selectSql);
}

const quEditTampilChange = async (body, dbEnt, t) => {
   const quEditTampil = `update tb_audit set dokumen=? where kode_audit=?`;
   const values = [
       (body.tampil === "Y") ? `CST` : 'CS',
       body.kode_audit
    ];

    await dbEnt.query(quEditTampil, {
        replacements: values,
        transaction: t,
    });
    
}

module.exports = {
    quBuatRKS,
    quHKS,
    quEdit,
    quEditTampilChange,
}