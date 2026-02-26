interface Resource {
  plan(config: any): string;
  apply(config: any): Promise<string>;
  destroy(id: string): Promise<void>;
}

interface Provider {
  name: string;
  resources: Record<string, Resource>;
}



























async function terraform(command: "plan" | "apply" | "destroy", provider: Provider, items: { type: string; config: any }[]) {
  console.log(`\n$ terraform ${command} (provider: ${provider.name})`);
  console.log("-".repeat(50));

  for (const item of items) {
    const r = provider.resources[item.type];

    if (command === "plan") {
      console.log(r.plan(item.config));
    }

    if (command === "apply") {
      console.log(r.plan(item.config));
      const id = await r.apply(item.config);
      console.log(`  => ${id}\n`);
    }

    if (command === "destroy") {
      await r.destroy(item.config.id);
    }
  }
}















// providers do the real work

const aws: Provider = {
  name: "aws",
  resources: {
    vm: {
      plan: (c) => `+ aws_instance.${c.name} (type: ${c.type}, ami: ${c.ami})`,
      async apply(c) {
        console.log(`  >> POST https://ec2.amazonaws.com/?Action=RunInstances&ImageId=${c.ami}&InstanceType=${c.type}`);
        console.log(`  << 200 OK { InstanceId: "i-${c.name}", state: "pending" }`);
        return `i-${c.name}`;
      },
      async destroy(id) {
        console.log(`  >> POST https://ec2.amazonaws.com/?Action=TerminateInstances&InstanceId=${id}`);
        console.log(`  << 200 OK { currentState: "shutting-down" }`);
      },
    },
  },
};

// const azure: Provider = {
//   name: "azure",
//   resources: {
//     vm: {
//       plan: (c) => `+ azurerm_vm.${c.name} (size: ${c.size}, location: ${c.location})`,
//       async apply(c) {
//         console.log(`  >> PUT https://management.azure.com/subscriptions/xxx/resourceGroups/rg/providers/Microsoft.Compute/virtualMachines/${c.name}?api-version=2023-09-01`);
//         console.log(`  << 201 Created { provisioningState: "Succeeded" }`);
//         return `/subscriptions/xxx/vm/${c.name}`;
//       },
//       async destroy(id) {
//         console.log(`  >> DELETE https://management.azure.com${id}?api-version=2023-09-01`);
//         console.log(`  << 202 Accepted { provisioningState: "Deleting" }`);
//       },
//     },
//   },
// };

// terraform is just a loop — it knows nothing, providers know everything



// usage: npx tsx main.ts <plan|apply|destroy> <aws|azure>
const providers: Record<string, Provider> = { aws, azure };

const command = process.argv[2] as "plan" | "apply" | "destroy";
const providerName = process.argv[3];

if (!command || !["plan", "apply", "destroy"].includes(command)) {
  console.log("usage: npx tsx main.ts <plan|apply|destroy> <aws|azure>");
  process.exit(1);
}

const provider = providers[providerName];
if (!provider) {
  console.log(`unknown provider: ${providerName}. available: ${Object.keys(providers).join(", ")}`);
  process.exit(1);
}

const resources: Record<string, Record<string, { type: string; config: any }[]>> = {
  aws: {
    apply: [{ type: "vm", config: { name: "web", type: "t3.micro", ami: "ami-0abc123" } }],
    plan: [{ type: "vm", config: { name: "web", type: "t3.micro", ami: "ami-0abc123" } }],
    destroy: [{ type: "vm", config: { id: "i-web" } }],
  },
  azure: {
    apply: [{ type: "vm", config: { name: "web", size: "Standard_B1s", location: "eastus" } }],
    plan: [{ type: "vm", config: { name: "web", size: "Standard_B1s", location: "eastus" } }],
    destroy: [{ type: "vm", config: { id: "/subscriptions/xxx/vm/web" } }],
  },
};

terraform(command, provider, resources[providerName][command]);
