import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/auth/send-otp (POST) - should require phone', () => {
    return request(app.getHttpServer())
      .post('/api/auth/send-otp')
      .send({})
      .expect(400);
  });

  it('/api/auth/send-otp (POST) - should accept valid phone', () => {
    return request(app.getHttpServer())
      .post('/api/auth/send-otp')
      .send({ phone: '+911234567890' })
      .expect(201);
  });

  it('/api/auth/verify-otp (POST) - should reject invalid OTP', () => {
    return request(app.getHttpServer())
      .post('/api/auth/verify-otp')
      .send({ phone: '+911234567890', otp: '000000' })
      .expect(401);
  });

  it('/api/users/me (GET) - should require auth', () => {
    return request(app.getHttpServer())
      .get('/api/users/me')
      .expect(401);
  });

  it('/api/transactions (GET) - should require auth', () => {
    return request(app.getHttpServer())
      .get('/api/transactions')
      .expect(401);
  });

  it('/api/categories (GET) - should require auth', () => {
    return request(app.getHttpServer())
      .get('/api/categories')
      .expect(401);
  });

  it('/api/budgets (GET) - should require auth', () => {
    return request(app.getHttpServer())
      .get('/api/budgets')
      .expect(401);
  });

  it('/api/notifications (GET) - should require auth', () => {
    return request(app.getHttpServer())
      .get('/api/notifications')
      .expect(401);
  });
});
