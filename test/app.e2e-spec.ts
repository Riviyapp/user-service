import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('User Service (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /users mengembalikan daftar user tanpa password', async () => {
    const res = await request(app.getHttpServer()).get('/users').expect(200);
    expect(res.body.message).toBe('Success');
    expect(res.body.data[0].email).toBe('admin@example.com');
    expect(res.body.data[0].password).toBeUndefined();
  });

  it('POST /users membuat user (201) dan menolak email duplikat (409)', async () => {
    const body = { name: 'Andi', email: 'andi@example.com', password: 'password123' };
    const created = await request(app.getHttpServer()).post('/users').send(body).expect(201);
    expect(created.body.data.password).toBeUndefined();
    await request(app.getHttpServer()).post('/users').send(body).expect(409);
  });

  it('POST /users menolak data tidak valid (400)', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Andi', email: 'invalid-email', password: '123' })
      .expect(400);
  });

  it('POST /users menolak properti tidak dikenal (400)', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Andi', email: 'x@example.com', password: 'password123', isAdmin: true })
      .expect(400);
  });

  it('GET /users/:id mengembalikan 404 jika tidak ada', async () => {
    await request(app.getHttpServer()).get('/users/999').expect(404);
  });

  it('DELETE /users/:id butuh role admin (403 tanpa header, 204 dengan admin)', async () => {
    await request(app.getHttpServer()).delete('/users/1').expect(403);
    await request(app.getHttpServer())
      .delete('/users/1')
      .set('x-user-role', 'admin')
      .expect(204);
  });

  it('POST /auth/login berhasil dan gagal', async () => {
    const ok = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'admin12345' })
      .expect(200);
    expect(ok.body.data.accessToken).toBeDefined();
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'salahsalah' })
      .expect(401);
  });
});
