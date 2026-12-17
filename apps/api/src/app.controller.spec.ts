import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('returns the public API entry points', () => {
      expect(appController.getHello()).toEqual({
        name: 'InsureFlow API',
        docs: '/docs',
        health: '/api/v1/health',
      });
    });
  });
});
