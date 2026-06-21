variable "name" { type = string }
variable "location" { type = string }
variable "resource_group_name" { type = string }
variable "address_space" { type = list(string) default = ["10.40.0.0/16"] }
variable "aks_subnet_prefixes" { type = list(string) default = ["10.40.1.0/24"] }
variable "subnet_id" { type = string default = null }
variable "node_count" { type = number default = 3 }
variable "vm_size" { type = string default = "Standard_D4s_v5" }
variable "admin_user" { type = string default = "hcloud" }
variable "admin_password" { type = string default = "" sensitive = true }
variable "sku_name" { type = string default = "GP_Standard_D4s_v3" }
variable "storage_mb" { type = number default = 524288 }
variable "capacity" { type = number default = 2 }
