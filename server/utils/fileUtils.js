const fs = require('fs');
const path = require('path');

const getIpAddressFromFile = (filePath) => {
    const fullPath = filePath || path.join(__dirname, '..', '..', 'IPV4.txt');
    try {
        const ipAddress = fs.readFileSync(fullPath, 'utf8').trim();
        return ipAddress;
    } catch (err) {
        console.error(`Error reading IP address from ${fullPath}: ${err.message}. Defaulting to localhost.`);
        return 'localhost';
    }
};

module.exports = { getIpAddressFromFile };