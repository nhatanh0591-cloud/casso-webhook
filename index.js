require('dotenv').config({ path: '.env' });
const app = require('./app');

async function main() {
    const PORT = process.env.PORT || 4300;
    
    app.listen(PORT, () => {
        console.log(`🚀 Casso Webhook Server đang chạy trên port ${PORT}`);
        console.log(`📋 Webhook URL: ${process.env.WEBHOOK_URL || `http://localhost:${PORT}/webhook/handler-bank-transfer`}`);
    });
}

main();