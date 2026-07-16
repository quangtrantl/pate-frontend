# PateFlow Frontend

Source frontend chính thức của PateFlow, sử dụng React SPA + Vite + TypeScript.

## Yêu cầu

- Node.js 24 LTS.
- Backend chạy tại `http://127.0.0.1:5075` khi development.

## Chạy local từ repository root

```powershell
$nodeHome = Resolve-Path .tools/node-v24.18.0-win-x64
$env:PATH = "$nodeHome;$env:PATH"
Set-Location Frontend
& "$nodeHome/npm.cmd" install
& "$nodeHome/npm.cmd" run dev
```

Frontend chạy tại `http://localhost:3000`. Vite proxy `/api` và `/health` sang backend local.

## Kiểm tra

```powershell
& "$nodeHome/npm.cmd" run lint
& "$nodeHome/npm.cmd" run build
```

## Cấu trúc

```text
src/
├── config/             # Environment/configuration
├── features/           # Code theo business feature
│   └── orders/
├── shared/             # API client và component dùng chung
├── App.tsx
└── main.tsx
```

`../Prototype` chỉ dùng tham khảo BA/UI/UX. Frontend không phụ thuộc runtime hoặc deploy từ Prototype.
