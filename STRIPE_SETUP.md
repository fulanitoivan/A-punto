# Configurar Stripe para A Punto (solo pruebas)

La integración del repositorio acepta exclusivamente claves `sk_test_`. No habilita cobros reales. Las suscripciones y cuotas superiores solo se activan al recibir y verificar el webhook firmado de Stripe. Como A Punto está pensado para estudiantes, la cuenta de Stripe y cualquier decisión de vender deben gestionarse con una persona adulta responsable.

## 1. Crear productos de prueba

En el Dashboard de Stripe, cambia al modo de prueba y crea dos productos con precios recurrentes mensuales en EUR:

- Normal: 3,99 € al mes.
- Plus: 7,99 € al mes.

Copia los IDs de precio `price_...` del modo de prueba. El servidor comprueba moneda, importe y recurrencia antes de crear Checkout.

## 2. Variables privadas del servicio Render

En **Render → servicio A-punto → Environment** añade:

- `STRIPE_SECRET_KEY`: clave secreta que empieza por `sk_test_`.
- `STRIPE_PRICE_NORMAL`: ID del precio mensual de prueba de Normal.
- `STRIPE_PRICE_PLUS`: ID del precio mensual de prueba de Plus.
- `STRIPE_WEBHOOK_SECRET`: secreto `whsec_` del endpoint de webhook.
- `APP_BASE_URL`: `https://a-punto.onrender.com`.

No pongas estas claves en HTML, JavaScript del navegador, GitHub ni en `GEMINI_API_KEY`. Si alguna clave se filtra, revócala y crea otra en Stripe.

## 3. Crear el webhook de prueba

En Stripe, crea un endpoint con URL:

`https://a-punto.onrender.com/api/stripe/webhook`

Selecciona estos eventos:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Copia el secreto de firma del endpoint de prueba (`whsec_`) a `STRIPE_WEBHOOK_SECRET` en Render. El servidor valida la firma y evita procesar dos veces el mismo evento.

## 4. Probar el recorrido

Cuando Render haya reiniciado con las variables, los botones mostrarán “Continuar con Stripe (prueba)”. Usa solo tarjetas de prueba publicadas por Stripe, nunca una tarjeta real. Tras completar Checkout, comprueba que el perfil refleje el plan y sus cuotas. En modo de prueba no hay cargos reales.

Como límite adicional de gasto compartido, el servicio admite como máximo 200 consultas de IA por día y 3.000 por mes para todas las cuentas juntas. Estos topes del servidor se pueden ajustar en `GLOBAL_DAILY_LIMIT` y `GLOBAL_MONTHLY_LIMIT` en `servidor.py`.

El portal de facturación también debe estar habilitado en la configuración de Billing del Dashboard de prueba para permitir gestionar o cancelar suscripciones.
