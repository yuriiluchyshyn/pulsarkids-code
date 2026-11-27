#!/usr/bin/env bash
# The look of the Auth0 login/sign-up page of Pulsar Kids on the Free plan (no page templates there — login-page.liquid
# is not live): the site's night sky as the page background, and under the form's description two links — to the site
# and to the child's login (the owner, 2026-11-27, improvements/30 items 2 and 19). Links in custom text are Markdown.
# First: auth0 login --scopes read:branding,update:branding,read:prompts,update:prompts
#   ./scripts/auth0/login-look.sh show     what is there now
#   ./scripts/auth0/login-look.sh apply    set the background and the texts (uk, en, pl)
# The background image is website/public/brand/login-sky.svg — deploy the site first so the URL answers.
set -euo pipefail
T=(--tenant dev-7l08kilgmxhlt387.us.auth0.com)
SKY="https://pulsarkids.com/brand/login-sky.svg"
api() { auth0 api "$@" "${T[@]}" --agent-mode=false; }

text() { # <lang> <prompt> <title> <description> <home> <child>
  local home="$5" child="$6" site
  case "$1" in uk) site="https://pulsarkids.com/uk/" ;; pl) site="https://pulsarkids.com/pl/" ;; *) site="https://pulsarkids.com/" ;; esac
  jq -n --arg p "$2" --arg t "$3" --arg d "$4" --arg l "[$home]($site) · [$child](https://pulsarkids.com/play/login)" \
    '{($p): {title: $t, description: ($d + "\n\n" + $l)}}'
}

put() { # <lang> <prompt> … — merged into what the tenant has, so other texts stay
  local now; now="$(api get "prompts/$2/custom-text/$1" < /dev/null)"; [ -n "$now" ] || now='{}'
  jq -s '.[0] * .[1]' <(echo "$now") <(text "$@") | api put "prompts/$2/custom-text/$1" >/dev/null
}

case "${1:-show}" in
  show)
    api get branding/themes/default < /dev/null | jq '.page_background'
    for l in uk en pl; do api get "prompts/login/custom-text/$l" < /dev/null; done ;;
  apply)
    theme="$(api get branding/themes/default < /dev/null)"
    id="$(jq -r .themeId <<<"$theme")"
    jq --arg sky "$SKY" 'del(.themeId) | .page_background.background_color = "#0b1026" | .page_background.background_image_url = $sky' <<<"$theme" \
      | api patch "branding/themes/$id" >/dev/null && echo "✓ background"
    put uk login "Кабінет батьків" "Увійдіть, щоб керувати грою дитини в Pulsar Kids." "На головну" "Вхід для дитини"
    put en login "Parents' area" "Log in to manage your child's game in Pulsar Kids." "Home page" "Child's login"
    put pl login "Panel rodzica" "Zaloguj się, aby zarządzać grą dziecka w Pulsar Kids." "Strona główna" "Logowanie dziecka"
    put uk signup "Створіть акаунт" "Зареєструйтеся, щоб відкрити кабінет батьків Pulsar Kids." "На головну" "Вхід для дитини"
    put en signup "Create your account" "Sign up to open the Pulsar Kids parents' area." "Home page" "Child's login"
    put pl signup "Utwórz konto" "Zarejestruj się, aby otworzyć panel rodzica Pulsar Kids." "Strona główna" "Logowanie dziecka"
    echo "✓ texts uk/en/pl (login, signup)" ;;
  *) sed -n '2,8p' "${BASH_SOURCE[0]}"; exit 1 ;;
esac
