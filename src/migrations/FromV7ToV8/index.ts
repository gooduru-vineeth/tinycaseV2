import type { Migration, MigrationData } from '@/migrations/VersionController';
import { ConfigStateAll } from '@/types/exportConfig';

export class MigrationV7ToV8 implements Migration {
  // from this version to start migration
  version = 7;

  migrate(data: MigrationData<ConfigStateAll>): MigrationData<ConfigStateAll> {
    // This migration prepares for default MCP agents
    // The actual agent creation happens server-side via AgentService

    return {
      ...data,
      state: {
        ...data.state,
      },
    };
  }
}
