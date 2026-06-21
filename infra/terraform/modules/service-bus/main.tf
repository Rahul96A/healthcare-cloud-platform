resource "azurerm_servicebus_namespace" "this" { name = var.name location = var.location resource_group_name = var.resource_group_name sku = "Premium" capacity = 1 }
resource "azurerm_servicebus_topic" "events" { name = "domain-events" namespace_id = azurerm_servicebus_namespace.this.id }
output "id" { value = azurerm_servicebus_namespace.this.id }
