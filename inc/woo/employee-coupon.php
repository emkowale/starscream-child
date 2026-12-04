<?php
if (!defined('ABSPATH')) exit;

// Smillie's event coupon configuration belongs to this site-specific child theme.
if (!function_exists('bear_traxs_employee_coupon_code')) {
    function bear_traxs_employee_coupon_code() {
        return strtoupper(trim(sanitize_text_field(get_theme_mod('popup_store_employee_coupon_code', ''))));
    }
}

if (!function_exists('bear_traxs_is_employee_coupon')) {
    function bear_traxs_is_employee_coupon($coupon) {
        if (!$coupon || !is_object($coupon) || !method_exists($coupon, 'get_code')) return false;
        $configured = bear_traxs_employee_coupon_code();
        if ($configured === '') return false;
        return wc_format_coupon_code($coupon->get_code()) === wc_format_coupon_code($configured);
    }
}

// Keep this site-specific code within the Popup Store dates when configured.
add_filter('woocommerce_coupon_is_valid', function ($valid, $coupon) {
    if (!$valid || !bear_traxs_is_employee_coupon($coupon)) return $valid;
    return function_exists('starscream_is_popup_store_active') ? starscream_is_popup_store_active() : $valid;
}, 99, 2);

if (!function_exists('bear_traxs_apply_pending_employee_coupon')) {
    function bear_traxs_apply_pending_employee_coupon() {
        if (!function_exists('WC') || !WC()->cart || !WC()->session) return;
        $pending = WC()->session->get('bear_traxs_pending_employee_coupon');
        if (!$pending) return;
        $configured = bear_traxs_employee_coupon_code();
        if ($configured === '' || wc_format_coupon_code($pending) !== wc_format_coupon_code($configured)) {
            WC()->session->__unset('bear_traxs_pending_employee_coupon');
            return;
        }
        if (WC()->cart->get_cart_contents_count() === 0) return;
        if (!WC()->cart->has_discount($configured)) WC()->cart->apply_coupon($configured);
        WC()->session->__unset('bear_traxs_pending_employee_coupon');
    }
}
add_action('woocommerce_add_to_cart', 'bear_traxs_apply_pending_employee_coupon', 99);

add_action('wp_loaded', function () {
    // Public QR link can only apply the code configured by this site owner.
    if (empty($_GET['btx_employee_coupon']) || !is_string($_GET['btx_employee_coupon']) || !function_exists('WC') || !WC()->cart || !WC()->session) return;
    if (function_exists('starscream_is_popup_store_active') && !starscream_is_popup_store_active()) return;

    $requested = wc_format_coupon_code(wc_clean(wp_unslash($_GET['btx_employee_coupon'])));
    $configured = bear_traxs_employee_coupon_code();
    if ($configured === '' || $requested !== wc_format_coupon_code($configured)) return;

    if (WC()->cart->get_cart_contents_count() === 0) {
        WC()->session->set('bear_traxs_pending_employee_coupon', $configured);
        $target = wc_get_page_permalink('shop') ?: home_url('/');
    } else {
        if (!WC()->cart->has_discount($configured)) WC()->cart->apply_coupon($configured);
        $target = wc_get_cart_url();
    }
    wp_safe_redirect($target);
    exit;
}, 30);
