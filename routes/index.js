const express = require('express');
const router = express.Router();

const userUtil = require('./utils/get_user_info.util');
const syncUtil = require('./utils/sync.util');
const webhookUtil = require('./utils/webhook.util');
const firebaseUtil = require('./utils/firebase.util');

// Configuration từ environment variables
const API_KEY = process.env.CASSO_API_KEY;
const SECURE_TOKEN = process.env.CASSO_SECURE_TOKEN;
const TRANSACTION_PREFIX = process.env.TRANSACTION_PREFIX || 'PHONG';
const CASE_INSENSITIVE = process.env.CASE_INSENSITIVE === 'true';
const EXPIRATION_DAYS = parseInt(process.env.EXPIRATION_DAYS) || 3;
const WEBHOOK_URL = process.env.WEBHOOK_URL;

// Test route
router.get('/', (req, res) => {
    res.json({
        message: '🏠 Casso Webhook Server đang hoạt động!',
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

// Route đăng ký webhook và lấy thông tin user
router.post('/register-webhook', async (req, res, next) => {
    try {
        // Xóa webhook cũ (nếu có)
        try {
            await webhookUtil.deleteWebhookByUrl(WEBHOOK_URL, API_KEY);
            console.log('🗑️ Đã xóa webhook cũ');
        } catch (error) {
            console.log('ℹ️ Không có webhook cũ để xóa');
        }

        // Tạo webhook mới
        const webhookData = {
            webhook: WEBHOOK_URL,
            secure_token: SECURE_TOKEN,
            income_only: true
        };

        const newWebhook = await webhookUtil.create(webhookData, API_KEY);
        
        // Lấy thông tin user
        const userInfo = await userUtil.getDetailUser(API_KEY);

        return res.status(200).json({
            code: 200,
            message: 'Đăng ký webhook thành công!',
            data: {
                webhook: newWebhook.data,
                userInfo: userInfo.data
            }
        });
    } catch (error) {
        console.error('Error registering webhook:', error);
        next(error);
    }
});

// Route đồng bộ giao dịch tức thì
router.post('/users-paid', async (req, res, next) => {
    try {
        if (!req.body.accountNumber) {
            return res.status(400).json({
                code: 400,
                message: 'Thiếu số tài khoản (accountNumber)'
            });
        }

        await syncUtil.syncTransaction(req.body.accountNumber, API_KEY);
        
        return res.status(200).json({
            code: 200,
            message: 'Đồng bộ giao dịch thành công!',
            data: null
        });
    } catch (error) {
        console.error('Error syncing transaction:', error);
        next(error);
    }
});

// Route webhook chính - xử lý giao dịch từ Casso
router.post('/webhook/handler-bank-transfer', async (req, res, next) => {
    try {
        console.log('📩 Nhận webhook từ Casso:', JSON.stringify(req.body, null, 2));

        // B1: Kiểm tra secure token
        const receivedToken = req.header('secure-token');
        if (!receivedToken || receivedToken !== SECURE_TOKEN) {
            console.log('❌ Token không hợp lệ');
            return res.status(401).json({
                code: 401,
                message: 'Missing secure-token or wrong secure-token'
            });
        }

        // B2: Xử lý dữ liệu giao dịch
        const transactions = Array.isArray(req.body.data) ? req.body.data : [req.body.data];
        
        for (const transaction of transactions) {
            try {
                console.log(`🔍 Xử lý giao dịch: ${transaction.id}`);

                // Kiểm tra giao dịch đã được xử lý chưa
                const isProcessed = await firebaseUtil.isTransactionProcessed(transaction.id);
                if (isProcessed) {
                    console.log(`⚠️ Giao dịch ${transaction.id} đã được xử lý trước đó`);
                    continue;
                }

                // Parse thông tin từ nội dung giao dịch
                const orderInfo = webhookUtil.parseOrderId(
                    CASE_INSENSITIVE, 
                    TRANSACTION_PREFIX, 
                    transaction.description
                );

                if (!orderInfo) {
                    console.log(`❌ Không parse được thông tin từ: "${transaction.description}"`);
                    continue;
                }

                console.log(`📋 Parse được: Phòng ${orderInfo.room}, Tháng ${orderInfo.period}/${orderInfo.year}`);

                // Kiểm tra giao dịch còn hạn không
                const transactionDate = new Date(transaction.transactionDateTime);
                const daysDiff = (new Date().getTime() - transactionDate.getTime()) / (1000 * 3600 * 24);
                
                if (daysDiff >= EXPIRATION_DAYS) {
                    console.log(`⏰ Giao dịch đã quá hạn (${Math.floor(daysDiff)} ngày)`);
                    continue;
                }

                // Tìm hóa đơn tương ứng
                const bill = await firebaseUtil.findBillByRoomAndPeriod(
                    orderInfo.room, 
                    orderInfo.period, 
                    orderInfo.year
                );

                if (!bill) {
                    console.log(`❌ Không tìm thấy hóa đơn cho phòng ${orderInfo.room}, tháng ${orderInfo.period}/${orderInfo.year}`);
                    continue;
                }

                // Kiểm tra số tiền
                if (transaction.amount < bill.totalAmount) {
                    console.log(`💰 Số tiền không đủ: ${transaction.amount} < ${bill.totalAmount}`);
                    // Có thể thêm logic xử lý thanh toán một phần ở đây
                    continue;
                }

                // Cập nhật trạng thái hóa đơn
                await firebaseUtil.updateBillStatus(bill.id, transaction);

                // Tạo phiếu thu tự động
                await firebaseUtil.createTransaction(bill, transaction);

                console.log(`✅ Đã xử lý thành công giao dịch ${transaction.id} cho hóa đơn ${bill.id}`);

            } catch (error) {
                console.error(`❌ Lỗi xử lý giao dịch ${transaction.id}:`, error);
                // Tiếp tục xử lý các giao dịch khác
            }
        }

        return res.status(200).json({
            code: 200,
            message: 'success',
            data: null
        });
        
    } catch (error) {
        console.error('Webhook handler error:', error);
        next(error);
    }
});

module.exports = router;