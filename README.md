# Casso Webhook Server

Server webhook tự động xử lý thanh toán từ Casso cho hệ thống quản lý nhà trọ.

## 🚀 Cài đặt

1. **Cài đặt dependencies:**
```bash
cd casso-server
npm install
```

2. **Cấu hình environment:**
```bash
cp .env.example .env
```
Điền thông tin trong file `.env`:
- `CASSO_API_KEY`: API key từ Casso dashboard
- `CASSO_SECURE_TOKEN`: Token bảo mật (tự tạo, 16-32 ký tự)
- `WEBHOOK_URL`: URL public của webhook endpoint
- `FIREBASE_PROJECT_ID`: ID của Firebase project

3. **Tải Firebase Service Account Key:**
- Vào Firebase Console > Project Settings > Service Accounts
- Generate new private key và lưu thành `firebase-service-account-key.json`

4. **Chạy server:**
```bash
npm run dev  # Development
npm start    # Production
```

## 📋 API Endpoints

### 1. Đăng ký Webhook
```
POST /register-webhook
```
Tự động xóa webhook cũ và tạo webhook mới trong Casso.

### 2. Đồng bộ giao dịch tức thì
```
POST /users-paid
Body: { "accountNumber": "your-bank-account" }
```

### 3. Webhook Handler (Casso gọi vào)
```
POST /webhook/handler-bank-transfer
Headers: { "secure-token": "your-secure-token" }
```

## 💡 Cách hoạt động

1. **Khách hàng chuyển khoản** với nội dung: `PHONG101 T032024`
   - `PHONG101`: Phòng số 101  
   - `T032024`: Tháng 03/2024

2. **Casso webhook** gửi thông tin giao dịch đến server

3. **Server tự động:**
   - Parse thông tin phòng và tháng từ nội dung
   - Tìm hóa đơn tương ứng trong Firebase
   - Cập nhật trạng thái hóa đơn thành "đã thanh toán"
   - Tạo phiếu thu tự động
   - Gửi thông báo cho khách hàng

## 🔧 Cấu hình Casso

1. Đăng nhập [Casso.vn](https://casso.vn)
2. Vào **Kết nối > Tích hợp**
3. Chọn **Webhook V2**
4. Nhập **Webhook URL**: `https://your-domain.com/webhook/handler-bank-transfer`
5. Nhập **Key bảo mật** (giống `CASSO_SECURE_TOKEN`)
6. Bật **Gửi kèm thông tin số dư**
7. Test và lưu

## 🌐 Deploy

### Heroku
```bash
# Tạo app Heroku
heroku create your-app-name

# Set environment variables
heroku config:set CASSO_API_KEY=your_key
heroku config:set CASSO_SECURE_TOKEN=your_token
heroku config:set WEBHOOK_URL=https://your-app.herokuapp.com/webhook/handler-bank-transfer

# Deploy
git add .
git commit -m "Deploy webhook server"
git push heroku main
```

### Railway/Render
1. Connect repository
2. Set environment variables
3. Deploy

## 🔒 Bảo mật

- ✅ Xác thực secure token
- ✅ Chống replay attack (kiểm tra ID giao dịch)
- ✅ Kiểm tra thời hạn giao dịch
- ✅ Validation đầu vào
- ✅ Log chi tiết cho debugging

## 🐛 Debug

Check logs:
```bash
heroku logs --tail  # Heroku
npm run dev         # Local
```

## ⚠️ Lưu ý quan trọng

1. **Webhook URL phải là HTTPS và public**
2. **Nội dung chuyển khoản phải đúng format**: `PHONG[số] T[MM][YYYY]`
3. **Backup Firebase service key** an toàn
4. **Monitor logs** thường xuyên để đảm bảo hoạt động ổn định