const { initializeBranchConnections } = require("../../../../config/orm");
const { getSp_GenerateUcode, jurnalOtomatis } = require("../../global");

const ListMPP = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT 
        a.*,
        b.no_ttb, c.no_cust, r.nama_relasi AS nama_cust
        FROM 
        tb_m_mk a
        LEFT JOIN tb_m_ttb b ON (b.kode_ttb=a.kode_ttb)
        LEFT JOIN tb_m_cust c ON (c.kode_cust=a.kode_cust)
        LEFT JOIN tb_m_relasi r ON (r.kode_relasi=c.kode_relasi)
        WHERE LEFT(a.kode_mk,2)="MP" `;
    let conditions = [];
    if (params.param1 !== 'all') {
        conditions.push(`a.no_MK like '${params.param1}%'`);
    }
    if (params.param2 !== 'all') {
        conditions.push(`a.tgl_MK between '${params.param2}' and '${params.param3} 23:59:59'`);
    }
    if (params.param4 !== 'all') {
        conditions.push(`a.no_reff like '${params.param4}%'`);
    }
    if (params.param5 !== 'all') {
        conditions.push(`no_cust like '${params.param5}%'`);
    }
    if (params.param6 !== 'all') {
        conditions.push(`nama_relasi like '${params.param6}%'`);
    }
    if (conditions.length > 0) {
        selectSql += " AND " + conditions.join(" AND ");
        
    }
    return dbEnt.query(selectSql);
};

const CustomerMPP = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT 
        IF(a.kelas = 'N','NOO',IF(a.kelas = 'G','BlackList-G',
        IF(a.kelas = 'M','Batal NOO',
        IF(a.kelas = 'L','Tidak Digarap',
        IF(a.aktif = 'Y','Aktif','Non Aktif'))))) AS status_warna,
            a.kode_cust,
            a.kode_relasi,  
            a.kode_mu,
            a.no_cust,
            a.kode_termin,
            a.harga_def,
            a.diskon_def,
            a.kode_pajak,
        CAST( 
        CONCAT(
        TRIM(IFNULL(a.alamat_kirim1,'')),
        IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
        TRIM(IFNULL(a.alamat_kirim2,'')),
        IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
        IF(IFNULL(a.kecamatan_kirim,'')='','',CONCAT('KEC.',TRIM(IFNULL(a.kecamatan_kirim,'')))), 
        IF(IFNULL(a.kelurahan_kirim,'')='','',CONCAT(IF(IFNULL(a.kecamatan_kirim,'')='','',' '),'KEL.',TRIM(IFNULL(a.kelurahan_kirim,'')))),
        IF(IFNULL(a.kecamatan_kirim,'')='' AND IFNULL(a.kelurahan_kirim,'')='','',CHAR(13)), 
        IF(IFNULL(a.kota_kirim,'')='','',TRIM(IFNULL(a.kota_kirim,''))), 
        IF(IFNULL(a.propinsi_kirim,'')='','',CONCAT(IF(IFNULL(a.kota_kirim,'')='','',', '),TRIM(IFNULL(a.propinsi_kirim,'')))), 
        IF(IFNULL(a.negara_kirim,'')='','',CONCAT(IF(IFNULL(a.propinsi_kirim,'')='','',', '),TRIM(IFNULL(a.negara_kirim,'')))),
        IF(IFNULL(a.kodepos_kirim,'')='' OR IFNULL(a.kodepos_kirim,'')='-','',CONCAT(CHAR(13),'KODEPOS ',TRIM(IFNULL(a.kodepos_kirim,''))))
        ) AS BINARY) AS alamat_kirim1,
            a.catatan,
            a.aktif,
            a.tipe, a.kelas,
            a.kode_akun_piutang,
            ak.nama_akun nama_akun_piutang,
            ak.no_akun no_akun_piutang,
            CONCAT(no_cust, '-', nama_relasi) AS subledger,
            b.nama_relasi,
            b.alamat,
            c.nama_termin,
            c.hari,
            c.persen,
            c.tempo,
            c.cod,
            d.kurs,
            d.kurs_pajak,
            e.nilai AS nilai_pajak,
            f.kode_sales,f.no_sales,f.nama_sales, f.hp2 AS wa_sales,
            a.tipe,a.kode_akun_beban,a.beban_dikirim,a.beban_diambil,
            s.kode_sales AS kode_salesman,s.no_sales AS no_salesman,s.nama_sales AS nama_salesman, s.hp2 AS wa_salesman,
            a.tgl_sales,a.kode_sales_lama, t.nama_sales AS nama_sales_lama
        FROM tb_m_cust a
            LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
            LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
            LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
            LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
            LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
            LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
            LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
            LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
            LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang

        WHERE a.kode_cust IN (SELECT DISTINCT kode_cust FROM tb_m_fj WHERE STATUS <> "Tertutup")`;

    return dbEnt.query(selectSql);
}

const FakturMPP = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT DISTINCT c.kode_fj kode, c.no_fj NO, c.tgl_fj tgl, c.kena_pajak kena_pajak ,c.kode_sales kode_sales  FROM tb_d_fj b LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj) WHERE (c.kode_cust = :kode_cust ) AND (c.status <> "Tertutup") ;`;
    return dbEnt.query(selectSql, {
        replacements: { kode_cust: params.param1 },
    });
}

const BarangMPP = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT
            b.*,
            IFNULL(b.qty_std,0) qty_fj,
            IFNULL(b.pajak_mu,0) pajak_fj,
            CONVERT(
                IFNULL((IFNULL(d.diskon_dok_mu,0)*
                (IFNULL(b.jumlah_mu,0)/IFNULL(d.total_mu,0))),0)
            ,DECIMAL(8,4)) disc_per_item, 
            d.no_fj,  
            e.no_item 
            FROM 
            tb_d_fj b
            LEFT JOIN tb_m_fj d ON (d.kode_fj=b.kode_fj)
            LEFT JOIN tb_m_item e ON e.kode_item= b.kode_item
            WHERE d.kode_cust  = :kode_cust 
            AND b.kode_fj  = :kode_fj
            AND d.status <> "Tertutup"`;
    return dbEnt.query(selectSql, {
        replacements: { kode_cust: params.param1, kode_fj: params.param2 },
    });
}

const SimpanMPP = async (body, dbEnt, t) => {
    const { entitas, isNew, detail, jurnal } = body;
    try {
        let kodeMK;
        if (isNew) {
            const [getKodeMK] = await getSp_GenerateUcode(entitas, 'MP');
            kodeMK = getKodeMK[0]['@pUcode'];
        } else {
            kodeMK = body.kode_mk;
        }
        const quSaveMaster = `INSERT INTO tb_m_mk (kode_mk, no_mk, tgl_mk, no_reff, kode_sales, kode_cust, kode_ttb, kode_fj, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, netto_rp, kode_akun_diskon_dok, keterangan, status, userid, tgl_update)
                VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
        const quUpdateMaster = `UPDATE tb_m_mk SET no_mk = ?, tgl_mk = ?, no_reff = ?, kode_sales = ?, kode_cust = ?, kode_ttb = ?, kode_fj = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, kena_pajak = ?, diskon_dok = ?, total_mu = ?, diskon_dok_mu = ?, total_diskon_mu = ?, total_pajak_mu = ?, netto_mu = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, total_pajak_rp = ?, netto_rp = ?, kode_akun_diskon_dok = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?
                WHERE kode_mk = ?`;

        if (isNew) {
            const masterValues = [
                kodeMK,
                body.no_mk,
                body.tgl_mk,
                body.no_reff,
                body.kode_sales,
                body.kode_cust,
                body.kode_ttb,
                body.kode_fj,
                body.kode_mu,
                body.kurs,
                body.kurs_pajak,
                body.kena_pajak,
                body.diskon_dok,
                body.total_mu,
                body.diskon_dok_mu,
                body.total_diskon_mu,
                body.total_pajak_mu,
                body.netto_mu,
                body.total_rp,
                body.diskon_dok_rp,
                body.total_diskon_rp,
                body.total_pajak_rp,
                body.netto_rp,
                body.kode_akun_diskon_dok,
                body.keterangan,
                body.status,
                body.userid,
                body.tgl_update
            ];
            
            await dbEnt.query(quSaveMaster, {
                replacements: masterValues,
                transaction: t,
            });
        } else {
            const masterValues = [
                body.no_mk,
                body.tgl_mk,
                body.no_reff,
                body.kode_sales,
                body.kode_cust,
                body.kode_ttb,
                body.kode_fj,
                body.kode_mu,
                body.kurs,
                body.kurs_pajak,
                body.kena_pajak,
                body.diskon_dok,
                body.total_mu,
                body.diskon_dok_mu,
                body.total_diskon_mu,
                body.total_pajak_mu,
                body.netto_mu,
                body.total_rp,
                body.diskon_dok_rp,
                body.total_diskon_rp,
                body.total_pajak_rp,
                body.netto_rp,
                body.kode_akun_diskon_dok,
                body.keterangan,
                body.status,
                body.userid,
                body.tgl_update,
                kodeMK
            ];

            await dbEnt.query(quUpdateMaster, {
                replacements: masterValues,
                transaction: t,
            });
        }
        const quDeleteDetail = `DELETE FROM tb_d_mk WHERE kode_mk = :kode_mk`;
        const deleteDetail = await dbEnt.query(quDeleteDetail, {
            replacements: { kode_mk: kodeMK },
            transaction: t,
        })

        await Promise.all(deleteDetail);

        if (detail && detail.length > 0) {
            const detailValues = detail.map(data => {
                return {
                    ...data,
                    kode_mk: kodeMK
                }
            })
            const detailField = Object.keys(detailValues[0]);
            const detailPlaceholder = detailValues.map(() => `(${detailField.map(() => '?').join(', ')})`).join(', ');

            const quSaveDetail = `INSERT INTO tb_d_mk (${detailField.join(', ')}) VALUES ${detailPlaceholder}`;
            const values = detailValues.flatMap(item => Object.values(item));
            await dbEnt.query(quSaveDetail, {
                replacements: values,
                transaction: t,
            });
        }

        const quDeleteJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = :kode_dokumen`;
        const deleteJurnal = await dbEnt.query(quDeleteJurnal, {
            replacements: { kode_dokumen: kodeMK },
            transaction: t,
        })

        await Promise.all(deleteJurnal);
        if (jurnal && jurnal.length > 0) {
            const jurnalValues = jurnal.map(data => {
                return {
                    ...data,
                    kode_dokumen: kodeMK
                }
            })
            const jurnalField = Object.keys(jurnalValues[0]);
            const jurnalPlaceholder = jurnalValues.map(() => `(${jurnalField.map(() => '?').join(', ')})`).join(', ');

            const quSaveJurnal = `INSERT INTO tb_d_jurnal (${jurnalField.join(', ')}) VALUES ${jurnalPlaceholder}`;
            const jurnalFinalValues = jurnalValues.flatMap(item => Object.values(item));
            await dbEnt.query(quSaveJurnal, {
                replacements: jurnalFinalValues,
                transaction: t,
            });
        }
        return kodeMK;
    } catch (error) {
        console.error('Error saving data', error);
        throw new Error(`Error saving data: ${error.original ?? error}`);    
    }
}

const HapusMPP = async (body, dbEnt, t) => {
    const kodeMK = body.kode_mk;
    try {
        const quDeleteJurnal = `delete from tb_d_jurnal where kode_dokumen=:kode_mk`;
        const quDeleteDetail = `delete from tb_d_mk where kode_mk=:kode_mk`;
        const quDeleteMaster = `DELETE FROM tb_m_mk WHERE kode_mk = :kode_mk`;

        await dbEnt.query(quDeleteJurnal, {
            replacements: { kode_mk: kodeMK },
            transaction: t,
        })

        await dbEnt.query(quDeleteDetail, {
            replacements: { kode_mk: kodeMK },
            transaction: t,
        })
        await dbEnt.query(quDeleteMaster, {
            replacements: { kode_mk: kodeMK },
            transaction: t,
        });
    } catch (error) {
        console.error('Error deleting data', error);
        throw new Error(`Error deleting data: ${error.original ?? error}`);    
    }
}

module.exports = { 
    ListMPP,
    CustomerMPP,
    FakturMPP,
    BarangMPP,
    SimpanMPP,
    HapusMPP
};