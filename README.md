# Product Management System

Ứng dụng quản lý sản phẩm Full-stack, hỗ trợ đăng nhập bằng tên người dùng và mật khẩu, xác thực JWT và quản lý sản phẩm (CRUD).

## 1. Chức năng

- Đăng nhập và đăng xuất.
- Xác thực và bảo vệ API bằng JWT.
- Xem danh sách, thêm, sửa và xóa sản phẩm.
- Lưu trữ dữ liệu bằng MySQL.
- Kiểm thử API trực tiếp bằng Swagger UI.

### Tài khoản mặc định

| Username | Password |
|---|---|
| `admin` | `123456` |

> Tài khoản cố định này chỉ dành cho bài tập và môi trường phát triển.

## 2. Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Backend | ASP.NET Core 10 Web API (MVC) |
| Frontend | React, Vite, JavaScript, CSS |
| Database | MySQL |
| ORM | Entity Framework Core, MySql.EntityFrameworkCore |
| Authentication | JWT Bearer |
| HTTP Client | Axios |
| Routing | React Router DOM |
| API Documentation | OpenAPI / Swagger UI (Swashbuckle) |

## 3. Cấu trúc dự án

```text
ProductManagement/
├── ProductManagement.API/
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── ProductsController.cs
│   ├── Data/
│   │   └── AppDbContext.cs
│   ├── DTOs/
│   │   └── LoginRequest.cs
│   ├── Models/
│   │   └── Product.cs
│   ├── Migrations/
│   ├── Properties/
│   ├── Program.cs
│   ├── appsettings.json
│   └── ProductManagement.API.csproj
├── product-management-client/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   └── Products.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── productService.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
└── README.md
```

Luồng xử lý: React → Axios → ASP.NET Core Controllers → Entity Framework Core → MySQL.

## 4. Yêu cầu môi trường

Cài đặt các công cụ sau trên Windows hoặc macOS:

- [Git](https://git-scm.com/downloads)
- [.NET SDK 10](https://dotnet.microsoft.com/download/dotnet/10.0) (SDK, không chỉ Runtime)
- [Node.js](https://nodejs.org/) và npm: khuyến nghị Node.js 24 LTS, hoặc phiên bản đáp ứng yêu cầu của Vite trong dự án.
- [MySQL Community Server](https://dev.mysql.com/downloads/mysql/): MySQL 8.x, đã khởi động dịch vụ.
- [Visual Studio Code](https://code.visualstudio.com/) (không bắt buộc).
- [DBeaver](https://dbeaver.io/download/) (không bắt buộc, dùng để quản lý database).

Kiểm tra trong Terminal (macOS) hoặc PowerShell (Windows):

```bash
git --version
dotnet --list-sdks
node -v
npm -v
mysql --version
```

Nếu lệnh `mysql` không được nhận diện nhưng MySQL Server đã cài đặt, có thể dùng MySQL Workbench hoặc DBeaver thay thế để thực hiện các câu lệnh SQL.

## 5. Clone dự án

Sao chép URL HTTPS tại nút **Code** của repository GitHub. Thay URL mẫu bên dưới bằng URL thật:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git ProductManagement
cd ProductManagement
```

Nếu đã clone từ trước, chỉ cần vào thư mục repository và chạy `git pull` để cập nhật (lưu hoặc commit thay đổi cục bộ trước nếu cần).

## 6. Cài đặt Backend

### 6.1. Khôi phục thư viện NuGet

Từ thư mục gốc dự án:

```bash
cd ProductManagement.API
dotnet restore
dotnet build
```

Không cần cài lại từng package bằng `dotnet add package`: các dependency đã được khai báo trong file `.csproj`.

### 6.2. Tạo MySQL database

Đảm bảo MySQL Server đang chạy, mặc định tại `localhost:3306`.

```bash
mysql -u root -p
```

Nhập mật khẩu MySQL của máy đang sử dụng, sau đó chạy:

```sql
CREATE DATABASE IF NOT EXISTS product_management_db;
EXIT;
```

Có thể thực hiện câu lệnh `CREATE DATABASE` bằng DBeaver hoặc MySQL Workbench.

### 6.3. Cấu hình kết nối và JWT

Trong thư mục Backend, kiểm tra file `appsettings.json`. Cấu hình cần có các trường sau (đây là ví dụ cấu hình, không phải mật khẩu thực tế):

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=product_management_db;User=root;Password=YOUR_PASSWORD;"
  },
  "Jwt": {
    "Key": "REPLACE_WITH_YOUR_OWN_RANDOM_SECRET_AT_LEAST_32_BYTES",
    "Issuer": "ProductManagement.API",
    "Audience": "ProductManagement.Client",
    "ExpireMinutes": 120
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

Khuyến nghị lưu mật khẩu MySQL và khóa JWT bằng .NET User Secrets thay vì ghi thông tin thật vào file được Git theo dõi.

Đứng trong thư mục `ProductManagement.API`:

```bash
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Port=3306;Database=product_management_db;User=root;Password=YOUR_PASSWORD;"
dotnet user-secrets set "Jwt:Key" "YOUR_RANDOM_SECRET_AT_LEAST_32_BYTES_LONG"
```

Thay `YOUR_PASSWORD` bằng mật khẩu thật và thay giá trị khóa JWT mẫu bằng khóa ngẫu nhiên riêng dài ít nhất 32 byte. Có thể tạo khóa trên macOS bằng `openssl rand -hex 32`; trên PowerShell bằng `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))` (PowerShell 7 trên .NET hiện đại).

Giữ nguyên `Issuer`, `Audience` và `ExpireMinutes` như cấu hình trên. User Secrets được đọc mặc định trong môi trường Development; đây là giải pháp dành cho phát triển local, không phải kho bí mật production. Không commit mật khẩu hoặc khóa thật lên GitHub.

### 6.4. Cài Entity Framework CLI

Kiểm tra:

```bash
dotnet ef --version
```

Nếu chưa cài, chọn phiên bản 10.0.x phù hợp với EF Core Design trong `.csproj`. Ví dụ với phiên bản 10.0.15 đã dùng trong hướng dẫn xây dựng dự án:

```bash
dotnet tool install --global dotnet-ef --version 10.0.15
```

Nếu đã cài nhưng phiên bản không tương thích:

```bash
dotnet tool update --global dotnet-ef --version 10.0.15
```

Nếu macOS không tìm thấy công cụ:

```bash
export PATH="$PATH:$HOME/.dotnet/tools"
```

Trên Windows PowerShell, nếu cần bổ sung PATH cho phiên hiện tại:

```powershell
$env:Path += ";$HOME\.dotnet\tools"
```

### 6.5. Chạy Migration

Nếu dùng User Secrets, đặt môi trường Development cho Terminal hiện tại trước khi chạy EF.

macOS:

```bash
export ASPNETCORE_ENVIRONMENT=Development
export DOTNET_ENVIRONMENT=Development
```

Windows PowerShell:

```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:DOTNET_ENVIRONMENT = "Development"
```

Áp dụng các Migration đã có trong repository:

```bash
dotnet ef migrations list
dotnet ef database update
```

Không cần chạy `dotnet ef migrations add InitialCreate` nếu repository đã chứa Migration. Nếu repository thực sự chưa có Migration nào, mới chạy:

```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Sau khi thành công, database dự kiến có hai bảng: `Products` và `__EFMigrationsHistory`.

### 6.6. Khởi động Backend

Giữ môi trường Development như ở bước trước và chạy:

```bash
dotnet run --no-launch-profile --urls http://localhost:5000
```

- Backend: http://localhost:5000
- Swagger UI: http://localhost:5000/swagger/index.html
- OpenAPI JSON: http://localhost:5000/swagger/v1/swagger.json

Giữ Terminal này chạy trong suốt quá trình sử dụng ứng dụng. Nếu truy cập địa chỉ gốc Backend thấy HTTP 404 thì có thể là bình thường vì ứng dụng chỉ cung cấp các API và Swagger, không có trang chủ riêng.

## 7. Cài đặt Frontend

Mở Terminal thứ hai tại thư mục gốc `ProductManagement`:

```bash
cd product-management-client
npm ci
```

Nếu repository chưa có `package-lock.json`, dùng `npm install` thay thế. Nên lưu `package-lock.json` vào Git để tái lập các dependency.

Kiểm tra file `src/services/api.js`. Phiên bản hiện tại sử dụng địa chỉ Backend trực tiếp:

```javascript
baseURL: "http://localhost:5000/api",
```

Nếu bản source sử dụng `import.meta.env.VITE_API_URL` thay cho URL trực tiếp, tạo file `.env` tại thư mục Frontend với nội dung:

```env
VITE_API_URL=http://localhost:5000/api
```

Không lưu mật khẩu hoặc JWT secret trong các biến `VITE_`, vì chúng có thể xuất hiện trong code phía trình duyệt.

Chạy Frontend:

```bash
npm run dev -- --host localhost --port 5173 --strictPort
```

Truy cập **http://localhost:5173** và đăng nhập bằng `admin` / `123456`.

> Cần mở đồng thời Backend và Frontend. Nếu đổi cổng Backend, cập nhật URL API ở Frontend. Nếu đổi cổng Frontend hoặc hostname, cập nhật `WithOrigins(...)` trong cấu hình CORS tại `Program.cs` và khởi động lại Backend.

## 8. Danh sách API

| Method | Endpoint | Chức năng | JWT |
|---|---|---|---|
| POST | `/api/auth/login` | Đăng nhập | Không |
| GET | `/api/products` | Danh sách sản phẩm | Có |
| GET | `/api/products/{id}` | Chi tiết sản phẩm | Có |
| POST | `/api/products` | Thêm sản phẩm | Có |
| PUT | `/api/products/{id}` | Cập nhật sản phẩm | Có |
| DELETE | `/api/products/{id}` | Xóa sản phẩm | Có |

### Kiểm thử bằng Swagger

1. Mở http://localhost:5000/swagger/index.html.
2. Chọn `POST /api/Auth/login` → **Try it out**.
3. Nhập JSON và nhấn **Execute**:

```json
{
  "username": "admin",
  "password": "123456"
}
```

4. Copy giá trị `token` trong response thành công (HTTP 200).
5. Nhấn **Authorize**, dán token (không thêm tiền tố `Bearer` trong ô của cơ chế HTTP Bearer), rồi xác nhận.
6. Thử các API sản phẩm. Ví dụ body cho POST hoặc PUT:

```json
{
  "name": "MacBook Air",
  "price": 25000000,
  "quantity": 10,
  "category": "Laptop",
  "description": "Sample product"
}
```

7. Kiểm tra GET, PUT, DELETE với ID thực tế. POST thành công trả HTTP 201; GET, PUT và DELETE thành công trả HTTP 200 theo Controller hiện tại.
8. Bỏ xác thực trong Swagger và gọi GET sản phẩm: phải trả HTTP 401.

## 9. Kiểm thử giao diện và Build

- [ ] Đăng nhập sai mật khẩu bị từ chối.
- [ ] Đăng nhập đúng chuyển sang màn hình quản lý sản phẩm.
- [ ] Thêm, xem, sửa và xóa sản phẩm thành công.
- [ ] Tải lại trang vẫn duy trì đăng nhập khi token còn hạn.
- [ ] Đăng xuất và truy cập `/products` khi chưa đăng nhập bị chuyển về Login.
- [ ] Kiểm tra dữ liệu được lưu trong MySQL.

Build Backend (trong `ProductManagement.API`):

```bash
dotnet build
```

Build Frontend (trong `product-management-client`):

```bash
npm run build
```

Vite tạo thư mục `dist/` sau khi Build thành công. Đây chỉ là bước đóng gói Frontend; Backend vẫn phải được chạy riêng.

## 10. Xử lý lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| `net10.0` không được hỗ trợ | Cài .NET SDK 10, kiểm tra `dotnet --list-sdks`. |
| `dotnet ef` không tìm thấy | Cài EF CLI và kiểm tra PATH. |
| `Access denied for user` | Kiểm tra tài khoản, mật khẩu, quyền MySQL và Connection String. |
| `Table ... Products doesn't exist` | Kiểm tra database, chạy `dotnet ef database update`. |
| `vite:command-lock` | Vite đang chạy ở Terminal khác. Dùng server hiện có hoặc dừng bằng Ctrl+C trước khi chạy lại. |
| `Failed to resolve import` | Kiểm tra `src/services/api.js`, `authService.js`, `productService.js` và tên file đúng chữ hoa/thường. |
| `cat is not defined` | Xóa các dòng lệnh shell `cat`/`EOF` vô tình dán vào JavaScript. |
| `Network Error` / lỗi CORS | Kiểm tra Backend đang chạy, URL API và origin `http://localhost:5173`. |
| HTTP 401 | Đăng nhập lại để lấy JWT hợp lệ; kiểm tra cấu hình JWT nếu lỗi vẫn xảy ra. |
| Swagger trả 404 | Kiểm tra môi trường Development và đúng cổng Backend. |

Nếu dùng macOS và cần tìm tiến trình chiếm cổng:

```bash
lsof -iTCP:5173 -sTCP:LISTEN
lsof -iTCP:5000 -sTCP:LISTEN
```

Trên Windows PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 5173,5000 -State Listen -ErrorAction SilentlyContinue
```

Xác định đúng tiến trình trước khi dừng. Nếu một ứng dụng khác đang dùng cổng 5000 (chẳng hạn AirPlay Receiver trên macOS), có thể chọn cổng Backend khác và cập nhật URL API tương ứng.

## 11. Lưu ý khi đưa dự án lên GitHub

Nên có `.gitignore` ở thư mục gốc, ví dụ:

```gitignore
**/bin/
**/obj/
**/node_modules/
**/dist/
.vs/
.DS_Store
**/.env
**/.env.local
**/.env.*.local
**/appsettings.Local.json
```

Giữ lại source code, `.csproj`, `Migrations`, `package.json`, `package-lock.json` và `appsettings.json` đã loại bỏ bí mật. Không cần push thư mục dependency hoặc output build.

Nếu mật khẩu hoặc JWT secret đã từng được commit, việc thêm `.gitignore` không xóa chúng khỏi lịch sử Git; cần đổi các bí mật đó và xử lý lịch sử repository nếu cần.

## 12. Phạm vi sử dụng

Dự án được xây dựng phục vụ học tập ASP.NET Core MVC Web API và React. Tài khoản hardcode, JWT lưu trong localStorage, HTTP local và kiểm thử thủ công là các lựa chọn đơn giản hóa. Trước khi triển khai production cần bổ sung quản lý người dùng, băm mật khẩu, HTTPS, quản lý bí mật, chiến lược lưu token an toàn hơn và kiểm thử tự động.
