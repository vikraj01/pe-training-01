export interface ResourceState {
  id: string;
  status: string;
  [key: string]: any;
}

export interface Resource {
  plan(config: Record<string, any>): string;
  apply(config: Record<string, any>): Promise<ResourceState>;
  destroy(id: string): Promise<void>;
}

export interface Provider {
  name: string;
  resources: Record<string, Resource>;
}

export async function terraform(
  command: "apply" | "destroy",
  provider: Provider,
  desired: Array<{ type: string; config: Record<string, any> }>
) {
  const states: ResourceState[] = [];

  if (command === "apply") {
    console.log(`\n--- terraform plan (${provider.name}) ---`);
    for (const d of desired) {
      const resource = provider.resources[d.type];
      if (!resource) throw new Error(`Unknown resource: ${d.type}`);
      console.log(resource.plan(d.config));
    }

    console.log(`\n--- terraform apply (${provider.name}) ---`);
    for (const d of desired) {
      const resource = provider.resources[d.type];
      const state = await resource.apply(d.config);
      states.push(state);
      console.log(`Created ${d.type}: ${state.id} [${state.status}]`);
    }
  }

  if (command === "destroy") {
    console.log(`\n--- terraform destroy (${provider.name}) ---`);
    for (const d of desired) {
      const resource = provider.resources[d.type];
      await resource.destroy(d.config.id);
      console.log(`Destroyed ${d.type}: ${d.config.id}`);
    }
  }

  return states;
}
