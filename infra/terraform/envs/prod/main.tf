terraform {
  required_version = ">= 1.8.0"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 4.0" }
  }
}
provider "azurerm" { features {} }
resource "azurerm_resource_group" "rg" { name = var.resource_group_name location = var.location }
resource "azurerm_virtual_network" "vnet" { name = "hcloud-vnet" resource_group_name = azurerm_resource_group.rg.name location = azurerm_resource_group.rg.location address_space = ["10.40.0.0/16"] }
resource "azurerm_subnet" "aks" { name = "aks" resource_group_name = azurerm_resource_group.rg.name virtual_network_name = azurerm_virtual_network.vnet.name address_prefixes = ["10.40.1.0/24"] }
resource "azurerm_container_registry" "acr" { name = var.acr_name resource_group_name = azurerm_resource_group.rg.name location = azurerm_resource_group.rg.location sku = "Premium" admin_enabled = false }
resource "azurerm_kubernetes_cluster" "aks" {
  name = "hcloud-aks" location = azurerm_resource_group.rg.location resource_group_name = azurerm_resource_group.rg.name dns_prefix = "hcloud"
  default_node_pool { name = "system" node_count = 3 vm_size = "Standard_D4s_v5" vnet_subnet_id = azurerm_subnet.aks.id zones = ["1","2","3"] }
  identity { type = "SystemAssigned" }
  oms_agent { log_analytics_workspace_id = azurerm_log_analytics_workspace.logs.id }
  network_profile { network_plugin = "azure" network_policy = "azure" service_cidr = "10.41.0.0/16" dns_service_ip = "10.41.0.10" }
}
resource "azurerm_log_analytics_workspace" "logs" { name = "hcloud-logs" location = azurerm_resource_group.rg.location resource_group_name = azurerm_resource_group.rg.name sku = "PerGB2018" retention_in_days = 90 }
resource "azurerm_postgresql_flexible_server" "pg" { name = var.postgres_name resource_group_name = azurerm_resource_group.rg.name location = azurerm_resource_group.rg.location version = "16" administrator_login = var.postgres_admin administrator_password = var.postgres_password sku_name = "GP_Standard_D4s_v3" storage_mb = 524288 backup_retention_days = 35 zone = "1" }
resource "azurerm_redis_cache" "redis" { name = var.redis_name location = azurerm_resource_group.rg.location resource_group_name = azurerm_resource_group.rg.name capacity = 2 family = "P" sku_name = "Premium" minimum_tls_version = "1.2" }
resource "azurerm_storage_account" "storage" { name = var.storage_name resource_group_name = azurerm_resource_group.rg.name location = azurerm_resource_group.rg.location account_tier = "Standard" account_replication_type = "ZRS" min_tls_version = "TLS1_2" public_network_access_enabled = false }
resource "azurerm_key_vault" "kv" { name = var.key_vault_name location = azurerm_resource_group.rg.location resource_group_name = azurerm_resource_group.rg.name tenant_id = data.azurerm_client_config.current.tenant_id sku_name = "premium" purge_protection_enabled = true soft_delete_retention_days = 90 }
data "azurerm_client_config" "current" {}
