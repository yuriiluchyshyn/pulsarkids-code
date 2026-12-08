# Production in AWS as it is (docs/architecture/infrastructure.md). Written by Terraform from AWS
# (`plan -generate-config-out`), then tidied: computed attributes out, the account number, the server's address and
# the alerts' e-mail as variables (ids.auto.tfvars, outside git).

# __generated__ by Terraform
# Please review these resources and move them into your main configuration files.

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "cpu_high" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  alarm_description   = "CPU above 80% for 15 minutes."
  alarm_name          = "pulsarkids-1 CPU high"
  comparison_operator = "GreaterThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 3
  insufficient_data_actions = []
  metric_name               = "CPUUtilization"
  namespace                 = "AWS/EC2"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 300
  statistic                 = "Average"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 80
  treat_missing_data = "missing"
}

# __generated__ by Terraform from "PulsarKids"
resource "aws_cloudwatch_dashboard" "main" {
  dashboard_body = jsonencode({
    widgets = [{
      height = 8
      properties = {
        markdown = "## 🚀 Pulsar Kids — керування\n**Сайт:** [pulsarkids.com](https://pulsarkids.com) · [гра](https://play.pulsarkids.com) · [батьки](https://parents.pulsarkids.com) · [API health](https://api.pulsarkids.com/api/health)\n\n| Що | Посилання |\n|---|---|\n| 🖥 Сервер pulsarkids-1 | [EC2 інстанс](https://eu-north-1.console.aws.amazon.com/ec2/home?region=eu-north-1#InstanceDetails:instanceId=i-0dff7051e1033a306) · [Підключитися в браузері](https://eu-north-1.console.aws.amazon.com/systems-manager/session-manager/i-0dff7051e1033a306?region=eu-north-1) · [Перезавантажити / зупинити](https://eu-north-1.console.aws.amazon.com/ec2/home?region=eu-north-1#Instances:instanceId=i-0dff7051e1033a306) |\n| 🌐 DNS | [Зона pulsarkids.com](https://us-east-1.console.aws.amazon.com/route53/v2/hostedzones#ListRecordSets/Z0968984125QT640LUNFP) |\n| 🔔 Тривоги | [Усі тривоги](https://eu-north-1.console.aws.amazon.com/cloudwatch/home?region=eu-north-1#alarmsV2:?search=pulsarkids) · [Підписка на пошту](https://eu-north-1.console.aws.amazon.com/sns/v3/home?region=eu-north-1#/topics) |\n| 💰 Гроші | [Рахунки](https://us-east-1.console.aws.amazon.com/billing/home#/bills) · [Cost Explorer](https://us-east-1.console.aws.amazon.com/costmanagement/home#/cost-explorer) · [Бюджети](https://us-east-1.console.aws.amazon.com/billing/home#/budgets) · [Кредити](https://us-east-1.console.aws.amazon.com/billing/home#/credits) |\n| 📦 Усі ресурси | [Група PulsarKids](https://eu-north-1.console.aws.amazon.com/resource-groups/group/PulsarKids?region=eu-north-1) |\n\nДеплой з Mac: `./scripts/aws/deploy-prod.sh all` · логи: `./scripts/aws/deploy-prod.sh logs` · опис: `doc/infra-aws.md`, ціни: `doc/aws-pricing.md`"
      }
      type  = "text"
      width = 16
      x     = 0
      y     = 0
      }, {
      height = 8
      properties = {
        alarms = ["arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 CPU credits low", "arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 CPU high", "arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 disk almost full", "arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 memory high", "arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 not responding", "arn:aws:cloudwatch:eu-north-1:${var.aws_account_id}:alarm:pulsarkids-1 server down (AWS hardware)"]
        sortBy = "stateUpdatedTimestamp"
        title  = "Тривоги"
      }
      type  = "alarm"
      width = 8
      x     = 16
      y     = 0
      }, {
      height = 6
      properties = {
        metrics = [["AWS/EC2", "CPUUtilization", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Average"
        title   = "CPU, %"
        view    = "timeSeries"
        yAxis = {
          left = {
            max = 100
            min = 0
          }
        }
      }
      type  = "metric"
      width = 8
      x     = 0
      y     = 8
      }, {
      height = 6
      properties = {
        metrics = [["AWS/EC2", "CPUCreditBalance", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Minimum"
        title   = "CPU-кредити (менше 20 — сервер гальмуватиме)"
        view    = "timeSeries"
      }
      type  = "metric"
      width = 8
      x     = 8
      y     = 8
      }, {
      height = 6
      properties = {
        metrics = [["PulsarKids", "mem_used_percent", "InstanceId", "i-0dff7051e1033a306"], ["PulsarKids", "swap_used_percent", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Average"
        title   = "Пам'ять і swap, %"
        view    = "timeSeries"
        yAxis = {
          left = {
            max = 100
            min = 0
          }
        }
      }
      type  = "metric"
      width = 8
      x     = 16
      y     = 8
      }, {
      height = 6
      properties = {
        metrics = [["PulsarKids", "disk_used_percent", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Maximum"
        title   = "Диск /, %"
        view    = "timeSeries"
        yAxis = {
          left = {
            max = 100
            min = 0
          }
        }
      }
      type  = "metric"
      width = 8
      x     = 0
      y     = 14
      }, {
      height = 6
      properties = {
        metrics = [["AWS/EC2", "NetworkIn", "InstanceId", "i-0dff7051e1033a306"], ["AWS/EC2", "NetworkOut", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Sum"
        title   = "Мережа: трафік, байти"
        view    = "timeSeries"
      }
      type  = "metric"
      width = 8
      x     = 8
      y     = 14
      }, {
      height = 6
      properties = {
        metrics = [["AWS/EC2", "StatusCheckFailed_System", "InstanceId", "i-0dff7051e1033a306"], ["AWS/EC2", "StatusCheckFailed_Instance", "InstanceId", "i-0dff7051e1033a306"]]
        period  = 300
        region  = "eu-north-1"
        stat    = "Maximum"
        title   = "Перевірки стану (0 = все добре)"
        view    = "timeSeries"
      }
      type  = "metric"
      width = 8
      x     = 16
      y     = 14
    }]
  })
  dashboard_name = "PulsarKids"
}

# __generated__ by Terraform from "sg-0b7f6a390398249b2"
resource "aws_security_group" "web" {
  description = "Pulsar Kids: SSH, HTTP, HTTPS"
  egress = [{
    cidr_blocks      = ["0.0.0.0/0"]
    description      = ""
    from_port        = 0
    ipv6_cidr_blocks = []
    prefix_list_ids  = []
    protocol         = "-1"
    security_groups  = []
    self             = false
    to_port          = 0
  }]
  ingress = [{
    cidr_blocks      = ["0.0.0.0/0"]
    description      = ""
    from_port        = 22
    ipv6_cidr_blocks = ["::/0"]
    prefix_list_ids  = []
    protocol         = "tcp"
    security_groups  = []
    self             = false
    to_port          = 22
    }, {
    cidr_blocks      = ["0.0.0.0/0"]
    description      = ""
    from_port        = 443
    ipv6_cidr_blocks = ["::/0"]
    prefix_list_ids  = []
    protocol         = "tcp"
    security_groups  = []
    self             = false
    to_port          = 443
    }, {
    cidr_blocks      = ["0.0.0.0/0"]
    description      = ""
    from_port        = 443
    ipv6_cidr_blocks = ["::/0"]
    prefix_list_ids  = []
    protocol         = "udp"
    security_groups  = []
    self             = false
    to_port          = 443
    }, {
    cidr_blocks      = ["0.0.0.0/0"]
    description      = ""
    from_port        = 80
    ipv6_cidr_blocks = ["::/0"]
    prefix_list_ids  = []
    protocol         = "tcp"
    security_groups  = []
    self             = false
    to_port          = 80
  }]
  name = "pulsarkids-web"
  tags = {
    Name    = "pulsarkids-1"
    project = "pulsarkids"
  }
  vpc_id = "vpc-0720e0f3760f9d0fd"
}

# __generated__ by Terraform
resource "aws_sns_topic" "alerts" {
  content_based_deduplication = false
  display_name                = "Pulsar Kids"
  fifo_topic                  = false
  name                        = "pulsarkids-alerts"
  policy = jsonencode({
    Id = "__default_policy_ID"
    Statement = [{
      Action = ["SNS:GetTopicAttributes", "SNS:SetTopicAttributes", "SNS:AddPermission", "SNS:RemovePermission", "SNS:DeleteTopic", "SNS:Subscribe", "SNS:ListSubscriptionsByTopic", "SNS:Publish"]
      Condition = {
        StringEquals = {
          "AWS:SourceOwner" = "${var.aws_account_id}"
        }
      }
      Effect = "Allow"
      Principal = {
        AWS = "*"
      }
      Resource = "arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"
      Sid      = "__default_statement_ID"
    }]
    Version = "2008-10-17"
  })
  tags = {
    project = "pulsarkids"
  }
}

# __generated__ by Terraform from "pulsarkids-ec2/arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
resource "aws_iam_role_policy_attachment" "server_cloudwatchagentserverpolicy" {
  policy_arn = "arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
  role       = "pulsarkids-ec2"
}

# __generated__ by Terraform
resource "aws_route53_record" "apex_mx" {
  name    = "pulsarkids.com"
  records = ["10 mx1.improvmx.com.", "20 mx2.improvmx.com."]
  ttl     = 300
  type    = "MX"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "disk_almost_full" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  alarm_description   = "Disk / above 85%."
  alarm_name          = "pulsarkids-1 disk almost full"
  comparison_operator = "GreaterThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 1
  insufficient_data_actions = []
  metric_name               = "disk_used_percent"
  namespace                 = "PulsarKids"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 300
  statistic                 = "Maximum"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 85
  treat_missing_data = "missing"
}

# __generated__ by Terraform from "pulsarkids-ec2"
resource "aws_iam_role" "server" {
  assume_role_policy = jsonencode({
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
    }]
    Version = "2012-10-17"
  })
  description           = "pulsarkids-1: CloudWatch agent + Session Manager"
  force_detach_policies = false
  max_session_duration  = 3600
  name                  = "pulsarkids-ec2"
  path                  = "/"
  tags = {
    project = "pulsarkids"
  }
}

# __generated__ by Terraform
resource "aws_route53_record" "auth_cname" {
  name    = "auth.pulsarkids.com"
  records = ["dev-7l08kilgmxhlt387-cd-fyb6mcpn5dexvgyu.edge.tenants.us.auth0.com."]
  ttl     = 300
  type    = "CNAME"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "apex_a" {
  name    = "pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "memory_high" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  alarm_description   = "Memory above 90% for 15 minutes."
  alarm_name          = "pulsarkids-1 memory high"
  comparison_operator = "GreaterThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 3
  insufficient_data_actions = []
  metric_name               = "mem_used_percent"
  namespace                 = "PulsarKids"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 300
  statistic                 = "Average"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 90
  treat_missing_data = "missing"
}

# __generated__ by Terraform
resource "aws_route53_record" "parents_dev_a" {
  name    = "parents.dev.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "apex_txt" {
  name    = "pulsarkids.com"
  records = ["anthropic-domain-verification-9khywh=413mHd0s8v5phZqALoKVTwkRG", "brevo-code:4cf1351937ddfb6f81123963e069faf3", "google-site-verification=t0mS8rXlzDhm-4c9ABBVPjB9DYggl-OtLaHWTlo-ueU", "v=spf1 include:spf.improvmx.com include:_spf.google.com ~all"]
  ttl     = 300
  type    = "TXT"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "apex_caa" {
  name    = "pulsarkids.com"
  records = ["0 issue \"letsencrypt.org\"", "0 issue \"pki.goog\"", "0 issue \"sectigo.com\""]
  ttl     = 300
  type    = "CAA"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_key_pair" "ssh" {
  key_name = "pulsarkids"
  tags = {
    Name    = "pulsarkids-1"
    project = "pulsarkids"
  }
  # AWS does not give a key pair's public key back: it is read from the workspace, and never a reason to replace the pair.
  public_key = file("${path.root}/../../../../.aws/lightsail_ed25519.pub")
  lifecycle {
    ignore_changes = [public_key]
  }
}

# __generated__ by Terraform
resource "aws_route53_record" "www_a" {
  name    = "www.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "parents_a" {
  name    = "parents.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform from "eipalloc-0eec498a2db1da773"
resource "aws_eip" "server" {
  domain               = "vpc"
  network_border_group = "eu-north-1"
  public_ipv4_pool     = "amazon"
  tags = {
    Name    = "pulsarkids-1"
    project = "pulsarkids"
  }
  lifecycle {
    prevent_destroy = true
  }
}

# __generated__ by Terraform
resource "aws_route53_record" "resend_domainkey_txt" {
  name    = "resend._domainkey.pulsarkids.com"
  records = ["p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC8l3MIbEbpr4aKOQQyIH1BREurm77CIbT/HiJ84AiyDceR42aXToYWTBqTkc7G8ogch57/O1ZYlKQIw80Sq1LRpc30iBTrq6NQbUTkbd0xZ8rWSUmgW2+z/xGypkNiuu9pSw4CdqAWnjkP14oQBEOGNIgYpGgnDDO7/PDmGqpn5wIDAQAB"]
  ttl     = 300
  type    = "TXT"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "api_a" {
  name    = "api.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "send_mx" {
  name    = "send.pulsarkids.com"
  records = ["10 feedback-smtp.eu-west-1.amazonses.com."]
  ttl     = 300
  type    = "MX"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform from "pulsarkids-ec2/arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
resource "aws_iam_role_policy_attachment" "server_amazonssmmanagedinstancecore" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
  role       = "pulsarkids-ec2"
}

# __generated__ by Terraform from "pulsarkids-ec2"
resource "aws_iam_instance_profile" "server" {
  name = "pulsarkids-ec2"
  path = "/"
  role = "pulsarkids-ec2"
  tags = {
    project = "pulsarkids"
  }
}

# __generated__ by Terraform
resource "aws_eip_association" "server" {
  allocation_id = "eipalloc-0eec498a2db1da773"
  instance_id   = "i-0dff7051e1033a306"
}

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "server_down_aws_hardware" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:automate:eu-north-1:ec2:recover", "arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  alarm_description   = "AWS hardware/network problem: the server is moved to healthy hardware automatically (recover)."
  alarm_name          = "pulsarkids-1 server down (AWS hardware)"
  comparison_operator = "GreaterThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 2
  insufficient_data_actions = []
  metric_name               = "StatusCheckFailed_System"
  namespace                 = "AWS/EC2"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 60
  statistic                 = "Maximum"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 0
  treat_missing_data = "missing"
}

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "cpu_credits_low" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  alarm_description   = "CPU credit balance below 20: the server will soon be throttled to 10% CPU."
  alarm_name          = "pulsarkids-1 CPU credits low"
  comparison_operator = "LessThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 2
  insufficient_data_actions = []
  metric_name               = "CPUCreditBalance"
  namespace                 = "AWS/EC2"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 300
  statistic                 = "Minimum"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 20
  treat_missing_data = "missing"
}

# __generated__ by Terraform
resource "aws_route53_record" "api_dev_a" {
  name    = "api.dev.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "send_txt" {
  name    = "send.pulsarkids.com"
  records = ["v=spf1 include:amazonses.com ~all"]
  ttl     = 300
  type    = "TXT"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_cloudwatch_metric_alarm" "not_responding" {
  actions_enabled     = true
  alarm_actions       = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts", "arn:aws:swf:eu-north-1:${var.aws_account_id}:action/actions/AWS_EC2.InstanceId.Reboot/1.0"]
  alarm_description   = "The server's own OS stopped answering: it is rebooted automatically."
  alarm_name          = "pulsarkids-1 not responding"
  comparison_operator = "GreaterThanThreshold"
  dimensions = {
    InstanceId = "i-0dff7051e1033a306"
  }
  evaluation_periods        = 3
  insufficient_data_actions = []
  metric_name               = "StatusCheckFailed_Instance"
  namespace                 = "AWS/EC2"
  ok_actions                = ["arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"]
  period                    = 60
  statistic                 = "Maximum"
  tags = {
    project = "pulsarkids"
  }
  threshold          = 0
  treat_missing_data = "missing"
}

# __generated__ by Terraform
resource "aws_route53_record" "play_dev_a" {
  name    = "play.dev.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform from "Z0968984125QT640LUNFP"
resource "aws_route53_zone" "main" {
  comment                     = "Pulsar Kids (moved from Vercel DNS 2026-10-26)"
  enable_accelerated_recovery = false
  name                        = "pulsarkids.com"
  tags = {
    Name    = "pulsarkids.com"
    project = "pulsarkids"
  }
  lifecycle {
    prevent_destroy = true
  }
}

# __generated__ by Terraform from "arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts:27201692-74e2-4961-8b5f-1f844053bb7e"
resource "aws_sns_topic_subscription" "alerts_1" {
  confirmation_timeout_in_minutes = 1
  endpoint_auto_confirms          = false
  endpoint                        = var.alerts_email
  protocol                        = "email"
  raw_message_delivery            = false
  topic_arn                       = "arn:aws:sns:eu-north-1:${var.aws_account_id}:pulsarkids-alerts"
}

# __generated__ by Terraform
resource "aws_route53_record" "dev_a" {
  name    = "dev.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform
resource "aws_route53_record" "play_a" {
  name    = "play.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}

# __generated__ by Terraform from "PulsarKids"
resource "aws_resourcegroups_group" "project" {
  description = "Everything of Pulsar Kids - tag project pulsarkids"
  name        = "PulsarKids"
  tags = {
    project = "pulsarkids"
  }
  resource_query {
    # Written exactly as AWS keeps it (spaces after «:» and «,»): jsonencode() writes it without them, and Terraform
    # would then «change» the query every time.
    query = "{\"ResourceTypeFilters\": [\"AWS::AllSupported\"], \"TagFilters\": [{\"Key\": \"project\", \"Values\": [\"pulsarkids\"]}]}"
    type  = "TAG_FILTERS_1_0"
  }
}

# __generated__ by Terraform
resource "aws_instance" "server" {
  ami                                  = "ami-0335270b14f48b820"
  associate_public_ip_address          = true
  availability_zone                    = "eu-north-1c"
  disable_api_stop                     = false
  disable_api_termination              = false
  ebs_optimized                        = false
  force_destroy                        = false
  get_password_data                    = false
  hibernation                          = false
  iam_instance_profile                 = "pulsarkids-ec2"
  instance_initiated_shutdown_behavior = "stop"
  instance_type                        = "t4g.small"
  ipv6_address_count                   = 0
  key_name                             = "pulsarkids"
  monitoring                           = false
  placement_partition_number           = 0
  private_ip                           = "172.31.1.145"
  source_dest_check                    = true
  subnet_id                            = "subnet-0d9f5d099adfc1f0b"
  tags = {
    Name    = "pulsarkids-1"
    project = "pulsarkids"
  }
  tenancy                = "default"
  vpc_security_group_ids = ["sg-0b7f6a390398249b2"]
  capacity_reservation_specification {
    capacity_reservation_preference = "open"
  }
  cpu_options {
    core_count       = 2
    threads_per_core = 1
  }
  credit_specification {
    cpu_credits = "standard"
  }
  enclave_options {
    enabled = false
  }
  maintenance_options {
    auto_recovery = "default"
  }
  metadata_options {
    http_endpoint               = "enabled"
    http_protocol_ipv6          = "disabled"
    http_put_response_hop_limit = 2
    http_tokens                 = "required"
    instance_metadata_tags      = "disabled"
  }
  private_dns_name_options {
    enable_resource_name_dns_a_record    = false
    enable_resource_name_dns_aaaa_record = false
    hostname_type                        = "ip-name"
  }
  root_block_device {
    delete_on_termination = true
    encrypted             = true
    iops                  = 3000
    kms_key_id            = "arn:aws:kms:eu-north-1:${var.aws_account_id}:key/41487148-b076-4036-bfeb-27a613715768"
    tags = {
      Name    = "pulsarkids-1"
      project = "pulsarkids"
    }
    throughput  = 125
    volume_size = 20
    volume_type = "gp3"
  }

  lifecycle {
    # The server is never made again by Terraform: a new image, a new key are done by hand, on purpose.
    prevent_destroy = true
    ignore_changes  = [ami, user_data, user_data_base64]
  }
}
