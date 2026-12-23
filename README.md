# SMARTCROSS — Demo Web & Mobile App (Trung – Việt)

Ứng dụng mô phỏng đặt hàng hộ & theo dõi vận chuyển Trung Quốc – Việt Nam, giao diện song ngữ **Tiếng Việt / 中文**.

## Công nghệ sử dụng
- **React 18 + Vite**
- **Tailwind CSS**
- **React Router DOM**
- **Lucide React**
- Lưu trữ dữ liệu bằng `localStorage` (có `try/catch` + khôi phục dữ liệu mẫu an toàn).

## Cấu trúc thư mục
```text
src/
├── constants/   # Cấu hình nghiệp vụ (tỷ giá, phí thông quan 12 tệ/kg, trạng thái đơn, kho TQ)
├── data/        # 10 sản phẩm mẫu & dữ liệu đơn hàng/thông báo ban đầu
├── i18n/        # Từ điển song ngữ VI / 中文
├── utils/       # Tính tiền chính xác (integer cents), định dạng, validate, tìm kiếm
├── services/    # Tầng lưu trữ localStorage (dễ thay bằng API/SQL sau này)
├── context/     # AppContext quản lý state toàn cục
├── components/  # UI tái sử dụng (layout, common, product, order)
└── pages/       # 7 trang chính (Home, ProductDetail, Cart, Checkout, OrderDetail, Notifications, Account)
```

## Chạy local
```bash
npm install
npm run dev
```

## Kiểm tra build trước khi deploy
```bash
npm run build
npm run preview
```

## Ghi chú
- `vercel.json` đã được cấu hình sẵn rewrite SPA để tránh lỗi 404 khi F5 trên Vercel.
- Toàn bộ giá, cân nặng, thanh toán và tiến trình kho đều là dữ liệu mô phỏng phục vụ học tập.
