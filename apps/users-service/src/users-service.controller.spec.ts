import { Test, TestingModule } from '@nestjs/testing';
import { UsersServiceController } from './users-service.controller';
import { UsersServiceService } from './users-service.service';

describe('UsersServiceController', () => {
  let usersServiceController: UsersServiceController;
  let usersServiceService: { processUserCreated: jest.Mock };

  beforeEach(async () => {
    usersServiceService = {
      processUserCreated: jest.fn(),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [UsersServiceController],
      providers: [
        {
          provide: UsersServiceService,
          useValue: usersServiceService,
        },
      ],
    }).compile();

    usersServiceController = app.get<UsersServiceController>(UsersServiceController);
  });

  describe('handleUserCreated', () => {
    it('routes a valid payload to the service', () => {
      const payload = {
        userId: 'user-123',
        email: 'user@example.com',
        createdAt: new Date().toISOString(),
      };

      usersServiceService.processUserCreated.mockReturnValue(payload);

      usersServiceController.handleUserCreated(payload);

      expect(usersServiceService.processUserCreated).toHaveBeenCalledWith(payload);
    });

    it('does not throw when service rejects an invalid payload', () => {
      usersServiceService.processUserCreated.mockImplementation(() => {
        throw new Error('Payload must be an object');
      });

      expect(() => usersServiceController.handleUserCreated(null)).not.toThrow();
    });
  });
});
