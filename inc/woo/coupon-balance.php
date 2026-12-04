<?php
if (!defined('ABSPATH')) exit;

/**
 * Show the unused value of any applied WooCommerce coupon that has a finite
 * configured amount. This is an order-level reminder, not a customer wallet.
 */
if (!function_exists('bear_traxs_render_coupon_balance')) {
    function bear_traxs_render_coupon_balance() {
        if (!function_exists('WC') || !WC()->cart) return;

        foreach (WC()->cart->get_coupons() as $coupon) {
            $discount_type = $coupon->get_discount_type();
            $coupon_value = (float) $coupon->get_amount();
            // A fixed-cart coupon has a finite total value that can be compared
            // with the actual discount. Percentage coupons do not have a fixed
            // balance to display, and fixed-product amounts repeat per item.
            if ($coupon_value <= 0 || $discount_type !== 'fixed_cart') {
                continue;
            }

            $used = (float) WC()->cart->get_coupon_discount_amount($coupon->get_code(), true);
            $remaining = max(0, $coupon_value - $used);
            $value_label = wp_strip_all_tags(wc_price($coupon_value));
            $remaining_label = wp_kses_post(wc_price($remaining));

            echo '<section class="btx-coupon-balance" role="status" aria-live="polite">';
            echo '<strong class="btx-coupon-balance__heading">Make the most of your coupon</strong>';
            if ($remaining > 0.00001) {
                echo '<p>You still have <strong>' . $remaining_label . '</strong> available from this ' . esc_html($value_label) . ' coupon. Add more to your order to use it.</p>';
            } else {
                echo '<p>You have used the full value of this coupon on this order.</p>';
            }
            echo '<p class="btx-coupon-balance__note">Any unused coupon value applies only to this order.</p>';
            echo '</section>';
        }
    }
}

add_action('woocommerce_before_cart', 'bear_traxs_render_coupon_balance', 15);
add_action('woocommerce_before_checkout_form', 'bear_traxs_render_coupon_balance', 15);
