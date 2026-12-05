# Stripe en producción para A Punto

En Stripe, el titular de la cuenta crea dos precios recurrentes mensuales en euros en modo activo. Normal cuesta 3,99 € y Plus cuesta 7,99 €. Copia los identificadores `price_...`.

Crea un destino de eventos de producción con formato de instantánea para `https://a-punto.onrender.com/api/stripe/webhook`. Selecciona `customer.subscription.created`, `customer.subscription.updated` y `customer.subscription.deleted`.

En **Render → A-punto → Environment** configura:

| Variable | Valor |
| --- | --- |
| `STRIPE_SECRET_KEY` | Clave restringida `rk_live_...` con acceso a leer precios y crear sesiones de Checkout y del portal de clientes. |
| `STRIPE_PRICE_NORMAL` | Identificador del precio de Normal. |
| `STRIPE_PRICE_PLUS` | Identificador del precio de Plus. |
| `STRIPE_WEBHOOK_SECRET` | Secreto de firma `whsec_...` del destino de producción. |
| `APP_BASE_URL` | `https://a-punto.onrender.com` |

Guarda los secretos únicamente en Render. Configura el portal de clientes en Stripe para permitir gestionar la suscripción. Los botones de contratación se habilitan cuando Render carga la configuración. Las cuotas se actualizan cuando llega un evento firmado de la suscripción.

Si la base de datos conserva clientes o suscripciones de Stripe de pruebas, identifica y desvincula esos registros antes de activar la integración. Sus identificadores no son válidos en producción.
