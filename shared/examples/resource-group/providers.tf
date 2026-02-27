terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  backend "azurerm" {
    key = "training.tfstate"
    container_name = "statefiles"
    storage_account_name = "demostorageacc234ert"
    resource_group_name = "rg-example"
  }
}

provider "azurerm" {
  features {
    
  }
  subscription_id = var.subscription_id
  skip_provider_registration = true
}






