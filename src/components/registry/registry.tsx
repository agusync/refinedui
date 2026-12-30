import React from 'react';
import {
  DEFAULT_MODELS as SC_MODELS,
  DEFAULT_SUGGESTIONS,
  SuggestionCards,
} from './SuggestionCards';
import { AiPromptComposer } from './AiPromptComposer';
import {
  DEFAULT_ACTIONS,
  DEFAULT_MENTIONS,
  DEFAULT_MODELS,
  DEFAULT_SKILLS,
} from './composer-menus-1';
import { BATCH_1 } from './batches/batch1';
import { BATCH_2 } from './batches/batch2';
import { BATCH_3 } from './batches/batch3';
import { BATCH_4 } from './batches/batch4';
import { BATCH_5 } from './batches/batch5';
import { BATCH_6 } from './batches/batch6';
import { BATCH_7 } from './batches/batch7';
import { BATCH_8 } from './batches/batch8';

export type RegistryComponent = React.FC<{ variant?: 'classic' | 'modern' }>;

const AiSuggestionCardsDemo: RegistryComponent = ({ variant }) => (
  <SuggestionCards
    items={DEFAULT_SUGGESTIONS}
    models={SC_MODELS}
    variant={variant}
  />
);

const AiPromptComposerDemo: RegistryComponent = ({ variant }) => (
  <AiPromptComposer
    variant={variant}
    mentions={DEFAULT_MENTIONS}
    skills={DEFAULT_SKILLS}
    models={DEFAULT_MODELS}
    defaultModels={['opus', 'sonnet']}
    actions={DEFAULT_ACTIONS}
    onVoiceMode={() => {}}
    onDictateChange={() => {}}
  />
);

export const REGISTRY: Record<string, RegistryComponent> = {
  'ai-suggestion-cards': AiSuggestionCardsDemo,
  'ai-prompt-composer-1': AiPromptComposerDemo,
  ...BATCH_1,
  ...BATCH_2,
  ...BATCH_3,
  ...BATCH_4,
  ...BATCH_5,
  ...BATCH_6,
  ...BATCH_7,
  ...BATCH_8,
};
