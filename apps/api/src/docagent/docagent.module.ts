import { Module } from '@nestjs/common';
import { ExhibitsModule } from '../exhibits/exhibits.module';
import { DocAgentController } from './docagent.controller';
import { DocAgentService } from './docagent.service';
import { GeminiService } from './gemini.service';

@Module({
  imports: [ExhibitsModule],
  controllers: [DocAgentController],
  providers: [DocAgentService, GeminiService],
})
export class DocAgentModule {}
