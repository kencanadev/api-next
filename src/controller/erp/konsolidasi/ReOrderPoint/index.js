const { stringToBoolean } = require("../../../../lib");
const { DataReOrderPoint } = require("../../../../models/erp/konsolidasi/ReOrderPoint");

const getDataReOrderPoint = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    const delphiParams = {
        entitas: params.entitas,
        edTglAktual: params.param1,
        edNo: params.param2,
        edNama: params.param3,
        chKategoriList: params.param4,
        cbKelompokProduk: params.param5,
        cbMerek: params.param6,
        cbJenis: params.param7,
        cbGolongan: params.param8,
        cbKlasifikasi: params.param9,
        cbWarna: params.param10,
        cbKelompokTransaksi: params.param11,
        chBulanTarget: params.param12.split(';') ?? [],
        edUDTarget: params.param13,
        rgAppTarget: stringToBoolean(params.param14),
        chBulanReal: params.param15.split(';') ?? [],
        edUDReal: params.param16,
        chBulanPO: params.param17.split(';') ?? [],
        rgAppPO: params.param18,
        chPoOutStanding: params.param19.split(';') ?? [],
        cbPoGroup: params.param20,
        chStok: params.param21.split(';') ?? [],
        chD1: stringToBoolean(params.param22),
        chD2: stringToBoolean(params.param23),
        chD3: stringToBoolean(params.param24),
        chD4: stringToBoolean(params.param25),
        chD5: stringToBoolean(params.param26),
        chD6: stringToBoolean(params.param27),
        rgTampilanData: Number(params.param28),
        rgTampilanBarang: stringToBoolean(params.param29),
    };
    try {
        const data = await DataReOrderPoint(ent, delphiParams); 
        res.json({
            status: true,
            message: 'Get Re Order Point Success',
            data: data
        })
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Get Re Order Point gagal karena waktu proses terlalu lama'
            : 'Get Re Order Point Gagal';

        res.json({
            status: false,
            message: errorMessage,
            error: error.message,
        });
    }
}

module.exports = { 
    getDataReOrderPoint
};