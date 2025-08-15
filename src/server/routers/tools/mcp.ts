import { TRPCError } from '@trpc/server';
import { z } from 'zod';

import { isDesktop, isServerMode } from '@/const/version';
import { passwordProcedure } from '@/libs/trpc/edge';
import { authedProcedure, router } from '@/libs/trpc/lambda';
import { mcpService } from '@/server/services/mcp';

const StreamableHTTPAuthSchema = z
  .object({
    // Bearer Token
    accessToken: z.string().optional(),
    token: z.string().optional(),
    type: z.enum(['none', 'bearer', 'oauth2']), // OAuth2 Access Token
  })
  .optional();

// Define Zod schemas for MCP Client parameters
const httpParamsSchema = z.object({
  auth: StreamableHTTPAuthSchema,
  headers: z.record(z.string()).optional(),
  name: z.string().min(1),
  type: z.literal('http'),
  url: z.string().url(),
});

const stdioParamsSchema = z.object({
  args: z.array(z.string()).optional().default([]),
  command: z.string().min(1),
  name: z.string().min(1),
  type: z.literal('stdio'),
});

// Union schema for MCPClientParams
const mcpClientParamsSchema = z.union([httpParamsSchema, stdioParamsSchema]);

const checkStdioEnvironment = (params: z.infer<typeof mcpClientParamsSchema>) => {
  if (params.type === 'stdio' && !isDesktop) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Stdio MCP type is not supported in web environment.',
    });
  }
};

const mcpProcedure = isServerMode ? authedProcedure : passwordProcedure;

export const mcpRouter = router({
  getStreamableMcpServerManifest: mcpProcedure
    .input(
      z.object({
        auth: StreamableHTTPAuthSchema,
        headers: z.record(z.string()).optional(),
        identifier: z.string(),
        metadata: z
          .object({
            avatar: z.string().optional(),
            description: z.string().optional(),
          })
          .optional(),
        url: z.string().url(),
      }),
    )
    .query(async ({ input, ctx }) => {
      return await mcpService.getStreamableMcpServerManifest(
        input.identifier,
        input.url,
        input.metadata,
        input.auth,
        input.headers,
        ctx.userId || undefined,
      );
    }),
  /* eslint-disable sort-keys-fix/sort-keys-fix */
  // --- MCP Interaction ---
  // listTools now accepts MCPClientParams directly
  listTools: mcpProcedure
    .input(mcpClientParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Stdio check can be done here or rely on the service/client layer
      checkStdioEnvironment(input);

      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listTools(input, ctx.userId || undefined);
    }),

  // listResources now accepts MCPClientParams directly
  listResources: mcpProcedure
    .input(mcpClientParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Stdio check can be done here or rely on the service/client layer
      checkStdioEnvironment(input);

      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listResources(input, ctx.userId || undefined);
    }),

  // listPrompts now accepts MCPClientParams directly
  listPrompts: mcpProcedure
    .input(mcpClientParamsSchema) // Use the unified schema
    .query(async ({ input, ctx }) => {
      // Stdio check can be done here or rely on the service/client layer
      checkStdioEnvironment(input);

      // Pass the validated MCPClientParams and userId to the service
      return await mcpService.listPrompts(input, ctx.userId || undefined);
    }),

  // callTool now accepts MCPClientParams, toolName, and args
  callTool: mcpProcedure
    .input(
      z.object({
        params: mcpClientParamsSchema, // Use the unified schema for client params
        args: z.any(), // Arguments for the tool call
        toolName: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // Stdio check can be done here or rely on the service/client layer
      checkStdioEnvironment(input.params);

      // Pass the validated params, toolName, args, and userId to the service
      const data = await mcpService.callTool(
        input.params,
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
});
