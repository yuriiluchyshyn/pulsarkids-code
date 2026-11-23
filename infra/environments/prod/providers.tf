# The account PulsarKids; its SCP allows eu-north-1 only. Credentials are the workspace's own (WonderKids/.aws,
# profile pulsarkids — the same scripts/aws/deploy.sh uses), never ~/.aws.
provider "aws" {
  region                   = "eu-north-1"
  profile                  = "pulsarkids"
  shared_config_files      = ["${path.root}/../../../../.aws/config"]
  shared_credentials_files = ["${path.root}/../../../../.aws/credentials"]
}
