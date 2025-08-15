import { AgentTemplate, DEFAULT_AGENT_TEMPLATES } from '@/const/defaultAgents';
import { PluginModel } from '@/database/models/plugin';
import { SessionModel } from '@/database/models/session';
import { LobeChatDatabase } from '@/database/type';
import { getServerDefaultAgentConfig } from '@/server/globalConfig';

export class AgentService {
  private readonly userId: string;
  private readonly db: LobeChatDatabase;

  constructor(db: LobeChatDatabase, userId: string) {
    this.userId = userId;
    this.db = db;
  }

  async createInbox() {
    const sessionModel = new SessionModel(this.db, this.userId);
    const defaultAgentConfig = getServerDefaultAgentConfig();
    await sessionModel.createInbox(defaultAgentConfig);
  }

  /**
   * Activate a template agent - lazy creation pattern
   * Only creates DB records when user actually uses the agent
   */
  async activateTemplateAgent(templateId: string) {
    const template = DEFAULT_AGENT_TEMPLATES[templateId];
    if (!template) {
      throw new Error(`Template agent '${templateId}' not found`);
    }

    const sessionModel = new SessionModel(this.db, this.userId);

    // Check if user already has this agent
    let userAgent = await sessionModel.findByIdOrSlug(template.slug);

    if (!userAgent) {
      // 1. Install required plugins first
      await this.installTemplatePlugins(template);

      // 2. Create user's personal copy of the template
      const newSession = await sessionModel.create({
        config: template.config,
        session: {
          title: template.title,
        },
        slug: template.slug,
        type: 'agent',
      });

      // Retrieve the session with agent relationship
      userAgent = await sessionModel.findByIdOrSlug(newSession.id);
    }

    return userAgent;
  }

  /**
   * Install plugins required for a template agent
   */
  private async installTemplatePlugins(template: AgentTemplate) {
    const pluginModel = new PluginModel(this.db, this.userId);

    for (const plugin of template.plugins) {
      // Check if plugin is already installed
      const existingPlugin = await pluginModel.findById(plugin.identifier);

      if (!existingPlugin) {
        await pluginModel.create({
          customParams: plugin.customParams as any,
          identifier: plugin.identifier,
          manifest: plugin.manifest,
          settings: null,
          type: 'customPlugin',
        });
      }
    }
  }

  /**
   * Get all available agents for a user (templates + user-created)
   */
  async getAvailableAgents() {
    const sessionModel = new SessionModel(this.db, this.userId);

    // Get user's created agents
    const userAgents = await sessionModel.query();

    // Combine with templates
    const templates = Object.values(DEFAULT_AGENT_TEMPLATES);

    return {
      templates,
      total: userAgents.length + templates.length,
      userAgents,
    };
  }

  /**
   * Check if a template agent is already activated by the user
   */
  async isTemplateActivated(templateId: string): Promise<boolean> {
    const template = DEFAULT_AGENT_TEMPLATES[templateId];
    if (!template) return false;

    const sessionModel = new SessionModel(this.db, this.userId);
    const userAgent = await sessionModel.findByIdOrSlug(template.slug);

    return !!userAgent;
  }

  // Keep existing inbox creation for backward compatibility
  async initializeUserAgents() {
    // Only create inbox - no longer auto-create template agents
    await this.createInbox();
  }
}
