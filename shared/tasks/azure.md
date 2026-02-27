# Azure Tasks

## Task 1: Create a Key Vault

- Create a resource group
- Create an Azure Key Vault inside it with `standard` SKU
- Output the Key Vault name and URI
- Docs: search for `azurerm_key_vault` on registry.terraform.io

---

## Task 2: Deploy a Storage Account

- Same as `examples/storage-account` — deploy it as-is to your Azure account
- After apply, check the Azure Portal to see the storage account
- Run `terraform destroy` when done

---

## Task 3: Deploy a Virtual Machine

- Same as `examples/azure-virtual-machine` — deploy it as-is to your Azure account
- After apply, SSH into the VM using the output SSH command
- Run `terraform destroy` when done
