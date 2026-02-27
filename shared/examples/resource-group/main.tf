resource "azurerm_resource_group" "this" {
  name     = "rg-training-terraform"
  location = var.location
}

resource "azurerm_storage_account" "example" {
  name                     = "satrainingtf284"
  resource_group_name      = azurerm_resource_group.this.name
  location                 = var.location
  account_tier             = "Standard"
  account_replication_type = "LRS"

  
}