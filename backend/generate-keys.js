const crypto = require('crypto');

console.log('\n🔐 SUAS NOVAS CHAVES SEGURAS:\n');

const encryptionKey = crypto.randomBytes(32).toString('hex');
const jwtSecret = crypto.randomBytes(64).toString('base64');

console.log('ENCRYPTION_KEY=' + encryptionKey);
console.log('JWT_SECRET=' + jwtSecret);

console.log('\n✅ Copie as 2 linhas acima e cole no arquivo backend/.env\n');