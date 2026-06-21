resource "azurerm_mssql_server" "this" {
  name                          = var.name
  resource_group_name           = var.resource_group_name
  location                      = var.location
  version                       = "12.0"
  administrator_login           = var.admin_user
  administrator_login_password  = var.admin_password
  minimum_tls_version           = "1.2"
  public_network_access_enabled = false
}
resource "azurerm_mssql_database" "reporting" {
  name           = "hcloud-reporting"
  server_id      = azurerm_mssql_server.this.id
  sku_name       = "S2"
  zone_redundant = true
}
output "server_id" { value = azurerm_mssql_server.this.id }
