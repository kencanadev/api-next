const { ListAnalisaAktivitasPengiriman } = require("../../../../models/erp/persediaan/AnalisaAktivitasPengiriman");

const getListAnalisaAktivitasPengiriman = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;

    try {
        const [data] = await ListAnalisaAktivitasPengiriman(ent, params);
        const formattedData = data.map(item => {
            return {
                ...item,
                tgl_sj: item.tgl_sj.toString('utf8'),
            };
        });

        res.json({
            status: true,
            message: 'Get getListAnalisaAktivitasPengiriman Succes',
            data: formattedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
}

module.exports = {
    getListAnalisaAktivitasPengiriman,
}