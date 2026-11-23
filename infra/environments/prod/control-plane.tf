# ai.pulsarkids.com — the relay of Claude Code Control Plane (the owner's remote control of Claude Code on the Mac;
# code in the private repo claude-control-plane). Same server; Caddy (scripts/aws/Caddyfile) gets its certificate.
resource "aws_route53_record" "ai_a" {
  name    = "ai.pulsarkids.com"
  records = [var.server_ip]
  ttl     = 300
  type    = "A"
  zone_id = "Z0968984125QT640LUNFP"
}
