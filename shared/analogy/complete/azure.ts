import { Provider, ResourceState } from "./interfaces";

const API_BASE = "https://management.azure.com";

export const azureProvider: Provider = {
  name: "azure",
  resources: {
    virtual_machine: {
      plan(c) {
        return `+ azurerm_virtual_machine "${c.name}" (size: ${c.size}, location: ${c.location})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(
          `${API_BASE}/subscriptions/${c.subscriptionId}/resourceGroups/${c.resourceGroup}/providers/Microsoft.Compute/virtualMachines/${c.name}?api-version=2023-09-01`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${c.token}`,
            },
            body: JSON.stringify({
              location: c.location,
              properties: {
                hardwareProfile: { vmSize: c.size },
                osProfile: { computerName: c.name, adminUsername: c.adminUser },
                storageProfile: { imageReference: { publisher: "Canonical", offer: "UbuntuServer" } },
              },
            }),
          }
        );
        const data = await res.json();
        return { id: data.id, status: "Succeeded", location: data.location };
      },
      async destroy(id) {
        await fetch(`${API_BASE}${id}?api-version=2023-09-01`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AZURE_TOKEN}` },
        });
      },
    },

    storage_account: {
      plan(c) {
        return `+ azurerm_storage_account "${c.name}" (location: ${c.location}, sku: ${c.sku})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(
          `${API_BASE}/subscriptions/${c.subscriptionId}/resourceGroups/${c.resourceGroup}/providers/Microsoft.Storage/storageAccounts/${c.name}?api-version=2023-01-01`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${c.token}`,
            },
            body: JSON.stringify({
              location: c.location,
              sku: { name: c.sku },
              kind: "StorageV2",
            }),
          }
        );
        const data = await res.json();
        return { id: data.id, status: "Succeeded", primaryEndpoint: data.properties?.primaryEndpoints?.blob };
      },
      async destroy(id) {
        await fetch(`${API_BASE}${id}?api-version=2023-01-01`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AZURE_TOKEN}` },
        });
      },
    },

    function_app: {
      plan(c) {
        return `+ azurerm_function_app "${c.name}" (runtime: ${c.runtime}, location: ${c.location})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(
          `${API_BASE}/subscriptions/${c.subscriptionId}/resourceGroups/${c.resourceGroup}/providers/Microsoft.Web/sites/${c.name}?api-version=2023-01-01`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${c.token}`,
            },
            body: JSON.stringify({
              location: c.location,
              kind: "functionapp",
              properties: {
                siteConfig: { appSettings: [{ name: "FUNCTIONS_WORKER_RUNTIME", value: c.runtime }] },
              },
            }),
          }
        );
        const data = await res.json();
        return { id: data.id, status: "Running", defaultHostName: data.properties?.defaultHostName };
      },
      async destroy(id) {
        await fetch(`${API_BASE}${id}?api-version=2023-01-01`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.AZURE_TOKEN}` },
        });
      },
    },
  },
};
