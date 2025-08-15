'use client';

import { Avatar, Block, Grid } from '@lobehub/ui';
import { createStyles } from 'antd-style';
import { memo, useState } from 'react';
import { Flexbox } from 'react-layout-kit';

import { DEFAULT_AGENT_TEMPLATES } from '@/const/defaultAgents';
import { useSwitchSession } from '@/hooks/useSwitchSession';
import { agentService } from '@/services/agent';
import { useToolStore } from '@/store/tool';

const useStyles = createStyles(({ css, token, responsive }) => ({
  card: css`
    cursor: pointer;

    position: relative;

    overflow: hidden;

    height: 100%;
    min-height: 110px;
    padding: 16px;
    border-radius: ${token.borderRadiusLG}px;

    background: ${token.colorBgContainer};

    transition: all 0.2s ease;

    &:hover {
      transform: translateY(-2px);
      background: ${token.colorBgElevated};
      box-shadow: 0 4px 12px rgba(0, 0, 0, 10%);
    }

    ${responsive.mobile} {
      min-height: 72px;
    }
  `,

  cardDesc: css`
    margin-block: 0 !important;
    font-size: 12px;
    line-height: 1.4;
    color: ${token.colorTextDescription};
  `,

  cardTitle: css`
    margin-block: 0 !important;
    font-size: 16px;
    font-weight: bold;
    color: ${token.colorText};
  `,

  title: css`
    font-size: 14px;
    font-weight: 500;
    color: ${token.colorTextDescription};
  `,
}));

const AgentsSuggest = memo<{ mobile?: boolean }>(({ mobile }) => {
  const switchSession = useSwitchSession();
  const { styles } = useStyles();
  const [activatingStates, setActivatingStates] = useState<Record<string, boolean>>({});

  // Add plugin store refresh function
  const refreshPlugins = useToolStore((s) => s.refreshPlugins);

  const templateEntries = Object.entries(DEFAULT_AGENT_TEMPLATES);

  const handleActivateTemplate = async (templateKey: string, templateId: string) => {
    try {
      setActivatingStates((prev) => ({ ...prev, [templateId]: true }));

      const userAgent = await agentService.activateTemplateAgent(templateKey);

      // Refresh plugin store to ensure newly installed plugins are recognized
      await refreshPlugins();

      if (userAgent) {
        switchSession(userAgent.id);
      }
    } catch (error) {
      console.error('Failed to activate template agent:', error);
    } finally {
      setActivatingStates((prev) => ({ ...prev, [templateId]: false }));
    }
  };

  if (templateEntries.length === 0) return null;

  return (
    <Flexbox gap={8} width={'100%'}>
      <Flexbox align={'center'} horizontal justify={'space-between'}>
        <div className={styles.title}>
          Your Trading & Financial Assistants. Select one if you want to connect to MCP Agents. if
          not you can use the default chat for personal finance.
        </div>
      </Flexbox>

      <Grid gap={8} rows={mobile ? 1 : 2}>
        {templateEntries.slice(0, mobile ? 2 : 4).map(([templateKey, template]) => (
          <Block
            className={styles.card}
            clickable
            gap={12}
            horizontal
            key={template.id}
            onClick={() => handleActivateTemplate(templateKey, template.id)}
            style={{
              opacity: activatingStates[template.id] ? 0.7 : 1,
              pointerEvents: activatingStates[template.id] ? 'none' : 'auto',
            }}
            variant={'outlined'}
          >
            <Avatar avatar={template.avatar} size={40} style={{ flex: 'none' }} />
            <Flexbox gap={2} style={{ overflow: 'hidden', width: '100%' }}>
              <div className={styles.cardTitle}>{template.title}</div>
              <div className={styles.cardDesc}>
                {activatingStates[template.id] ? 'Starting...' : template.description}
              </div>
            </Flexbox>
          </Block>
        ))}
      </Grid>
    </Flexbox>
  );
});

export default AgentsSuggest;
