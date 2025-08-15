import { TRPCError } from '@trpc/server';
import debug from 'debug';
import { z } from 'zod';

import { isServerMode } from '@/const/version';
import { passwordProcedure } from '@/libs/trpc/edge';
import { authedProcedure, router } from '@/libs/trpc/lambda';
import { mcpService } from '@/server/services/mcp';

const log = debug('lobe-mcp:router');

const stdioParamsSchema = z.object({
  args: z.array(z.string()).optional().default([]),
  command: z.string().min(1),
  env: z.any().optional(),
  metadata: z
    .object({
      avatar: z.string().optional(),
      description: z.string().optional(),
      name: z.string().optional(),
    })
    .optional(),
  name: z.string().min(1),
  type: z.literal('stdio').default('stdio'),
});

const mcpProcedure = isServerMode ? authedProcedure : passwordProcedure;

export const mcpRouter = router({
  getStdioMcpServerManifest: mcpProcedure.input(stdioParamsSchema).query(async ({ input, ctx }) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { env: _, ...rest } = input;
    log('getStdioMcpServerManifest input: %O', rest);

    return await mcpService.getStdioMcpServerManifest(
      input,
      input.metadata,
      ctx.userId || undefined,
    );
  }),

  /* eslint-disable sort-keys-fix/sort-keys-fix */
  // --- MCP Interaction ---
  // listTools now accepts MCPClientParams directly
  listTools: mcpProcedure
    .input(stdioParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listTools(input, ctx.userId || undefined);
    }),

  // listResources now accepts MCPClientParams directly
  listResources: mcpProcedure
    .input(stdioParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listResources(input, ctx.userId || undefined);
    }),

  // listPrompts now accepts MCPClientParams directly
  listPrompts: mcpProcedure
    .input(stdioParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listPrompts(input, ctx.userId || undefined);
    }),

  // callTool now accepts MCPClientParams, toolName, and args
  callTool: mcpProcedure
    .input(
      z.object({
        params: stdioParamsSchema, // Use the unified schema for client params
        args: z.any(), // Arguments for the tool call
        env: z.any(), // Arguments for the tool call
        toolName: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // Pass the validated params, toolName, args, and userId to the service
      const data = await mcpService.callTool(
        { ...input.params, env: input.env },
        input.toolName,
        input.args,
        ctx.userId || undefined,
      );

      return JSON.stringify(data);
    }),

  // Session management endpoints
  disconnectUserSessions: mcpProcedure
    .input(z.object({ userId: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const targetUserId = input.userId || ctx.userId || undefined;
      if (!targetUserId) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'User ID is required for session cleanup',
        });
      }

      await mcpService.disconnectUserClients(targetUserId);
      return { success: true, message: `Disconnected MCP sessions for user: ${targetUserId}` };
    }),

  disconnectAllSessions: mcpProcedure.mutation(async () => {
    await mcpService.disconnectAllClients();
    return { success: true, message: 'Disconnected all MCP sessions' };
  }),

  getSessionStats: mcpProcedure.query(async () => {
    return mcpService.getConnectionStats();
  }),

  validMcpServerInstallable: mcpProcedure
    .input(
      z.object({
        deploymentOptions: z.array(z.object({}).passthrough()),
      }),
    )
    .mutation(async ({ input }) => {
      return await mcpService.checkMcpInstall(input as any);
    }),
});
