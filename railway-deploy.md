# 🚂 Deploy nhanh với Railway

## Bước 1: Chuẩn bị

1. Tạo tài khoản tại [railway.app](https://railway.app)
2. Connect với GitHub account

## Bước 2: Deploy

1. **New Project** > **Deploy from GitHub repo**
2. Chọn repository chứa folder `casso-server`
3. Set **Root Directory**: `casso-server`

## Bước 3: Set Environment Variables

Trong Railway dashboard, vào **Variables** và thêm:

```env
CASSO_API_KEY=AK_CS.xxx...xxx  # Lấy từ Casso
CASSO_SECURE_TOKEN=R5G4cbnN7uSAwfTdXyz123  # Tự tạo
FIREBASE_PROJECT_ID=nha-tro-53ca7
WEBHOOK_URL=https://your-app.railway.app/webhook/handler-bank-transfer
TRANSACTION_PREFIX=PHONG
CASE_INSENSITIVE=false
EXPIRATION_DAYS=3
PORT=3000
```

## Bước 4: Upload Firebase Service Account

1. Tải Firebase service account key từ Firebase Console
2. Trong Railway, vào **Data** tab
3. Upload file `firebase-service-account-key.json`

## Bước 5: Test Deploy

Sau khi deploy xong, bạn sẽ có URL như:
```
https://casso-server-production-xxx.railway.app
```

Test health check:
```
GET https://your-app.railway.app/
```

Phải trả về:
```json
{
  "message": "🏠 Casso Webhook Server đang hoạt động!",
  "status": "healthy"
}
```

## Bước 6: Cấu hình Casso

Quay lại Casso dashboard và điền:

**Webhook URL:** 
```
https://your-app.railway.app/webhook/handler-bank-transfer
```

**Key bảo mật:** Giống `CASSO_SECURE_TOKEN`
```
R5G4cbnN7uSAwfTdXyz123
```