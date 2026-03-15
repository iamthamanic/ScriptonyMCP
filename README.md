# ScriptonyMCP

MCP (Model Context Protocol) Server for Scriptony - Auto-generated API integration for Nhost/GraphQL.

## Overview

This MCP server provides direct access to Scriptony's GraphQL API, allowing AI assistants to:
- List and manage projects
- Create and update shots
- Manage characters
- Run custom GraphQL queries
- Call Nhost serverless functions

## Installation

```bash
npm install
npm run build
```

## Configuration

Set environment variables:

```bash
export NHOST_SUBDOMAIN="your-subdomain"
export NHOST_REGION="eu-central-1"
export NHOST_ADMIN_SECRET="your-admin-secret"  # Optional
```

## Usage with OpenClaw

Add to your OpenClaw configuration:

```json
{
  "mcpServers": {
    "scriptony": {
      "command": "node",
      "args": ["/path/to/ScriptonyMCP/dist/index.js"],
      "env": {
        "NHOST_SUBDOMAIN": "your-subdomain",
        "NHOST_REGION": "eu-central-1",
        "NHOST_ADMIN_SECRET": "your-admin-secret"
      }
    }
  }
}
```

## Available Tools

### Projects
- `list_projects` - List all projects
- `get_project` - Get project details with shots and characters
- `create_project` - Create new project

### Shots
- `list_shots` - List shots for a project
- `create_shot` - Create new shot

### Characters
- `list_characters` - List characters in a project
- `create_character` - Create new character

### Advanced
- `run_graphql` - Run custom GraphQL queries
- `call_function` - Call Nhost serverless functions

## Auto-Update

This MCP server can be auto-updated when Scriptony schema changes. See `.github/workflows/` for automation.

## License

MIT
