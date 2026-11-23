# ТЕХНІЧНА ТА ПРОДУКТОВА СПЕЦИФІКАЦІЯ: PAYWALL, ПРАЙСИНГ, STRIPE NATIVE & JAVA BACKEND

**Продукт:** Дитячий мобільний освітній додаток (4–10 років)  
**Архітектура білінгу:** Stripe-Native (Checkout, Customer Portal, Smart Retries, Coupons & Promo Codes)  
**Стек бекенду:** Java 21 / Spring Boot 3.x (`stripe-java` SDK, Spring Data JPA, PostgreSQL)  
**Автоматизація налаштувань:** Stripe CLI & Stripe MCP Server (для Claude Code / Claude Desktop)  
**Версія документа:** 4.0 (Master Production & Stripe-Native Java Architecture)  
**Мови локалізації:** Українська (`uk`), Польська (`pl`), Англійська (`en`)

---

## 1\. ОГЛЯД СИСТЕМИ ТА ПРОДУКТОВИЙ SCOPE

### 1.1. Ціль і призначення

Побудова надійної та мінімально витратної архітектури монетизації без написання власного білінг-движка:

1. **Дитячий ігровий клієнт (Mobile/Tablet):**  
   * Облік 15-хвилинного фріміум-ліміту без обриву поточної гри (*Graceful Session Completion*).  
   * Блокування дій після завершення рівня, тематичні модальні вікна із захищеним переходом для батьків (*Parental Gate*).  
   * Каталог тем для передплатників Family Pro — лише власні теми без чужих торгових марок, персонажів і логотипів: **«Весела ферма»**, **«Кубики»**, **«Крижана казка»** та **«Блоковий світ»**. Назви, написи й малюнки тем не повторюють зареєстрованих брендів (Peppa Pig, LEGO, Frozen, Minecraft тощо).  
2. **Батьківський кабінет (`/parent/billing`):**  
   * Вибір тарифу (Monthly/Yearly) з **14-денним безкоштовним пробним періодом** на Family Pro.  
   * **Plan Summary Modal:** прозорий розрахунок (базовий план на 2 дитини, слоти додаткових дітей, промокод, дата першого списання).  
   * Підтримка введення **Offer Code** або автозастосування через лінки `?offer=CODE`.  
   * Керування підпискою та скасування через **Stripe Customer Portal** з нативним Retention Offer (**\-70% на 3 місяці**).  
   * Червоний банер зворотного відліку при запланованому скасуванні: повний доступ до кінця сплаченого терміну, м'який перехід у Free зі збереженням 100% ігрового прогресу.  
3. **Адміністративна панель (`/admin`):**  
   * **VIP / Comped Accounts:** перемикач в 1 клік для надання 100% безкоштовного Family Pro (друзі, тестувальники, волонтери) без прив'язки банківської картки.  
   * Моніторинг передплатників, статусів та доходів у реальному часі.  
   * Генератор Checkout-посилань із вшитими промокодами.  
   * Відправка персонального email з офером конкретному користувачеві в 1 клік.  
4. **Бекенд (Java 21 / Spring Boot 3):**  
   * Легковагий шар: не реалізує математику рахунків чи ретраїв, а лише синхронізує стан за вебхуками Stripe.  
   * Офіційний `com.stripe:stripe-java` SDK.  
   * Надійна валідація підписів вебхуків (`Webhook.constructEvent`).  
   * Поштовий сервіс транзакційних листів (post-factum квитанція, лист про неуспішний платіж, підтвердження скасування).  
5. **База даних (PostgreSQL, 3NF):**  
   * Нормалізовані сутності обліку прав доступу, підписок та історії транзакцій.  
6. **Нові модулі раннього розвитку:**  
   * Базова гра «Веселий лічильник» у нескінченному режимі (*Endless Practice Loop*).

---

## 2\. МАТРИЦЯ ТАРИФІВ ТА РЕГІОНАЛЬНИЙ ПРАЙСИНГ

### 2.1. Структура планів

| Параметр | Безкоштовний план (Free Freemium) | Платний сімейний план (Family Pro) |
| :---- | :---- | :---- |
| **Пробний період (Trial)** | Відсутній | **14 днів безкоштовно (0.00)** з повним функціоналом |
| **Щоденний час гри** | **15 хвилин на добу** (на сім'ю) | **Без 15-хвилинного ліміту**: тривалість сеансу, перерву й денний ліміт задають батьки (контроль часу працює в обох планах) |
| **Кількість дітей у базі** | Окремого безкоштовного профілю немає: 15 хвилин на добу — спільні на всю сім'ю, скільки б дітей не було | **Платно від першої дитини; 2 дитини включено в базовий пакет** |
| **Додаткові діти (3-тя, 4-та+)** | — | **Можливість докупити додаткові слоти**; верхньої межі кількості дітей немає |
| **Доступ до контенту** | Усі модулі (без блокування тем) | Усі модулі \+ ексклюзивні власні теми (**«Весела ферма», «Кубики», «Крижана казка», «Блоковий світ»**) |
| **Батьківський контроль** | Доступний | Доступний \+ гнучке налаштування складності за віком |
| **Offer Code підтримка** | — | **Знижки 10% – 100% (Free pass)** за кодом або лінком |
| **VIP / Comped доступ** | — | **100% Free Family Pro** (активація в 1 клік з адмінки) |

&nbsp;

### 2.2. Скоригована сітка регіональних цін

| Регіон / Країна | Код валюти | Символ | Monthly (База: 2 дитини) | Yearly (База: 2 дитини) | Add-on: \+1 дитина (Місяць) | Add-on: \+1 дитина (Рік) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **Україна (UA)** | `UAH` | `₴` | **79 ₴** *(14 днів тріал)* | **599 ₴** (-37%) | \+19 ₴ / міс | \+139 ₴ / рік |
| **Польща (PL)** | `PLN` | `zł` | **14.99 zł** *(14 днів тріал)* | **129.99 zł** (-28%) | \+3.99 zł / міс | \+34.99 zł / рік |
| **США (US / Fallback)** | `USD` | `$` | **\$6.99** *(14 днів тріал)* | **\$59.99** (-28%) | \+\$1.49 / міс | \+\$14.99 / рік |
| **Канада (CA)** | `CAD` | `CA$` | **\$8.99** *(14 днів тріал)* | **\$79.99** (-26%) | \+\$1.99 / міс | \+\$19.99 / рік |
| **Європейський Союз (EU)** | `EUR` | `€` | **€6.99** *(14 днів тріал)* | **€59.99** (-28%) | \+€1.49 / міс | \+€14.99 / рік |

&nbsp;

---

## 3\. ФУНКЦІОНАЛЬНІ СЦЕНАРІЇ ТА UX

### 3.1. Freemium-ліміт та Anti-Frustration UX

* **US-1.1 (Graceful Session Completion):** Якщо 15 хвилин вичерпуються під час проходження активного рівня, гра **не обривається**. Дитина спокійно закінчує крок та бачить анімацію успіху.  
* **US-1.2 (Post-Game Lock):** Після виходу в меню перевіряється залишок часу. Якщо ліміт $\leq 0$, будь-які дії (запуск рівнів, магазин, планети) блокуються.  
* **US-1.3 (Тематичний екран блокування з TTS):**  
  * *«Космос»:* «Ой, у ракети закінчилося пальне\! Поклич маму або тата, щоб допомогти заправити баки\!»  
  * *«Кубики»:* «Усі детальки конструктора акуратно складено в коробку\! Поклич дорослих, щоб відкрити нову велику коробку\!»  
  * *«Крижана казка»:* «Чарівний замок засипало снігом\! Попроси батьків запалити теплий вогник для нових пригод\!»  
  * *«Блоковий світ»:* «Сонце сідає, час перепочити в затишному будинку\! Підійди до батьків, щоб вирушити у новий похід\!»  
  * *«Весела ферма»:* «Усі звірята на фермі вже нагодовані\! Поклич батьків, щоб розпочати новий день на фермі\!»  
* **US-1.4 (Parental Gate):** Кнопка переходу закрита прикладом на множення ($8\times 7=?$) або батьківським PIN-кодом.

### 3.2. Plan Summary Modal

Перед переходом у Stripe Checkout батькам відображається модальне вікно **Plan Summary**:

* Обраний план: Family Pro (Monthly / Yearly).  
* Кількість дітей: Базовий пакет (2 дитини) \+ додаткові слоти ($N \times \text{ціна за слот}$).  
* Промокод (якщо застосовано): точний відсоток знижки та термін дії.  
* Рядок «До сплати сьогодні»: `0.00` (при 14-денному тріалі).  
* Рядок «Перше списання»: точна календарна дата (на 15-й день) та сума першого платежу.

### 3.3. Retention-офер при скасуванні (-70% на 3 місяці)

* **Monthly:** наступні 3 місяці списуються зі знижкою 70% (Україна: замість 79 ₴ $\rightarrow$ **23.70 ₴/міс**; Польща: замість 14.99 zł $\rightarrow$ **4.50 zł/міс**). З 4-го місяця — стандартна ціна.  
* **Yearly (Prorated 3-Month Equivalent):** знижка надається на еквівалент 3 місяців. $$\text{Знижка на рік} = 3 \times \left(\frac{P_{yearly}}{12}\right) \times 0.70 = 0.175 \times P_{yearly} \quad (17.5\% \text{ від річної ціни})$$ Наступне річне списання складе $82.5\%$ від базової річної ціни (Україна: замість 599 ₴ $\rightarrow$ **494.18 ₴**; Польща: замість 129.99 zł $\rightarrow$ **107.24 zł**).

### 3.4. Статусний UI зворотного відліку

* При підтвердженні скасування у Stripe активується `cancel_at_period_end = true`.  
* У батьківському кабінеті з'являється червоний статусний блок:  
  `Ваш акаунт буде переведено на безкоштовний план 26 листопада 2026 року. Ви можете відновити підписку в будь-який момент в 1 клік.`  
* Після завершення сплаченого періоду акаунт м'яко переходить у Free (15 хв/день). **Жодні дані дитини (зірочки, відкриті планети, прогрес) не видаляються.** При повторній підписці через будь-який час Family Pro активується миттєво.

### 3.5. Нейтральна валідація Offer-кодів

Якщо код недійсний, вичерпаний за кількістю чи прострочений, інтерфейс показує нейтральне повідомлення:

* **«На жаль, ваш оффер не є активний»** (`offer.invalid_or_inactive`). Жодних внутрішніх бізнес-деталей («Вичерпано ліміт», «Акція завершилася») користувачу не розкривається.

### 3.6. Адмінпанель: VIP / Comped Accounts

* У `/admin/parents` біля кожного облікового запису є перемикач: `[ Grant 100% Free Family Pro ]`.  
* Надає повні права Family Pro без створення банківської підписки у Stripe.  
* У базі фіксується `is_comped_admin_grant = true` з терміном дії або безстроково (`comped_expires_at = NULL`).

---

## 4\. НАЛАШТУВАННЯ STRIPE-NATIVE ІНФРАСТРУКТУРИ

Вся білінг-математика, розрахунки знижок, перевірка лімітів купонів і повторні списання делегуються у Stripe. Власні крон-джоби та кастомні калькулятори вилучено.

### 4.1. Каталог цін (Stripe Products & Prices)

Створюється один продукт `prod_family_pro` з прив'язаними мультивалютними цінами:

* `price_family_pro_ua_monthly` (79 UAH, interval: month, trial: 14 days)  
* `price_family_pro_ua_yearly` (599 UAH, interval: year, trial: 14 days)  
* `price_family_pro_pl_monthly` (14.99 PLN, interval: month, trial: 14 days)  
* `price_family_pro_pl_yearly` (129.99 PLN, interval: year, trial: 14 days)  
* `price_family_pro_us_monthly` (\$6.99 USD, interval: month, trial: 14 days)  
* `price_family_pro_us_yearly` (\$59.99 USD, interval: year, trial: 14 days)  
* Окремі ціни для додаткових дітей (Add-ons): `price_extra_child_ua_monthly` (19 UAH) тощо.

### 4.2. Купони та Промокоди (Coupons & Promotion Codes)

1. **Retention Coupon (-70% на 3 місяці):**  
   * Object: `Coupon`  
   * ID: `RETENTION_70_3M`  
   * `percent_off`: `70`  
   * `duration`: `repeating`  
   * `duration_in_months`: `3`  
2. **VIP / Friends & Family (100% Free):**  
   * ID: `VIP_100_FOREVER`  
   * `percent_off`: `100`  
   * `duration`: `forever`  
3. **Обмежені промо-кампанії:**  
   * Створюється промокод з `max_redemptions = 50` та `expires_at`.  
   * При вичерпанні ліміту Stripe API повертає помилку валідації, яку бекенд перетворює на нейтральне повідомлення `offer.invalid_or_inactive`.

### 4.3. Автозастосування оферів у Checkout

Посилання формується за шаблоном:

```
https://checkout.stripe.com/c/pay/cs_live_...#prefilled_promo_code=SUMMER70
```

&nbsp;

Або у виклику Java API `SessionCreateParams`:

```java
.setAllowPromotionCodes(true)
```

&nbsp;

### 4.4. Retention у Stripe Customer Portal

У Stripe Dashboard: **Settings** $\rightarrow$ **Billing** $\rightarrow$ **Customer Portal**:

1. Увімкнути пункт **«Allow customers to cancel subscriptions»**.  
2. Режим скасування: **«Cancel at end of current billing period»**.  
3. Увімкнути опцію **«Offer a retention coupon»** та вибрати купон `RETENTION_70_3M`.  
4. Результат: при спробі скасування Stripe автоматично показує модальне вікно з пропозицією \-70% на 3 місяці. Якщо батьки погоджуються — підписка продовжується зі знижкою. Якщо відмовляються — Stripe виставляє `cancel_at_period_end = true` і шле вебхук.

### 4.5. Суворий 24-годинний Dunning (2 ретраї)

У Stripe Dashboard: **Settings** $\rightarrow$ **Billing** $\rightarrow$ **Subscriptions and emails** $\rightarrow$ **Manage failed payments**:

1. Retry schedule: вибрати **Custom schedule**.  
2. Спроба 1: **через 8 годин** після першої невдачі.  
3. Спроба 2: **через 20 годин** після першої невдачі.  
4. Дія після невдачі всіх ретраїв: **«Cancel subscription»**.  
5. Загальна тривалість: рівно **24 години (1 доба)**.  
6. При скасуванні Stripe надсилає вебхук `customer.subscription.deleted`, бекенд на Java переводить статус у `FREE`.  
7. **Відновлення без перешкод:** щойно сім'я здійснить оплату або оновить платіжні дані (у Stripe Customer Portal чи через новий Checkout), Family Pro активується миттєво. Прогрес, профілі дітей і налаштування за час перебування у `FREE` не втрачаються.

---

## 5\. АВТОМАТИЗАЦІЯ ЧЕРЕЗ STRIPE CLI ТА STRIPE MCP (ДЛЯ CLAUDE)

Ви можете налаштувати весь Stripe повністю автоматично через Claude Code або Claude Desktop за допомогою Stripe CLI або Stripe MCP (Model Context Protocol).

### 5.1. Підключення Stripe CLI

1. **Встановлення Stripe CLI:**  
   * macOS (Homebrew): `brew install stripe/stripe-cli/stripe`  
   * Windows (Scoop): `scoop bucket add stripe https://github.com/stripe/stripe-cli-scoop-bucket.git && scoop install stripe`  
   * Linux: `sudo apt-get install stripe`  
2. **Авторизація:**

```sh
stripe login
```

   (Консоль відкриє браузер для підтвердження доступу до вашого облікового запису).

### 5.2. Підключення Stripe MCP Server до Claude (Claude Desktop / Claude Code)

Додайте конфігурацію Stripe MCP у файл налаштувань Claude (`claude_desktop_config.json` або `.mcp.json`):

```json
{
  "mcpServers": {
    "stripe": {
      "command": "npx",
      "args": ["-y", "@stripe/mcp-server"],
      "env": {
        "STRIPE_SECRET_KEY": "sk_test_51Pxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      }
    }
  }
}
```

&nbsp;

### 5.3. Автоматичні команди для Claude (Що Клод може виконати в консолі)

Тепер ви можете надати Клоду наступні інструкції, і він автоматично виконає налаштування:

```sh
# 1. Створення продукту Family Pro
stripe products create \
  --name "Family Pro Plan" \
  --description "Повний доступ до всіх тем, ігор та аналітики для всієї сім'ї"

# 2. Створення цін для України (UAH) з 14-денним тріалом
stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 7900 \
  --currency uah \
  --recurring[interval]=month \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_ua_monthly"

stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 59900 \
  --currency uah \
  --recurring[interval]=year \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_ua_yearly"

# 3. Створення цін для Польщі (PLN)
stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 1499 \
  --currency pln \
  --recurring[interval]=month \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_pl_monthly"

stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 12999 \
  --currency pln \
  --recurring[interval]=year \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_pl_yearly"

# 4. Створення Retention Купона (-70% на 3 місяці)
stripe coupons create \
  --id "RETENTION_70_3M" \
  --percent-off 70 \
  --duration "repeating" \
  --duration-in-months 3 \
  --name "Retention Discount 70% for 3 Months"

# 5. Створення 100% Free VIP Купона
stripe coupons create \
  --id "VIP_100_FREE" \
  --percent-off 100 \
  --duration "forever" \
  --name "VIP 100% Free Pass"

# 6. Запуск локального прослуховування вебхуків для Java-бекенду
stripe listen --forward-to localhost:8080/api/v1/billing/webhook
```

&nbsp;

---

## 6\. БЕКЕНД АРХІТЕКТУРА ТА РЕАЛІЗАЦІЯ НА JAVA (SPRING BOOT 3\)

### 6.1. Залежності Maven (`pom.xml`)

```xml
<dependencies>
    <!-- Spring Boot Starters -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-mail</artifactId>
    </dependency>
    
    <!-- Stripe Java SDK -->
    <dependency>
        <groupId>com.stripe</groupId>
        <artifactId>stripe-java</artifactId>
        <version>26.0.0</version>
    </dependency>

    <!-- PostgreSQL Driver -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <scope>runtime</scope>
    </dependency>
</dependencies>
```

&nbsp;

### 6.2. DDL Схема бази даних (PostgreSQL 3NF)

```sql
-- Таблиця користувачів
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблиця підписок сімейного акаунта
CREATE TABLE family_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    region_code VARCHAR(10) NOT NULL, -- 'UA', 'PL', 'US', 'CA', 'EU'
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100) UNIQUE,
    plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE', -- 'FREE', 'FAMILY_PRO'
    status VARCHAR(30) NOT NULL DEFAULT 'active', -- 'trialing', 'active', 'past_due', 'canceled'
    is_comped_admin_grant BOOLEAN NOT NULL DEFAULT FALSE,
    comped_expires_at TIMESTAMP WITH TIME ZONE NULL,
    trial_end TIMESTAMP WITH TIME ZONE NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NULL,
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Історія фіскальних інвойсів
CREATE TABLE billing_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_subscription_id UUID NOT NULL REFERENCES family_subscriptions(id) ON DELETE CASCADE,
    parent_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_invoice_id VARCHAR(100) NOT NULL UNIQUE,
    amount_paid BIGINT NOT NULL, -- у копійках/грошах/центах
    currency VARCHAR(10) NOT NULL,
    status VARCHAR(30) NOT NULL,
    invoice_pdf_url TEXT,
    paid_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_subscriptions_parent ON family_subscriptions(parent_user_id);
CREATE INDEX idx_subscriptions_status ON family_subscriptions(status);
```

&nbsp;

### 6.3. Конфігурація Stripe (`StripeConfig.java`)

```java
package com.edukids.billing.config;

import com.stripe.Stripe;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StripeConfig {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }
}
```

&nbsp;

### 6.4. Сервіс створення сесій Checkout та Portal (`BillingService.java`)

```java
package com.edukids.billing.service;

import com.edukids.billing.entity.FamilySubscription;
import com.edukids.billing.repository.SubscriptionRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.billingportal.SessionCreateParams as PortalParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class BillingService {

    private final SubscriptionRepository subscriptionRepository;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public BillingService(SubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    /**
     * Створення сесії Stripe Checkout із підтримкою промокодів та 14-денного тріалу
     */
    public String createCheckoutSession(UUID parentUserId, String priceId, String offerCode) throws StripeException {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User subscription not found"));

        SessionCreateParams.Builder paramsBuilder = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                .setCustomer(sub.getStripeCustomerId())
                .setSuccessUrl(frontendUrl + "/parent/billing?status=success")
                .setCancelUrl(frontendUrl + "/parent/billing?status=cancelled")
                .setAllowPromotionCodes(true)
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setPrice(priceId)
                                .setQuantity(1L)
                                .build()
                )
                .setSubscriptionData(
                        SessionCreateParams.SubscriptionData.builder()
                                .setTrialPeriodDays(14L)
                                .putMetadata("parent_user_id", parentUserId.toString())
                                .build()
                );

        // Якщо передано конкретний промокод через посилання
        if (offerCode != null && !offerCode.isBlank()) {
            paramsBuilder.addDiscount(
                    SessionCreateParams.Discount.builder()
                            .setPromotionCode(offerCode)
                            .build()
            );
        }

        Session session = Session.create(paramsBuilder.build());
        return session.getUrl();
    }

    /**
     * Створення сесії входу в Stripe Customer Portal для керування та скасування
     */
    public String createCustomerPortalSession(UUID parentUserId) throws StripeException {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));

        com.stripe.model.billingportal.Session portalSession =
                com.stripe.model.billingportal.Session.create(
                        PortalParams.builder()
                                .setCustomer(sub.getStripeCustomerId())
                                .setReturnUrl(frontendUrl + "/parent/billing")
                                .build()
                );

        return portalSession.getUrl();
    }

    /**
     * Надання 100% Free VIP статусу в 1 клік з адмінпанелі
     */
    public void grantCompedVipAccess(UUID parentUserId) {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));

        sub.setIsCompedAdminGrant(true);
        sub.setPlanTier("FAMILY_PRO");
        sub.setStatus("active");
        sub.setCompedExpiresAt(null); // Безстроково або задана дата
        subscriptionRepository.save(sub);
    }
}
```

&nbsp;

### 6.5. Контролер обробки Webhook Stripe (`StripeWebhookController.java`)

```java
package com.edukids.billing.controller;

import com.edukids.billing.service.SubscriptionSyncService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.net.Webhook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/billing")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    private final SubscriptionSyncService syncService;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    public StripeWebhookController(SubscriptionSyncService syncService) {
        this.syncService = syncService;
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.error("Invalid Stripe signature: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        }

        switch (event.getType()) {
            case "customer.subscription.created":
            case "customer.subscription.updated":
                Subscription subscription = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
                if (subscription != null) {
                    syncService.updateSubscriptionState(subscription);
                }
                break;

            case "customer.subscription.deleted":
                // 24-годинний даунгрейд на Free після 2 невдалих ретраїв або ручного скасування
                Subscription deletedSub = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
                if (deletedSub != null) {
                    syncService.downgradeToFree(deletedSub);
                }
                break;

            case "invoice.payment_succeeded":
                Invoice invoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
                if (invoice != null) {
                    syncService.processSuccessfulPayment(invoice);
                }
                break;

            case "invoice.payment_failed":
                Invoice failedInvoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
                if (failedInvoice != null) {
                    syncService.handleFailedPayment(failedInvoice);
                }
                break;

            default:
                log.debug("Unhandled event type: {}", event.getType());
        }

        return ResponseEntity.ok("Received");
    }
}
```

&nbsp;

### 6.6. Сервіс синхронізації та Entitlements (`SubscriptionSyncService.java`)

```java
package com.edukids.billing.service;

import com.edukids.billing.entity.BillingInvoice;
import com.edukids.billing.entity.FamilySubscription;
import com.edukids.billing.repository.InvoiceRepository;
import com.edukids.billing.repository.SubscriptionRepository;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class SubscriptionSyncService {

    private final SubscriptionRepository subscriptionRepo;
    private final InvoiceRepository invoiceRepo;
    private final EmailNotificationService emailService;

    public SubscriptionSyncService(SubscriptionRepository subscriptionRepo,
                                   InvoiceRepository invoiceRepo,
                                   EmailNotificationService emailService) {
        this.subscriptionRepo = subscriptionRepo;
        this.invoiceRepo = invoiceRepo;
        this.emailService = emailService;
    }

    @Transactional
    public void updateSubscriptionState(Subscription stripeSub) {
        subscriptionRepo.findByStripeSubscriptionId(stripeSub.getId()).ifPresent(sub -> {
            sub.setStatus(stripeSub.getStatus()); // 'trialing', 'active', 'past_due'
            sub.setCancelAtPeriodEnd(stripeSub.getCancelAtPeriodEnd());
            sub.setCurrentPeriodEnd(Instant.ofEpochSecond(stripeSub.getCurrentPeriodEnd()));
            
            if ("active".equals(stripeSub.getStatus()) || "trialing".equals(stripeSub.getStatus())) {
                sub.setPlanTier("FAMILY_PRO");
            }
            subscriptionRepo.save(sub);
        });
    }

    @Transactional
    public void downgradeToFree(Subscription stripeSub) {
        subscriptionRepo.findByStripeSubscriptionId(stripeSub.getId()).ifPresent(sub -> {
            // М'який даунгрейд: зберігаємо дитячі профілі та історію
            sub.setPlanTier("FREE");
            sub.setStatus("canceled");
            sub.setCancelAtPeriodEnd(false);
            subscriptionRepo.save(sub);
        });
    }

    @Transactional
    public void processSuccessfulPayment(Invoice invoice) {
        subscriptionRepo.findByStripeSubscriptionId(invoice.getSubscription()).ifPresent(sub -> {
            BillingInvoice record = new BillingInvoice();
            record.setFamilySubscription(sub);
            record.setParentUserId(sub.getParentUserId());
            record.setStripeInvoiceId(invoice.getId());
            record.setAmountPaid(invoice.getAmountPaid());
            record.setCurrency(invoice.getCurrency());
            record.setStatus("paid");
            record.setInvoicePdfUrl(invoice.getInvoicePdf());
            record.setPaidAt(Instant.ofEpochSecond(invoice.getStatusTransitions().getPaidAt()));
            invoiceRepo.save(record);

            // Відправка квитанції post-factum (лише після факту успішної оплати)
            emailService.sendPaymentReceiptEmail(sub.getParentUserId(), invoice.getInvoicePdf(), invoice.getAmountPaid(), invoice.getCurrency());
        });
    }

    public void handleFailedPayment(Invoice invoice) {
        subscriptionRepo.findByStripeSubscriptionId(invoice.getSubscription()).ifPresent(sub -> {
            // Відправка термінового листа про 24-годинне вікно на оновлення картки
            emailService.sendUrgentPaymentFailedEmail(sub.getParentUserId());
        });
    }

    /**
     * Метод перевірки прав доступу дитини: чи активний Family Pro
     */
    public boolean hasFamilyProAccess(FamilySubscription sub) {
        if (sub.isCompedAdminGrant()) {
            return sub.getCompedExpiresAt() == null || sub.getCompedExpiresAt().isAfter(Instant.now());
        }
        return "FAMILY_PRO".equals(sub.getPlanTier()) && 
               ("active".equals(sub.getStatus()) || "trialing".equals(sub.getStatus()));
    }
}
```

&nbsp;

---

## 7\. ПОЛІТИКА ТРАНЗАКЦІЙНИХ ЛИСТІВ

1. **Жодних попередніх спам-листів про регулярні списання:** для щомісячних платежів попередні повідомлення не надсилаються.  
2. **Post-Factum Receipt:** лист надсилається **тільки після успішного факту списання** (`invoice.payment_succeeded`). Містить прямий PDF-лінк на квитанцію Stripe.  
3. **Лист про закінчення 14-денного тріалу:** надсилається на 11-й день тріалу (за 3 дні до першого списання) згідно з вимогами Visa/Mastercard.  
4. **Неуспішний платіж (Urgent 24h Warning):** надсилається миттєво при помилці списання з посиланням на Stripe Customer Portal для введення іншої картки.  
5. **Підтвердження скасування:** фіксує дату завершення оплаченого періоду та гарантію збереження дитячого прогресу.

---

## 8\. ДИЗАЙН ПОВІДОМЛЕНЬ ТА I18N СЛОВНИК

| Ключ перекладу (`key`) | Українська (`uk`) | Польська (`pl`) | Англійська (`en`) |
| :---- | :---- | :---- | :---- |
| `offer.invalid_or_inactive` | На жаль, ваш оффер не є активний | Niestety, Twoja oferta nie jest aktywna | Unfortunately, your offer is not active |
| `billing.cancel_notice_banner` | Ваш акаунт буде переведено на безкоштовний план {{date}}. Ви можете відновити підписку в будь-який момент. | Twoje konto przejdzie na plan bezpłatny w dniu {{date}}. Możesz wznowić subskrypcję w dowolnym momencie. | Your account will be downgraded to the Free plan on {{date}}. You can renew your subscription at any time. |
| `theme.locked_bricks` | Тема «Кубики» доступна у підписці Family Pro\! | Motyw „Klocki” jest dostępny w subskrypcji Family Pro\! | The Bricks theme is available in Family Pro\! |
| `theme.locked_ice` | Крижаний замок чекає у підписці Family Pro\! | Lodowy zamek czeka w subskrypcji Family Pro\! | The Ice Castle awaits in Family Pro\! |
| `theme.locked_blocks` | «Блоковий світ» доступний у Family Pro\! | „Świat bloków” jest dostępny w Family Pro\! | Block World is available in Family Pro\! |
| `dunning.urgent_email_title` | Оплата не пройшла: збережіть доступ вашої родини | Płatność nieudana: zachowaj dostęp dla rodziny | Payment failed: keep your family's access active |

&nbsp;

---

## 9\. СПЕЦИФІКАЦІЯ НОВОЇ ГРИ: «ВЕСЕЛИЙ ЛІЧИЛЬНИК» (ENDLESS MODE)

### 9.1. Концепція та дидактика

* **Назва:** «Веселий лічильник» (`math_fun_counter`).  
* **Цільовий вік:** 4–7 років.  
* **Формат сесії:** **Endless Practice Loop (Безкінечний циклічний режим)** без штучного ліміту у 5 кроків. Обмежується лише загальним добовим таймером фріміуму (15 хв).

### 9.2. Дворежимна ігрова механіка

1. **Режим 1: Прямий інтерактивний підрахунок:**  
   * Запитання: *«Скільки коліс у вантажівки?»* або *«Скільки зайчиків на галявині?»*.  
   * Кожен об'єкт почергово спалахує золотим контуром з анімацією стрибка та звуком диктора: «Один... Два... Три... Чотири\!».  
   * Варіанти відповіді: дитина обирає цифру серед карток 3х3.  
2. **Режим 2: Зворотний пошук за кількістю:**  
   * Завдання: *«Знайди автомобіль, у якого рівно 6 коліс\!»* або *«На якій галявині грається 5 лисичок?»*.  
   * На екрані з'являються різні картки (автомобілі з 4, 6, 8 колесами).  
   * Дитина може натискати на деталі картинки, щоб перерахувати їх пальчиком уголос перед підтвердженням вибору.