# User Service

Microservice pengguna untuk Praktikum Backend Development Pertemuan 8 (NestJS).
Berjalan di **port 3001** dengan "database" in-memory.

## Menjalankan

```bash
npm install --legacy-peer-deps
npm run start:dev      # mode development
# atau
npm run build && npm run start:prod
```

Jalankan test e2e: `npm run test:e2e`

> Catatan: `--legacy-peer-deps` dipakai karena resolusi peer dependency bawaan
> scaffold NestJS 12 bisa gagal dengan npm 10 (`Cannot read properties of null (reading 'edgesOut')`).

## Endpoint

| Method | Path          | Keterangan                          | Guard (header `x-user-role`) |
|--------|---------------|-------------------------------------|------------------------------|
| GET    | /users        | Daftar user                         | -                            |
| GET    | /users/:id    | Detail user (404 jika tidak ada)    | -                            |
| POST   | /users        | Registrasi (409 jika email duplikat)| -                            |
| PUT    | /users/:id    | Update user                         | admin / user                 |
| DELETE | /users/:id    | Hapus user (204)                    | admin                        |
| POST   | /auth/login   | Login simulasi, mengembalikan token | -                            |

Akun seed: `admin@example.com` / `admin12345` (role admin).

## Fitur

- `ValidationPipe` global: `transform`, `whitelist`, `forbidNonWhitelisted`, `forbidUnknownValues`
- DTO + `class-validator`; `UpdateUserDto` memakai `PartialType`
- `UserResponseDto` menyembunyikan password; password disimpan sebagai hash scrypt
- `TransformInterceptor` (format respons konsisten) dan `LoggingInterceptor` (waktu respons)
- `RolesGuard` + decorator `@Roles()` (simulasi lewat header `x-user-role`)
- `ResourceNotFoundException` (custom exception, 404)

## Contoh

```bash
curl http://localhost:3001/users
curl -X POST http://localhost:3001/users -H "Content-Type: application/json" \
  -d '{"name":"Andi","email":"andi@example.com","password":"password123"}'
curl -X DELETE http://localhost:3001/users/2 -H "x-user-role: admin"
```
