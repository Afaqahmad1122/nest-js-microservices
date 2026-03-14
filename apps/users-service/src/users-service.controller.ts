import { Controller, Logger } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { UsersServiceService } from './users-service.service';

@Controller()
export class UsersServiceController {
  private readonly logger = new Logger(UsersServiceController.name);

  constructor(private readonly usersServiceService: UsersServiceService) {}

  @EventPattern('user.created')
  handleUserCreated(@Payload() payload: unknown): void {
    try {
      const event = this.usersServiceService.processUserCreated(payload);
      this.logger.log(`Handled user.created for userId=${event.userId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown processing error';

      this.logger.error(`Rejected user.created event: ${message}`);
    }
  }

  @EventPattern('user.updated')
  handleUserUpdated(@Payload() payload: unknown): void {
    try {
      const event = this.usersServiceService.processUserUpdated(payload);
      this.logger.log(`Handled user.updated for userId=${event.userId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown processing error';

      this.logger.error(`Rejected user.updated event: ${message}`);
    }
  }

  @EventPattern('user.deleted')
  handleUserDeleted(@Payload() payload: unknown): void {
    try {
      const event = this.usersServiceService.processUserDeleted(payload);
      this.logger.log(`Handled user.deleted for userId=${event.userId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown processing error';

      this.logger.error(`Rejected user.deleted event: ${message}`);
    }
  }

  @MessagePattern('user.get')
  handleUserGet(@Payload() payload: unknown) {
    try {
      const user = this.usersServiceService.getUserById(payload);

      this.logger.log(`Handled user.get for userId=${user.userId}`);

      return user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown processing error';

      this.logger.error(`Rejected user.get request: ${message}`);

      throw error;
    }
  }
}
