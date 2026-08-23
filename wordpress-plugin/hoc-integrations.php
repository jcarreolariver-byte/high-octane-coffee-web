<?php
/**
 * Plugin Name: High Octane Integrations
 * Description: (1) Waitlist REST → MailPoet. (2) Checkout REST — crea órdenes WC usando la PHP API (evita el bloqueo de wc/v3 REST desde Netlify) y opcionalmente un PaymentIntent de WooPayments para checkout inline. (3) Filter que redirige el thank-you a Netlify.
 * Version:     1.3.0
 * Author:      High Octane Coffee
 * License:     GPL-2.0-or-later
 */

if (!defined('ABSPATH')) { exit; }

/**
 * Shared secret que Netlify envía en el header X-HOC-Secret.
 * Alternativa recomendada: definir HOC_WAITLIST_SECRET en wp-config.php.
 */
if (!defined('HOC_WAITLIST_SECRET')) {
    define('HOC_WAITLIST_SECRET', 'UEUX6byICroV2hjtErU04mNvbfCePNqioSUnlRaz0Dk');
}
if (!defined('HOC_WAITLIST_LIST_ID')) {
    define('HOC_WAITLIST_LIST_ID', 4);
}

/* ============================================================
 *  Filter — redirige el thank-you page al sitio nuevo cuando la
 *  orden trae la meta `_hoc_return_base`.
 * ============================================================ */
add_filter('woocommerce_get_return_url', function ($return_url, $order) {
    if (!$order instanceof WC_Order) return $return_url;
    $base = $order->get_meta('_hoc_return_base');
    if (!$base || !preg_match('#^https?://[^/]+#', $base)) return $return_url;
    return rtrim($base, '/') . '/order/success/' . $order->get_id() . '?key=' . $order->get_order_key();
}, 10, 2);

/* ============================================================
 *  REST routes
 * ============================================================ */
add_action('rest_api_init', function () {
    register_rest_route('hoc/v1', '/waitlist', [
        'methods'             => 'POST',
        'callback'            => 'hoc_waitlist_subscribe',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/create-order', [
        'methods'             => 'POST',
        'callback'            => 'hoc_create_order',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/order/(?P<id>\d+)', [
        'methods'             => 'GET',
        'callback'            => 'hoc_get_order',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/create-payment-intent', [
        'methods'             => 'POST',
        'callback'            => 'hoc_create_payment_intent',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/wcpay-info', [
        'methods'             => 'GET',
        'callback'            => 'hoc_wcpay_info',
        'permission_callback' => '__return_true',
    ]);
});

function hoc_verify_secret(WP_REST_Request $request) {
    $sent = $request->get_header('x_hoc_secret');
    return $sent && hash_equals(HOC_WAITLIST_SECRET, $sent);
}

/* ============================================================
 *  Waitlist  →  MailPoet (v1.0.x)
 * ============================================================ */
function hoc_waitlist_subscribe(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) {
        return new WP_REST_Response(['error' => 'forbidden'], 403);
    }

    $email        = sanitize_email((string) $request->get_param('email'));
    $product_name = sanitize_text_field((string) $request->get_param('productName'));

    if (!is_email($email)) {
        return new WP_REST_Response(['error' => 'invalid_email'], 400);
    }
    if (!class_exists('\\MailPoet\\API\\API')) {
        return new WP_REST_Response(['error' => 'mailpoet_missing'], 500);
    }

    try {
        $mp = \MailPoet\API\API::MP('v1');
        try {
            $mp->addSubscriber(
                ['email' => $email],
                [ (int) HOC_WAITLIST_LIST_ID ],
                [
                    'send_confirmation_email'    => true,
                    'schedule_welcome_email'     => true,
                    'skip_subscriber_notification' => false,
                ]
            );
        } catch (\Exception $e) {
            $msg = $e->getMessage();
            if (stripos($msg, 'confirmation email failed') !== false) {
                return new WP_REST_Response(['ok' => true, 'email' => $email, 'product' => $product_name, 'warning' => 'confirmation_email_failed'], 200);
            }
            if (stripos($msg, 'already exists') !== false || stripos($msg, 'existing subscriber') !== false) {
                $sub = $mp->getSubscriber($email);
                $mp->subscribeToLists($sub['id'], [ (int) HOC_WAITLIST_LIST_ID ]);
            } else {
                throw $e;
            }
        }

        return new WP_REST_Response(['ok' => true, 'email' => $email, 'product' => $product_name], 200);
    } catch (\Exception $e) {
        return new WP_REST_Response(['error' => 'mailpoet_error', 'message' => $e->getMessage()], 500);
    }
}

/* ============================================================
 *  Create Order (v1.2.x)
 *  Frontend → Netlify → aquí. Usa la PHP API de WC internamente,
 *  bypassing el bloqueo de wc/v3 desde Netlify.
 * ============================================================ */
function hoc_create_order(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) {
        return new WP_REST_Response(['error' => 'forbidden'], 403);
    }
    if (!class_exists('WooCommerce') || !function_exists('wc_create_order')) {
        return new WP_REST_Response(['error' => 'woocommerce_missing'], 500);
    }

    $body = $request->get_json_params();
    $items = isset($body['items']) && is_array($body['items']) ? $body['items'] : [];
    if (empty($items)) return new WP_REST_Response(['error' => 'empty_cart'], 400);

    $email = sanitize_email($body['email'] ?? '');
    if (!is_email($email)) return new WP_REST_Response(['error' => 'invalid_email'], 400);

    $billing_in         = is_array($body['billing']  ?? null) ? $body['billing']  : [];
    $shipping_in        = is_array($body['shipping'] ?? null) ? $body['shipping'] : $billing_in;
    $shipping_cost      = isset($body['shipping_cost'])  ? floatval($body['shipping_cost'])  : 0.0;
    $shipping_title     = sanitize_text_field($body['shipping_title'] ?? 'Shipping');
    $shipping_method_id = sanitize_text_field($body['shipping_method_id'] ?? 'flat_rate');
    $return_base        = esc_url_raw($body['return_base'] ?? '');

    try {
        $order = wc_create_order(['status' => 'pending']);

        foreach ($items as $it) {
            $slug = sanitize_title($it['slug'] ?? '');
            $qty  = max(1, min(50, intval($it['qty'] ?? 1)));
            if (!$slug) throw new Exception('missing item slug');

            $posts = get_posts([
                'name'           => $slug,
                'post_type'      => 'product',
                'post_status'    => ['publish', 'draft', 'private'],
                'posts_per_page' => 1,
            ]);
            $post = $posts[0] ?? null;
            if (!$post) throw new Exception("product not found: $slug");
            $product = wc_get_product($post->ID);
            if (!$product) throw new Exception("cannot load product: $slug");

            $order->add_product($product, $qty);
        }

        $order->set_billing_first_name(sanitize_text_field($billing_in['first_name'] ?? ''));
        $order->set_billing_last_name(sanitize_text_field($billing_in['last_name'] ?? ''));
        $order->set_billing_email($email);
        $order->set_billing_phone(sanitize_text_field($billing_in['phone'] ?? ''));
        $order->set_billing_address_1(sanitize_text_field($billing_in['address_1'] ?? ''));
        $order->set_billing_address_2(sanitize_text_field($billing_in['address_2'] ?? ''));
        $order->set_billing_city(sanitize_text_field($billing_in['city'] ?? ''));
        $order->set_billing_state(sanitize_text_field($billing_in['state'] ?? ''));
        $order->set_billing_postcode(sanitize_text_field($billing_in['postcode'] ?? ''));
        $order->set_billing_country(sanitize_text_field($billing_in['country'] ?? 'US'));

        $order->set_shipping_first_name(sanitize_text_field($shipping_in['first_name'] ?? ''));
        $order->set_shipping_last_name(sanitize_text_field($shipping_in['last_name'] ?? ''));
        $order->set_shipping_address_1(sanitize_text_field($shipping_in['address_1'] ?? ''));
        $order->set_shipping_address_2(sanitize_text_field($shipping_in['address_2'] ?? ''));
        $order->set_shipping_city(sanitize_text_field($shipping_in['city'] ?? ''));
        $order->set_shipping_state(sanitize_text_field($shipping_in['state'] ?? ''));
        $order->set_shipping_postcode(sanitize_text_field($shipping_in['postcode'] ?? ''));
        $order->set_shipping_country(sanitize_text_field($shipping_in['country'] ?? 'US'));

        $ship_item = new WC_Order_Item_Shipping();
        $ship_item->set_method_title($shipping_title);
        $ship_item->set_method_id($shipping_method_id);
        $ship_item->set_total($shipping_cost);
        $order->add_item($ship_item);

        $order->set_payment_method('woocommerce_payments');
        $order->set_payment_method_title('Credit Card');

        if ($return_base) $order->update_meta_data('_hoc_return_base', $return_base);
        $order->update_meta_data('_hoc_source', 'netlify-checkout');

        $order->calculate_totals();
        $order->save();

        return new WP_REST_Response([
            'ok'             => true,
            'order_id'       => $order->get_id(),
            'order_key'      => $order->get_order_key(),
            'total'          => $order->get_total(),
            'shipping_total' => $order->get_shipping_total(),
            'payment_url'    => $order->get_checkout_payment_url(),
        ], 200);
    } catch (Exception $e) {
        return new WP_REST_Response(['error' => 'order_create_failed', 'message' => $e->getMessage()], 500);
    }
}

/* ============================================================
 *  Get Order (v1.2.x) — para la página de confirmación
 * ============================================================ */
function hoc_get_order(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);

    $id  = intval($request['id']);
    $key = sanitize_text_field($request->get_param('key') ?? '');
    if (!$id || !$key || strpos($key, 'wc_order_') !== 0) {
        return new WP_REST_Response(['error' => 'bad_request'], 400);
    }

    $order = wc_get_order($id);
    if (!$order) return new WP_REST_Response(['error' => 'not_found'], 404);
    if ($order->get_order_key() !== $key) return new WP_REST_Response(['error' => 'forbidden'], 403);

    $items = [];
    foreach ($order->get_items() as $item) {
        $items[] = [
            'name'     => $item->get_name(),
            'quantity' => $item->get_quantity(),
            'total'    => $item->get_total(),
        ];
    }
    return new WP_REST_Response([
        'id'             => $order->get_id(),
        'status'         => $order->get_status(),
        'total'          => $order->get_total(),
        'shipping_total' => $order->get_shipping_total(),
        'currency'       => $order->get_currency(),
        'billing_email'  => $order->get_billing_email(),
        'billing_name'   => trim($order->get_billing_first_name() . ' ' . $order->get_billing_last_name()),
        'line_items'     => $items,
    ], 200);
}

/* ============================================================
 *  WooPayments info (v1.3.0) — expone la publishable key para
 *  que Stripe.js pueda cargarse en el checkout inline.
 * ============================================================ */
function hoc_wcpay_info(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);

    if (!class_exists('WC_Payments')) return new WP_REST_Response(['error' => 'wcpay_missing'], 500);

    // El publishable key vive en la opción de la cuenta.
    $data = ['ok' => true];
    try {
        $account = WC_Payments::get_database_cache()->get('account');
        if ($account) {
            $data['is_live']              = !empty($account['is_live']);
            $data['test_publishable_key'] = $account['test_publishable_key'] ?? null;
            $data['live_publishable_key'] = $account['live_publishable_key'] ?? null;
            $data['account_id']           = $account['account_id'] ?? null;
        }

        $gw = WC()->payment_gateways->payment_gateways()['woocommerce_payments'] ?? null;
        if ($gw) {
            $data['test_mode'] = 'yes' === $gw->get_option('test_mode');
        }
    } catch (Exception $e) {
        $data['error'] = $e->getMessage();
    }
    return new WP_REST_Response($data, 200);
}

/* ============================================================
 *  Create PaymentIntent (v1.3.0) — para checkout inline con
 *  Stripe Elements. Devuelve el client_secret que el frontend
 *  usa para confirmar el pago con Stripe.js.
 * ============================================================ */
function hoc_create_payment_intent(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);
    if (!class_exists('WC_Payments'))  return new WP_REST_Response(['error' => 'wcpay_missing'], 500);

    $body = $request->get_json_params();
    $order_id = intval($body['order_id'] ?? 0);
    $key      = sanitize_text_field($body['order_key'] ?? '');
    if (!$order_id || !$key || strpos($key, 'wc_order_') !== 0) {
        return new WP_REST_Response(['error' => 'bad_request'], 400);
    }

    $order = wc_get_order($order_id);
    if (!$order || $order->get_order_key() !== $key) {
        return new WP_REST_Response(['error' => 'forbidden'], 403);
    }

    try {
        $api = WC_Payments::get_payments_api_client();
        if (!$api) return new WP_REST_Response(['error' => 'wcpay_api_unavailable'], 500);

        $currency     = strtolower($order->get_currency());
        $amount_cents = (int) round($order->get_total() * 100);

        // La firma de create_intention() varía entre versiones de WooPayments.
        // Probamos la firma nueva y fallback a la vieja.
        $intent = null;
        $errors = [];
        try {
            // WooPayments modernas (~5.x+): (amount, currency, payment_method_types, order_number, capture_method, metadata, customer, level3, off_session, additional_parameters, payment_methods_to_save)
            $intent = $api->create_intention(
                $amount_cents,
                $currency,
                ['card'],
                (string) $order->get_id()
            );
        } catch (\Throwable $e1) {
            $errors[] = 'v1: ' . $e1->getMessage();
            try {
                // Fallback firma más vieja
                $intent = $api->create_intention($amount_cents, $currency, ['card']);
            } catch (\Throwable $e2) {
                $errors[] = 'v2: ' . $e2->getMessage();
            }
        }

        if (!$intent) {
            return new WP_REST_Response(['error' => 'intent_create_failed', 'attempts' => $errors], 500);
        }

        // Extraer id + client_secret. WCPay usa objetos con getters o arrays según versión.
        $intent_id = null;
        $client_secret = null;
        if (is_object($intent)) {
            if (method_exists($intent, 'get_id')) $intent_id = $intent->get_id();
            if (method_exists($intent, 'get_client_secret')) $client_secret = $intent->get_client_secret();
        } elseif (is_array($intent)) {
            $intent_id = $intent['id'] ?? null;
            $client_secret = $intent['client_secret'] ?? null;
        }

        if (!$client_secret) {
            return new WP_REST_Response([
                'error'        => 'no_client_secret',
                'intent_type'  => is_object($intent) ? get_class($intent) : gettype($intent),
                'intent_dump'  => is_object($intent) ? get_class_methods($intent) : array_keys($intent),
            ], 500);
        }

        // Guardamos el intent id en la orden para reconciliar el webhook.
        $order->update_meta_data('_intent_id', $intent_id);
        $order->save();

        return new WP_REST_Response([
            'ok'            => true,
            'intent_id'     => $intent_id,
            'client_secret' => $client_secret,
        ], 200);
    } catch (\Throwable $e) {
        return new WP_REST_Response(['error' => 'intent_exception', 'message' => $e->getMessage()], 500);
    }
}
