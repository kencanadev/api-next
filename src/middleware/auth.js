const jwt = require("jsonwebtoken"); // Json Web Token

//Menentukan kunci rahasia (secret key)
const secretKey = "kunci_rahasia";

// Middleware untuk memeriksa token di setiap permintaan
const authenticateToken = (req, res, next) => {
    // Mendapatkan token dari header Authorization
    const authHeader = req.headers["authorization"];
    // const token = authHeader && authHeader.split(' ')[1];
    const token = authHeader;

    // Jika token tidak ada, kirim 401 Unauthorized
    console.log(authHeader);
    // console.log(authHeader.split(' ')[1]);
    if (!token) {
        res.status(401).json({
            status: false,
            message: "Unauthorized",
        });
        //   return res.sendStatus(401);
    }

    // Verifikasi token menggunakan secret key
    jwt.verify(token, secretKey, (err, user) => {
        // Jika verifikasi gagal, kirim 403 Forbidden
        if (err) {
            res.status(403).json({
                status: false,
                message: "Forbidden",
                // statusmessage: err,
            });
            // return res.sendStatus(403);
        }

        // Jika verifikasi berhasil, simpan informasi pengguna di objek req
        req.user = user;
        next();
    });
};

module.exports = authenticateToken;
