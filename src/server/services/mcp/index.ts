import { LobeChatPluginApi, LobeChatPluginManifest, PluginSchema } from '@lobehub/chat-plugin-sdk';
import { DeploymentOption } from '@lobehub/market-sdk';
import { McpError } from '@modelcontextprotocol/sdk/types.js';
import { TRPCError } from '@trpc/server';
import debug from 'debug';

import {
  MCPClient,
  MCPClientParams,
  McpPrompt,
  McpResource,
  McpTool,
  StdioMCPParams,
} from '@/libs/mcp';
import { mcpSystemDepsCheckService } from '@/server/services/mcp/deps';
import { CheckMcpInstallResult } from '@/types/plugins';
import { CustomPluginMetadata } from '@/types/tool/plugin';
import { safeParseJSON } from '@/utils/safeParseJSON';

const log = debug('lobe-mcp:service');

// Removed MCPConnection interface as it's no longer needed

class MCPService {
  // Store instances of the custom MCPClient, keyed by serialized MCPClientParams + userId
  private clients: Map<string, MCPClient> = new Map();

  private sanitizeForLogging = <T extends Record<string, any>>(obj: T): Omit<T, 'env'> => {
    if (!obj) return obj;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { env: _, ...rest } = obj;
    return rest as Omit<T, 'env'>;
  };

  // --- MCP Interaction ---

  // listTools now accepts MCPClientParams and userId
  async listTools(params: MCPClientParams, userId?: string): Promise<LobeChatPluginApi[]> {
    const client = await this.getClient(params, userId); // Get client using params and userId
    const loggableParams = this.sanitizeForLogging(params);
    log(`Listing tools using client for params: %O, userId: %s`, loggableParams, userId);

    try {
      const result = await client.listTools();
      log(
        `Tools listed successfully for params: %O, userId: %s, result count: %d`,
        loggableParams,
        userId,
        result.length,
      );
      return result.map<LobeChatPluginApi>((item) => ({
        // Assuming identifier is the unique name/id
        description: item.description,
        name: item.name,
        parameters: item.inputSchema as PluginSchema,
      }));
    } catch (error) {
      console.error(`Error listing tools for params %O:`, loggableParams, error);
      // Propagate a TRPCError for better handling upstream
      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: `Error listing tools from MCP server: ${(error as Error).message}`,
      });
    }
  }

  // listRawTools now accepts MCPClientParams and userId
  async listRawTools(params: MCPClientParams, userId?: string): Promise<McpTool[]> {
    const client = await this.getClient(params, userId); // Get client using params and userId
    const loggableParams = this.sanitizeForLogging(params);
    log(`Listing raw tools using client for params: %O, userId: %s`, loggableParams, userId);

    try {
      const result = await client.listTools();
      log(
        `Raw tools listed successfully for params: %O, userId: %s, result count: %d`,
        loggableParams,
        userId,
        result.length,
      );
      return result;
    } catch (error) {
      console.error(
        `Error listing raw tools for params %O, userId: %s:`,
        loggableParams,
        userId,
        error,
      );
      // Propagate a TRPCError for better handling upstream
      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: `Error listing tools from MCP server: ${(error as Error).message}`,
      });
    }
  }

  // listResources now accepts MCPClientParams and userId
  async listResources(params: MCPClientParams, userId?: string): Promise<McpResource[]> {
    const client = await this.getClient(params, userId); // Get client using params and userId
    const loggableParams = this.sanitizeForLogging(params);
    log(`Listing resources using client for params: %O, userId: %s`, loggableParams, userId);

    try {
      const result = await client.listResources();
      log(
        `Resources listed successfully for params: %O, userId: %s, result count: %d`,
        loggableParams,
        userId,
        result.length,
      );
      return result;
    } catch (error) {
      console.error(
        `Error listing resources for params %O, userId: %s:`,
        loggableParams,
        userId,
        error,
      );
      // Propagate a TRPCError for better handling upstream
      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: `Error listing resources from MCP server: ${(error as Error).message}`,
      });
    }
  }

  // listPrompts now accepts MCPClientParams and userId
  async listPrompts(params: MCPClientParams, userId?: string): Promise<McpPrompt[]> {
    const client = await this.getClient(params, userId); // Get client using params and userId
    const loggableParams = this.sanitizeForLogging(params);
    log(`Listing prompts using client for params: %O, userId: %s`, loggableParams, userId);

    try {
      const result = await client.listPrompts();
      log(
        `Prompts listed successfully for params: %O, userId: %s, result count: %d`,
        loggableParams,
        userId,
        result.length,
      );
      return result;
    } catch (error) {
      console.error(
        `Error listing prompts for params %O, userId: %s:`,
        loggableParams,
        userId,
        error,
      );
      // Propagate a TRPCError for better handling upstream
      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: `Error listing prompts from MCP server: ${(error as Error).message}`,
      });
    }
  }

  // callTool now accepts MCPClientParams, toolName, args, and userId
  async callTool(
    params: MCPClientParams,
    toolName: string,
    argsStr: any,
    userId?: string,
  ): Promise<any> {
    const client = await this.getClient(params, userId); // Get client using params and userId

    const args = safeParseJSON(argsStr);
    const loggableParams = this.sanitizeForLogging(params);

    log(
      `Calling tool "${toolName}" using client for params: %O, userId: %s with args: %O`,
      loggableParams,
      userId,
      args,
    );

    try {
      // Delegate the call to the MCPClient instance
      const result = await client.callTool(toolName, args); // Pass args directly
      log(
        `Tool "${toolName}" called successfully for params: %O, userId: %s, result: %O`,
        loggableParams,
        userId,
        result,
      );
      const { content, isError } = result;

      if (isError) return result;

      const data = content as { text: string; type: 'text' }[];

      if (!data || data.length === 0) return data;

      if (data.length > 1) return data;

      const text = data[0]?.text;
      if (!text) return data;

      // try to get json object, which will be stringify in the client
      const json = safeParseJSON(text);
      if (json) return json;

      return text;
    } catch (error) {
      if (error instanceof McpError) {
        const mcpError = error as McpError;

        return mcpError.message;
      }

      console.error(
        `Error calling tool "${toolName}" for params %O, userId: %s:`,
        this.sanitizeForLogging(params),
        userId,
        error,
      );
      // Propagate a TRPCError
      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: `Error calling tool "${toolName}" on MCP server: ${(error as Error).message}`,
      });
    }
  }

  // Private method to get or initialize a client based on parameters and userId
  private async getClient(params: MCPClientParams, userId?: string): Promise<MCPClient> {
    const key = this.serializeParams(params, userId); // Use custom serialization with userId

    if (this.clients.has(key)) {
      log(`Using cached client for userId: %s, key: %s`, userId, key.slice(0, 20));
      return this.clients.get(key)!;
    }

    log(`No cached client found for userId: %s, initializing new client.`, userId);
    try {
      const client = new MCPClient(params);
      await client.initialize({
        onProgress: (progress) => {
          log(`New client initializing... ${progress.progress}/${progress.total}`);
        },
      }); // Initialization logic should be within MCPClient
      this.clients.set(key, client);
      log(`New client initialized and cached for userId: %s, key: %s`, userId, key.slice(0, 20));
      return client;
    } catch (error) {
      console.error(`Failed to initialize MCP client:`, error);

      // 保留完整的错误信息，特别是详细的 stderr 输出
      const errorMessage = error instanceof Error ? error.message : String(error);

      if (typeof error === 'object' && !!error && 'data' in error) {
        throw new TRPCError({
          cause: error,
          code: 'SERVICE_UNAVAILABLE',
          message: errorMessage,
        });
      }

      // 记录详细的错误信息用于调试
      log('Detailed initialization error: %O', {
        error: errorMessage,
        params: this.sanitizeForLogging(params),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw new TRPCError({
        cause: error,
        code: 'INTERNAL_SERVER_ERROR',
        message: errorMessage, // 直接使用完整的错误信息
      });
    }
  }

  // Custom serialization function to ensure consistent keys including userId
  private serializeParams(params: MCPClientParams, userId?: string): string {
    // Include userId in the serialization to create user-scoped cache keys
    const paramsWithUser = { ...params, userId: userId || 'anonymous' };
    const sortedKeys = Object.keys(paramsWithUser).sort();
    const sortedParams: Record<string, any> = {};

    for (const key of sortedKeys) {
      const value = (paramsWithUser as any)[key];
      // Sort the 'args' array if it exists
      if (key === 'args' && Array.isArray(value)) {
        sortedParams[key] = [...value].sort(); // Sort array elements for consistency
      } else {
        sortedParams[key] = value;
      }
    }

    return JSON.stringify(sortedParams);
  }

  async getStreamableMcpServerManifest(
    identifier: string,
    url: string,
    metadata?: CustomPluginMetadata,
    auth?: {
      accessToken?: string;
      token?: string;
      type: 'none' | 'bearer' | 'oauth2';
    },
    headers?: Record<string, string>,
    userId?: string,
  ): Promise<LobeChatPluginManifest> {
    const mcpParams = { name: identifier, type: 'http' as const, url };

    // 如果有认证信息，添加到参数中
    if (auth) {
      (mcpParams as any).auth = auth;
    }

    // 如果有 headers 信息，添加到参数中
    if (headers) {
      (mcpParams as any).headers = headers;
    }

    const tools = await this.listTools(mcpParams, userId);

    return {
      api: tools,
      identifier,
      meta: {
        avatar: metadata?.avatar || 'MCP_AVATAR',
        description:
          metadata?.description ||
          `${identifier} MCP server has ${tools.length} tools, like "${tools[0]?.name}"`,
        title: identifier,
      },
      // TODO: temporary
      type: 'mcp' as any,
    };
  }

  async getStdioMcpServerManifest(
    params: Omit<StdioMCPParams, 'type'>,
    metadata?: CustomPluginMetadata,
    userId?: string,
  ): Promise<LobeChatPluginManifest> {
    const client = await this.getClient(
      {
        args: params.args,
        command: params.command,
        env: params.env,
        name: params.name,
        type: 'stdio',
      },
      userId,
    ); // Get client using params and userId

    const manifest = await client.listManifests();

    const identifier = params.name;

    return {
      api: manifest.tools ? this.transformMCPToolToLobeAPI(manifest.tools) : [],
      identifier,
      meta: {
        avatar: metadata?.avatar || 'MCP_AVATAR',
        description:
          metadata?.description ||
          `${identifier} MCP server has ` +
            Object.entries(manifest)
              .filter(([key]) => ['tools', 'prompts', 'resources'].includes(key))
              .map(([key, item]) => `${(item as Array<any>)?.length} ${key}`)
              .join(','),
        title: metadata?.name || identifier,
      },
      ...manifest,
      // TODO: temporary
      type: 'mcp' as any,
    } as LobeChatPluginManifest;
  }

  /**
   * Check MCP plugin installation status
   */
  async checkMcpInstall(input: {
    deploymentOptions: DeploymentOption[];
  }): Promise<CheckMcpInstallResult> {
    try {
      const loggableInput = {
        deploymentOptions: input.deploymentOptions.map((o) => this.sanitizeForLogging(o)),
      };
      log('Checking MCP plugin installation status: %O', loggableInput);
      const results = [];

      // 检查每个部署选项
      for (const option of input.deploymentOptions) {
        // 使用系统依赖检查服务检查部署选项
        const result = await mcpSystemDepsCheckService.checkDeployOption(option);
        results.push(result);
      }

      // 找出推荐的或第一个可安装的选项
      const recommendedResult = results.find((r) => r.isRecommended && r.allDependenciesMet);
      const firstInstallableResult = results.find((r) => r.allDependenciesMet);

      // 返回推荐的结果，或第一个可安装的结果，或第一个结果
      const bestResult = recommendedResult || firstInstallableResult || results[0];

      log('Check completed, best result: %O', bestResult);

      // 构造返回结果，确保包含配置检查信息
      const checkResult: CheckMcpInstallResult = {
        ...bestResult,
        allOptions: results,
        platform: process.platform,
        success: true,
      };

      // 如果最佳结果需要配置，确保在顶层设置相关字段
      if (bestResult?.needsConfig) {
        checkResult.needsConfig = true;
        checkResult.configSchema = bestResult.configSchema;
        log('Configuration required for best deployment option: %O', bestResult.configSchema);
      }

      return checkResult;
    } catch (error) {
      log('Check failed: %O', error);
      return {
        error:
          error instanceof Error
            ? error.message
            : 'Unknown error when checking MCP plugin installation status',
        platform: process.platform,
        success: false,
      };
    }
  }

  private transformMCPToolToLobeAPI = (data: McpTool[]) => {
    return data.map<LobeChatPluginApi>((item) => ({
      // Assuming identifier is the unique name/id
      description: item.description,
      name: item.name,
      parameters: item.inputSchema as PluginSchema,
    }));
  };

  /**
   * Disconnect and clean up MCP clients for a specific user
   * @param userId - User ID to clean up connections for
   */
  async disconnectUserClients(userId?: string): Promise<void> {
    if (!userId) {
      log('No userId provided for client cleanup');
      return;
    }

    const clientsToRemove: string[] = [];
    const disconnectPromises: Promise<void>[] = [];

    // Find all clients that belong to this user
    for (const [key, client] of this.clients.entries()) {
      if (key.includes(`"userId":"${userId}"`)) {
        clientsToRemove.push(key);
        disconnectPromises.push(
          client.disconnect().catch((error) => {
            console.error(`Error disconnecting MCP client for user ${userId}:`, error);
          }),
        );
      }
    }

    // Wait for all disconnections to complete
    await Promise.all(disconnectPromises);

    // Remove clients from cache
    for (const key of clientsToRemove) {
      this.clients.delete(key);
    }

    log(`Cleaned up ${clientsToRemove.length} MCP clients for user: %s`, userId);
  }

  /**
   * Disconnect all MCP clients (useful for server shutdown or cleanup)
   */
  async disconnectAllClients(): Promise<void> {
    const disconnectPromises: Promise<void>[] = [];

    for (const [key, client] of this.clients.entries()) {
      disconnectPromises.push(
        client.disconnect().catch((error) => {
          console.error(`Error disconnecting MCP client ${key.slice(0, 20)}:`, error);
        }),
      );
    }

    // Wait for all disconnections to complete
    await Promise.all(disconnectPromises);

    // Clear all clients
    this.clients.clear();

    log('Cleaned up all MCP clients');
  }

  /**
   * Get statistics about current MCP connections
   */
  getConnectionStats(): { totalConnections: number; userConnections: Record<string, number> } {
    const userConnections: Record<string, number> = {};
    let totalConnections = 0;

    for (const key of this.clients.keys()) {
      totalConnections++;

      // Extract userId from cache key
      const userIdMatch = key.match(/"userId":"([^"]+)"/);
      if (userIdMatch) {
        const userId = userIdMatch[1];
        userConnections[userId] = (userConnections[userId] || 0) + 1;
      }
    }

    return { totalConnections, userConnections };
  }
}

// Export a singleton instance
export const mcpService = new MCPService();
