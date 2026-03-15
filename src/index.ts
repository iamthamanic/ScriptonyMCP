#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { NhostClient } from "./nhost-client.js";

// Initialize Nhost client
const nhost = new NhostClient({
  subdomain: process.env.NHOST_SUBDOMAIN || "",
  region: process.env.NHOST_REGION || "eu-central-1",
  adminSecret: process.env.NHOST_ADMIN_SECRET,
});

// Define MCP Tools based on Scriptony schema
const tools: Tool[] = [
  {
    name: "list_projects",
    description: "List all projects in Scriptony",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Maximum number of projects to return", default: 50 },
        offset: { type: "number", description: "Offset for pagination", default: 0 },
      },
    },
  },
  {
    name: "get_project",
    description: "Get a specific project by ID",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Project UUID" },
      },
      required: ["id"],
    },
  },
  {
    name: "create_project",
    description: "Create a new project in Scriptony",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Project title" },
        description: { type: "string", description: "Project description" },
        type: { type: "string", description: "Project type (film, series, etc.)" },
        status: { type: "string", description: "Project status", default: "draft" },
      },
      required: ["title"],
    },
  },
  {
    name: "list_shots",
    description: "List shots for a project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "Project UUID" },
        limit: { type: "number", default: 50 },
      },
      required: ["projectId"],
    },
  },
  {
    name: "create_shot",
    description: "Create a new shot",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "Project UUID" },
        title: { type: "string", description: "Shot title" },
        description: { type: "string", description: "Shot description" },
        sceneNumber: { type: "number", description: "Scene number" },
        shotNumber: { type: "number", description: "Shot number" },
      },
      required: ["projectId", "title"],
    },
  },
  {
    name: "list_characters",
    description: "List characters in a project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "Project UUID" },
      },
      required: ["projectId"],
    },
  },
  {
    name: "create_character",
    description: "Create a new character",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "Project UUID" },
        name: { type: "string", description: "Character name" },
        description: { type: "string", description: "Character description" },
        role: { type: "string", description: "Character role (protagonist, antagonist, etc.)" },
      },
      required: ["projectId", "name"],
    },
  },
  {
    name: "run_graphql",
    description: "Run a custom GraphQL query against Scriptony",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "GraphQL query" },
        variables: { type: "object", description: "Query variables" },
      },
      required: ["query"],
    },
  },
  {
    name: "call_function",
    description: "Call a Nhost serverless function",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Function name" },
        payload: { type: "object", description: "Function payload" },
      },
      required: ["name"],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: "scriptonymcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "list_projects": {
        const result = await nhost.listProjects(args?.limit as number, args?.offset as number);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "get_project": {
        const result = await nhost.getProject(args?.id as string);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "create_project": {
        const result = await nhost.createProject({
          title: args?.title as string,
          description: args?.description as string,
          type: args?.type as string,
          status: args?.status as string,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "list_shots": {
        const result = await nhost.listShots(args?.projectId as string, args?.limit as number);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "create_shot": {
        const result = await nhost.createShot({
          projectId: args?.projectId as string,
          title: args?.title as string,
          description: args?.description as string,
          sceneNumber: args?.sceneNumber as number,
          shotNumber: args?.shotNumber as number,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "list_characters": {
        const result = await nhost.listCharacters(args?.projectId as string);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "create_character": {
        const result = await nhost.createCharacter({
          projectId: args?.projectId as string,
          name: args?.name as string,
          description: args?.description as string,
          role: args?.role as string,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "run_graphql": {
        const result = await nhost.runGraphQL(args?.query as string, args?.variables as object);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      case "call_function": {
        const result = await nhost.callFunction(args?.name as string, args?.payload as object);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text", text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ScriptonyMCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
