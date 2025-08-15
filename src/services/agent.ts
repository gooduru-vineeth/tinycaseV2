import { lambdaClient } from '@/libs/trpc/client';

class AgentService {
  createAgentKnowledgeBase = async (
    agentId: string,
    knowledgeBaseId: string,
    enabled?: boolean,
  ) => {
    return lambdaClient.agent.createAgentKnowledgeBase.mutate({
      agentId,
      enabled,
      knowledgeBaseId,
    });
  };

  deleteAgentKnowledgeBase = async (agentId: string, knowledgeBaseId: string) => {
    return lambdaClient.agent.deleteAgentKnowledgeBase.mutate({ agentId, knowledgeBaseId });
  };

  toggleKnowledgeBase = async (agentId: string, knowledgeBaseId: string, enabled?: boolean) => {
    return lambdaClient.agent.toggleKnowledgeBase.mutate({
      agentId,
      enabled,
      knowledgeBaseId,
    });
  };

  createAgentFiles = async (agentId: string, fileIds: string[], enabled?: boolean) => {
    return lambdaClient.agent.createAgentFiles.mutate({ agentId, enabled, fileIds });
  };

  deleteAgentFile = async (agentId: string, fileId: string) => {
    return lambdaClient.agent.deleteAgentFile.mutate({ agentId, fileId });
  };

  toggleFile = async (agentId: string, fileId: string, enabled?: boolean) => {
    return lambdaClient.agent.toggleFile.mutate({
      agentId,
      enabled,
      fileId,
    });
  };

  getFilesAndKnowledgeBases = async (agentId: string) => {
    return lambdaClient.agent.getKnowledgeBasesAndFiles.query({ agentId });
  };

  // New template + lazy activation methods

  activateTemplateAgent = async (templateId: string) => {
    return lambdaClient.agent.activateTemplateAgent.mutate({ templateId });
  };

  getAvailableAgents = async () => {
    return lambdaClient.agent.getAvailableAgents.query();
  };

  isTemplateActivated = async (templateId: string) => {
    return lambdaClient.agent.isTemplateActivated.query({ templateId });
  };

  // Deprecated - keeping for backward compatibility
  initializeMCPAgents = async () => {
    return lambdaClient.agent.initializeMCPAgents.mutate();
  };
}

export const agentService = new AgentService();
