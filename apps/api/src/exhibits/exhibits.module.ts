import { Module } from '@nestjs/common';
import { ExhibitsController } from './exhibits.controller';
import { ExhibitsService } from './exhibits.service';

@Module({
  controllers: [ExhibitsController],
  providers: [ExhibitsService],
  // P4 (guide) and P7 (vision) inject this service.
  exports: [ExhibitsService],
})
export class ExhibitsModule {}
