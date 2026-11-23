# Production of Pulsar Kids as it already is in AWS (docs/architecture/infrastructure.md).
# Terraform here DESCRIBES what exists — it is brought in with `import`, nothing new is made.

terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.70.0"
    }
  }

  # The state stays on the owner's machine, outside git (it holds the real attributes of every resource):
  # WonderKids/.secrets/terraform/prod.tfstate. An S3 bucket for it would be a NEW resource — not now.
  backend "local" {
    path = "../../../../.secrets/terraform/prod.tfstate"
  }
}
