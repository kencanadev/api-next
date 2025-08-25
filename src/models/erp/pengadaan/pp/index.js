const { dbPoolSales } = require("../../../../config/database");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../../config/orm");

const getListPP = async (ent, param1, param2, param3, param4, param5, param6, param7, param8) => {
    const currentDate = new Date().toISOString().slice(0, 10);
    if (param1 === "all") {
        var param1Modified = "%";
    } else {
        var param1Modified = param1;
    }

    if (param2 === "all") {
        var param2Modified = "2000-01-01";
    } else {
        var param2Modified = param2;
    }

    if (param3 === "all") {
        var param3Modified = currentDate;
    } else {
        var param3Modified = param3;
    }

    if (param4 === "all") {
        var param4Modified = "%";
    } else {
        var param4Modified = param4;
    }

    if (param5 === "all") {
        var param5Modified = "%";
    } else {
        var param5Modified = param5;
    }

    if (param6 === "all") {
        var param6Modified = "%";
    } else {
        var param6Modified = param6;
    }

    if (param7 === "all") {
        var param7Modified = "";
    } else if (param7 === "Y") {
        var param7Modified = `AND(IFNULL(c.btl, 0) > 0)`;
    } else if (param7 === "N") {
        var param7Modified = `AND(IFNULL(c.btl, 0) = 0)`;
    }

    const setSqlTanggal = `SET @tanggal = CONCAT('${param3Modified}', ' 23:59:59')`;
    const setSqlAwal = `SET @awal = '${param2Modified}'`;
    const setSqlAkhir = `SET @akhir = @tanggal`;

    //   console.log(currentDate);

    const selectSql = `
    SELECT 
    a.*, 
    b.nama_dept, 
    CAST(
      CASE a.approval WHEN 'Y' THEN 'Disetujui' WHEN 'N' THEN 'Ditolak' WHEN 'C' THEN 'Koreksi' ELSE 'Baru' END AS CHAR(10)
    ) status_app, 
    IF(
      IFNULL(c.btl, 0)> 0, 
      'Y', 
      'N'
    ) AS status_batal 
  FROM 
    tb_m_pp a 
    LEFT OUTER JOIN tb_m_dept b ON b.kode_dept = a.kode_dept 
    LEFT OUTER JOIN (
      SELECT 
        kode_pp, 
        SUM(qty_batal) btl 
      FROM 
        tb_d_pp 
      GROUP BY 
        kode_pp
    ) c ON c.kode_pp = a.kode_pp 
  WHERE 
  no_pp LIKE '${param1Modified}%' AND
  produksi LIKE '${param6Modified}'
  ${param7Modified}
    AND tgl_pp BETWEEN @awal  
    AND @akhir
    AND status LIKE '${param4Modified}%' 
    HAVING status_app LIKE '${param5Modified}'
  ORDER BY 
    no_pp 
  LIMIT 
    0, ${param8}
         `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    //   return dbEnt.query(selectSql);
    return dbEnt
        .query(setSqlTanggal, [currentDate])
        .then(() => dbEnt.query(setSqlAwal))
        .then(() => dbEnt.query(setSqlAkhir))
        .then(() => dbEnt.query(selectSql));
};

const getListPPFilter = async (ent, param1, param2, param3, param4, param5, param6, param7, param8, param9) => {
    const currentDate = new Date().toISOString().slice(0, 10);
    if (param1 === "all") {
        var param1Modified = "%";
    } else {
        var param1Modified = param1;
    }

    if (param2 === "all") {
        var param2Modified = "2000-01-01";
    } else {
        var param2Modified = param2;
    }

    if (param3 === "all") {
        var param3Modified = currentDate;
    } else {
        var param3Modified = param3;
    }

    if (param4 === "all") {
        var param4Modified = "%";
    } else {
        var param4Modified = param4;
    }

    if (param5 === "all") {
        var param5Modified = "%";
    } else {
        var param5Modified = param5;
    }

    if (param6 === "all") {
        var param6Modified = "%";
    } else {
        var param6Modified = param6;
    }

    if (param7 === "all") {
        var param7Modified = "";
    } else if (param7 === "Y") {
        var param7Modified = `AND(IFNULL(c.btl, 0) > 0)`;
    } else if (param7 === "N") {
        var param7Modified = `AND(IFNULL(c.btl, 0) = 0)`;
    }

    if (param9 === "all") {
        var param9Modified = "%";
    } else {
        var param9Modified = param9;
    }

    const setSqlTanggal = `SET @tanggal = CONCAT('${param3Modified}', ' 23:59:59')`;
    const setSqlAwal = `SET @awal = '${param2Modified}'`;
    const setSqlAkhir = `SET @akhir = @tanggal`;

    //   console.log(currentDate);

    const selectSql = `
    SELECT 
    a.*, 
    b.nama_dept, 
    CAST(
      CASE a.approval WHEN 'Y' THEN 'Disetujui' WHEN 'N' THEN 'Ditolak' WHEN 'C' THEN 'Koreksi' ELSE 'Baru' END AS CHAR(10)
    ) status_app, 
    IF(
      IFNULL(c.btl, 0)> 0, 
      'Y', 
      'N'
    ) AS status_batal 
  FROM 
    tb_m_pp a 
    LEFT OUTER JOIN tb_m_dept b ON b.kode_dept = a.kode_dept 
    LEFT OUTER JOIN (
      SELECT 
        kode_pp, 
        SUM(qty_batal) btl 
      FROM 
        tb_d_pp 
      GROUP BY 
        kode_pp
    ) c ON c.kode_pp = a.kode_pp 
  WHERE 
  no_pp LIKE '${param1Modified}%' AND
  produksi LIKE '${param6Modified}'
  ${param7Modified}
    AND tgl_pp BETWEEN @awal  
    AND @akhir
    AND status LIKE '${param4Modified}%' 
    AND dokumen LIKE '${param9Modified}%'
    HAVING status_app LIKE '${param5Modified}'
  ORDER BY 
    no_pp 
  LIMIT 
    0, ${param8}
         `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    //   return dbEnt.query(selectSql);
    return dbEnt
        .query(setSqlTanggal, [currentDate])
        .then(() => dbEnt.query(setSqlAwal))
        .then(() => dbEnt.query(setSqlAkhir))
        .then(() => dbEnt.query(selectSql));
};

const getListPPHeader = async (ent, param1) => {
    const selectSql = `
    SELECT *
    FROM tb_m_pp
    WHERE kode_pp = '${param1}'
           `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(selectSql);
};

const getListPPDetail = async (ent, param1) => {
    const selectSql = `
    SELECT a.*,
    b.no_item,
    IFNULL(udf_berat_item(a.kode_item,0),0) AS brt,
    a.qty_std * IFNULL(udf_berat_item(a.kode_item,0),0) AS berat,
    CONVERT(IF(id>0,udf_konversiqty(a.kode_item,a.sat_std,a.satuan,
      CONVERT(a.qty_sisa,DECIMAL(18,4))),0),DECIMAL(18,4)) sisa,
    CAST(0 AS DECIMAL(18,2)) stokhi,
    CAST(0 AS DECIMAL(18,2)) dijual, 
    CAST(0 AS DECIMAL(18,2)) dibeli,
    b.status,b.panjang
FROM tb_d_pp a 
  LEFT OUTER JOIN tb_m_item b ON a.kode_item=b.kode_item
WHERE a.kode_pp = '${param1}'
ORDER BY id_ket
           `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(selectSql);
};

const postSimpanPP = async (body, dbEnt, dbPoolSales, pUcode) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        const SqlQueryHeader = `
      INSERT INTO tb_m_pp
      (kode_pp, no_pp, tgl_pp, dokumen, peminta, kode_dept, keterangan, status, userid, tgl_update, produksi)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const headerValues = [
            pUcode,
            "no_pp",
            "tgl_pp",
            "dokumen",
            "peminta",
            "kode_dept",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            // "approval",
            // "tgl_approval",
            // "fdo",
            "produksi",
        ];

        const headerValuesMapped = headerValues.map((a) => {
            if (a === pUcode) {
                return pUcode;
            } else {
                return body[a] !== undefined ? body[a] : null;
            }
        });

        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        for (const detail of body.detail) {
            const SqlQueryDetail = `
        INSERT INTO tb_d_pp
        (kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh, fpp_qty, fpp_diameter, fpp_kg, fpp_btg, fpp_harga_kg, fpp_harga_btg, fpp_jarak)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

            const detailValues = [
                pUcode,
                "id_pp",
                "id",
                "id_ket",
                "stok",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "qty_sisa",
                "qty_batal",
                "tgl_butuh",
                "fpp_qty",
                "fpp_diameter",
                "fpp_kg",
                "fpp_btg",
                "fpp_harga_kg",
                "fpp_harga_btg",
                "fpp_jarak",
            ];

            const detailValuesMapped = detailValues.map((a) => {
                if (a === pUcode) {
                    return pUcode;
                } else {
                    return detail[a] !== undefined ? detail[a] : null;
                }
            });

            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
        }

        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const patchEditSimpanPP = async (body, dbEnt, dbPoolSales) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete Asli
        const SqlDeleteDetail = `DELETE FROM tb_d_pp WHERE kode_pp = '${body.kode_pp}'`;

        const deleteResult = await connection.query(SqlDeleteDetail);

        if (!deleteResult) {
            throw new Error("Gagal menghapus detail");
        }

        const SqlQueryHeader = `
    UPDATE tb_m_pp SET
      no_pp = ?,
      tgl_pp = ?,
      dokumen = ?,
      peminta = ?,
      kode_dept = ?,
      keterangan = ?,
      status = ?,
      userid = ?,
      tgl_update = ?,
      produksi = ?,
      approval = ?,
      tgl_approval = ?
    WHERE kode_pp = ?
  `;

        const headerValues = [
            "no_pp",
            "tgl_pp",
            "dokumen",
            "peminta",
            "kode_dept",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "produksi",
            "approval",
            "tgl_approval",
            "kode_pp",
        ];

        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });

        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        for (const detail of body.detail) {
            const SqlQueryDetail = `
        INSERT INTO tb_d_pp
        (kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh, fpp_qty, fpp_diameter, fpp_kg, fpp_btg, fpp_harga_kg, fpp_harga_btg, fpp_jarak)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'TMP', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

            const detailValues = [
                "kode_pp",
                "id_pp",
                "id",
                "id_ket",
                "stok",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                // "sat_std",
                "qty_std",
                "qty_sisa",
                "qty_batal",
                "tgl_butuh",
                "fpp_qty",
                "fpp_diameter",
                "fpp_kg",
                "fpp_btg",
                "fpp_harga_kg",
                "fpp_harga_btg",
                "fpp_jarak",
            ];

            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });

            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
        }

        const detailUpdate = `
    UPDATE tb_d_pp SET
    sat_std = satuan
    WHERE kode_pp = ?
    `;

        const detailUpdateValues = [body.kode_pp];

        const detailResultUpdate = await connection.query(detailUpdate, detailUpdateValues);

        await connection.commit();
        return [headerResult, detailResultUpdate];
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const get_DetailPP_Print = async (ent, param1) => {
    const SqlCall = `SET @line_num=0`;
    const selectSql = `
  SELECT @line_num:=@line_num+1 as line_num, a.*,
  i.berat,
  i.no_item,
  b.peminta,
  b.no_pp,
  b.dokumen,
  b.keterangan,
  b.tgl_pp,
  (a.qty_std*i.berat) AS jmlberat,
  p.nama_divisi,p.nama_prsh,p.alamat1,p.alamat2,p.alamat3
FROM tb_d_pp a
LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item
LEFT OUTER JOIN tb_m_pp b ON b.kode_pp = a.kode_pp
LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
WHERE b.kode_pp='${param1}'
GROUP BY a.kode_pp,a.id_pp
           `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(SqlCall).then(() => dbEnt.query(selectSql));

    // return dbEnt.query(selectSql);
};

const get_DaftarPP_Print = async (ent, tgl_awal, tgl_akhir) => {
    const SqlCall = `SET @line_num=0`;
    const selectSql = `
SELECT @line_num:=@line_num+1 as line_num, '${tgl_awal}' as tgl_awal, '${tgl_akhir}' as tgl_akhir, a.*
FROM (
SELECT 
  a.*,CONCAT(a.no_pp," [",a.status,"]")AS nopp,
  SUM(d.qty_std)*SUM(i.berat) AS jml_bobot,
  CONCAT(b.no_dept, ' - ',b.nama_dept) AS nama_dept,
  p.nama_divisi,p.nama_prsh,p.alamat1,p.alamat2,p.alamat3
FROM tb_m_pp a
LEFT OUTER JOIN tb_m_dept b ON b.kode_dept=a.kode_dept
LEFT OUTER JOIN tb_d_pp d ON d.kode_pp=a.kode_pp
LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
GROUP BY a.kode_pp
) a
WHERE a.tgl_pp BETWEEN '${tgl_awal}' AND '${tgl_akhir} 23:59:59'
           `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(SqlCall).then(() => dbEnt.query(selectSql));

    // return dbEnt.query(selectSql);
};
const patchSimpanDetailPP = async (body, dbEnt, dbPoolSales) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        const SqlQueryHeader = `
      UPDATE tb_m_pp SET
        no_pp = ?,
        tgl_pp = ?,
        dokumen = ?,
        peminta = ?,
        kode_dept = ?,
        keterangan = ?,
        status = ?,
        userid = ?,
        tgl_update = ?,
        produksi = ?,
        approval = ?,
        tgl_approval = ?
      WHERE kode_pp = ?
    `;

        const headerValues = [
            "no_pp",
            "tgl_pp",
            "dokumen",
            "peminta",
            "kode_dept",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "produksi",
            "approval",
            "tgl_approval",
            "kode_pp",
        ];

        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });

        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        for (const detail of body.detail) {
            const SqlQueryDetail = `
      UPDATE tb_d_pp
      SET 
        id = ?,
        id_ket = ?,
        stok = ?,
        kode_item = ?,
        diskripsi = ?,
        satuan = ?,
        qty = ?,
        sat_std = ?,
        qty_std = ?,
        qty_sisa = ?,
        qty_batal = ?,
        tgl_butuh = ?,
        fpp_qty = ?,
        fpp_diameter = ?,
        fpp_kg = ?,
        fpp_btg = ?,
        fpp_harga_kg = ?,
        fpp_harga_btg = ?,
        fpp_jarak = ?,
        kode_prapp = ?,
        id_prapp = ? 
      WHERE
        kode_pp = ?
        AND id_pp = ?
        `;

            const detailValues = [
                "id",
                "id_ket",
                "stok",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "qty_sisa",
                "qty_batal",
                "tgl_butuh",
                "fpp_qty",
                "fpp_diameter",
                "fpp_kg",
                "fpp_btg",
                "fpp_harga_kg",
                "fpp_harga_btg",
                "fpp_jarak",
                "kode_prapp",
                "id_prapp",
                "kode_pp",
                "id_pp",
            ];

            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });

            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
        }

        await connection.commit();
        return [headerResult];
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};
module.exports = {
    getListPP,
    getListPPHeader,
    getListPPDetail,
    postSimpanPP,
    patchEditSimpanPP,
    get_DetailPP_Print,
    get_DaftarPP_Print,
    patchSimpanDetailPP,
    getListPPFilter,
};
