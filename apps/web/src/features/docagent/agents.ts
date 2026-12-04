import type { DocAgentName } from '@museum/shared';
import {
  Archive,
  MessageSquareText,
  Scale,
  ScanText,
  Sparkles,
  SpellCheck,
  type LucideIcon,
} from 'lucide-react';

/** The analysis pipeline, in the order the rail shows it. */
export const PIPELINE: DocAgentName[] = [
  'analyst',
  'corrector',
  'checker',
  'archivist',
  'synthesizer',
];

export const AGENT_ICONS: Record<DocAgentName, LucideIcon> = {
  analyst: ScanText,
  corrector: SpellCheck,
  checker: Scale,
  archivist: Archive,
  synthesizer: Sparkles,
  editor: MessageSquareText,
};
