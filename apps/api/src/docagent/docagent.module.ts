import { Module } from '@nestjs/common';
import { ExhibitsModule } from '../exhibits/exhibits.module';
import { DocAgentController } from './docagent.controller';
import { DocAgentService } from './docagent.service';
import { LlmService } from './llm.service';

@Module({
  imports: [ExhibitsModule],
  controllers: [DocAgentController],
  providers: [DocAgentService, LlmService],
})
export class DocAgentModule {}
