const admin = require('firebase-admin');

// Khởi tạo Firebase Admin SDK
if (!admin.apps.length) {
    try {
        // Nếu có service account key file
        const serviceAccount = require('../firebase-service-account-key.json');
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            projectId: process.env.FIREBASE_PROJECT_ID
        });
    } catch (error) {
        // Fallback sử dụng Application Default Credentials (trên production)
        admin.initializeApp({
            projectId: process.env.FIREBASE_PROJECT_ID
        });
    }
}

const db = admin.firestore();

// Khởi tạo Firebase Admin SDK cho Vercel
if (!admin.apps.length) {
    try {
        // Kiểm tra xem có base64 service account không
        if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
            const serviceAccountBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
            const serviceAccountJson = Buffer.from(serviceAccountBase64, 'base64').toString('utf8');
            const serviceAccount = JSON.parse(serviceAccountJson);
            
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: process.env.FIREBASE_PROJECT_ID
            });
        } else {
            // Fallback cho local development
            const serviceAccount = require('../firebase-service-account-key.json');
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                projectId: process.env.FIREBASE_PROJECT_ID
            });
        }
    } catch (error) {
        console.error('Firebase init error:', error);
        // Fallback sử dụng Application Default Credentials
        admin.initializeApp({
            projectId: process.env.FIREBASE_PROJECT_ID
        });
    }
}

const firebaseUtil = {
    // Tìm hóa đơn theo phòng và tháng
    findBillByRoomAndPeriod: async (room, period, year) => {
        try {
            const billsRef = db.collection('bills');
            const snapshot = await billsRef
                .where('room', '==', room)
                .where('period', '==', period.toString())
                .where('status', '==', 'unpaid')
                .get();

            if (snapshot.empty) {
                return null;
            }

            // Lấy hóa đơn đầu tiên (có thể có nhiều hóa đơn cùng phòng/tháng)
            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data()
            };
        } catch (error) {
            console.error('Error finding bill:', error);
            throw error;
        }
    },

    // Cập nhật trạng thái hóa đơn thành đã thanh toán
    updateBillStatus: async (billId, transactionData) => {
        try {
            const billRef = db.collection('bills').doc(billId);
            
            // Cập nhật hóa đơn
            await billRef.update({
                status: 'paid',
                paidAmount: transactionData.amount,
                paidDate: new Date().toISOString().split('T')[0],
                cassoTransactionId: transactionData.id,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            console.log(`✅ Đã cập nhật hóa đơn ${billId} thành trạng thái 'paid'`);
            return true;
        } catch (error) {
            console.error('Error updating bill status:', error);
            throw error;
        }
    },

    // Tạo phiếu thu tự động
    createTransaction: async (billData, transactionData) => {
        try {
            const transactionCode = `PT${new Date().toISOString().replace(/\D/g, '').slice(0, 12)}`;
            
            const transaction = {
                type: 'income',
                code: transactionCode,
                buildingId: billData.buildingId,
                room: billData.room,
                customerId: billData.customerId,
                billId: billData.id,
                title: `Thu tiền phòng ${billData.room} - Tháng ${billData.period}`,
                payer: `Khách hàng phòng ${billData.room}`,
                date: new Date().toISOString().split('T')[0],
                amount: transactionData.amount,
                approved: true,
                cassoTransactionId: transactionData.id,
                cassoReference: transactionData.reference,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            };

            const transactionRef = await db.collection('transactions').add(transaction);
            console.log(`✅ Đã tạo phiếu thu tự động: ${transactionRef.id}`);
            
            return transactionRef.id;
        } catch (error) {
            console.error('Error creating transaction:', error);
            throw error;
        }
    },

    // Kiểm tra giao dịch đã xử lý chưa (chống trùng lặp)
    isTransactionProcessed: async (cassoTransactionId) => {
        try {
            const transactionRef = db.collection('transactions');
            const snapshot = await transactionRef
                .where('cassoTransactionId', '==', cassoTransactionId)
                .get();

            return !snapshot.empty;
        } catch (error) {
            console.error('Error checking transaction:', error);
            return false;
        }
    }
};

module.exports = firebaseUtil;