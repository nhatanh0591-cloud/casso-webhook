# 🚀 Deploy lên Vercel

## Bước 1: Cài Vercel CLI
```bash
npm i -g vercel
```

## Bước 2: Login Vercel
```bash
vercel login
```

## Bước 3: Deploy từ folder casso-server
```bash
cd casso-server
vercel
```

Làm theo hướng dẫn:
- Set up and deploy: **Y**
- Which scope: Chọn account của mày
- Link to existing project: **N** 
- Project name: **casso-webhook** (hoặc tên gì mày muốn)
- Directory: **./** (current directory)
- Want to override settings: **N**

## Bước 4: Set Environment Variables
```bash
# Set từng cái một
vercel env add CASSO_API_KEY
# Nhập API key của mày từ Casso

vercel env add CASSO_SECURE_TOKEN  
# Nhập token bảo mật (tự tạo 16-32 ký tự)

vercel env add FIREBASE_PROJECT_ID
# Nhập: nha-tro-53ca7

vercel env add WEBHOOK_URL
# Nhập: https://your-project-name.vercel.app/webhook/handler-bank-transfer
```

## Bước 5: Upload Firebase Service Account Key

Tạo file base64 của service account:
```bash
# Trên Windows PowerShell
$fileContent = Get-Content "firebase-service-account-key.json" -Raw
$bytes = [System.Text.Encoding]::UTF8.GetBytes($fileContent)
$encoded = [System.Convert]::ToBase64String($bytes)
echo $encoded
```

Rồi set env:
```bash
vercel env add FIREBASE_SERVICE_ACCOUNT_BASE64
# Paste cái string base64 vừa tạo
```

## Bước 6: Deploy lại
```bash
vercel --prod
```

## Bước 7: Test webhook
URL sẽ là: `https://your-project-name.vercel.app`

Test:
```bash
curl https://your-project-name.vercel.app
```

## Bước 8: Cấu hình Casso
Webhook URL: `https://your-project-name.vercel.app/webhook/handler-bank-transfer`
Key bảo mật: Cái token mày vừa set

Xong!