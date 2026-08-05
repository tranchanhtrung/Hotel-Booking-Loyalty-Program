# Hướng Dẫn Deploy Ứng Dụng & Database L'Horizon Resort lên Microsoft Azure

Tài liệu này hướng dẫn từng bước thiết lập cơ sở dữ liệu **Azure Database for PostgreSQL Flexible Server** và triển khai ứng dụng full-stack Node.js Express + React trên **Azure App Service** hoặc **Azure Container Apps**.

---

## 📋 Danh Sách Cấu Trúc Database Đã Cung Cấp

Hệ thống đã chuẩn bị sẵn sàng các tập tin cấu hình database chuyên nghiệp:
1. `schema.sql`: Tập tin chứa toàn bộ định nghĩa bảng DDL PostgreSQL (`rooms`, `bookings`, `members`, `loyalty_tiers`, `promotions`, `hotel_settings`), khóa ngoại và chỉ mục tối ưu hóa tốc độ truy vấn.
2. `server/db.ts`: Module kết nối PostgreSQL với cơ chế **Connection Pooling**, hỗ trợ SSL bắt buộc của Azure và tự động khởi tạo bảng/dữ liệu mẫu khi ứng dụng khởi động lần đầu.
3. `server.ts`: Máy chủ Express REST API cung cấp đầy đủ API endpoint (`/api/rooms`, `/api/bookings`, `/api/loyalty-tiers`, `/api/health`).
4. `scripts/init-db.ts`: Script tạo bảng cơ sở dữ liệu (`npm run db:init`).
5. `scripts/seed-db.ts`: Script nạp dữ liệu mẫu 10 hạng phòng & 5 cấp bậc Loyalty (`npm run db:seed`).
6. `Dockerfile`: Docker Container multi-stage siêu nhẹ tối ưu hóa cho Azure Container Registry (ACR).

---

## 🛠️ Bước 1: Tạo Database PostgreSQL trên Azure (Azure Portal hoặc CLI)

### Cách A: Qua Azure CLI (Nhanh nhất)
Mở Azure CLI / Cloud Shell và chạy các lệnh sau:

```bash
# 1. Tạo Resource Group
az group create --name rg-aurorahotel-prod --location southeastasia

# 2. Tạo Azure Database for PostgreSQL Flexible Server
az postgres flexible-server create \
  --resource-group rg-aurorahotel-prod \
  --name aurora-hotel-db-server \
  --location southeastasia \
  --admin-user auroraadmin \
  --admin-password 'YourStrongPassword123!' \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --storage-size 32 \
  --database-name aurora_hotel

# 3. Mở Firewall cho phép kết nối từ ứng dụng Azure (Allow Azure Services)
az postgres flexible-server firewall-rule create \
  --resource-group rg-aurorahotel-prod \
  --name aurora-hotel-db-server \
  --rule-name AllowAllAzureIPs \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```

### Cách B: Qua Azure Portal (Giao diện đồ họa)
1. Vào **Azure Portal** -> Tìm kiếm **Azure Database for PostgreSQL flexible servers**.
2. Nhấn **Create** -> Chọn Resource Group (hoặc tạo mới `rg-aurorahotel-prod`).
3. Đặt Server name (ví dụ: `aurora-hotel-db-server`), vùng `Southeast Asia` (Singapore).
4. Thiết lập Admin Username & Password.
5. Tại tab **Networking**: Tích chọn **Allow public access from any Azure service within Azure to this server**.
6. Nhấn **Review + create** -> **Create**.

---

## 🚀 Bước 2: Chạy Migration & Khởi Tạo Dữ Liệu Ban Đầu

Sau khi Database đã tạo thành công trên Azure, bạn có thể chạy script khởi tạo từ máy cục bộ (local):

```bash
# Thiết lập chuỗi kết nối Database Azure trong biến môi trường
export DATABASE_URL="postgres://auroraadmin:YourStrongPassword123!@aurora-hotel-db-server.postgres.database.azure.com:5432/aurora_hotel?sslmode=require"

# 1. Chạy tạo bảng cơ sở dữ liệu
npm run db:init

# 2. Chạy nạp dữ liệu phòng & gói Loyalty mẫu
npm run db:seed
```

---

## 🌐 Bước 3: Deploy Web App lên Azure App Service

### Cách 1: Deploy qua Azure CLI & App Service (Node.js Code Zip/Git)

```bash
# 1. Tạo App Service Plan (B1 hoặc Free/Basic)
az appservice plan create \
  --name plan-aurorahotel \
  --resource-group rg-aurorahotel-prod \
  --sku B1 \
  --is-linux

# 2. Tạo Web App trên Linux Node.js 20
az webapp create \
  --resource-group rg-aurorahotel-prod \
  --plan plan-aurorahotel \
  --name aurora-hotel-app \
  --runtime "NODE:20-lts"

# 3. Cấu hình biến môi trường kết nối Database trên Azure App Service
az webapp config appsettings set \
  --resource-group rg-aurorahotel-prod \
  --name aurora-hotel-app \
  --settings \
    DATABASE_URL="postgres://auroraadmin:YourStrongPassword123!@aurora-hotel-db-server.postgres.database.azure.com:5432/aurora_hotel?sslmode=require" \
    NODE_ENV="production" \
    PORT="3000"

# 4. Deploy ứng dụng
az webapp up \
  --resource-group rg-aurorahotel-prod \
  --name aurora-hotel-app \
  --os-type Linux
```

### Cách 2: Deploy qua Azure Container Apps / Docker Container
Nếu bạn sử dụng Docker Container:

```bash
# 1. Tạo Container Registry (ACR)
az acr create --resource-group rg-aurorahotel-prod --name acraurorahotel --sku Basic --admin-enabled true

# 2. Build & Push Image lên Azure ACR
az acr build --registry acraurorahotel --image aurora-hotel-app:latest .

# 3. Tạo Azure Container App
az containerapp create \
  --name aurora-hotel-app \
  --resource-group rg-aurorahotel-prod \
  --image acraurorahotel.azurecr.io/aurora-hotel-app:latest \
  --target-port 3000 \
  --ingress external \
  --env-vars \
    "DATABASE_URL=postgres://auroraadmin:YourStrongPassword123!@aurora-hotel-db-server.postgres.database.azure.com:5432/aurora_hotel?sslmode=require" \
    "NODE_ENV=production"
```

---

## 🔍 Kiểm Tra & Xác Nhận Kiểm Tra Chẩn Đoán (Healthcheck)

Sau khi deploy xong, bạn có thể kiểm tra trạng thái kết nối Database thời gian thực bằng cách truy cập:
`https://<your-app-name>.azurewebsites.net/api/health`

Kết quả trả về dạng JSON xác nhận kết nối thành công:
```json
{
  "status": "ok",
  "timestamp": "2026-08-04T21:20:00.000Z",
  "database": {
    "status": "connected",
    "serverTime": "2026-08-04T21:20:00.000Z",
    "provider": "Azure PostgreSQL / External"
  }
}
```
