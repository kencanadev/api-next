const fs = require("fs");

// Simpan token ke dalam file dengan base64
const saveToken = (token, filePath) => {
    let storedTokens = readTokens(filePath);
    if (!storedTokens) {
        storedTokens = [];
    }
    storedTokens.push(Buffer.from(token).toString("base64"));
    fs.writeFileSync(filePath, JSON.stringify(storedTokens), "utf8");
};
// Baca data token dari file
const readTokens = (filePath) => {
    if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, "utf8");
        return JSON.parse(data);
    }
    return [];
};

// Verifikasi token
const verifyToken = (token, filePath) => {
    const storedTokens = readTokens(filePath);
    if (storedTokens && storedTokens.length > 0) {
        for (const storedToken of storedTokens) {
            if (storedToken === token) {
                return true;
            }
        }
    }
    return false;
};
module.exports = {
    saveToken,
    readTokens,
    verifyToken,
};
