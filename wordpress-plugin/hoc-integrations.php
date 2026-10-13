<?php
/**
 * Plugin Name: High Octane Integrations
 * Description: (1) Waitlist REST → MailPoet. (2) Checkout REST — crea órdenes WC usando la PHP API (evita el bloqueo de wc/v3 REST desde Netlify) y opcionalmente un PaymentIntent de WooPayments para checkout inline. (3) Filter que redirige el thank-you a Netlify.
 * Version:     1.5.7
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
 *  Email de aviso al café cuando alguien nuevo se suscribe al
 *  waitlist. Requiere SMTP configurado (Brevo/FluentSMTP).
 * ============================================================ */
if (!defined('HOC_CAFE_NOTIFY_EMAIL')) {
    define('HOC_CAFE_NOTIFY_EMAIL', get_option('admin_email'));
}

function hoc_notify_cafe_waitlist_signup($email, $product_name) {
    $to      = HOC_CAFE_NOTIFY_EMAIL;
    $product = $product_name ?: 'a Coming Soon item';
    $subject = '🚀 New waitlist signup: ' . $product;
    $list_id = defined('HOC_WAITLIST_LIST_ID') ? (int) HOC_WAITLIST_LIST_ID : 0;

    $count = null;
    if (class_exists('\\MailPoet\\API\\API') && $list_id) {
        try {
            $mp = \MailPoet\API\API::MP('v1');
            $list = $mp->getList($list_id);
            $count = $list['subscribers'] ?? null;
        } catch (\Exception $e) { /* ignore */ }
    }

    $body  = "<html><body style=\"font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#F7F1E5; padding:24px;\">";
    $body .= "<table style=\"max-width:520px; margin:0 auto; background:#FEFCF6; border:2px solid rgba(25,21,18,0.12); padding:28px;\"><tr><td>";
    $body .= "<div style=\"font-family: ui-monospace, Menlo, monospace; font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#1E4E2E;\">★ Waitlist Signup ★</div>";
    $body .= "<h1 style=\"margin:12px 0 20px; font-size:22px; color:#191512;\">Someone new is interested in " . esc_html($product) . "</h1>";
    $body .= "<p style=\"font-size:15px; color:#191512;\">📧 <strong>" . esc_html($email) . "</strong></p>";
    if ($count !== null) {
        $body .= "<p style=\"font-size:14px; color:#555;\">You now have <strong>" . (int) $count . "</strong> subscribers on the Coming Soon list.</p>";
    }
    $body .= "<p style=\"margin-top:24px;\"><a href=\"" . esc_url(admin_url('admin.php?page=mailpoet-subscribers')) . "\" style=\"display:inline-block; background:#1E4E2E; color:#F7F1E5; padding:12px 20px; text-decoration:none; font-family:ui-monospace,Menlo,monospace; text-transform:uppercase; letter-spacing:0.14em; font-size:12px;\">View subscribers →</a></p>";
    $body .= "<hr style=\"margin:24px 0; border:none; border-top:1px dashed rgba(25,21,18,0.2);\"/>";
    $body .= "<p style=\"font-size:11px; color:#999; font-family:ui-monospace,Menlo,monospace; text-transform:uppercase; letter-spacing:0.14em;\">High Octane Coffee · Waitlist notification</p>";
    $body .= "</td></tr></table></body></html>";

    $headers = ['Content-Type: text/html; charset=UTF-8'];
    @wp_mail($to, $subject, $body, $headers);
}

/* ============================================================
 *  MailPoet confirmation email — override con template brandeado.
 *  Reemplaza el genérico "Confirm your subscription" con uno que
 *  matchea la estética del sitio.
 * ============================================================ */
add_filter('mailpoet_confirmation_email_subject', function ($subject = '', $subscriber = null) {
    try {
        return 'Welcome to High Octane Coffee — one more step ☕';
    } catch (\Throwable $e) {
        error_log('[hoc] confirmation_subject error: ' . $e->getMessage());
        return $subject;
    }
}, 10, 2);

add_filter('mailpoet_confirmation_email_body', function ($body = '', $subscriber = null, $segments = []) {
  try {
    $logo_url = defined('HOC_EMAIL_LOGO_URL')
        ? HOC_EMAIL_LOGO_URL
        : 'https://highoctaneco.com/wp-content/uploads/2026/08/hoc-email-logo.png';
    // MailPoet reemplaza [activation_link] con la URL real del confirm
    $link = '[activation_link]';

    $html  = '<div style="background:#F7F1E5; padding:24px; font-family: Georgia, serif;">';
    $html .= '<table style="max-width:560px; margin:0 auto; background:#FEFCF6; border:2px solid rgba(25,21,18,0.12);">';
    // Header verde
    $html .= '<tr><td style="background:#1E4E2E; padding:28px 0; text-align:center;">';
    $html .= '<img src="' . esc_url($logo_url) . '" alt="High Octane Coffee" width="64" height="64" style="display:inline-block;border:0;"/>';
    $html .= '<div style="font-family:\'Alfa Slab One\',Georgia,serif; color:#F7F1E5; font-size:24px; letter-spacing:0.04em; margin-top:8px;">HIGH OCTANE COFFEE</div>';
    $html .= '<div style="font-family:ui-monospace,Menlo,monospace; color:rgba(247,241,229,0.75); font-size:11px; letter-spacing:0.24em; text-transform:uppercase; margin-top:4px;">Real Colombian Coffee · Monroe, NC</div>';
    $html .= '</td></tr>';
    // Cuerpo
    $html .= '<tr><td style="padding:36px 32px 32px; color:#191512;">';
    $html .= '<div style="font-family:ui-monospace,Menlo,monospace; font-size:11px; letter-spacing:0.24em; text-transform:uppercase; color:#1E4E2E; text-align:center;">★ You&#39;re One Click Away ★</div>';
    $html .= '<h1 style="font-family:\'Alfa Slab One\',Georgia,serif; font-size:26px; color:#191512; margin:16px 0 20px; text-transform:uppercase; letter-spacing:0.02em; text-align:center;">Confirm Your Spot</h1>';
    $html .= '<div style="height:2px; background:#1E4E2E; width:80px; margin:0 auto 24px;"></div>';
    $html .= '<p style="font-size:16px; line-height:1.6; margin:0 0 16px;">Thanks for signing up to hear about our next drop.</p>';
    $html .= '<p style="font-size:16px; line-height:1.6; margin:0 0 24px;">Click the button below to activate your spot on the <strong>High Octane Coffee</strong> waitlist. We&#39;ll let you know the moment the drop is ready.</p>';
    // Botón CTA
    $html .= '<div style="text-align:center; margin:32px 0;">';
    $html .= '<a href="' . $link . '" style="display:inline-block; background:#1E4E2E; color:#F7F1E5; padding:16px 32px; text-decoration:none; font-family:ui-monospace,Menlo,monospace; font-size:12px; font-weight:bold; text-transform:uppercase; letter-spacing:0.16em; box-shadow:0 6px 0 -1px rgba(14,61,27,0.5);">Confirm My Email →</a>';
    $html .= '</div>';
    $html .= '<p style="font-size:12px; color:#191512; opacity:0.55; margin:24px 0 0; text-align:center;">Or copy this link into your browser:<br/><span style="font-family:ui-monospace,Menlo,monospace; font-size:11px; word-break:break-all;">' . $link . '</span></p>';
    $html .= '</td></tr>';
    // Footer
    $html .= '<tr><td style="background:#191512; color:#F7F1E5; padding:24px 28px; text-align:center; font-family:ui-monospace,Menlo,monospace;">';
    $html .= '<div style="font-size:11px; letter-spacing:0.24em; text-transform:uppercase; color:#1E4E2E;">★ Fuel Up Right ★</div>';
    $html .= '<p style="font-size:12px; margin:12px 0 4px;">High Octane Coffee, Creamery &amp; Eatery</p>';
    $html .= '<p style="font-size:11px; opacity:0.75; margin:0;">Monroe, NC · Roasted in-house · Fresh every week</p>';
    $html .= '</td></tr>';
    $html .= '</table></div>';

    return $html;
  } catch (\Throwable $e) {
    error_log('[hoc] confirmation_body error: ' . $e->getMessage());
    return $body;
  }
}, 10, 3);

/* ============================================================
 *  MailPoet: redirect al sitio nuevo después de confirmar.
 *  MailPoet solo permite elegir páginas WP en su UI — así que el
 *  cliente crea una página WP dummy (slug: subscription-confirmed)
 *  y la selecciona. Nosotros interceptamos ANTES de que el theme
 *  cargue y hacemos redirect verdadero al sitio nuevo.
 * ============================================================ */
add_action('template_redirect', function () {
    try {
        if (function_exists('is_page') && is_page('subscription-confirmed')) {
            $site = defined('HOC_SITE_URL') ? HOC_SITE_URL : 'https://highoctainenc.netlify.app';
            wp_redirect(rtrim($site, '/') . '/subscription-confirmed', 302);
            exit;
        }
    } catch (\Throwable $e) {
        error_log('[hoc] template_redirect error: ' . $e->getMessage());
    }
}, 1);

// Filter de respaldo por si MailPoet lo consume en alguna versión.
add_filter('mailpoet_subscription_confirm_page_url', function ($url = '') {
    try {
        $site = defined('HOC_SITE_URL') ? HOC_SITE_URL : 'https://highoctainenc.netlify.app';
        return rtrim($site, '/') . '/subscription-confirmed';
    } catch (\Throwable $e) {
        error_log('[hoc] confirm_page_url error: ' . $e->getMessage());
        return $url;
    }
}, 10, 1);

/* ============================================================
 *  WooCommerce email branding — inyectamos header/footer/CSS
 *  para que los emails transaccionales luzcan como el sitio.
 * ============================================================ */

/** Header custom: verde brand + wordmark grande + logo. */
add_action('woocommerce_email_header', function ($email_heading = '', $email = null) {
    // Logo cargado al WP media library — URL estable sin importar el dominio
    // del sitio nuevo. Reemplazar si se rota el archivo.
    $logo_url = defined('HOC_EMAIL_LOGO_URL')
        ? HOC_EMAIL_LOGO_URL
        : 'https://highoctaneco.com/wp-content/uploads/2026/08/hoc-email-logo.png';
    ?>
    <div style="background:#1E4E2E; padding:28px 0; text-align:center;">
      <img src="<?php echo esc_url($logo_url); ?>" alt="High Octane Coffee" width="72" height="72" style="display:inline-block; border:0;"/>
      <div style="font-family: 'Alfa Slab One', Georgia, serif; color:#F7F1E5; font-size:26px; letter-spacing:0.04em; margin-top:8px;">
        HIGH OCTANE COFFEE
      </div>
      <div style="font-family: ui-monospace, Menlo, monospace; color:rgba(247,241,229,0.75); font-size:11px; letter-spacing:0.24em; text-transform:uppercase; margin-top:4px;">
        Real Colombian Coffee · Monroe, NC
      </div>
    </div>
    <div style="height:6px; background: repeating-linear-gradient(90deg, #1E4E2E 0 12px, transparent 12px 20px);"></div>
    <div style="background:#FEFCF6; padding:32px 28px 8px;">
      <h1 style="font-family: 'Alfa Slab One', Georgia, serif; font-size:26px; color:#191512; margin:0 0 8px; text-transform:uppercase; letter-spacing:0.02em;">
        <?php echo esc_html($email_heading); ?>
      </h1>
      <div style="height:2px; background:#1E4E2E; width:80px; margin-bottom:20px;"></div>
    </div>
    <div style="background:#FEFCF6; padding:0 28px 24px;">
    <?php
}, 10, 2);

/** Cerrar los divs del header y agregar footer brand. */
add_action('woocommerce_email_footer', function () {
    ?>
    </div>
    <div style="background:#191512; color:#F7F1E5; padding:24px 28px; text-align:center; font-family: ui-monospace, Menlo, monospace;">
      <div style="font-size:11px; letter-spacing:0.24em; text-transform:uppercase; color:#1E4E2E;">★ Fuel Up Right ★</div>
      <p style="font-size:12px; letter-spacing:0.06em; margin:12px 0 6px;">
        High Octane Coffee, Creamery &amp; Eatery
      </p>
      <p style="font-size:11px; opacity:0.75; margin:0;">
        Monroe, NC · Roasted in-house · Fresh every week
      </p>
      <p style="font-size:11px; opacity:0.6; margin:16px 0 0;">
        &copy; <?php echo esc_html(date('Y')); ?> High Octane Coffee
      </p>
    </div>
    <?php
}, 10);

/** Inyectar CSS custom en emails para tipografía + tabla de productos. */
add_filter('woocommerce_email_styles', function ($css = '') {
    $extra = '
      body { background:#F7F1E5 !important; font-family: Georgia, serif !important; }
      #wrapper { padding: 24px 0 !important; }
      #template_container { border:2px solid rgba(25,21,18,0.12) !important; box-shadow:none !important; border-radius:0 !important; }
      #template_header { background: transparent !important; border:0 !important; }
      #template_header h1 { display:none !important; } /* replaced by our custom header */
      #body_content, #body_content_inner { background:#FEFCF6 !important; color:#191512 !important; }
      #body_content h1, #body_content h2, #body_content h3 {
        font-family: "Alfa Slab One", Georgia, serif !important;
        color: #191512 !important;
        text-transform: uppercase;
        letter-spacing: 0.02em;
      }
      #body_content a { color:#1E4E2E !important; }
      table.td { border-color: rgba(25,21,18,0.15) !important; }
      table.td th, table.td td { border-color: rgba(25,21,18,0.12) !important; padding:12px 10px !important; }
      table.td th { background:#F7F1E5 !important; font-family: ui-monospace, Menlo, monospace !important; text-transform:uppercase; font-size:11px; letter-spacing:0.14em; color:#191512 !important; }
      #template_footer { background: transparent !important; }
      #template_footer td { padding: 0 !important; }
      .footer-text, #template_footer p { display:none !important; } /* replaced by our custom footer */
    ';
    return $css . "\n" . $extra;
});

/* ============================================================
 *  Filter — redirige el thank-you page al sitio nuevo cuando la
 *  orden trae la meta `_hoc_return_base`.
 * ============================================================ */
add_filter('woocommerce_get_return_url', function ($return_url = '', $order = null) {
    try {
        if (!$order instanceof WC_Order) return $return_url;
        $base = $order->get_meta('_hoc_return_base');
        if (!$base || !preg_match('#^https?://[^/]+#', $base)) return $return_url;
        return rtrim($base, '/') . '/order/success/' . $order->get_id() . '?key=' . $order->get_order_key();
    } catch (\Throwable $e) {
        error_log('[hoc] get_return_url error: ' . $e->getMessage());
        return $return_url;
    }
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
    register_rest_route('hoc/v1', '/wcpay-dump', [
        'methods'             => 'GET',
        'callback'            => 'hoc_wcpay_dump',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/wcpay-fix-mode', [
        'methods'             => 'POST',
        'callback'            => 'hoc_wcpay_fix_mode',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/intent/(?P<id>[a-zA-Z0-9_]+)', [
        'methods'             => 'GET',
        'callback'            => 'hoc_get_intent_status',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/webhook-info', [
        'methods'             => 'GET',
        'callback'            => 'hoc_webhook_info',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('hoc/v1', '/reconcile-order/(?P<id>\d+)', [
        'methods'             => 'POST',
        'callback'            => 'hoc_reconcile_order',
        'permission_callback' => '__return_true',
    ]);
});

/** v1.5.6 — Get the real intent status directly from Stripe/WCPay */
function hoc_get_intent_status(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);
    if (!class_exists('WC_Payments')) return new WP_REST_Response(['error' => 'wcpay_missing'], 500);
    $id = sanitize_text_field($request['id']);
    try {
        $api = WC_Payments::get_payments_api_client();
        if (!$api || !method_exists($api, 'get_intent')) {
            return new WP_REST_Response(['error' => 'get_intent_unavailable'], 500);
        }
        $intent = $api->get_intent($id);
        $out = ['ok' => true, 'intent_id' => $id];
        if (is_object($intent)) {
            $out['class'] = get_class($intent);
            foreach (['get_status','get_amount','get_currency','get_charge_id','get_customer_id','get_payment_method_id','get_created','get_metadata'] as $m) {
                if (method_exists($intent, $m)) {
                    try { $out[str_replace('get_','',$m)] = $intent->$m(); } catch (\Throwable $e) {}
                }
            }
        }
        return new WP_REST_Response($out, 200);
    } catch (\Throwable $e) {
        return new WP_REST_Response(['error' => 'api_err', 'message' => $e->getMessage()], 500);
    }
}

/** v1.5.6 — Reports on webhook config: what URL Stripe should push to */
function hoc_webhook_info(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);
    $out = [
        'site_url'  => site_url(),
        'home_url'  => home_url(),
        'rest_url'  => get_rest_url(),
        // WCPay's expected webhook URL — Stripe posts here
        'expected_wcpay_webhook_url' => get_rest_url(null, 'wc/v3/payments/webhook'),
        'alt_webhook_url'            => get_rest_url(null, 'wc/webhook'),
    ];
    // Any WCPay webhook meta stored in options
    foreach (['wcpay_webhook_endpoint', 'wcpay_webhook_secret', 'wcpay_last_webhook_at'] as $k) {
        $v = get_option($k, null);
        if ($v !== null) $out[$k] = $v;
    }
    return new WP_REST_Response($out, 200);
}

/** v1.5.6 — Manually reconcile a pending order by checking intent status.
 * If the intent succeeded on Stripe side, mark the order as processing. */
function hoc_reconcile_order(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);
    $order_id = intval($request['id']);
    $order = wc_get_order($order_id);
    if (!$order) return new WP_REST_Response(['error' => 'no_order'], 404);
    $intent_id = $order->get_meta('_intent_id');
    if (!$intent_id) return new WP_REST_Response(['error' => 'no_intent_id_on_order'], 400);
    try {
        $api = WC_Payments::get_payments_api_client();
        $intent = $api->get_intent($intent_id);
        $status = method_exists($intent, 'get_status') ? $intent->get_status() : null;
        $charge_id = method_exists($intent, 'get_charge_id') ? $intent->get_charge_id() : null;
        $out = ['intent_id' => $intent_id, 'status' => $status, 'charge_id' => $charge_id, 'before' => $order->get_status()];
        if ($status === 'succeeded') {
            $order->payment_complete($intent_id);
            $order->update_meta_data('_transaction_id', $intent_id);
            if ($charge_id) $order->update_meta_data('_charge_id', $charge_id);
            $order->save();
            $out['after'] = $order->get_status();
            $out['reconciled'] = true;
        } else {
            $out['reconciled'] = false;
        }
        return new WP_REST_Response($out, 200);
    } catch (\Throwable $e) {
        return new WP_REST_Response(['error' => 'api_err', 'message' => $e->getMessage()], 500);
    }
}

/**
 * Fix WCPay stuck in onboarding-test mode (v1.5.5).
 * Cambia wcpay_onboarding_test_mode y otras opciones relacionadas para que
 * WCPay use las live keys al crear PaymentIntents. Solo llamable con
 * X-HOC-Secret válido.
 */
function hoc_wcpay_fix_mode(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);

    $before = [
        'wcpay_onboarding_test_mode' => get_option('wcpay_onboarding_test_mode', null),
        'wcpay_test_mode'            => get_option('wcpay_test_mode', null),
        'wcpay_mode'                 => get_option('wcpay_mode', null),
    ];

    // Force live mode across all sandbox/test flags
    update_option('wcpay_onboarding_test_mode', 'no');
    delete_option('wcpay_test_mode');
    delete_option('wcpay_mode');
    delete_option('wcpay_dev_mode_enabled');

    // Clear WCPay's account cache so it re-reads the live keys
    if (class_exists('WC_Payments') && method_exists('WC_Payments', 'get_database_cache')) {
        try {
            WC_Payments::get_database_cache()->delete('account');
        } catch (\Throwable $e) {}
    }

    $after = [
        'wcpay_onboarding_test_mode' => get_option('wcpay_onboarding_test_mode', null),
        'wcpay_test_mode'            => get_option('wcpay_test_mode', null),
        'wcpay_mode'                 => get_option('wcpay_mode', null),
    ];

    $mode_after = null;
    if (class_exists('WC_Payments') && method_exists('WC_Payments', 'mode')) {
        $m = WC_Payments::mode();
        if ($m) {
            $mode_after = [
                'is_test' => $m->is_test(),
                'is_live' => $m->is_live(),
                'is_test_mode_onboarding' => method_exists($m, 'is_test_mode_onboarding') ? $m->is_test_mode_onboarding() : null,
            ];
        }
    }

    return new WP_REST_Response(['ok' => true, 'before' => $before, 'after' => $after, 'mode_after' => $mode_after], 200);
}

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
                hoc_notify_cafe_waitlist_signup($email, $product_name);
                return new WP_REST_Response(['ok' => true, 'email' => $email, 'product' => $product_name, 'warning' => 'confirmation_email_failed'], 200);
            }
            if (stripos($msg, 'already exists') !== false || stripos($msg, 'existing subscriber') !== false) {
                $sub = $mp->getSubscriber($email);
                $mp->subscribeToLists($sub['id'], [ (int) HOC_WAITLIST_LIST_ID ]);
            } else {
                throw $e;
            }
        }

        // Notificamos al café — fire-and-forget, no bloquea la respuesta.
        hoc_notify_cafe_waitlist_signup($email, $product_name);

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

/**
 * v1.5.7 — Opciones de la línea (molienda, método, talla, color).
 * Netlify ya las validó contra el catálogo y manda etiquetas legibles;
 * aquí sólo aceptamos las llaves conocidas y las convertimos en
 * [etiqueta visible => valor]. Sin "_" al inicio → WooCommerce las
 * muestra en el pedido del admin y en los correos.
 */
function hoc_item_option_meta($raw) {
    if (!is_array($raw)) return [];
    $labels = [
        'grind' => 'Grind',
        'prep'  => 'Brew method',
        'size'  => 'Size',
        'color' => 'Color',
    ];
    $out = [];
    foreach ($labels as $key => $label) {
        if (!isset($raw[$key]) || !is_scalar($raw[$key])) continue;
        $value = mb_substr(sanitize_text_field((string) $raw[$key]), 0, 60);
        if ($value !== '') $out[$label] = $value;
    }
    return $out;
}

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

            // Un item por línea del carrito: el mismo café con otra molienda
            // queda como item aparte, cada uno con sus opciones.
            $item_id = $order->add_product($product, $qty);

            // v1.5.7 — opciones como meta visible del item. Pedidos sin
            // `options` (checkout viejo) siguen entrando igual que antes.
            $meta = hoc_item_option_meta($it['options'] ?? null);
            if ($item_id && $meta) {
                $item = $order->get_item($item_id, false);
                if ($item) {
                    foreach ($meta as $label => $value) {
                        $item->add_meta_data($label, $value, true);
                    }
                    $item->save();
                }
            }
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

        // WCPay tiene un modo interno que decide qué API key usa al crear
        // intents. Es diferente del setting test_mode del gateway (que solo
        // controla qué se muestra al cliente). Reportarlo todo.
        if (class_exists('WC_Payments') && method_exists('WC_Payments', 'mode')) {
            $mode = WC_Payments::mode();
            if ($mode) {
                $data['wcpay_mode'] = [
                    'is_test' => method_exists($mode, 'is_test') ? $mode->is_test() : null,
                    'is_dev'  => method_exists($mode, 'is_dev') ? $mode->is_dev() : null,
                    'is_live' => method_exists($mode, 'is_live') ? $mode->is_live() : null,
                    'is_test_mode_onboarding' => method_exists($mode, 'is_test_mode_onboarding') ? $mode->is_test_mode_onboarding() : null,
                ];
            }
        }
        // Constants + options que WCPay chequea
        $data['constants'] = [
            'WCPAY_DEV_MODE'      => defined('WCPAY_DEV_MODE') ? WCPAY_DEV_MODE : null,
            'WP_DEBUG'            => defined('WP_DEBUG') ? WP_DEBUG : null,
            'JETPACK_STAGING_MODE' => defined('JETPACK_STAGING_MODE') ? JETPACK_STAGING_MODE : null,
        ];
        $data['options'] = [
            'wcpay_test_mode'       => get_option('wcpay_test_mode', null),
            'wcpay_mode'            => get_option('wcpay_mode', null),
            'wcpay_dev_mode_enabled' => get_option('wcpay_dev_mode_enabled', null),
            'wcpay_onboarding_test_mode' => get_option('wcpay_onboarding_test_mode', null),
            '_wcpay_feature_customer_multi_currency' => get_option('_wcpay_feature_customer_multi_currency', null),
        ];
    } catch (Exception $e) {
        $data['error'] = $e->getMessage();
    }
    return new WP_REST_Response($data, 200);
}

/* ============================================================
 *  Diagnostic dump (v1.3.1) — lista métodos disponibles en las
 *  clases relevantes de WCPay para descubrir la firma correcta
 *  de create-intent en esta versión.
 * ============================================================ */
function hoc_wcpay_dump(WP_REST_Request $request) {
    if (!hoc_verify_secret($request)) return new WP_REST_Response(['error' => 'forbidden'], 403);
    if (!class_exists('WC_Payments')) return new WP_REST_Response(['error' => 'wcpay_missing'], 500);

    $out = ['ok' => true];

    // Métodos del API client
    try {
        $api = WC_Payments::get_payments_api_client();
        $out['api_client_class'] = $api ? get_class($api) : null;
        $out['api_client_methods'] = $api ? array_values(array_filter(get_class_methods($api), function ($m) {
            return stripos($m, 'intent') !== false || stripos($m, 'intention') !== false || stripos($m, 'payment') !== false;
        })) : null;
    } catch (\Throwable $e) {
        $out['api_client_err'] = $e->getMessage();
    }

    // Métodos del gateway
    try {
        $gw = WC()->payment_gateways->payment_gateways()['woocommerce_payments'] ?? null;
        $out['gateway_class'] = $gw ? get_class($gw) : null;
        $out['gateway_methods'] = $gw ? array_values(array_filter(get_class_methods($gw), function ($m) {
            return stripos($m, 'intent') !== false || stripos($m, 'process') !== false || stripos($m, 'payment') !== false;
        })) : null;
    } catch (\Throwable $e) {
        $out['gateway_err'] = $e->getMessage();
    }

    // Account service — para obtener la publishable key
    try {
        if (method_exists('WC_Payments', 'get_account_service')) {
            $acc = WC_Payments::get_account_service();
            $out['account_service_class'] = $acc ? get_class($acc) : null;
            $out['account_service_methods'] = $acc ? array_values(array_filter(get_class_methods($acc), function ($m) {
                return stripos($m, 'account') !== false || stripos($m, 'key') !== false || stripos($m, 'stripe') !== false || stripos($m, 'publish') !== false;
            })) : null;
            if ($acc && method_exists($acc, 'get_publishable_key')) {
                $out['publishable_key_test'] = $acc->get_publishable_key(true);
                $out['publishable_key_live'] = $acc->get_publishable_key(false);
            }
            if ($acc && method_exists($acc, 'get_cached_account_data')) {
                $out['cached_account_keys'] = array_keys($acc->get_cached_account_data() ?: []);
            }
        }
    } catch (\Throwable $e) {
        $out['account_err'] = $e->getMessage();
    }

    // Namespaces disponibles
    $out['wcpay_classes'] = array_values(array_filter(get_declared_classes(), function ($c) {
        return stripos($c, 'WCPay') !== false || stripos($c, 'WC_Payments') !== false;
    }));
    $out['wcpay_classes_count'] = count($out['wcpay_classes']);
    // Solo mostramos las primeras 40 para no llenar la respuesta
    $out['wcpay_classes'] = array_slice($out['wcpay_classes'], 0, 40);

    return new WP_REST_Response($out, 200);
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
        // Necesitamos un customer_id de WCPay para crear el intent.
        // Usamos el email de la orden.
        $customer_service = WC_Payments::get_customer_service();
        if (!$customer_service) return new WP_REST_Response(['error' => 'customer_service_unavailable'], 500);

        $customer_id = null;
        try {
            // Modern signature: create_customer_for_user($user, $data)
            // Para guest checkout, creamos data desde la orden.
            $customer_data = [
                'email' => $order->get_billing_email(),
                'name'  => trim($order->get_billing_first_name() . ' ' . $order->get_billing_last_name()),
                'phone' => $order->get_billing_phone(),
                'description' => 'HOC guest #' . $order->get_id(),
            ];
            if (method_exists($customer_service, 'create_customer_for_user')) {
                // Guest: pasar un WP_User vacío O null. Firma varía.
                $customer_id = $customer_service->create_customer_for_user(new WP_User(), $customer_data);
            }
        } catch (\Throwable $e) {
            return new WP_REST_Response(['error' => 'customer_create_failed', 'message' => $e->getMessage()], 500);
        }

        if (!$customer_id) {
            return new WP_REST_Response(['error' => 'no_customer_id'], 500);
        }

        // Ahora creamos el PaymentIntent via la Request class moderna.
        if (!class_exists('WCPay\\Core\\Server\\Request\\Create_Intention')) {
            return new WP_REST_Response(['error' => 'create_intention_class_missing'], 500);
        }

        $currency     = strtolower($order->get_currency());
        $amount_cents = (int) round($order->get_total() * 100);

        $request = \WCPay\Core\Server\Request\Create_Intention::create();
        $request->set_amount($amount_cents);
        $request->set_currency_code($currency);
        $request->set_payment_method_types(['card']);
        $request->set_customer((string) $customer_id);
        $request->set_metadata([
            'order_id'     => (string) $order->get_id(),
            'order_number' => (string) $order->get_order_number(),
        ]);
        // Opcional: capture_method (automatic vs manual). Auto es el default.

        $intent = $request->send();

        $intent_id     = method_exists($intent, 'get_id')            ? $intent->get_id()            : null;
        $client_secret = method_exists($intent, 'get_client_secret') ? $intent->get_client_secret() : null;

        if (!$client_secret) {
            return new WP_REST_Response([
                'error'       => 'no_client_secret',
                'intent_type' => is_object($intent) ? get_class($intent) : gettype($intent),
                'methods'     => is_object($intent) ? get_class_methods($intent) : null,
            ], 500);
        }

        $order->update_meta_data('_intent_id', $intent_id);
        $order->update_meta_data('_wcpay_customer_id', $customer_id);
        $order->save();

        return new WP_REST_Response([
            'ok'            => true,
            'intent_id'     => $intent_id,
            'client_secret' => $client_secret,
            'customer_id'   => $customer_id,
        ], 200);
    } catch (\Throwable $e) {
        return new WP_REST_Response([
            'error'   => 'intent_exception',
            'message' => $e->getMessage(),
            'trace_top' => explode("\n", $e->getTraceAsString())[0] ?? '',
        ], 500);
    }
}
