resource "azurerm_cdn_frontdoor_profile" "this" {
  name                = var.name
  resource_group_name = var.resource_group_name
  sku_name            = "Premium_AzureFrontDoor"
}
resource "azurerm_cdn_frontdoor_endpoint" "this" {
  name                     = "hcloud-edge"
  cdn_frontdoor_profile_id = azurerm_cdn_frontdoor_profile.this.id
}
resource "azurerm_cdn_frontdoor_firewall_policy" "waf" {
  name                = "hcloudwaf"
  resource_group_name = var.resource_group_name
  sku_name            = azurerm_cdn_frontdoor_profile.this.sku_name
  enabled             = true
  mode                = "Prevention"
  managed_rule { type = "DefaultRuleSet" version = "2.1" action = "Block" }
  managed_rule { type = "Microsoft_BotManagerRuleSet" version = "1.0" action = "Block" }
}
output "id" { value = azurerm_cdn_frontdoor_profile.this.id }
