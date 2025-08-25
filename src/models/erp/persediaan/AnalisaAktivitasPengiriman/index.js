const { initializeBranchConnections } = require("../../../../config/orm");

const ListAnalisaAktivitasPengiriman = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql = `SELECT 
        d.qty_std,
        CASE 
            WHEN i.grp='CAT' OR i.grp='KAYU' THEN                
                    CAST(d.qty_std*IF(IFNULL(i.liter,1)=0,1,IFNULL(i.liter,1)) 
                    AS DECIMAL(18,4))                
            WHEN i.grp='ASBES' THEN 
                    CAST(d.qty_std*IF(IFNULL(i.berat,1)=0,1,IFNULL(i.berat,1)) 
                    AS DECIMAL(18,4))     
            ELSE d.qty_std
        END AS qu, 
        CAST(d.qty_std*udf_berat_item(d.kode_item,0) AS DECIMAL(18,4)) AS kg,    
        d.jumlah_mu, c.no_cust, r.nama_relasi, r.kota, a.lokasi wilayah, 
        m.no_sj no_sj,DATE_FORMAT(m.tgl_trxsj,'%d-%m-%Y') tgl_sj, 
        i.no_item, i.nama_item, 
        TRIM(i.grp) kategori, TRIM(i.kustom10) kelompok, TRIM(i.kustom4) merek,
        TRIM(i.kustom9) pilihan1, 
        TRIM(i.kustom8) pilihan2, 
        TRIM(i.kustom7) pilihan3, 
        TRIM(i.kustom6) pilihan4, 
        TRIM(i.kustom5) pilihan5, 
        DAY(m.tgl_trxsj) tanggal,
        MONTH(m.tgl_trxsj) bulan,
        YEAR(m.tgl_trxsj) tahun,
        CASE  
            WHEN MONTH(m.tgl_trxsj) IN(1,2,3,4,5,6) THEN 'Semester 1'
            WHEN MONTH(m.tgl_trxsj) IN(7,8,9,10,11,12) THEN 'Semester 2'
        END AS semester,   
        CASE  
            WHEN MONTH(m.tgl_trxsj) IN(1,2,3) THEN 'Kuartal 1'
            WHEN MONTH(m.tgl_trxsj) IN(4,5,6) THEN 'Kuartal 2'
            WHEN MONTH(m.tgl_trxsj) IN(7,8,9) THEN 'Kuartal 3'
            WHEN MONTH(m.tgl_trxsj) IN(10,11,12) THEN 'Kuartal 4'
        END AS kuartal,
        m.via,pengemudi,k.nopol,g.nama_gudang  
        FROM tb_d_sj d
        LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
        LEFT JOIN tb_m_so so ON so.kode_so=d.kode_so
        LEFT JOIN tb_m_fj sf ON sf.kode_fj=d.kode_so
        LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
        LEFT JOIN tb_m_area a ON a.kode_area=c.kode_area
        LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
        LEFT JOIN tb_m_kendaraan k ON TRIM(k.nopol)= TRIM(m.nopol)
        LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang 
        WHERE (i.tipe="Persediaan") `;
    let conditions = [];
    if (params.param3) {
        conditions.push(`(m.pengemudi like "%${params.param3}%")`);
    }
    if (params.param4) {
        conditions.push(`(m.nopol like "%${params.param4}%")`);
    }
    if (params.param5 !== 'all') {
        conditions.push(`(g.nama_gudang like "%${params.param5}%")`);
    }
    if (params.param6 !== 'all') {
        conditions.push(`(i.grp like "%${params.param6}%")`);
    }
    if (params.param7 !== 'all') {
        conditions.push(`(i.kustom10 like "%${params.param7}%")`);
    }
    if (params.param8 !== 'all') {
        conditions.push(`(i.kustom4 like "%${params.param8}%")`);
    }
    if (params.param9) {
        conditions.push(`(i.no_item IN (${params.param9.split(',').map(item => `"${item}"`).join(',')}))`);
    }
    if (params.param10) {
        conditions.push(`(i.nama_item IN (${params.param10.split(',').map(item => `"${item}"`).join(',')}))`);
    }
    if (conditions.length > 0) {
        selectSql += ` AND ` + conditions.join(' AND ');
    }
    selectSql += ` AND (m.tgl_trxsj between "${params.param1}" and "${params.param2} 23:59:59") and (m.fob="Dikirim") and (TRIM(IFNULL(m.nopol,""))<>"") and (k.nopol IS NOT NULL) AND (k.armada_kirim="Y")`;
    return dbEnt.query(selectSql);
}

module.exports = {
    ListAnalisaAktivitasPengiriman,
};