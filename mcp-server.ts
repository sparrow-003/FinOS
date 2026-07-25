import { bankingService } from "./src/lib/banking/service";

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
};

const TOOLS: Tool[] = [
  {
    name: "get_accounts",
    description: "Retrieve all linked bank accounts with balances and types",
    inputSchema: { type: "object", properties: {} },
    handler: async () => bankingService.getAccounts(),
  },
  {
    name: "get_balances",
    description: "Retrieve current balances for all accounts",
    inputSchema: { type: "object", properties: {} },
    handler: async () => bankingService.getBalances(),
  },
  {
    name: "get_transactions",
    description: "Retrieve transaction history for a specific account",
    inputSchema: { type: "object", properties: { accountId: { type: "string", description: "The OBIE account ID" } }, required: ["accountId"] },
    handler: async (args) => bankingService.getTransactions(args.accountId as string),
  },
  {
    name: "sync_all",
    description: "Trigger a full sync from the bank API to the local database",
    inputSchema: { type: "object", properties: {} },
    handler: async () => bankingService.syncAll(),
  },
  {
    name: "get_status",
    description: "Get the current bank connection status",
    inputSchema: { type: "object", properties: {} },
    handler: async () => bankingService.getStatus(),
  },
  {
    name: "test_connection",
    description: "Test the bank API connection end-to-end",
    inputSchema: { type: "object", properties: {} },
    handler: async () => bankingService.testConnection(),
  },
];

function handleListTools(): { tools: Omit<Tool, "handler">[] } {
  return { tools: TOOLS.map(({ handler, ...rest }) => rest) };
}

async function handleCallTool(name: string, args: Record<string, unknown>): Promise<{ content: { type: string; text: string }[]; isError?: boolean }> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { content: [{ type: "text", text: `Tool '${name}' not found` }], isError: true };
  try {
    const result = await tool.handler(args);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (e) {
    return { content: [{ type: "text", text: `Error: ${(e as Error).message}` }], isError: true };
  }
}

function parseMessage(line: string): { id: string; method: string; params?: { name?: string; arguments?: Record<string, unknown> } } | null {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

async function main() {
  const readline = (await import("readline")).default;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: false });
  let messageId = 0;

  function respond(id: string | number, result: unknown) {
    const msg = JSON.stringify({ jsonrpc: "2.0", id, result });
    process.stdout.write(msg + "\n");
  }

  function respondError(id: string | number, code: number, message: string) {
    const msg = JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } });
    process.stdout.write(msg + "\n");
  }

  rl.on("line", async (line) => {
    const msg = parseMessage(line);
    if (!msg) return;
    const id = msg.id ?? messageId++;

    switch (msg.method) {
      case "initialize":
        respond(id, { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "soica-finos-mcp", version: "1.0.0" } });
        break;
      case "tools/list":
        respond(id, handleListTools());
        break;
      case "tools/call":
        if (msg.params?.name) {
          const result = await handleCallTool(msg.params.name, msg.params.arguments ?? {});
          respond(id, result);
        } else {
          respondError(id, -32602, "Missing tool name");
        }
        break;
      case "notifications/initialized":
        break;
      default:
        respondError(id, -32601, `Method '${msg.method}' not found`);
    }
  });

  process.stderr.write("SOICA finOS MCP server ready\n");
}

main().catch((e) => {
  process.stderr.write("MCP server error: " + String(e) + "\n");
  process.exit(1);
});
