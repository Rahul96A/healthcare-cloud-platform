data "azurerm_client_config" "current" {}
resource "azurerm_key_vault" "this" { name = var.name location = var.location resource_group_name = var.resource_group_name tenant_id = data.azurerm_client_config.current.tenant_id sku_name = "premium" purge_protection_enabled = true soft_delete_retention_days = 90 }
output "uri" { value = azurerm_key_vault.this.vault_uri }
