# What stays out of git (ids.auto.tfvars, written by scripts/terraform-ids.sh): the committed .tf name them only so.

variable "aws_account_id" {
  description = "The account PulsarKids (in the ARNs of alarms, topics, policies)"
  type        = string
}

variable "server_ip" {
  description = "The Elastic IP of the server (in the DNS records)"
  type        = string
}

variable "alerts_email" {
  description = "Where the alarms write (the owner's address — outside git)"
  type        = string
  sensitive   = true
}
