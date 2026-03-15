import { GraphQLClient, gql } from "graphql-request";

interface NhostConfig {
  subdomain: string;
  region: string;
  adminSecret?: string;
}

export class NhostClient {
  private client: GraphQLClient;
  private functionsUrl: string;

  constructor(config: NhostConfig) {
    const graphqlUrl = `https://${config.subdomain}.hasura.${config.region}.nhost.run/v1/graphql`;
    this.functionsUrl = `https://${config.subdomain}.functions.${config.region}.nhost.run/v1`;
    
    this.client = new GraphQLClient(graphqlUrl, {
      headers: config.adminSecret
        ? { "x-hasura-admin-secret": config.adminSecret }
        : undefined,
    });
  }

  // Projects
  async listProjects(limit: number = 50, offset: number = 0) {
    const query = gql`
      query ListProjects($limit: Int!, $offset: Int!) {
        projects(limit: $limit, offset: $offset, order_by: { created_at: desc }) {
          id
          title
          description
          type
          status
          created_at
          updated_at
        }
      }
    `;
    return this.client.request(query, { limit, offset });
  }

  async getProject(id: string) {
    const query = gql`
      query GetProject($id: uuid!) {
        projects_by_pk(id: $id) {
          id
          title
          description
          type
          status
          created_at
          updated_at
          shots {
            id
            title
            scene_number
            shot_number
          }
          characters {
            id
            name
            role
          }
        }
      }
    `;
    return this.client.request(query, { id });
  }

  async createProject(input: {
    title: string;
    description?: string;
    type?: string;
    status?: string;
  }) {
    const query = gql`
      mutation CreateProject($input: projects_insert_input!) {
        insert_projects_one(object: $input) {
          id
          title
          description
          type
          status
          created_at
        }
      }
    `;
    return this.client.request(query, { input });
  }

  // Shots
  async listShots(projectId: string, limit: number = 50) {
    const query = gql`
      query ListShots($projectId: uuid!, $limit: Int!) {
        shots(
          where: { project_id: { _eq: $projectId } }
          limit: $limit
          order_by: [{ scene_number: asc }, { shot_number: asc }]
        ) {
          id
          title
          description
          scene_number
          shot_number
          status
          created_at
        }
      }
    `;
    return this.client.request(query, { projectId, limit });
  }

  async createShot(input: {
    projectId: string;
    title: string;
    description?: string;
    sceneNumber?: number;
    shotNumber?: number;
  }) {
    const query = gql`
      mutation CreateShot($input: shots_insert_input!) {
        insert_shots_one(object: $input) {
          id
          title
          scene_number
          shot_number
          created_at
        }
      }
    `;
    const variables = {
      input: {
        project_id: input.projectId,
        title: input.title,
        description: input.description,
        scene_number: input.sceneNumber,
        shot_number: input.shotNumber,
      },
    };
    return this.client.request(query, variables);
  }

  // Characters
  async listCharacters(projectId: string) {
    const query = gql`
      query ListCharacters($projectId: uuid!) {
        characters(
          where: { project_id: { _eq: $projectId } }
          order_by: { name: asc }
        ) {
          id
          name
          description
          role
          created_at
        }
      }
    `;
    return this.client.request(query, { projectId });
  }

  async createCharacter(input: {
    projectId: string;
    name: string;
    description?: string;
    role?: string;
  }) {
    const query = gql`
      mutation CreateCharacter($input: characters_insert_input!) {
        insert_characters_one(object: $input) {
          id
          name
          role
          created_at
        }
      }
    `;
    const variables = {
      input: {
        project_id: input.projectId,
        name: input.name,
        description: input.description,
        role: input.role,
      },
    };
    return this.client.request(query, variables);
  }

  // Generic GraphQL
  async runGraphQL(query: string, variables?: object) {
    return this.client.request(query, variables);
  }

  // Nhost Functions
  async callFunction(name: string, payload?: object) {
    const response = await fetch(`${this.functionsUrl}/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    
    if (!response.ok) {
      throw new Error(`Function ${name} failed: ${response.statusText}`);
    }
    
    return response.json();
  }
}
