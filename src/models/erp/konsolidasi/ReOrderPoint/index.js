const { initializeBranchConnections } = require("../../../../config/orm");
const { whereStrSQL, splitYearMonth, ansiReplaceText, vtLocate } = require("../../../../lib");

const generateParameterReOrderPointDashboard = async (params) => {
    let conditions = ['i.status<>"Non Aktif" and i.tipe="Persediaan"'];
    
    if (params.edNo != 'all') {
        conditions.push(`(i.no_item like "${params.edKode}%" or i.kustom2 like "${params.edKode}%" )`);
    }
    if (params.edNama !== 'all') {
        conditions.push(`(i.nama_item like "${params.edNama}%" or i.kustom3 like "${params.edNama}%" )`);
    }
    if (params.chKategoriList !== 'all') {
        conditions.push(`i.grp = "${params.chKategoriList}"`);
    }
    if (params.cbKelompokProduk !== 'all') {
        conditions.push(`i.kustom10 = "${params.cbKelompokProduk}"`);
    }
    if (params.cbMerek !== 'all') {
        conditions.push(`i.kustom4 = "${params.cbMerek}"`);
    }
    if (params.cbJenis !== 'all') {
        conditions.push(`i.kustom9 = "${params.cbJenis}"`);
    }
    if (params.cbGolongan !== 'all') {
        conditions.push(`i.kustom8 = "${params.cbGolongan}"`);
    }
    if (params.cbKlasifikasi !== 'all') {
        conditions.push(`i.kustom7 = "${params.cbKlasifikasi}"`);
    }
    if (params.cbWarna !== 'all') {
        conditions.push(`i.kustom6 = "${params.cbWarna}"`);
    }
    if (params.cbKelompokTransaksi !== 'all') {
        conditions.push(`i.kustom5 = "${params.cbKelompokTransaksi}"`);
    }
    if (conditions.length > 0) {
        return conditions.join(' AND ');
    } else {
        return null;
    }
}

const initializeVirtualTables = (params) => {
    let vtData = [];
    let vtBarang = [];

    const baseDataFields = {
        id: 0,
        kode_item: '',
        no_item: '',
        diameter: '',
        berat: '',
    }

    const baseBarangFields = {
        ...baseDataFields,
        nama_grp: '',
    }

    //Target Penjualan
    if (params.chBulanTarget.length > 0) {
        params.chBulanTarget.map((chBulan) => {
            const { tahun, bulan } = splitYearMonth(chBulan);
            const fieldName = `ta_${tahun + bulan}`;
            baseDataFields[fieldName] = 0;
            baseBarangFields[fieldName] = 0;
        })
        baseDataFields.target = 0;
        baseDataFields.avgtarget = 0;
        baseDataFields.uptarget = 0;
    
        baseBarangFields.target = 0;
        baseBarangFields.avgtarget = 0;
        baseBarangFields.uptarget = 0;
    }

    //Realisasi Penjualan
    if (params.chBulanReal.length > 0) {
        params.chBulanReal.map((chBulan) => {
            const { tahun, bulan } = splitYearMonth(chBulan);
            const fieldName = `re_${tahun + bulan}`;
            baseDataFields[fieldName] = 0;
            baseBarangFields[fieldName] = 0;
        })
        baseDataFields.real = 0;
        baseDataFields.avgreal = 0;
        baseDataFields.upreal = 0;
    
        baseBarangFields.real = 0;
        baseBarangFields.avgreal = 0;
        baseBarangFields.upreal = 0;
    }

    //Pre Order Stok
    if (params.chBulanPO.length > 0) {
        params.chBulanPO.map((chBulan) => {
            const { tahun, bulan } = splitYearMonth(chBulan);
            const fieldName = `pre_${tahun + bulan}`;
            baseDataFields[fieldName] = 0;
            baseBarangFields[fieldName] = 0;
        })
        baseDataFields.pret = 0;
        baseBarangFields.pret = 0;
    }

    //PO Outstanding
    baseDataFields.pot = 0;
    baseDataFields.po = 0;

    baseBarangFields.pot = 0;
    baseBarangFields.po = 0;

    //Stok
    baseDataFields.spp = 0;
    baseDataFields.spc = 0;
    baseDataFields.tsp = 0;
    baseDataFields.sti = 0;
    baseDataFields.stt = 0;
    baseDataFields.stok = 0;

    baseBarangFields.spp = 0;
    baseBarangFields.spc = 0;
    baseBarangFields.tsp = 0;
    baseBarangFields.sti = 0;
    baseBarangFields.stt = 0;
    baseBarangFields.stok = 0;

    baseDataFields.postok = 0;
    baseBarangFields.postok = 0;

    
    vtData.push({...baseDataFields});
    vtBarang.push({...baseBarangFields});

    if (params.chBulanTarget.length > 0) {
        if (params.chD1) {
        vtData.bt_1 = 0; // 1 Bulan
        vtData.st_1 = 0;
        //data perbarang bukan per group
        vtBarang.bt_1 = 0; // 1 Bulan
        vtBarang.st_1 = 0;
        }

        if (params.chD2) {
        vtData.bt_2 = 0; // 1.5 Bulan
        vtData.st_2 = 0;
        //data perbarang bukan per group
        vtBarang.bt_2 = 0; // 1.5 Bulan
        vtBarang.st_2 = 0;
        }

        if (params.chD3) {
        vtData.bt_3 = 0; // 2 Bulan
        vtData.st_3 = 0;
        //data perbarang bukan per group
        vtBarang.bt_3 = 0; // 2 Bulan
        vtBarang.st_3 = 0;
        }

        if (params.chD4) {
        vtData.bt_4 = 0; // 2.5 Bulan
        vtData.st_4 = 0;
        //data perbarang bukan per group
        vtBarang.bt_4 = 0; // 2.5 Bulan
        vtBarang.st_4 = 0;
        }

        if (params.chD5) {
        vtData.bt_5 = 0; // 3 Bulan
        vtData.st_5 = 0;
        //data perbarang bukan per group
        vtBarang.bt_5 = 0; // 3 Bulan
        vtBarang.st_5 = 0;
        }

        if (params.chD6) {
        vtData.bt_6 = 0; // 4 Bulan
        vtData.st_6 = 0;
        //data perbarang bukan per group
        vtBarang.bt_6 = 0; // 4 Bulan
        vtBarang.st_6 = 0;
        }
    }

    if (params.chBulanReal.length > 0) {
        if (params.chD1) {
        vtData.bp_1 = 0; // 1 Bulan
        vtData.sp_1;
        //data perbarang bukan per group
        vtBarang.bp_10; // 1 Bulan
        vtBarang.sp_1;
        }

        if (params.chD2) {
        vtData.bp_2 = 0; // 1.5 Bulan
        vtData.sp_2;
        //data perbarang bukan per group
        vtBarang.bp_2; // 1.5 Bulan
        vtBarang.sp_2;
        }

        if (params.chD3) {
        vtData.bp_3 = 0; // 2 Bulan
        vtData.sp_3;
        //data perbarang bukan per group
        vtBarang.bp_3; // 2 Bulan
        vtBarang.sp_3;
        }

        if (params.chD4) {
        vtData.bp_4 = 0; // 2.5 Bulan
        vtData.sp_4;
        //data perbarang bukan per group
        vtBarang.bp_4; // 2.5 Bulan
        vtBarang.sp_4;
        }

        if (params.chD5) {
        vtData.bp_5 = 0; // 3 Bulan
        vtData.sp_5;
        //data perbarang bukan per group
        vtBarang.bp_5; // 3 Bulan
        vtBarang.sp_5;
        }

        if (params.chD6) {
        vtData.bp_6 = 0; // 4 Bulan
        vtData.sp_6;
        //data perbarang bukan per group
        vtBarang.bp_6; // 4 Bulan
        vtBarang.sp_6;
        }
    }

    return { vtData, vtBarang };
}

const quTarget = async (dbEnt, tahun, bulan, params, whereSQL) => {
    try {
        const settahun = `SET @tahun=:tahun;`;
        const setbulan = `SET @bulan=:bulan;`;

        let query = `# Target Penjualan  ====================================================
            SELECT 
            b.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,IFNULL(i.tebal,0) AS diameter,
            CAST(
            udf_berat_item(b.kode_item,-1)
            AS DECIMAL(16,2)) AS berat,   
            CEIL(SUM(IFNULL(b.qty,0))) AS qty
            FROM tb_m_targetglobal m
            LEFT JOIN tb_m_targetdetail d ON d.tahun=m.tahun AND d.grp_item=m.grp_item AND d.kel_item=m.kel_item
            LEFT JOIN tb_d_targetbarang b ON b.kode_tgtdetail_sale=d.kode_tgtdetail_sale 
            LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
            WHERE m.tahun=@tahun AND d.bulan=@bulan AND b.kode_item IS NOT NULL 
            #WHR#
            #WHRAPP#
            AND LEFT(i.nama_item,3)="BB "
            GROUP BY b.kode_item`;
        
        await dbEnt.query(settahun, { replacements: { tahun } });
        await dbEnt.query(setbulan, { replacements: { bulan } });
        query = ansiReplaceText(query, '#WHR#', ' AND ' + whereSQL);
        if (params.rgAppTarget) {
        query = ansiReplaceText(query, '#WHRAPP#', ' AND IFNULL(d.app,"")="2"');
        }
        return dbEnt.query(query);
    } catch (error) {
        console.error(error);
        throw new Error(error.original ?? error);
    }
}

const quReal = async (dbEnt, tahun, bulan, params, whereSQL) => {
    try {
        const settahun = `SET @tahun=:tahun;`;
        const setbulan = `SET @bulan=:bulan;`;
        const setretur = `SET @retur="Y";`;
        let realFjSql = `# Realisasi Penjualan ==================================================
            SELECT a.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,IFNULL(i.tebal,0) AS diameter,
            CAST(
            udf_berat_item(a.kode_item,-1)
            AS DECIMAL(16,2)) AS berat, 
            a.qty
            FROM (
            SELECT 
            i.kode_item,
            CEIL(SUM(IFNULL(d.qty_std,0))) AS qty
            FROM tb_d_fj d 
            LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
            LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
            LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
            WHERE YEAR(m.tgl_fj)=@tahun AND MONTH(m.tgl_fj)=@bulan
            AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
            GROUP BY d.kode_item
            UNION ALL
            SELECT 
            i.kode_item,
            CEIL(SUM(IFNULL(d.qty_std,0)))*-1 AS qty
            FROM tb_d_mk d 
            LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk 
            LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
            LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
            WHERE YEAR(m.tgl_mk)=@tahun AND MONTH(m.tgl_mk)=@bulan
            AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
            AND (@retur="Y")
            GROUP BY d.kode_item
            ) a
            LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
            WHERE TRUE 
                #WHR#
                AND LEFT(i.nama_item,3)="BB "
            ;`;
        let realSql = `# Realisasi Penjualan By Surat Jalan ==================================================
            SELECT a.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,IFNULL(i.tebal,0) AS diameter,
            CAST(
            udf_berat_item(a.kode_item,-1)
            AS DECIMAL(16,2)) AS berat, 
            a.qty
            FROM (
            SELECT 
            i.kode_item,
            CEIL(SUM(IFNULL(d.qty_std,0))) AS qty
            FROM tb_d_sj d 
            LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj 
            LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
            LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
            WHERE YEAR(m.tgl_sj)=@tahun AND MONTH(m.tgl_sj)=@bulan
            AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
            GROUP BY d.kode_item
            UNION ALL
            SELECT 
            i.kode_item,
            CEIL(SUM(IFNULL(d.qty_std,0)))*-1 AS qty
            FROM tb_d_ttb d 
            LEFT JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb 
            LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
            LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
            WHERE YEAR(m.tgl_ttb)=@tahun AND MONTH(m.tgl_ttb)=@bulan
            AND LOWER(c.tipe) <> "cabang" AND c.kelas <> "H" 
            AND (@retur="Y")
            GROUP BY d.kode_item
            ) a
            LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item 
            WHERE TRUE 
                #WHR#
                AND LEFT(i.nama_item,3)="BB "
            ;`;
        let query;
        await dbEnt.query(settahun, { replacements: { tahun } });
        await dbEnt.query(setbulan, { replacements: { bulan } });
        await dbEnt.query(setretur);
        query = ansiReplaceText(realSql, '#WHR#', ' AND ' + whereSQL);
        return dbEnt.query(query);
    } catch (error) {
        console.error(error);
        throw new Error(error.original ?? error);
    }
}

const quPre = async (dbEntP, tahun, bulan, params, whereSQL) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools['898'];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    try {
        const settahun = `SET @tahun=:tahun;`;
        const setbulan = `SET @bulan=:bulan;`;
        const setentitas = `SET @entitas=:entitas;`;

        let query = `SELECT kode_item,no_item,nama_item,nama_grp,diameter,berat,SUM(sisa_tonase) AS qty
            FROM (
            SELECT 
            i.kode_item,no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,
            IFNULL(i.tebal,0) AS diameter,
            CAST(
            IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
            IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))
            AS DECIMAL(16,2)) AS berat,   
            IFNULL(SUM(a.berat_order),0) AS sisa_tonase
            FROM tb_d_preorder a
            LEFT JOIN tb_m_preorder b ON b.kode_preorder=a.kode_preorder and b.entitas=a.entitas
            LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
            WHERE  LEFT(i.nama_item,3)="BB " AND acc = "Y" and tolak="N"
            AND YEAR(b.tgl_preorder)=@tahun AND MONTH(b.tgl_preorder)=@bulan 
            #WHR#
            #WHRGRUP#
            #WHRAPP#
            #GROUP BY a.kode_preorder,a.id_preorder
            GROUP BY a.kode_item
            ) a
            WHERE sisa_tonase>0 

            GROUP BY nama_item;`;
        
        await dbEnt.query(settahun, { replacements: { tahun } });
        await dbEnt.query(setbulan, { replacements: { bulan } });
        await dbEnt.query(setentitas, { replacements: { entitas: params.entitas } });
        if (params.rgAppPO) {
            query = ansiReplaceText(query, '#WHR#', ' AND ' + whereSQL);
        } else {
            query = ansiReplaceText(query, '#WHRAPP#', ' AND IFNULL(b.approval2,"")="Y" ');
        }
        return dbEnt.query(query);
    } catch (error) {
        console.error(error);
        throw new Error(error.original ?? error);
    }
}

const quPO = async (dbEnt, exclude = false, params, whereSQL) => {
    dbPools = await initializeBranchConnections();
    dbPusat = dbPools.pools['898'];
    try {
        let query = `# Breakdown PO Outstanding ==============================================
            SELECT kode_item,no_item,nama_item,nama_grp,diameter,berat,SUM(sisa_tonase) AS qty
            FROM (
            SELECT 
            i.kode_item,no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,
            b.kode_supp,IFNULL(i.tebal,0) AS diameter,
            CAST(
            udf_berat_item(a.kode_item,-1)
            AS DECIMAL(16,2)) AS berat,   
            r.nama_relasi AS pabrik,IF(IFNULL(s.singkat,'')='',r.nama_relasi,s.singkat) AS pabrik2,
            IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
                (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))) AS sisa_tonase
            FROM tb_d_sp a
            LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
            LEFT JOIN tb_d_lpb c ON c.kode_sp=a.kode_sp AND c.id_sp=a.id_sp
            LEFT JOIN tb_m_lpb d ON d.kode_lpb=c.kode_lpb
            LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
            LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
            LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
            WHERE b.approval="Y" AND LEFT(i.nama_item,3)="BB " AND (a.qty_sisa-a.qty_batal) > 0 
            #WHR#
            #WHRGRUP#
            GROUP BY a.kode_sp,a.id_sp
            ) a
            WHERE sisa_tonase>0 
            #WHRPABRIK#
            GROUP BY nama_item
            ;`;
        
      query = ansiReplaceText(query, '#WHR#', ' AND ' + whereSQL);
      if(params.rgAppPO !== 'all') {
        query = ansiReplaceText(query, '#WHRGRUP#', ' AND a.kodegrup="' + params.rgAppPO + '"');
      } 
      if (exclude) {
        query = ansiReplaceText(query, '#WHRPABRIK#', `AND kode_supp IN (:pabrik)`);
      }
      return (!exclude) ? dbPusat.query(query) :  dbPusat.query(query, { replacements: { pabrik: params.chPoOutStanding } });
    } catch (error) {
        console.error(error);
        throw new Error(error.original ?? error);
    }
}

const quStok = async (dbEnt, pusat = true, params, whereSQL) => {
    const dbPools = await initializeBranchConnections();
    const dbPusat = dbPools.pools['898'];

    try {
        const setCollation = `SET Collation_Connection='latin1_general_ci';`;
        const setSql = `SET SQL_WARNINGS=0;`;
        const setTanggal = `SET @tanggal=IFNULL(:tanggal, NOW());`;
        const setPeriode = `SET @periode=udf_getperiode(@tanggal);`;
        const setAwal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@periode);`;
        const setAkhir = `SET @akhir=(SELECT @tanggal);`;
        const setGudang = `SET @gudang=(SELECT kode_gudang FROM tb_m_gudang WHERE nama_gudang LIKE "%TRANSIT%" LIMIT 1);`;
        let query = `SELECT 
                    a.kode_item, a.no_item, a.nama_item, a.nama_grp, a.diameter, a.berat,
                    a.stok_pabrik,
                    #udf_stok_pusat(a.kode_item, @akhir) AS stok_pabrik,
                a.stok_internal, 
                a.stok_ekternal, 
                a.stok_cabang
                
            FROM
            (SELECT i.kode_item,i.no_item,i.nama_item,IFNULL(i.nama_grp,i.nama_item) AS nama_grp,IFNULL(i.tebal,0) AS diameter,
                    
                    CAST(
                    udf_berat_item(i.kode_item,-1)
                    AS DECIMAL(16,2)) AS berat, 
                    
                    IFNULL((SELECT
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
                    FROM tb_stok a 
                    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
                    WHERE a.kode_item=i.kode_item AND g.jenis='P'		
                            AND a.periode=@periode),0) 
                            + IFNULL(pb.pbp,0) + IFNULL(psb.psbp,0) + IFNULL(tb.tbp,0) + IFNULL(ps.psp,0)
                            + IFNULL(mb.mbp,0) - IFNULL(kb.kbp,0) - IFNULL(mpb.mpbp,0) - IFNULL(mbn.mbnp,0) 
                            - IFNULL(sj.sjp,0)    
                AS stok_pabrik, 
                
                IFNULL((SELECT
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
                    FROM tb_stok a 
                    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
                    WHERE a.kode_item=i.kode_item AND g.jenis='I'		
                            AND a.periode=@periode),0) 
                            + IFNULL(pb.pbi,0) + IFNULL(psb.psbi,0) + IFNULL(tb.tbi,0) + IFNULL(ps.psi,0)
                            + IFNULL(mb.mbi,0) - IFNULL(kb.kbi,0) - IFNULL(mpb.mpbi,0) - IFNULL(mbn.mbni,0) 
                            - IFNULL(sj.sji,0)    
                AS stok_internal, 
                
                IFNULL((SELECT
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
                    FROM tb_stok a 
                    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
                    WHERE a.kode_item=i.kode_item AND g.jenis='E' AND a.kode_gudang=@gudang
                            AND a.periode=@periode),0)
                            + IFNULL(pb.pbe,0) + IFNULL(psb.psbe,0) + IFNULL(tb.tbe,0) + IFNULL(ps.pse,0)
                            + IFNULL(mb.mbe,0) - IFNULL(kb.kbe,0) - IFNULL(mpb.mpbe,0) - IFNULL(mbn.mbne,0) 
                            - IFNULL(sj.sje,0)    
                AS stok_ekternal, 
                    
                IFNULL((SELECT
                    IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
                    IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
                    FROM tb_stok a 
                    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
                    WHERE a.kode_item=i.kode_item AND g.jenis='C'
                            AND a.periode=@periode),0)
                            + IFNULL(pb.pbc,0) + IFNULL(psb.psbc,0) + IFNULL(tb.tbc,0) + IFNULL(ps.psc,0)
                            + IFNULL(mb.mbc,0) - IFNULL(kb.kbc,0) - IFNULL(mpb.mpbc,0) - IFNULL(mbn.mbnc,0) 
                            - IFNULL(sj.sjc,0)    
                AS stok_cabang
                
            FROM tb_m_item i

            # Stok Aktual
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS pbi,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pbe,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS pbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS pbp
                    FROM tb_d_lpb d
                    LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)pb
            ON pb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psbi,   
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS psbe,   
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psbp   
                    FROM tb_d_lpsb d
                    LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)psb
            ON psb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS kbi,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS kbe,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS kbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS kbp
                    FROM tb_d_lkb d
                    LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_lkb BETWEEN @awal AND @akhir) 		
                    GROUP BY d.kode_item)kb
            ON kb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS tbi,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS tbe,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS tbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS tbp
                    FROM tb_d_ttb d
                    LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_ttb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)tb
            ON tb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS psi,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS pse,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS psc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS psp
                    FROM tb_d_ps d
                    LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_ps BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)ps
            ON ps.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mpbi,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mpbe,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mpbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mpbp
                    FROM tb_d_mpb d
                    LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_mpb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)mpb
            ON mpb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbi,
                    SUM(IF(g.jenis='E' AND m.kode_tujuan=@gudang,IFNULL(d.qty_std,0),0))AS mbe,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbp
                    FROM tb_d_mb d
                    LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
                    WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)mb
            ON mb.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS mbni,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS mbne,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS mbnc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS mbnp
                    FROM tb_d_mb d
                    LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_mb BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)mbn
            ON mbn.kode_item=i.kode_item
            LEFT OUTER JOIN
            (SELECT d.kode_item,
                    SUM(IF(g.jenis='I',IFNULL(d.qty_std,0),0))AS sji,
                    SUM(IF(g.jenis='E' AND m.kode_gudang=@gudang,IFNULL(d.qty_std,0),0))AS sje,
                    SUM(IF(g.jenis='C',IFNULL(d.qty_std,0),0))AS sjc,
                    SUM(IF(g.jenis='P',IFNULL(d.qty_std,0),0))AS sjp
                    FROM tb_d_sj d
                    LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                    LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
                    WHERE (m.tgl_sj BETWEEN @awal AND @akhir) 
                    GROUP BY d.kode_item)sj
            ON sj.kode_item=i.kode_item

            WHERE TRUE AND
            #WHR#
            AND LEFT(i.nama_item,3)="BB "

            ) a 
            WHERE (a.stok_pabrik+a.stok_internal+a.stok_ekternal+a.stok_cabang)<>0
            ;`;

        const dbConnection = (pusat) ? dbPusat : dbEnt;

        await dbConnection.query(setCollation);
        await dbConnection.query(setSql);
        await dbConnection.query(setTanggal, { replacements: { tanggal: params.edTglAktual } });
        await dbConnection.query(setPeriode);
        await dbConnection.query(setAwal);
        await dbConnection.query(setAkhir);
        await dbConnection.query(setGudang);

        query = ansiReplaceText(query, '#WHR#', whereSQL);

        return dbConnection.query(query);
    } catch (error) {
        console.error(error);
        throw new Error(error.original ?? error);
    }
}

const NilaiPembulatan = (number, range) => {
    return Math.round(number / range) * range;
}

const processData = async (dbEnt, whereSQL, params, vtData, vtBarang) => {
    const { chBulanTarget, chBulanReal, chBulanPO } = params;
    let newVTData = [];

    const templateVtData = vtData[0];
    let idData = 0;

    //Ambil Data Target Penjualan
    for (const chBulan of chBulanTarget) {
        const { bulan, tahun } = splitYearMonth(chBulan); // asumsi splitYearMonth('202501') => { tahun: '2025', bulan: '01' }
        const [quTargetRes] = await quTarget(dbEnt, tahun, bulan, params, whereSQL);
        // console.log('target', quTargetRes);
        for (const quTarget of quTargetRes) {
            const kodeItem = quTarget.kode_item;
            const noItem = quTarget.no_item;
            const namaItem = quTarget.nama_item;
            const diameter = quTarget.diameter;   
            const berat = parseFloat(quTarget.berat);
            const namaGrp = quTarget.nama_grp;
            const qty = parseFloat(quTarget.qty);

            let dataIndex;
            if (!params.rgTampilanBarang) {
                dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
                if (!vtLocate(newVTData, 'no_item', [quTarget.no_item])) {
                    idData++;
                    newVTData.push({
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaItem,
                        diameter: diameter,
                        berat: berat,
                        [`ta_${tahun + bulan}`]: 0,
                    });
                    dataIndex = newVTData.length - 1;
                }
            } else {
                dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
                if (!vtLocate(newVTData, 'nama_item', [quTarget.nama_grp])) {
                    idData++;
                    newVTData.push({
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaGrp,
                        diameter: diameter,
                        berat: berat,
                        [`ta_${tahun + bulan}`]: 0,
                    });
                    dataIndex = newVTData.length - 1;
                }
            }
            if (params.rgTampilanData === 0) {
                newVTData[dataIndex][`ta_${tahun + bulan}`] += qty;
            } else if (params.rgTampilanData === 1) {
                newVTData[dataIndex][`ta_${tahun + bulan}`] += (qty * berat);
            } else {
                newVTData[dataIndex][`ta_${tahun + bulan}`] += (NilaiPembulatan((qty * berat), 1000) / 1000);
            }
        }
    }

    //Ambil Data Realisasi Penjualan
    for (const chBulan of chBulanReal) {
        const { bulan, tahun } = splitYearMonth(chBulan); // asumsi splitYearMonth('202501') => { tahun: '2025', bulan: '01' }
        const [quRealRes] = await quReal(dbEnt, tahun, bulan, params, whereSQL);
        // console.log('real', quRealRes);
        for (const quReal of quRealRes) {
            const kodeItem = quReal.kode_item;
            const noItem = quReal.no_item;
            const namaItem = quReal.nama_item;
            const diameter = quReal.diameter;   
            const berat = parseFloat(quReal.berat);
            const namaGrp = quReal.nama_grp;
            const qty = parseFloat(quReal.qty);

            let dataIndex;
            if(!params.rgTampilanBarang) {
                dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
                if(!vtLocate(newVTData, 'no_item', [quReal.no_item])) {
                    idData++;
                    const newObjectReal = {
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaItem,
                        diameter: diameter,
                        berat: berat,
                        [`re_${tahun + bulan}`]: 0,
                    };
                    newVTData.push(newObjectReal);
                    dataIndex = newVTData.length - 1;
                } else {
                    newVTData[dataIndex][`re_${tahun + bulan}`] = 0;
                }
            } else  {
                dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
                if(!vtLocate(newVTData, 'nama_item', [quReal.nama_grp])) {
                    idData++;
                    const newObjectReal = {
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaGrp,
                        diameter: diameter,
                        berat: berat,
                        [`re_${tahun + bulan}`]: 0,
                    };
                    newVTData.push(newObjectReal);
                    dataIndex = newVTData.length - 1;
                } else {
                    newVTData[dataIndex][`re_${tahun + bulan}`] = 0;
                }
            }

            if (params.rgTampilanData === 0) {
                newVTData[dataIndex][`re_${tahun + bulan}`] += qty;
            } else if (params.rgTampilanData === 1) {
                newVTData[dataIndex][`re_${tahun + bulan}`] += (qty * berat)
            } else {
                newVTData[dataIndex][`re_${tahun + bulan}`] += (NilaiPembulatan((qty * berat), 1000) / 1000);
            }
        }
    }

    //Ambil Data Pre Order Outstanding
    for (const chBulan of chBulanPO) {
        const { bulan, tahun } = splitYearMonth(chBulan); // asumsi splitYearMonth('202501') => { tahun: '2025', bulan: '01' }
        const [quPreRes] = await quPre(dbEnt, tahun, bulan, params, whereSQL);
        // console.log('pre', quPreRes);
        for (const quPre of quPreRes) {
            const kodeItem = quPre.kode_item;
            const noItem = quPre.no_item;
            const namaItem = quPre.nama_item;
            const diameter = quPre.diameter;   
            const berat = parseFloat(quPre.berat);
            const namaGrp = quPre.nama_grp;
            const qty = parseFloat(quPre.qty);
            
            let dataIndex;
            if (!params.rgTampilanBarang) {
                dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
                if(!vtLocate(newVTData, 'no_item', [quPre.no_item])) {
                    idData++;
                    const newObjectPre = {
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaItem,
                        diameter: diameter,
                        berat: berat,
                        [`pre_${tahun + bulan}`]: 0,
                    };
                    newVTData.push(newObjectPre);
                    dataIndex = newVTData.length - 1;
                } else {
                    newVTData[dataIndex][`pre_${tahun + bulan}`] = 0;
                }
            } else {
                dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
                if(!vtLocate(newVTData, 'nama_item', [quPre.nama_grp])) {
                    idData++;
                    const newObjectPre = {
                        ...templateVtData,
                        id: idData,
                        kode_item: kodeItem,
                        no_item: noItem,
                        nama_item: namaGrp,
                        diameter: diameter,
                        berat: berat,
                        [`pre_${tahun + bulan}`]: 0,
                    };
                    newVTData.push(newObjectPre);
                    dataIndex = newVTData.length - 1;
                } else {
                    newVTData[dataIndex][`pre_${tahun + bulan}`] = 0;
                }
            }

            if (params.rgTampilanData === 0) {
                newVTData[dataIndex][`pre_${tahun + bulan}`] += (qty / berat);
            } else if (params.rgTampilanData === 1) {
                newVTData[dataIndex][`pre_${tahun + bulan}`] += qty;
            } else {
                newVTData[dataIndex][`pre_${tahun + bulan}`] += (NilaiPembulatan(qty, 1000) / 1000);
            }
        }
    }

    //Ambil Data PO Outstanding Total
    const [quPORes] = await quPO(dbEnt, false, params, whereSQL);
    // console.log('po', quPORes);
    for (const quPO of quPORes) {
        const kodeItem = quPO.kode_item;
        const noItem = quPO.no_item;
        const namaItem = quPO.nama_item;
        const diameter = quPO.diameter;   
        const berat = parseFloat(quPO.berat);
        const namaGrp = quPO.nama_grp;
        const qty = parseFloat(quPO.qty);

        let dataIndex;
        if (!params.rgTampilanBarang) {
            dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
            if(!vtLocate(newVTData, 'no_item', [quPO.no_item])) {
                idData++;
                const newObjectPO = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaItem,
                    diameter: diameter,
                    berat: berat,
                    [`pot`]: 0,
                };
                newVTData.push(newObjectPO);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`pot`] = 0;
            }
        } else {
            dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
            if(!vtLocate(newVTData, 'nama_item', [quPO.nama_grp])) {
                idData++;
                const newObjectPO = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaGrp,
                    diameter: diameter,
                    berat: berat,
                    [`pot`]: 0,
                };
                newVTData.push(newObjectPO);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`pot`] = 0;
            }
        }

        if (params.rgTampilanData === 0) {
            newVTData[dataIndex][`pot`] += (qty / berat);
        } else if (params.rgTampilanData === 1) {
            newVTData[dataIndex][`pot`] += qty;
        } else {
            newVTData[dataIndex][`pot`] += (NilaiPembulatan(qty, 1000) / 1000);
        }
    }

    //Ambil Data PO Outstanding Exclude
    const [quPOExcludeRes] = await quPO(dbEnt, true, params, whereSQL);
    // console.log('poExclude', quPOExcludeRes);
    for (const quPOExclude of quPOExcludeRes) {
        const kodeItem = quPOExclude.kode_item;
        const noItem = quPOExclude.no_item;
        const namaItem = quPOExclude.nama_item;
        const diameter = quPOExclude.diameter;   
        const berat = parseFloat(quPOExclude.berat);
        const namaGrp = quPOExclude.nama_grp;
        const qty = parseFloat(quPOExclude.qty);

        let dataIndex;
        if (!params.rgTampilanBarang) {
            dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
            if(!vtLocate(newVTData, 'no_item', [quPOExclude.no_item])) {
                idData++;
                const newObjectPOExclude = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaItem,
                    diameter: diameter,
                    berat: berat,
                    [`po`]: 0,
                };
                newVTData.push(newObjectPOExclude);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`po`] = 0;
            }
        } else {
            dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
            if(!vtLocate(newVTData, 'nama_item', [quPOExclude.nama_grp])) {
                idData++;
                const newObjectPOExclude = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaGrp,
                    diameter: diameter,
                    berat: berat,
                    [`po`]: 0,
                };
                newVTData.push(newObjectPOExclude);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`po`] = 0;
            }
        }

        if (params.rgTampilanData === 0) {
            newVTData[dataIndex][`po`] += (qty / berat);
        } else if (params.rgTampilanData === 1) {
            newVTData[dataIndex][`po`] += qty;
        } else {
            newVTData[dataIndex][`po`] += (NilaiPembulatan(qty, 1000) / 1000);
        }
    }

    //Ambil Data Stok Pusat
    const [quStokPusatRes] = await quStok(dbEnt, true, params, whereSQL);
    // console.log('stokPusat', quStokPusatRes);
    for (const quStokPusat of quStokPusatRes) {
        const kodeItem = quStokPusat.kode_item;
        const noItem = quStokPusat.no_item;
        const namaItem = quStokPusat.nama_item;
        const diameter = quStokPusat.diameter;   
        const berat = parseFloat(quStokPusat.berat);
        const namaGrp = quStokPusat.nama_grp;
        const qty = parseFloat(quStokPusat.qty);

        let dataIndex;
        if (!params.rgTampilanBarang) {
            dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
            if(!vtLocate(newVTData, 'no_item', [quStokPusat.no_item])) {
                idData++;
                const newObjectStokPusat = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaItem,
                    diameter: diameter,
                    berat: berat,
                    [`spp`]: 0, //Stok Pabrik Pusat
                    [`spc`]: 0, //Stok Pabrik Cabang
                    [`tsp`]: 0, //Total Stok Pabrik
                    [`sti`]: 0, //Stok Internal
                    [`stt`]: 0, //Stok Eksternal Transit
                };
                newVTData.push(newObjectStokPusat);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`spp`] = 0;
                newVTData[dataIndex][`spc`] = 0;
                newVTData[dataIndex][`tsp`] = 0;
                newVTData[dataIndex][`sti`] = 0;
                newVTData[dataIndex][`stt`] = 0;
            }
        } else {
            dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
            if(!vtLocate(newVTData, 'nama_item', [quStokPusat.nama_grp])) {
                idData++;
                const newObjectStokPusat = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaGrp,
                    diameter: diameter,
                    berat: berat,
                    [`spp`]: 0,
                    [`spc`]: 0,
                    [`tsp`]: 0,
                    [`sti`]: 0,
                    [`stt`]: 0,
                };
                newVTData.push(newObjectStokPusat);
                dataIndex = newVTData.length - 1;
            } else {
                newVTData[dataIndex][`spp`] = 0;
                newVTData[dataIndex][`spc`] = 0;
                newVTData[dataIndex][`tsp`] = 0;
                newVTData[dataIndex][`sti`] = 0;
                newVTData[dataIndex][`stt`] = 0;
            }
        }

        if (params.rgTampilanData === 0) {
            newVTData[dataIndex][`spp`] += parseFloat(quStokPusat.stok_pabrik);
            newVTData[dataIndex][`spc`] += 0;
            newVTData[dataIndex][`sti`] += parseFloat(quStokPusat.stok_internal);
            newVTData[dataIndex][`stt`] += parseFloat(quStokPusat.stok_ekternal);
        } else if (params.rgTampilanData === 1) {
            newVTData[dataIndex][`spp`] += parseFloat((quStokPusat.stok_pabrik * berat));
            newVTData[dataIndex][`spc`] += parseFloat((0 * berat));
            newVTData[dataIndex][`sti`] += parseFloat((quStokPusat.stok_internal * berat));
            newVTData[dataIndex][`stt`] += parseFloat((quStokPusat.stok_ekternal * berat));
        } else {
            newVTData[dataIndex][`spp`] += (NilaiPembulatan((quStokPusat.stok_pabrik * berat), 1000) / 1000);
            newVTData[dataIndex][`spc`] += (NilaiPembulatan((0 * berat), 1000) / 1000);
            newVTData[dataIndex][`sti`] += (NilaiPembulatan((quStokPusat.stok_internal * berat), 1000) / 1000);
            newVTData[dataIndex][`stt`] += (NilaiPembulatan((quStokPusat.stok_ekternal * berat), 1000) / 1000);
        }
    }

    //Ambil Data Stok Cabang
    const [quStokCabangRes] = await quStok(dbEnt, false, params, whereSQL);
    for (const quStokCabang of quStokCabangRes) {
        const kodeItem = quStokCabang.kode_item;
        const noItem = quStokCabang.no_item;
        const namaItem = quStokCabang.nama_item;
        const diameter = quStokCabang.diameter;   
        const berat = parseFloat(quStokCabang.berat);
        const namaGrp = quStokCabang.nama_grp;
        const qty = parseFloat(quStokCabang.qty);

        let dataIndex;
        if (!params.rgTampilanBarang) {
            dataIndex = newVTData.findIndex((item) => item.no_item === noItem);
            if(!vtLocate(newVTData, 'no_item', [quStokCabang.no_item])) {
                idData++;
                const newObjectStokPusat = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaItem,
                    diameter: diameter,
                    berat: berat,
                    [`spp`]: 0,
                    [`spc`]: 0,
                    [`tsp`]: 0,
                    [`sti`]: 0,
                    [`stt`]: 0,
                };
                newVTData.push(newObjectStokPusat);
                dataIndex = newVTData.length - 1;
            }
        } else {
            dataIndex = newVTData.findIndex((item) => item.nama_item === namaGrp);
            if(!vtLocate(newVTData, 'nama_item', [quStokCabang.nama_grp])) {
                idData++;
                const newObjectStokPusat = {
                    ...templateVtData,
                    id: idData,
                    kode_item: kodeItem,
                    no_item: noItem,
                    nama_item: namaGrp,
                    diameter: diameter,
                    berat: berat,
                    [`spp`]: 0,
                    [`spc`]: 0,
                    [`tsp`]: 0,
                    [`sti`]: 0,
                    [`stt`]: 0,
                };
                newVTData.push(newObjectStokPusat);
                dataIndex = newVTData.length - 1;
            }
        }

        if (params.rgTampilanData === 0) {
            newVTData[dataIndex][`spp`] += 0;
            newVTData[dataIndex][`spc`] += parseFloat(quStokCabang.stok_pabrik);
            newVTData[dataIndex][`sti`] += parseFloat(quStokCabang.stok_internal);
            newVTData[dataIndex][`stt`] += parseFloat(quStokCabang.stok_ekternal);
        } else if (params.rgTampilanData === 1) {
            newVTData[dataIndex][`spp`] += parseFloat((0 * berat));
            newVTData[dataIndex][`spc`] += parseFloat((quStokCabang.stok_pabrik * berat));
            newVTData[dataIndex][`sti`] += parseFloat((quStokCabang.stok_internal * berat));
            newVTData[dataIndex][`stt`] += parseFloat((quStokCabang.stok_ekternal * berat));
        } else {
            newVTData[dataIndex][`spp`] += (NilaiPembulatan((0 * berat), 1000) / 1000);
            newVTData[dataIndex][`spc`] += (NilaiPembulatan((quStokPusat.stok_pabrik * berat), 1000) / 1000);
            newVTData[dataIndex][`sti`] += (NilaiPembulatan((quStokPusat.stok_internal * berat), 1000) / 1000);
            newVTData[dataIndex][`stt`] += (NilaiPembulatan((quStokPusat.stok_ekternal * berat), 1000) / 1000);
        }
    }
    
    //Update Perhitungan
    for (const vtData of newVTData) {
        // idData += 1;
        // vtData.id = idData;
        let tt = 0;
        let i = 0;

        //Ambil VTData Target Penjualan
        for(const chBulanTarget of params.chBulanTarget) {
            const { tahun, bulan } = splitYearMonth(chBulanTarget);
            if (vtData[`ta_${tahun + bulan}`] > 0) {
                i += 1;
            }
            tt += vtData[`ta_${tahun + bulan}`];
        }
        vtData.target = tt;
        vtData.avgtarget = i > 0 ? tt / i : 0;
        vtData.uptarget = vtData.avgtarget + (vtData.avgtarget * parseFloat(params.edUDTarget)) / 100 || 0;

        //Ambil VTData Realisasi Penjualan
        tt = 0;
        i = 0;
        for(const chBulanReal of params.chBulanReal) {
            const { tahun, bulan } = splitYearMonth(chBulanReal);
            if (vtData[`ra_${tahun + bulan}`] > 0) {
                i += 1;
            }
            tt += vtData[`ra_${tahun + bulan}`];
        }
        vtData.real = tt;
        vtData.avgreal = i > 0 ? tt / i : 0;
        vtData.upreal = vtData.avgreal + (vtData.avgreal * parseFloat(params.edUDReal)) / 100 || 0;

        //Ambil VTData Pre Order Outstanding
        tt = 0;
        i = 0;
        for(const chBulanPO of params.chBulanPO) {
            const { tahun, bulan } = splitYearMonth(chBulanPO);
            if (vtData[`pre_${tahun + bulan}`] > 0) {
                i += 1;
            }
            tt += vtData[`pre_${tahun + bulan}`];
        }
        vtData.pret = tt;

        //Total Stok
        vtData.tsp = vtData.spp + vtData.spc; //total stok pabrik
        vtData.stok = vtData.tsp + vtData.sti + vtData.stt; //total stok

        //PO Exclude + Total Stok
        vtData.postok = vtData.po + vtData.stok;

        //Buffer Target
        if (params.chBulanTarget.length > 0) {
            if (params.chD1) {
                vtData.bt_1 = vtData.uptarget * 1; //1 Bulan
                vtData.st_1 = vtData.postok - vtData.bt_1;
            }
            if (params.chD2) {
                vtData.bt_2 = vtData.uptarget * 1.5; //1.5 Bulan
                vtData.st_2 = vtData.postok - vtData.bt_2;
            }
            if (params.chD3) {
                vtData.bt_3 = vtData.uptarget * 2; //2 Bulan
                vtData.st_3 = vtData.postok - vtData.bt_3;
            }
            if (params.chD4) {
                vtData.bt_4 = vtData.uptarget * 2.5; //2.5 Bulan
                vtData.st_4 = vtData.postok - vtData.bt_4;
            }
            if (params.chD5) {
                vtData.bt_5 = vtData.uptarget * 3; //3 Bulan
                vtData.st_5 = vtData.postok - vtData.bt_5;
            }
            if (params.chD6) {
                vtData.bt_6 = vtData.uptarget * 4; //4 Bulan
                vtData.st_6 = vtData.postok - vtData.bt_6;
            }
        }
        //Buffer Realisasi Penjualan
        if (params.chBulanTarget.length > 0) {
            if (params.chD1) {
                vtData.bp_1 = vtData.upreal * 1; //1 Bulan
                vtData.sp_1 = vtData.postok - vtData.bp_1;
            }
            if (params.chD2) {
                vtData.bp_2 = vtData.upreal * 1.5; //1.5 Bulan
                vtData.sp_2 = vtData.postok - vtData.bp_2;
            }
            if (params.chD3) {
                vtData.bp_3 = vtData.upreal * 2; //2 Bulan
                vtData.sp_3 = vtData.postok - vtData.bp_3;
            }
            if (params.chD4) {
                vtData.bp_4 = vtData.upreal * 2.5; //2.5 Bulan
                vtData.sp_4 = vtData.postok - vtData.bp_4;
            }
            if (params.chD5) {
                vtData.bp_5 = vtData.upreal * 3; //3 Bulan
                vtData.sp_5 = vtData.postok - vtData.bp_5;
            }
            if (params.chD6) {
                vtData.bp_6 = vtData.upreal * 4; //4 Bulan
                vtData.sp_6 = vtData.postok - vtData.bp_6;
            }
        }
    }
    return { newVTData }
}

const DataReOrderPoint = async (ent, params) => {
    const dbPools = await initializeBranchConnections();   
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const whereSQL = await generateParameterReOrderPointDashboard(params);
    let { vtData, vtBarang } = initializeVirtualTables(params);
    const { newVTData } = await processData(dbEnt, whereSQL, params, vtData, vtBarang);
    return {
        lengthVtData: newVTData.length,
        vtDataNew: newVTData,
        // vtBarangNew,
    };
}

module.exports = {
    DataReOrderPoint
}