# StartupMatch — Nền tảng kết nối Startup và Nhân tài

**StartupMatch** là ứng dụng web Fullstack giúp kết nối các **Startup** (cần tìm kiếm cộng tác viên, nhân sự cho dự án khởi nghiệp) với các **Ứng viên / Nhân tài** (mong muốn tham gia và đóng góp vào các dự án tiềm năng), đồng thời cung cấp không gian quản lý dự án, thành viên, công việc, tài liệu và đánh giá.

---

## Kiến trúc & Công nghệ sử dụng

Dự án được tổ chức theo mô hình **Client–Server** với 2 thư mục độc lập `Frontend/` và `Backend/`:

### Frontend (`Frontend/`)
- **Core:** React 19, Vite 8
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS v4, PostCSS
- **Linter:** Oxlint (`npm run lint`)
- **Kiến trúc:** Feature-based (`auth`, `projects`, `dashboard`), giao tiếp Backend qua `fetch` client (`src/services/apiClients.js`) sử dụng JWT (`x-auth-token`).

### Backend (`Backend/`)
- **Runtime & Framework:** Node.js, Express 5
- **Database:** MongoDB với Mongoose 9
- **Authentication & Security:** JSON Web Token (`jsonwebtoken`), `bcrypt`, `express-rate-limit` (giới hạn tần suất đăng nhập, đăng ký và API), `cors`
- **Validation:** Joi & `joi-password-complexity`
- **File Upload & Storage:** Multer (memory storage, tối đa 15MB/file) & Cloudinary

---

## Cấu trúc thư mục

```text
startup-platform/
├── Backend/
│   ├── config/          # Cấu hình Cloudinary & Multer
│   ├── controllers/     # Xử lý logic nghiệp vụ (auth, user, project, task, member, document, review, application)
│   ├── middlewares/     # Xác thực JWT & rate limiter (login, register, api)
│   ├── models/          # Mongoose schemas (user, project, application, task, memberList, document, review, chatRoom, message)
│   ├── routes/          # Định tuyến REST API
│   ├── app.js           # Entry point của Express server
│   └── package.json
└── Frontend/
    ├── public/          # Tài nguyên tĩnh
    ├── src/
    │   ├── features/    # Các module chức năng: auth, projects, dashboard
    │   ├── layouts/     # MainLayout, DashboardLayout, Header, Footer
    │   ├── routes/      # AppRoutes, PrivateRoute, PublicRoute
    │   ├── services/    # apiClients.js (gọi REST API tới Backend)
    │   ├── App.jsx
    │   └── main.jsx
    ├── vite.config.js
    └── package.json
```

---

## Tính năng chính

- **Xác thực & Tài khoản (`/login`, `/register`):** Đăng ký, đăng nhập bằng JWT; bảo vệ route riêng tư (`PrivateRoute`) và route công khai (`PublicRoute`).
- **Khám phá & Đăng dự án (`/`, `/projects`, `/post-project`):**
  - Xem danh sách các dự án startup, tìm kiếm và lọc dự án.
  - Đăng tải dự án mới cần tuyển cộng tác viên/nhân sự.
  - Nộp hồ sơ ứng tuyển trực tiếp vào dự án (`ApplyModal`).
- **Dashboard quản lý (`/dashboard`):**
  - **Tổng quan (`/dashboard`):** Thống kê và hoạt động gần đây.
  - **Dự án của tôi (`/dashboard/projects`):** Danh sách dự án đang sở hữu hoặc tham gia.
  - **Chi tiết dự án (`/dashboard/projects/:id`):** Quản lý công việc (Tasks), danh sách thành viên (Members), tài liệu đính kèm trên Cloudinary (Documents) và đánh giá (Reviews).
  - **Quản lý ứng viên (`/dashboard/applicants`):** Xem và xử lý hồ sơ ứng tuyển.
  - **Cài đặt (`/dashboard/settings`):** Quản lý thông tin tài khoản người dùng.

---

## Nhóm API chính (Backend)

Server mặc định lắng nghe tại `http://localhost:3000` với các prefix:

| Prefix | Chức năng |
| :--- | :--- |
| `/api/auth` | Đăng ký, đăng nhập |
| `/api/users` | Thông tin người dùng |
| `/api/projects` | Quản lý dự án |
| `/api/tasks` | Quản lý công việc trong dự án |
| `/api/reviews` | Đánh giá dự án / thành viên |
| `/api` | Thành viên (`memberListRoute`), tài liệu (`documentRoute`), ứng tuyển (`applicationRoutes`) |

---

## Yêu cầu môi trường

- **Node.js** (khuyến nghị bản LTS >= 18)
- **MongoDB** (chạy local hoặc MongoDB Atlas)
- Tài khoản **Cloudinary** (để upload và lưu trữ tài liệu)

---

## Hướng dẫn cài đặt và khởi chạy

Mở 2 terminal riêng biệt để chạy song song **Backend** và **Frontend**.

### 1. Khởi chạy Backend (Express + MongoDB)

1. Di chuyển vào thư mục `Backend`:
   ```bash
   cd Backend
   ```

2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```

3. Tạo file `.env` trong thư mục `Backend/` với các biến môi trường sau:
   ```env
   PORT=3000
   DB_URL=mongodb://localhost:27017/startup-platform
   JWT_SECRET=your_jwt_secret_key

   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. Khởi chạy server:
   - Chạy thông thường:
     ```bash
     node app.js
     ```
   - Hoặc chạy ở chế độ tự động reload khi sửa code (dùng `nodemon` có sẵn trong `devDependencies`):
     ```bash
     npx nodemon app.js
     ```

   Khi thành công, terminal sẽ hiển thị:
   ```text
   listening on port: 3000
   connected to mongodb
   ```

---

### 2. Khởi chạy Frontend (React + Vite)

1. Mở terminal mới và di chuyển vào thư mục `Frontend`:
   ```bash
   cd Frontend
   ```

2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```

3. Khởi chạy development server:
   ```bash
   npm run dev
   ```

   Ứng dụng Frontend sẽ chạy mặc định tại **`http://localhost:5173`**.

4. Các lệnh khác của Frontend:
   - `npm run build` — Build bản production ra thư mục `dist/`
   - `npm run preview` — Xem trước bản build production
   - `npm run lint` — Kiểm tra code bằng Oxlint

---

## Lưu ý khi chạy Local

- **Cổng kết nối mặc định:** Backend cấu hình CORS cho phép origin `http://localhost:5173` (`Backend/app.js`), và Frontend gọi API về `http://localhost:3000/api` (`Frontend/src/services/apiClients.js`). Nếu đổi cổng `PORT` ở Backend hoặc cổng chạy Vite ở Frontend, cần cập nhật lại cho khớp ở cả hai nơi.
- **Database:** Đảm bảo dịch vụ MongoDB đã được bật trước khi khởi chạy Backend.
