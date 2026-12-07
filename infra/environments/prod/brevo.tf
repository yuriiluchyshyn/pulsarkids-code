# Brevo — the letters' service (templates, schedule, history, sending). The domain's proof of ownership is the
# `brevo-code` TXT in `apex_txt` (generated.tf); here: DKIM of pulsarkids.com and the branded link subdomain `em`.
locals {
  brevo_cnames = {
    brevo1_domainkey = { name = "brevo1._domainkey.pulsarkids.com", value = "b1.pulsarkids-com.dkim.brevo.com" }
    brevo2_domainkey = { name = "brevo2._domainkey.pulsarkids.com", value = "b2.pulsarkids-com.dkim.brevo.com" }
    brevo_em         = { name = "em.pulsarkids.com", value = "em-pulsarkids-com.brand.brevosend.com" }
    brevo_em_r       = { name = "r.em.pulsarkids.com", value = "em-pulsarkids-com.r.brand.brevosend.com" }
    brevo_em_img     = { name = "img.em.pulsarkids.com", value = "em-pulsarkids-com.img.brand.brevosend.com" }
  }
}

resource "aws_route53_record" "brevo" {
  for_each = local.brevo_cnames
  name     = each.value.name
  records  = [each.value.value]
  ttl      = 300
  type     = "CNAME"
  zone_id  = "Z0968984125QT640LUNFP"
}
