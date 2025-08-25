const { now } = require("moment");
const { initializeBranchConnections } = require("../../../../config/orm");
const { getSp_GenerateUcode } = require("../../global");

const ListMasterSalesman = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT 
        COALESCE(customer_count, 0) AS customer_count, 
        COALESCE(faktur_aktual, 0) AS faktur_aktual, 
        COALESCE(faktur_limpahan, 0) AS faktur_limpahan, 
        s.*, 
        IF(m.kode_sales IS NOT NULL,CONCAT('[', m.no_sales, ']  ',m.nama_sales),NULL) AS telesales,
        IF(n.kode_sales IS NOT NULL,CONCAT('[', n.no_sales, ']  ',n.nama_sales), NULL) AS supervisor,
        sl.nama_sales AS nama_sales_lama
        FROM tb_m_sales s
        LEFT JOIN tb_m_sales sl ON sl.kode_sales=s.kode_sales_lama
        LEFT JOIN tb_m_sales m ON m.jabatan='Telesales' 
        AND m.kode_sales IN (SELECT a.kode_sales FROM tb_m_sales a
                            LEFT JOIN tb_d_sales b ON b.kode_sales=a.kode_sales
                            WHERE a.jabatan='Telesales' AND b.kode_salesman=s.kode_sales)
        LEFT OUTER JOIN tb_m_sales n ON n.jabatan='Sales Supervisor'
        AND n.kode_sales IN (SELECT a.kode_sales FROM tb_m_sales a
                            LEFT JOIN tb_d_sales b ON b.kode_sales=a.kode_sales
                            WHERE a.jabatan='Sales Supervisor' AND b.kode_salesman=s.kode_sales AND a.aktif = 'Y')
                            
        LEFT JOIN (
            SELECT fj.kode_penjual, COUNT(*) AS faktur_aktual
            FROM tb_m_fj fj
            WHERE IFNULL(fj.netto_mu,0)-IFNULL(fj.uang_Muka_mu,0)-IFNULL(fj.memo_mu,0) <> IFNULL(fj.lunas_mu,0)
            AND fj.kode_penjual = fj.kode_sales
            GROUP BY 1
        ) sales_aktual ON sales_aktual.kode_penjual = s.kode_sales   

        LEFT JOIN (
            SELECT fj.kode_sales, COUNT(*) AS faktur_limpahan
            FROM tb_m_fj fj
            WHERE IFNULL(fj.netto_mu,0)-IFNULL(fj.uang_Muka_mu,0)-IFNULL(fj.memo_mu,0) <> IFNULL(fj.lunas_mu,0)
            AND fj.kode_sales <> fj.kode_penjual
            GROUP BY 1
        ) sales_limpahan ON sales_limpahan.kode_sales = s.kode_sales  
                            
        LEFT JOIN (
            SELECT c.kode_sales, COUNT(*) AS customer_count
            FROM tb_m_cust c
            GROUP BY 1
        ) sales_customer ON sales_customer.kode_sales = s.kode_sales`;
    let conditions = [];
    if(params.param1 !== 'all') {
        conditions.push(`s.nama_sales like '${params.param1}%'`);
    }
    if(params.param2 !== 'all') {
        conditions.push(`s.jabatan like '${params.param2}%'`);
    }
    if(params.param3 !== 'all') {
        conditions.push(`s.aktif like '${params.param3}'`);
    }
    if(params.param4 !== 'all') {
        conditions.push(`s.komisi like '${params.param4}'`);
    }
    if(params.param5 !== 'all') {
        conditions.push(`s.opname like '${params.param5}'`);
    }
    if(params.param6 !== 'all') {
        conditions.push(`s.internal like '${params.param6}'`);
    }
    if(params.param7 !== 'all') {
        conditions.push(`s.hitungkpi like '${params.param7}'`);
    }
    if(conditions.length > 0) {
        selectSql += ' WHERE ' + conditions.join(' AND ');
    }
    return dbEnt.query(selectSql);
}

const ListAchievmentSalesman = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let selectSql = `SELECT kode_sales,no_sales,nama_sales,aktif, nama_om, nama_spv,
        CONCAT("[", no_sales, "]  ", nama_sales) AS salesman, hp2 AS wa_sales
        FROM tb_m_sales
        WHERE
        aktif="Y"
        AND (jabatan="Salesman" OR jabatan="Sales Counter" OR jabatan="Sales Proyek")`;
    return dbEnt.query(selectSql);
}

const quSales = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const query = `select a.*, b.nama_sales as nama_sales_lama, if(ifnull(a.kode_sales_lama,'')='','Y','N') as isbaru from tb_m_sales a left join tb_m_sales b on b.kode_sales=a.kode_sales_lama where a.kode_sales=?`
    return dbEnt.query(query, {
        replacements: [params.param1]
    });
}

const quSal = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const query =  `SELECT a.* FROM (
                    SELECT s.*,
                        CONCAT('[', b.no_sales, ']  ',b.nama_sales) AS nama, 
                        c.tgl_inout AS tgl_inout, c.status, c.tipe
                    FROM tb_d_sales s
                        LEFT OUTER JOIN tb_m_sales b ON b.kode_sales=s.kode_salesman
                        LEFT JOIN (
                        SELECT a.* 
                            FROM (  
                                SELECT a.*, b.nama_sales FROM tb_d_sales_spv a 
                                    LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
                                WHERE b.jabatan = 'Sales Supervisor'
                        ) a
                                LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_salesman
                        WHERE a.tipe = 'IN' 
                            AND a.status <> 'N' 
                            AND a.kode_sales = :kode_sales
                            AND a.tgl_inout IN (SELECT MAX(a.tgl_inout) AS tgl_inout
                                        FROM tb_d_sales_spv a 
                                        WHERE a.tipe = 'IN' 
                                            AND a.status <> 'N' 
                                            AND a.kode_sales=:kode_sales
                                        GROUP BY a.kode_salesman
                                    ) 
                            AND a.kode_inout IN ( SELECT MAX(a.kode_inout) AS kode_inout
                                        FROM tb_d_sales_spv a 
                                        WHERE a.tipe = 'IN' 
                                            AND a.status <> 'N' 
                                            AND a.kode_sales=:kode_sales
                                        GROUP BY a.kode_salesman
                                    )
                        -- GROUP BY a.kode_salesman
                    ) c ON c.kode_salesman = s.kode_salesman AND c.tipe = "IN" 
                    WHERE s.kode_sales=:kode_sales
                    )a;`
    return dbEnt.query(query, {
        replacements: {
            kode_sales: params.param1
        }
    });
}

const quHistory = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const query = `select s.*,
            concat('[', b.no_sales, ']  ',b.nama_sales) as nama 
            from tb_d_sales_spv s
            left outer join tb_m_sales b on b.kode_sales=s.kode_salesman
            where s.kode_sales=:kode_sales`;
    return dbEnt.query(query, {
        replacements: {
            kode_sales: params.param1
        }
    });
}

const UpdateBankKry = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const query = `UPDATE tb_m_kry SET
            bank_account=:bank_account,
            bank_code=:bank_code,
            account_name=:account_name
            WHERE
            aktif="Y" and kode_hrm=:kode_hrm`;
    return dbEnt.query(query, {
        replacements: {
            bank_account: params.bank_account,
            bank_code: params.bank_code,
            account_name: params.account_name,
            kode_hrm: params.kode_hrm
        }
    });
}

const quRealSalesman = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setTahun = `SET @tahun=YEAR(NOW())`;
    const setBulan = `SET @bulan=MONTH(NOW());`;
    const setKodeSales = `SET @kodesales=:kode_sales;`;
    const setRetur = `SET @retur="Y";`;
    const setAkhir = `SET @akhir = ADDDATE(STR_TO_DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'00'),'-',LPAD(1,2,'00')), '%Y-%m-%d'), INTERVAL -1 DAY);`;
    const setAwal = `SET @awal = ADDDATE(ADDDATE(@akhir, INTERVAL 1 DAY), INTERVAL -3 MONTH);`;
    const query = ` # Realisasi Penjualan ==================================================
        SELECT CEIL(SUM(nilai)/COALESCE(SUM(nilai>0),0)) AS target
        FROM (
        SELECT 
        YEAR(m.tgl_fj) AS tahun,MONTH(m.tgl_fj) AS bulan,
        CEIL(SUM(IFNULL(d.qty_std,0))) AS qty,
        CEIL(SUM(IFNULL(d.qty_std,0)*udf_berat_item(d.kode_item,0))) AS nilai
        #CEIL(SUM(IFNULL(d.jumlah_mu,0))) AS nilai
        #CEIL(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1))) AS nilai  
        FROM tb_d_fj d 
        LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
        LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
        LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
        WHERE m.tgl_fj BETWEEN @awal AND @akhir
        AND m.kode_sales=@kodesales
        AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
        GROUP BY YEAR(m.tgl_fj),MONTH(m.tgl_fj)
        UNION ALL
        SELECT 
        YEAR(m.tgl_mk) AS tahun,MONTH(m.tgl_mk) AS bulan,
        CEIL(SUM(IFNULL(d.qty_std,0)))*-1 AS qty,
        CEIL(SUM(IFNULL(d.qty_std,0)*udf_berat_item(d.kode_item,0)))*-1 AS nilai
        #CEIL(SUM(IFNULL(d.jumlah_mu,0))) AS nilai
        #CEIL(SUM(IF(d.include="I",IFNULL(d.dpp_mu,0),IFNULL(d.jumlah_mu,0))*IFNULL(d.kurs,1))) AS nilai    
        FROM tb_d_mk d 
        LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk 
        LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
        LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
        WHERE m.tgl_mk BETWEEN @awal AND @akhir
        AND m.kode_sales=@kodesales
        AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
        AND (@retur="Y")
        GROUP BY YEAR(m.tgl_mk),MONTH(m.tgl_mk)
        ) a;`;
    await dbEnt.query(setTahun)
    await dbEnt.query(setBulan)
    await dbEnt.query(setKodeSales, { replacements: { kode_sales: params.param1 } })
    await dbEnt.query(setRetur)
    await dbEnt.query(setAkhir)
    await dbEnt.query(setAwal)
    return await dbEnt.query(query, {
        replacements: {
            kode_sales: params.param1
        }
    });
}

const SimpanSalesman = async (body, dbEnt, t) => {
    try {
        const [result] = await getSp_GenerateUcode(body.entitas, 'SL');
        const kodeSL = result[0]['@pUcode'];
        const quSaveUserSales = `INSERT INTO tb_users_sales SELECT DISTINCT kode_user,"${kodeSL}" AS kode_sales FROM tb_users_sales`;
        const quSaveSal = `INSERT INTO tb_d_sales (kode_sales, kode_salesman) VALUES (:kode_sales, :kode_salesman)`;
        const quSaveHistory = `INSERT INTO tb_d_sales_spv (kode_sales, kode_salesman,tipe,tgl_inout,user_id,tgl_update,status) VALUES (:kode_sales, :kode_salesman, :tipe, :tgl_inout, :user_id, :tgl_update,:status)`;
        const quDelSal = `DELETE FROM tb_d_sales WHERE kode_sales = :Old_kode_sales`;
        const quDelSales = `delete from tb_d_sales where kode_salesman=:kode_salesman`;
        const quDelHistory = `DELETE FROM tb_d_sales_spv WHERE kode_sales = :Old_kode_sales`;
        const quUpdateSpv = `update tb_d_sales_spv set tipe="OUT",
                  tgl_inout=?,
                  status="N",
                  user_id=?,
                  tgl_update=?
                  where kode_salesman=? and tipe="IN"`;
        const quUpdateKry = `update tb_m_kry  set kode_sales= :kode_sales where kode_kry=:kode_kry `
        const query = `INSERT INTO tb_m_sales (kode_sales, no_sales, nama_sales, jabatan, alamat, alamat2, kota, propinsi, kode_pos, negara, telp, telp2, hp, hp2, fax, email, ktp, sim, aktif, catatan, plafond_jual, userid, tgl_update, komisi, opname, kode_kry, nip, internal, target_jual, nama_om, nama_spv, tgl_efektif, tgl_in, tgl_out, bank_account, bank_code, account_name, hitungkpi, id_tele, kode_sales_lama, tgl_non_aktif, mutasi, jenis_mutasi, tgl_mutasi, user_mutasi)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                        
        await dbEnt.query(quSaveUserSales, { transaction: t });
        
        const values = [
            kodeSL,
            body.no_sales,
            body.nama_sales,
            body.jabatan,
            body.alamat,
            body.alamat2,
            body.kota,
            body.propinsi,
            body.kode_pos,
            body.negara,
            body.telp,
            body.telp2,
            body.hp,
            body.hp2,
            body.fax,
            body.email,
            body.ktp,
            body.sim,
            body.aktif,
            body.catatan,
            body.plafond_jual,
            body.userid,
            body.tgl_update,
            body.komisi,
            body.opname,
            body.kode_kry,
            body.nip,
            body.internal,
            body.target_jual,
            body.nama_om,
            body.nama_spv,
            body.tgl_efektif,
            body.tgl_in,
            body.tgl_out,
            body.bank_account,
            body.bank_code,
            body.account_name,
            body.hitungkpi,
            body.id_tele,
            body.kode_sales_lama,
            body.tgl_non_aktif,
            body.mutasi,
            body.jenis_mutasi,
            body.tgl_mutasi,
            body.user_mutasi
        ]
        const mainQuery = await dbEnt.query(query, {
            replacements: values,
            transaction: t
        });
        await Promise.all(mainQuery);
        if (body.jabatan === 'Sales Supervisor' || body.jabatan === 'Telesales') {
            await dbEnt.query(quDelSales, {
                replacements: {
                    kode_salesman: kodeSL
                },
                transaction: t
            })

            if (body.jabatan === 'Sales Supervisor') {
                await dbEnt.query(quUpdateSpv, {
                    replacements: [
                        body.tgl_inout,
                        body.userid,
                        body.tgl_update,
                        kodeSL
                    ],
                    transaction: t
                })

                //delete old salesman
                await dbEnt.query(quDelSal, {
                    replacements: {
                        Old_kode_sales: kodeSL
                    }
                })

                //save salesman
                for ( salesman of body.salesman) {

                    await dbEnt.query(quSaveSal, {
                        replacements: {
                            kode_sales: kodeSL,
                            kode_salesman: salesman.kode_salesman
                        },
                        transaction: t
                    })
                }

                //delete old history
                await dbEnt.query(quDelHistory, {
                    replacements: {
                        Old_kode_sales: kodeSL
                    }
                })

                //save in out salesman to history
                for ( salesman of body.histori_salesman) {
                    
                    await dbEnt.query(quSaveHistory, {
                        replacements: {
                            kode_sales: kodeSL,
                            kode_salesman: salesman.kode_salesman,
                            tipe: salesman.tipe,
                            tgl_inout: salesman.tgl_inout,
                            user_id: salesman.user_id,
                            tgl_update: salesman.tgl_update,
                            status: salesman.status
                        },
                        transaction: t
                    })
                }
            }

        }
        await dbEnt.query(quUpdateKry, {
            replacements: {
                kode_sales: kodeSL,
                kode_kry: body.kode_kry
            },
            transaction: t
        })

        return { kode_sales: kodeSL };
    } catch (error) {
        console.error('Error saving data', error);
        throw new Error(`Error saving data: ${error.original ?? error}`);

    }
}
const EditSalesman = async (body, dbEnt, t) => {
    try {
        const kodeSL = body.kode_sales;
        
        const quSaveSal = `INSERT INTO tb_d_sales (kode_sales, kode_salesman) VALUES (:kode_sales, :kode_salesman)`;
        const quSaveHistory = `INSERT INTO tb_d_sales_spv (kode_sales, kode_salesman,tipe,tgl_inout,user_id,tgl_update,status) VALUES (:kode_sales, :kode_salesman, :tipe, :tgl_inout, :user_id, :tgl_update,:status)`;
        const quDelSal = `DELETE FROM tb_d_sales WHERE kode_sales = :Old_kode_sales`;
        const quDelSales = `delete from tb_d_sales where kode_salesman=:kode_salesman`;
        const quDelHistory = `DELETE FROM tb_d_sales_spv WHERE kode_sales = :Old_kode_sales`;
        const quUpdateSpv = `update tb_d_sales_spv set tipe="OUT",
                  tgl_inout=?,
                  status="N",
                  user_id=?,
                  tgl_update=?
                  where kode_salesman=? and tipe="IN"`;
        const quUpdateKry = `update tb_m_kry  set kode_sales= :kode_sales where kode_kry=:kode_kry `
        
        const query = `UPDATE tb_m_sales SET no_sales = ?, nama_sales = ?, jabatan = ?, alamat = ?, alamat2 = ?, kota = ?, propinsi = ?, kode_pos = ?, negara = ?, telp = ?, telp2 = ?, hp = ?, hp2 = ?, fax = ?, email = ?, ktp = ?, sim = ?, aktif = ?, catatan = ?, plafond_jual = ?, userid = ?, tgl_update = ?, komisi = ?, opname = ?, kode_kry = ?, nip = ?, internal = ?, target_jual = ?, nama_om = ?, nama_spv = ?, tgl_efektif = ?, tgl_in = ?, tgl_out = ?, bank_account = ?, bank_code = ?, account_name = ?, hitungkpi = ?, id_tele = ?, kode_sales_lama = ?, tgl_non_aktif = ?, mutasi = ?, jenis_mutasi = ?, tgl_mutasi = ?, user_mutasi = ?
                        WHERE  kode_sales = ?`;
                        
        
        const values = [
            body.no_sales,
            body.nama_sales,
            body.jabatan,
            body.alamat,
            body.alamat2,
            body.kota,
            body.propinsi,
            body.kode_pos,
            body.negara,
            body.telp,
            body.telp2,
            body.hp,
            body.hp2,
            body.fax,
            body.email,
            body.ktp,
            body.sim,
            body.aktif,
            body.catatan,
            body.plafond_jual,
            body.userid,
            body.tgl_update,
            body.komisi,
            body.opname,
            body.kode_kry,
            body.nip,
            body.internal,
            body.target_jual,
            body.nama_om,
            body.nama_spv,
            body.tgl_efektif,
            body.tgl_in,
            body.tgl_out,
            body.bank_account,
            body.bank_code,
            body.account_name,
            body.hitungkpi,
            body.id_tele,
            body.kode_sales_lama,
            body.tgl_non_aktif,
            body.mutasi,
            body.jenis_mutasi,
            body.tgl_mutasi,
            body.user_mutasi,
            kodeSL
        ]
        const mainQuery = await dbEnt.query(query, {
            replacements: values,
            transaction: t
        });
        await Promise.all(mainQuery);
        if (body.jabatan === 'Sales Supervisor' || body.jabatan === 'Telesales') {
            await dbEnt.query(quDelSales, {
                replacements: {
                    kode_salesman: kodeSL
                },
                transaction: t
            })

            if (body.jabatan === 'Sales Supervisor') {
                await dbEnt.query(quUpdateSpv, {
                    replacements: [
                        body.tgl_inout,
                        body.userid,
                        body.tgl_update,
                        kodeSL
                    ],
                    transaction: t
                })

                //delete old salesman
                await dbEnt.query(quDelSal, {
                    replacements: {
                        Old_kode_sales: kodeSL
                    }
                })
                //save salesman
                for ( salesman of body.salesman) {

                    await dbEnt.query(quSaveSal, {
                        replacements: {
                            kode_sales: kodeSL,
                            kode_salesman: salesman.kode_salesman
                        },
                        transaction: t
                    })
                }

                //delet old history
                await dbEnt.query(quDelHistory, {
                    replacements: {
                        Old_kode_sales: kodeSL
                    }
                })

                //save in out salesman to history
                for ( salesman of body.histori_salesman) {
                    await dbEnt.query(quSaveHistory, {
                        replacements: {
                            kode_sales: kodeSL,
                            kode_salesman: salesman.kode_salesman,
                            tipe: salesman.tipe,
                            tgl_inout: salesman.tgl_inout,
                            user_id: salesman.user_id,
                            tgl_update: salesman.tgl_update,
                            status: salesman.status
                        },
                        transaction: t
                    })
                }
            }

        }
        await dbEnt.query(quUpdateKry, {
            replacements: {
                kode_sales: kodeSL,
                kode_kry: body.kode_kry
            },
            transaction: t
        })

        return { kode_sales: kodeSL };
    } catch (error) {
        console.error('Error saving data', error);
        throw new Error(`Error saving data: ${error.original ?? error}`);

    }
}

const UpdateSales = async (body, dbEnt, t) => {
    try {
        const quSales = `UPDATE tb_m_sales SET tgl_out=:tgl_keluar, id_tele=:idtelegram WHERE aktif="Y" and nip=:nip`;
        const quKry = `UPDATE tb_m_kry SET bank_account=:bank_account,  bank_code=:bank_code, account_name=:account_name WHERE aktif="Y" and kode_hrm=:nip`;
       
        for (const salesman of body) {
            await dbEnt.query(quSales, {
                replacements: {
                    tgl_keluar: salesman.tgl_keluar,
                    idtelegram: salesman.idtelegram,
                    nip: salesman.nip
                },
                transaction: t
            });
            // console.log('tes', test);
            await dbEnt.query(quKry, {
                replacements: {
                    bank_account: salesman.bank_account,
                    bank_code: salesman.bank_code,
                    account_name: salesman.account_name,
                    nip: salesman.nip
                },
                transaction: t
            });
        }
        return { message: 'Success' };
    } catch (error) {
        console.error('Error saving data', error);
        throw new Error(`Error saving data: ${error.original ?? error}`);
    }
}

module.exports = {
    ListMasterSalesman,
    ListAchievmentSalesman,
    quSales,
    quSal,
    quHistory,
    UpdateBankKry,
    quRealSalesman,
    SimpanSalesman,
    EditSalesman,
    UpdateSales
}