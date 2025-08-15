'use client';

import { Avatar, Tag } from '@lobehub/ui';
import { memo, useState } from 'react';
import { Flexbox } from 'react-layout-kit';

import { DEFAULT_AGENT_TEMPLATES } from '@/const/defaultAgents';
import { useSwitchSession } from '@/hooks/useSwitchSession';
import { agentService } from '@/services/agent';
import { useToolStore } from '@/store/tool';

interface TemplateAgentItemProps {
  templateId: string;
}

const TemplateAgentItem = memo<TemplateAgentItemProps>(({ templateId }) => {
  const [isActivating, setIsActivating] = useState(false);
  const switchSession = useSwitchSession();

  // Add plugin store refresh function
  const refreshPlugins = useToolStore((s) => s.refreshPlugins);

  const template = DEFAULT_AGENT_TEMPLATES[templateId];

  if (!template) return null;

  const handleActivateTemplate = async () => {
    try {
      setIsActivating(true);
      const userAgent = await agentService.activateTemplateAgent(templateId);

      // Refresh plugin store to ensure newly installed plugins are recognized
      await refreshPlugins();

      // Switch to the newly created agent
      if (userAgent) {
        switchSession(userAgent.id);
      }
    } catch (error) {
      console.error('Failed to activate template agent:', error);
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <Flexbox
      align="center"
      gap={12}
      horizontal
      onClick={handleActivateTemplate}
      padding={12}
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        border: '1px dashed rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        cursor: 'pointer',
        opacity: isActivating ? 0.7 : 1,
        pointerEvents: isActivating ? 'none' : 'auto',
        transition: 'all 0.2s ease',
      }}
    >
      <Avatar avatar={template.avatar} size={40} />

      <Flexbox flex={1} gap={4}>
        <Flexbox align="center" gap={8} horizontal>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{template.title}</div>
          <Tag color="blue" size="small">
            Template
          </Tag>
        </Flexbox>

        <div
          style={{
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: 12,
            lineHeight: 1.4,
          }}
        >
          {isActivating ? 'Starting...' : template.description}
        </div>

        {template.tags.length > 0 && (
          <Flexbox gap={4} horizontal style={{ flexWrap: 'wrap' }}>
            {template.tags.slice(0, 3).map((tag) => (
              <Tag key={tag} size="small" style={{ margin: 0 }}>
                {tag}
              </Tag>
            ))}
          </Flexbox>
        )}
      </Flexbox>
    </Flexbox>
  );
});

const TemplateAgents = memo(() => {
  const templateIds = Object.keys(DEFAULT_AGENT_TEMPLATES);

  console.log('🔧 TemplateAgents Debug:', {
    templateCount: templateIds.length,
    templateIds,
    templates: DEFAULT_AGENT_TEMPLATES,
  });

  if (templateIds.length === 0) {
    console.log('❌ No template IDs found');
    return null;
  }

  return (
    <Flexbox gap={8}>
      <div
        style={{
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: 12,
          fontWeight: 500,
          marginBottom: 4,
        }}
      >
        Available Assistants ({templateIds.length})
      </div>

      {templateIds.map((templateId) => (
        <TemplateAgentItem key={templateId} templateId={templateId} />
      ))}
    </Flexbox>
  );
});

TemplateAgentItem.displayName = 'TemplateAgentItem';
TemplateAgents.displayName = 'TemplateAgents';

export default TemplateAgents;
