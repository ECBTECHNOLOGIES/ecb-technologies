<?php

namespace App\Http\Controllers\Payment\Checkout;

use App\Classes\GeniusMailer;
use App\Helpers\OrderHelper;
use App\Helpers\PriceHelper;
use App\Models\Cart;
use App\Models\Country;
use App\Models\Order;
use App\Models\PaymentGateway;
use App\Models\Reward;
use App\Models\State;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Str;

/**
 * Paystack (hosted checkout) for ECB Technologies.
 *
 * store():  builds the order from checkout steps 1-3 (same as Cash On
 *           Delivery), saves it as payment_status "Pending", asks Paystack for
 *           a payment page and sends the buyer there.
 * notify(): Paystack sends the buyer back here (GET ?reference=...). The
 *           payment is verified with Paystack's API using the secret key; only
 *           a successful payment of the full amount in KES marks the order
 *           "Completed", then stock, coupons, rewards, vendor orders, emails
 *           and the cart are handled exactly as Cash On Delivery does.
 *
 * Needs the route (routes/web.php):
 *   GET /checkout/payment/paystack-notify -> PaystackController@notify
 *   named front.paystack.notify
 * The secret key is read from Admin -> Payment Gateways -> Paystack.
 */
class PaystackController extends CheckoutBaseControlller
{
    public function store(Request $request)
    {
        $input = $request->all();
        $step1 = Session::get('step1') ?? [];
        $step2 = Session::get('step2') ?? [];
        $input = array_merge($step1, $step2, $input);

        if ($request->pass_check) {
            $auth = OrderHelper::auth_check($input); // For Authentication Checking
            if (!$auth['auth_success']) {
                return redirect()->back()->with('unsuccess', $auth['error_message']);
            }
        }

        if (!Session::has('cart')) {
            return redirect()->route('front.cart')->with('success', __("You don't have any product to checkout."));
        }

        $secret = $this->paystackSecret();
        if (!$secret) {
            Log::error('Paystack: no secret key (sk_...) found in the Paystack payment gateway settings.');
            return redirect()->back()->with('unsuccess', __('Online payment is unavailable right now. Please choose another payment method or contact us.'));
        }

        $oldCart = Session::get('cart');
        $cart = new Cart($oldCart);
        OrderHelper::license_check($cart); // For License Checking
        $new_cart = json_encode([
            'totalQty' => $cart->totalQty,
            'totalPrice' => $cart->totalPrice,
            'items' => $cart->items,
        ]);
        $temp_affilate_users = OrderHelper::product_affilate_check($cart); // For Product Based Affilate Checking
        $affilate_users = $temp_affilate_users == null ? null : json_encode($temp_affilate_users);

        $orderCalculate = PriceHelper::getOrderTotal($input, $cart);
        if (isset($orderCalculate['success']) && $orderCalculate['success'] == false) {
            return redirect()->back()->with('unsuccess', $orderCalculate['message']);
        }

        $orderTotal = $orderCalculate['total_amount'];
        $shipping = $orderCalculate['shipping'];
        $packeing = $orderCalculate['packeing'];
        $input['is_shipping'] = $orderCalculate['is_shipping'];
        $input['vendor_shipping_ids'] = $orderCalculate['vendor_shipping_ids'];
        $input['vendor_packing_ids'] = $orderCalculate['vendor_packing_ids'];
        $input['vendor_ids'] = $orderCalculate['vendor_ids'];

        if ($this->gs->multiple_shipping == 0) {
            $input['shipping_title'] = @$shipping->title;
            $input['vendor_shipping_id'] = @$shipping->id;
            $input['packing_title'] = @$packeing->title;
            $input['vendor_packing_id'] = @$packeing->id;
            $input['shipping_cost'] = @$packeing->price ?? 0;
            $input['packing_cost'] = @$packeing->price ?? 0;
        } else {
            $input['shipping_title'] = $orderCalculate['vendor_shipping_ids'];
            $input['vendor_shipping_id'] = $orderCalculate['vendor_shipping_ids'];
            $input['packing_title'] = $orderCalculate['vendor_packing_ids'];
            $input['vendor_packing_id'] = $orderCalculate['vendor_packing_ids'];
            $input['shipping_cost'] = $orderCalculate['shipping_cost'];
            $input['packing_cost'] = $orderCalculate['packing_cost'];
            unset($input['shipping']);
            unset($input['packeging']);
        }

        $input['user_id'] = Auth::check() ? Auth::user()->id : null;
        $input['cart'] = $new_cart;
        $input['affilate_users'] = $affilate_users;
        $input['pay_amount'] = $orderTotal;
        $input['order_number'] = Str::random(4) . time();
        $input['wallet_price'] = $request->wallet_price / $this->curr->value;
        $input['payment_status'] = 'Pending';
        if (empty($input['method'])) {
            $input['method'] = 'Paystack';
        }

        if (($input['tax_type'] ?? '') == 'state_tax') {
            $input['tax_location'] = State::findOrFail($input['tax'])->state;
        } else {
            $input['tax_location'] = Country::findOrFail($input['tax'])->country_name;
        }
        $input['tax'] = Session::get('current_tax');

        if (Session::has('affilate')) {
            $val = $request->total / $this->curr->value;
            $val = $val / 100;
            $sub = $val * $this->gs->affilate_charge;
            if ($temp_affilate_users != null && is_array($temp_affilate_users)) {
                $t_sub = 0;
                foreach ($temp_affilate_users as $t_cost) {
                    $t_sub += $t_cost['charge'];
                }
                $sub = $sub - $t_sub;
            }
            if ($sub > 0) {
                $input['affilate_user'] = Session::get('affilate');
                $input['affilate_charge'] = $sub;
            }
        }

        $order = new Order;
        $order->fill($input)->save();
        $order->tracks()->create(['title' => 'Pending', 'text' => 'Order placed. Waiting for Paystack payment.']);

        // Amount in the smallest unit (cents): KSh 17,050 -> 1705000.
        $amount = (int) round($orderTotal * $this->curr->value * 100);

        $init = $this->paystack('POST', 'https://api.paystack.co/transaction/initialize', $secret, [
            'email' => $order->customer_email,
            'amount' => $amount,
            'currency' => 'KES',
            'reference' => $order->order_number,
            'callback_url' => route('front.paystack.notify'),
            'metadata' => [
                'order_id' => $order->id,
                'customer_name' => $order->customer_name,
                'customer_phone' => $order->customer_phone,
            ],
        ]);

        if (empty($init['status']) || empty($init['data']['authorization_url'])) {
            Log::error('Paystack initialize failed', ['order' => $order->order_number, 'response' => $init]);
            $order->tracks()->create(['title' => 'Payment not started', 'text' => 'Paystack did not open a payment page: ' . ($init['message'] ?? 'no response')]);
            return redirect()->back()->with('unsuccess', __('We could not open the payment page. Please try again, or choose another payment method.'));
        }

        Session::put('paystack_order', $order->id);
        Session::put('paystack_input', [
            'coupon_id' => $input['coupon_id'] ?? '',
            'dp' => $input['dp'] ?? 0,
            'affilate_charge' => $input['affilate_charge'] ?? 0,
        ]);

        return redirect()->away($init['data']['authorization_url']);
    }

    public function notify(Request $request)
    {
        $reference = $request->query('reference') ?: $request->query('trxref');
        $order = $reference ? Order::where('order_number', $reference)->first() : null;
        if (!$order) {
            return redirect()->route('front.cart')->with('unsuccess', __('Payment reference not found. If you were charged, please contact us with your M-Pesa or card receipt.'));
        }

        if ($order->payment_status == 'Completed') {
            Session::put('temporder', $order);
            return redirect(route('front.payment.return'));
        }

        $secret = $this->paystackSecret();
        $verify = $secret ? $this->paystack('GET', 'https://api.paystack.co/transaction/verify/' . rawurlencode($reference), $secret) : [];
        $data = $verify['data'] ?? [];
        $expected = (int) round($order->pay_amount * ($order->currency_value ?: $this->curr->value) * 100);

        $paid = !empty($verify['status'])
            && ($data['status'] ?? '') === 'success'
            && strtoupper($data['currency'] ?? '') === 'KES'
            && (int) ($data['amount'] ?? 0) >= $expected;

        if (!$paid) {
            Log::warning('Paystack payment not confirmed', ['order' => $reference, 'expected' => $expected, 'response' => $verify]);
            $order->tracks()->create(['title' => 'Payment not completed', 'text' => 'Paystack status: ' . ($data['status'] ?? ($verify['message'] ?? 'unknown'))]);
            return redirect('/checkout')->with('unsuccess', __('Your payment was not completed. You have not been charged. Please try again or choose another payment method.'));
        }

        $order->payment_status = 'Completed';
        $order->txnid = $data['reference'] ?? $reference;
        $saved = Session::get('paystack_input', []);
        if (($saved['dp'] ?? 0) == 1) {
            $order->status = 'completed';
        }
        $order->save();
        $order->tracks()->create(['title' => 'Payment received', 'text' => 'Paid with Paystack (' . ($data['channel'] ?? 'online') . '), reference ' . $order->txnid . '.']);
        $order->notifications()->create();

        // Same steps as Cash On Delivery, now that the money is in.
        if (Session::get('paystack_order') == $order->id && Session::has('cart')) {
            $cart = new Cart(Session::get('cart'));

            if (!empty($saved['coupon_id'])) {
                OrderHelper::coupon_check($saved['coupon_id']); // For Coupon Checking
            }
            if (Session::has('affilate') && ($saved['affilate_charge'] ?? 0) > 0) {
                OrderHelper::affilate_check(Session::get('affilate'), $saved['affilate_charge'], $saved['dp'] ?? 0);
            }
            if (Auth::check() && $this->gs->is_reward == 1) {
                $num = $order->pay_amount;
                foreach (Reward::get() as $i) {
                    $smallest[$i->order_amount] = abs($i->order_amount - $num);
                }
                if (isset($smallest)) {
                    asort($smallest);
                    $final_reword = Reward::where('order_amount', key($smallest))->first();
                    Auth::user()->update(['reward' => (Auth::user()->reward + $final_reword->reward)]);
                }
            }

            OrderHelper::size_qty_check($cart); // For Size Quantiy Checking
            OrderHelper::stock_check($cart); // For Stock Checking
            OrderHelper::vendor_order_check($cart, $order); // For Vendor Order Checking

            Session::put('tempcart', $cart);
            Session::forget('cart');
            Session::forget('already');
            Session::forget('coupon');
            Session::forget('coupon_total');
            Session::forget('coupon_total1');
            Session::forget('coupon_percentage');

            if ($order->user_id != 0 && $order->wallet_price != 0) {
                OrderHelper::add_to_transaction($order, $order->wallet_price); // Store To Transactions
            }
        }
        Session::put('temporder', $order);
        Session::forget('paystack_order');
        Session::forget('paystack_input');

        // Email the buyer.
        $mailer = new GeniusMailer();
        $mailer->sendAutoOrderMail([
            'to' => $order->customer_email,
            'type' => 'new_order',
            'cname' => $order->customer_name,
            'oamount' => '',
            'aname' => '',
            'aemail' => '',
            'wtitle' => '',
            'onumber' => $order->order_number,
        ], $order->id);

        // Email the admin.
        $mailer = new GeniusMailer();
        $mailer->sendCustomMail([
            'to' => $this->ps->contact_email,
            'subject' => 'New Paid Order (Paystack)',
            'body' => 'Hello Admin!<br>Your store has received a new order, paid with Paystack.<br>Order Number is ' . $order->order_number . '.<br>Paystack reference: ' . $order->txnid . '.<br>Please login to your panel to check.<br>Thank you.',
        ]);

        return redirect(route('front.payment.return'));
    }

    // The secret key saved in Admin -> Payment Gateways -> Paystack (starts with sk_).
    private function paystackSecret()
    {
        $gateway = PaymentGateway::where('keyword', 'paystack')->first() ?? PaymentGateway::find(12);
        if (!$gateway) {
            return null;
        }
        $info = is_array($gateway->information) ? $gateway->information : json_decode($gateway->information, true);
        foreach ((array) $info as $value) {
            if (is_string($value) && strpos(trim($value), 'sk_') === 0) {
                return trim($value);
            }
        }
        return null;
    }

    private function paystack($method, $url, $secret, $body = null)
    {
        $ch = curl_init($url);
        $headers = ['Authorization: Bearer ' . $secret, 'Accept: application/json'];
        if ($body !== null) {
            $headers[] = 'Content-Type: application/json';
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
        }
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 30,
        ]);
        $response = curl_exec($ch);
        $error = curl_error($ch);
        curl_close($ch);
        if ($response === false) {
            Log::error('Paystack request failed: ' . $error);
            return ['status' => false, 'message' => $error];
        }
        return json_decode($response, true) ?: ['status' => false, 'message' => 'invalid response'];
    }
}
