#!/bin/bash
set -euo pipefail

RESOURCE_GROUP="rg-hardway-example"
LOCATION="eastus"
STORAGE_ACCOUNT_NAME="sthardway$(cat /dev/urandom | tr -dc 'a-z0-9' | head -c 6)"

echo "--- The Hard Way: Azure Storage Account via az CLI ---"
echo ""
echo "Still better than raw REST API, but no state, no drift detection, no rollback."
echo ""

echo "=== Step 1: Creating resource group '${RESOURCE_GROUP}' ==="
az group create \
  --name "$RESOURCE_GROUP" \
  --location "$LOCATION" \
  --output table

echo ""
echo "=== Step 2: Creating storage account '${STORAGE_ACCOUNT_NAME}' ==="
az storage account create \
  --name "$STORAGE_ACCOUNT_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --location "$LOCATION" \
  --sku "Standard_LRS" \
  --kind "StorageV2" \
  --min-tls-version "TLS1_2" \
  --allow-blob-public-access false \
  --output table

echo ""
echo "=== Step 3: Verify it exists ==="
az storage account show \
  --name "$STORAGE_ACCOUNT_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --query "{Name:name, Location:location, SKU:sku.name, Kind:kind, BlobEndpoint:primaryEndpoints.blob}" \
  --output table

echo ""
echo "--- Done ---"
echo "Now try renaming it. You can't. You have to delete and recreate."
echo "Now try changing the SKU. Hope you remember what you set last time."
echo "Now try doing this for 50 resources. Good luck."
echo ""
echo "To clean up:"
echo "  az group delete --name ${RESOURCE_GROUP} --yes --no-wait"
