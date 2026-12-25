<div align="center">
 
# 🎵 Wonder Music — Frontend
 
**Giao diện web cho nền tảng nghe nhạc và quản lý nội dung âm nhạc**<br>
Người nghe · Nghệ sĩ · Quản trị viên
 
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
 
[Tính năng](#-tính-năng) •
[Kiến trúc](#️-kiến-trúc) •
[Bắt đầu nhanh](#-bắt-đầu-nhanh) •
[Docker](#-docker) •
[Lệnh tiện ích](#-lệnh-tiện-ích) •
[Cấu trúc](#-cấu-trúc-dự-án)
 
</div>
 
---
 
## ✨ Tính năng
 
| Nhóm | Mô tả |
| :--- | :--- |
| 🔐 **Xác thực** | Đăng ký, đăng nhập và đăng nhập bằng Google OAuth2 |
| 🎧 **Nghe nhạc** | Duyệt bài hát, nghệ sĩ, album, thể loại; nghe nhạc và quản lý lịch sử nghe |
| ⭐ **Tương tác** | Tạo playlist, theo dõi nghệ sĩ, đánh giá nội dung |
| 👤 **Cá nhân hóa** | Hồ sơ người dùng, tùy chỉnh giao diện, thông báo |
| 🧰 **Quản trị** | Người dùng, nội dung, báo cáo, media và cấu hình hiển thị |
 
## 🏗️ Kiến trúc
 
Frontend lấy dữ liệu từ REST API của backend Wonder Music.
 
```mermaid
flowchart LR
    User["👤 Người dùng"] --> Web["▲ Next.js App<br/>localhost:3000"]
    Web -->|"Axios · REST"| API["⚙️ Backend API<br/>localhost:8080"]
```
 
## 🧩 Công nghệ
 
| Thành phần | Công nghệ |
| :--- | :--- |
| Framework | Next.js 16 (App Router, build `standalone`) |
| Giao diện | React 19, TypeScript, Tailwind CSS 4 |
| Gọi API | Axios |
| Form & kiểm tra dữ liệu | React Hook Form, Zod |
 
## 🚀 Bắt đầu nhanh
 
**Yêu cầu:** Node.js 22 trở lên, npm, và backend đang chạy.
 
**1. Cài đặt dependencies** (từ thư mục `web`)
 
```bash
npm ci
```
 
**2. Tạo file môi trường**
 
```bash
# macOS / Linux
cp .env.example .env.local
```
 
```powershell
# Windows PowerShell
Copy-Item .env.example .env.local
```
 
**3. Cấu hình URL backend** trong `.env.local`
 
| Biến môi trường | Giá trị mẫu | Mô tả |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL của backend API |
 
**4. Chạy development server**
 
```bash
npm run dev
```
 
🌐 Mở **http://localhost:3000**
 
> [!NOTE]
> Backend cần được chạy riêng thì các chức năng cần dữ liệu mới hoạt động.
 
## 🐳 Docker
 
**1. Build image** (từ thư mục gốc repository)
 
```bash
docker build -t wonder-music-web \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 \
  ./web
```
 
**2. Chạy container**
 
```bash
docker run --rm -p 3000:3000 wonder-music-web
```
 
> [!IMPORTANT]
> `NEXT_PUBLIC_API_URL` được nhúng vào frontend **lúc build**. Muốn đổi URL thì phải build lại image.
 
> [!WARNING]
> Hãy dùng URL mà trình duyệt người dùng truy cập được. Tên host nội bộ của Docker thường không truy cập được trực tiếp từ trình duyệt.
 
## 🛠 Lệnh tiện ích
 
| Lệnh | Chức năng |
| :--- | :--- |
| `npm run dev` | Chạy development server |
| `npm run build` | Build cho production |
| `npm run start` | Chạy bản đã build |
| `npm run lint` | Kiểm tra code |
 
> [!TIP]
> Với `output: "standalone"`, Next.js khuyến nghị chạy production bằng `node .next/standalone/server.js`. Trước đó cần sao chép `public/` và `.next/static/` vào thư mục standalone.
 
## 📁 Cấu trúc dự án
 
```text
web/
├── app/            # Route, layout, trang và component
│   ├── axios/      # Client và các hàm gọi backend
│   └── lib/        # Tiện ích dùng chung
└── public/         # Hình ảnh và tài nguyên tĩnh
```
 