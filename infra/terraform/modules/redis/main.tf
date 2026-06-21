resource "azurerm_redis_cache" "this" { name = var.name resource_group_name = var.resource_group_name location = var.location capacity = var.capacity family = "P" sku_name = "Premium" minimum_tls_version = "1.2" }
output "hostname" { value = azurerm_redis_cache.this.hostname }
