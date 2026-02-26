const { execSync } = require("child_process");

const SUBSCRIPTION_ID = process.env.AZURE_SUBSCRIPTION_ID;
const RESOURCE_GROUP = "rg-hardway-example";
const LOCATION = "eastus";
const STORAGE_ACCOUNT_NAME = "sthardway" + Math.random().toString(36).slice(2, 8);
const API_VERSION_RESOURCES = "2024-03-01";
const API_VERSION_STORAGE = "2023-05-01";

if (!SUBSCRIPTION_ID) {
  console.error("Set AZURE_SUBSCRIPTION_ID environment variable first.");
  process.exit(1);
}

function getAccessToken() {
  // you need `az login` first — already painful
  const raw = execSync("az account get-access-token --query accessToken -o tsv", {
    encoding: "utf-8",
  });
  return raw.trim();
}

function azureRequest(method, url, token, body) {
  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
  if (body) options.body = JSON.stringify(body);
  return fetch(url, options);
}

async function createResourceGroup(token) {
  console.log(`\n=== Step 1: Creating resource group '${RESOURCE_GROUP}' ===`);
  const url =
    `https://management.azure.com/subscriptions/${SUBSCRIPTION_ID}` +
    `/resourceGroups/${RESOURCE_GROUP}?api-version=${API_VERSION_RESOURCES}`;

  const res = await azureRequest("PUT", url, token, { location: LOCATION });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Failed to create resource group: ${JSON.stringify(err, null, 2)}`);
  }
  const data = await res.json();
  console.log(`Resource group created: ${data.id}`);
  return data;
}

async function createStorageAccount(token) {
  console.log(`\n=== Step 2: Creating storage account '${STORAGE_ACCOUNT_NAME}' ===`);
  const url =
    `https://management.azure.com/subscriptions/${SUBSCRIPTION_ID}` +
    `/resourceGroups/${RESOURCE_GROUP}` +
    `/providers/Microsoft.Storage/storageAccounts/${STORAGE_ACCOUNT_NAME}` +
    `?api-version=${API_VERSION_STORAGE}`;

  // look at all this stuff you have to know and type correctly
  const body = {
    location: LOCATION,
    sku: { name: "Standard_LRS" },
    kind: "StorageV2",
    properties: {
      supportsHttpsTrafficOnly: true,
      minimumTlsVersion: "TLS1_2",
      allowBlobPublicAccess: false,
    },
  };

  const res = await azureRequest("PUT", url, token, body);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Failed to create storage account: ${JSON.stringify(err, null, 2)}`);
  }
  console.log("Storage account creation accepted... now we wait.");
  return res;
}

async function waitForProvisioning(token) {
  console.log("\n=== Step 3: Polling until provisioning completes ===");
  // terraform does this for you. here, you get to write a poll loop. fun.
  const url =
    `https://management.azure.com/subscriptions/${SUBSCRIPTION_ID}` +
    `/resourceGroups/${RESOURCE_GROUP}` +
    `/providers/Microsoft.Storage/storageAccounts/${STORAGE_ACCOUNT_NAME}` +
    `?api-version=${API_VERSION_STORAGE}`;

  for (let i = 0; i < 30; i++) {
    const res = await azureRequest("GET", url, token);
    const data = await res.json();
    const state = data.properties?.provisioningState;
    console.log(`  Attempt ${i + 1}: provisioningState = ${state}`);

    if (state === "Succeeded") {
      console.log(`\nStorage account ready: ${data.id}`);
      return data;
    }
    if (state === "Failed") {
      throw new Error("Provisioning failed.");
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("Timed out waiting for storage account.");
}

async function deleteEverything(token) {
  console.log(`\n=== Cleanup: Deleting resource group '${RESOURCE_GROUP}' ===`);
  // no state file, no terraform destroy. you do it yourself.
  const url =
    `https://management.azure.com/subscriptions/${SUBSCRIPTION_ID}` +
    `/resourceGroups/${RESOURCE_GROUP}?api-version=${API_VERSION_RESOURCES}`;

  const res = await azureRequest("DELETE", url, token);
  if (!res.ok && res.status !== 202) {
    const err = await res.json();
    throw new Error(`Failed to delete: ${JSON.stringify(err, null, 2)}`);
  }
  console.log("Delete accepted. It will finish in the background... eventually.");
  console.log("Hope nothing else was in that resource group!");
}

async function main() {
  console.log("--- The Hard Way: Azure Storage Account via REST API ---\n");
  console.log("This is ~120 lines of JS to do what Terraform does in ~15 lines of HCL.");
  console.log("And this doesn't even handle: state, drift, rollback, or dependencies.\n");

  const token = getAccessToken();

  await createResourceGroup(token);
  await createStorageAccount(token);
  const account = await waitForProvisioning(token);

  console.log("\n--- Result ---");
  console.log(`Name:     ${account.name}`);
  console.log(`Location: ${account.location}`);
  console.log(`SKU:      ${account.sku.name}`);
  console.log(`Kind:     ${account.kind}`);
  console.log(`Endpoint: ${account.properties.primaryEndpoints.blob}`);

  // uncomment to clean up:
  // await deleteEverything(token);

  console.log("\n--- Now imagine doing this for 50 resources. Use Terraform. ---");
}

main().catch((err) => {
  console.error("\nFailed:", err.message);
  process.exit(1);
});
