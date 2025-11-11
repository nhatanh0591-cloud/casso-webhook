const axios = require('axios');

// Test webhook server
async function testWebhook() {
    const baseUrl = 'http://localhost:4300';
    
    try {
        // Test 1: Health check
        console.log('🏥 Testing health check...');
        const health = await axios.get(baseUrl);
        console.log('✅ Health check:', health.data.message);
        
        // Test 2: Mock webhook data
        console.log('\n📩 Testing webhook handler...');
        const mockWebhookData = {
            error: 0,
            data: {
                id: 123456,
                reference: "BANK_REF_123",
                description: "PHONG101 T032024",
                amount: 2500000,
                runningBalance: 25000000,
                transactionDateTime: "2024-03-15 10:30:00",
                accountNumber: "88888888",
                bankName: "VPBank",
                bankAbbreviation: "VPB"
            }
        };
        
        const webhookResponse = await axios.post(
            `${baseUrl}/webhook/handler-bank-transfer`,
            mockWebhookData,
            {
                headers: {
                    'secure-token': process.env.CASSO_SECURE_TOKEN || 'test-token',
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('✅ Webhook response:', webhookResponse.data);
        
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

// Test register webhook
async function testRegisterWebhook() {
    const baseUrl = 'http://localhost:4300';
    
    try {
        console.log('\n🔗 Testing webhook registration...');
        const response = await axios.post(`${baseUrl}/register-webhook`);
        console.log('✅ Register webhook:', response.data);
    } catch (error) {
        console.error('❌ Register failed:', error.response?.data || error.message);
    }
}

// Run tests
async function runTests() {
    console.log('🚀 Starting webhook tests...\n');
    
    await testWebhook();
    await testRegisterWebhook();
    
    console.log('\n✨ Tests completed!');
}

if (require.main === module) {
    runTests();
}

module.exports = { testWebhook, testRegisterWebhook };