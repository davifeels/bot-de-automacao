import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('v1', { exclude: ['health', 'metrics'] });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health -> 200', () => {
    return request(app.getHttpServer()).get('/health').expect(200);
  });
});
