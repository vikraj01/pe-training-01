import { terraform } from "./interfaces";
import { azureProvider } from "./azure";

// --- Azure ---
await terraform("apply", azureProvider, [
  { type: "virtual_machine", config: { name: "web-vm", size: "Standard_B1s", location: "eastus", subscriptionId: "xxx", resourceGroup: "my-rg", token: "xxx" } },
  { type: "storage_account", config: { name: "myappstorage", location: "eastus", sku: "Standard_LRS", subscriptionId: "xxx", resourceGroup: "my-rg", token: "xxx" } },
  { type: "function_app", config: { name: "my-func", runtime: "node", location: "eastus", subscriptionId: "xxx", resourceGroup: "my-rg", token: "xxx" } },
]);
