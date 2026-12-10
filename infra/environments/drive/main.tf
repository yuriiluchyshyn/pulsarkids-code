# The documents' gateway to the owner's Google Drive (docs/architecture/docs-sync.md) — what of it Terraform can hold:
#
#   GCP    the project pulsarkids-512310 with the Google Drive API on (the OAuth client of scripts/docs-sync.mjs is
#          made in the console: Google offers no API for a «Desktop app» client)
#   GitHub the repository's secrets the workflows sign in to Drive with (drive-intake.yml, docs-drive.yml,
#          db-backup.yml): GOOGLE_OAUTH_CLIENT, GOOGLE_DRIVE_REFRESH_TOKEN — read from WonderKids/.secrets/google —
#          and BACKUP_PASSPHRASE (the backups' encryption) — read from WonderKids/.secrets/pulsar-kids.passphrase
#
# NOT here, and why: the folders on Drive (Pulsar Kids/, docs/, .claude/, inbox/, inbox_NotebookLM/, taken/) and who may
# see them. No Terraform provider manages files or folders of a personal Google Drive; scripts/docs-sync.mjs makes
# them when missing and `share` gives the second account its rights — both safe to run again.
#
#   scripts/terraform.sh drive init | plan | apply       (apply: the owner's)

terraform {
  required_version = ">= 1.10"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.10.0"
    }
    github = {
      source  = "integrations/github"
      version = "~> 6.12.0"
    }
  }

  # On the owner's machine, outside git: the state holds the secrets' values.
  backend "local" {
    path = "../../../../.secrets/terraform/drive.tfstate"
  }
}

variable "gcp_project" {
  description = "Google Cloud project of Pulsar Kids (GA4, Drive API, the OAuth client)"
  type        = string
  default     = "pulsarkids-512310"
}

variable "github_owner" {
  description = "The account that owns the repository"
  type        = string
  default     = "yuriiluchyshyn"
}

variable "github_repository" {
  description = "The repository (pulsar-kids/ on the owner's Mac)"
  type        = string
  default     = "wonderkids"
}

variable "passphrase_file" {
  description = "The owner's passphrase for the database backups and the encrypted Terraform state (never in git)"
  type        = string
  default     = "../../../../.secrets/pulsar-kids.passphrase"
}

variable "google_secrets_dir" {
  description = "Where the OAuth client and the owner's Drive sign-in are kept (never in git)"
  type        = string
  default     = "../../../../.secrets/google"
}

# Credentials: GOOGLE_APPLICATION_CREDENTIALS (WonderKids/.gcloud) and GITHUB_TOKEN (the owner's gh account) — both set
# by scripts/terraform.sh.
provider "google" {
  project = var.gcp_project
}

provider "github" {
  owner = var.github_owner
}

# --- GCP ----------------------------------------------------------------------------------------------------------

resource "google_project_service" "drive" {
  service = "drive.googleapis.com"
  # Turning the API off would stop every sync; never as a side effect of Terraform.
  disable_on_destroy = false
}

# --- GitHub: the workflows' sign-in to Drive ---------------------------------------------------------------------

locals {
  oauth_client  = file("${var.google_secrets_dir}/oauth-client.json")
  refresh_token = jsondecode(file("${var.google_secrets_dir}/drive-token.json")).refresh_token
}

resource "github_actions_secret" "google_oauth_client" {
  repository      = var.github_repository
  secret_name     = "GOOGLE_OAUTH_CLIENT"
  value           = local.oauth_client
}

resource "github_actions_secret" "google_drive_refresh_token" {
  repository      = var.github_repository
  secret_name     = "GOOGLE_DRIVE_REFRESH_TOKEN"
  value           = local.refresh_token
}

# --- GitHub: the passphrase the nightly database backup is encrypted with (db-backup.yml, docs/architecture/backups.md)

resource "github_actions_secret" "backup_passphrase" {
  repository      = var.github_repository
  secret_name     = "BACKUP_PASSPHRASE"
  value           = trimspace(file(var.passphrase_file))
}
