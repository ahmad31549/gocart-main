<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentSetting extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'stripe_enabled',
        'stripe_public_key',
        'stripe_secret_key',
        'stripe_webhook_secret',
        'paypal_enabled',
        'paypal_client_id',
        'paypal_secret',
        'paypal_mode',
        'cod_enabled',
        'codEnabled',
        'stripeEnabled',
        'stripePublishableKey',
        'cod_fee',
        'bank_transfer_enabled',
        'bank_name',
        'bank_account_name',
        'bank_account_number',
        'bank_routing_number',
        'bank_instructions',
        'currency',
        'currency_symbol',
        'currency_position',
        'decimal_separator',
        'thousand_separator',
        'number_of_decimals',
    ];

    protected $casts = [
        'stripe_enabled' => 'boolean',
        'paypal_enabled' => 'boolean',
        'cod_enabled' => 'boolean',
        'bank_transfer_enabled' => 'boolean',
        'cod_fee' => 'decimal:2',
    ];

    /**
     * Get available payment methods
     */
    public function getAvailableMethodsAttribute()
    {
        $methods = [];

        if ($this->stripe_enabled) {
            $methods[] = 'stripe';
        }

        if ($this->paypal_enabled) {
            $methods[] = 'paypal';
        }

        if ($this->cod_enabled) {
            $methods[] = 'cod';
        }

        if ($this->bank_transfer_enabled) {
            $methods[] = 'bank_transfer';
        }

        return $methods;
    }

    /**
     * Format price
     */
    public function formatPrice($amount)
    {
        $formatted = number_format(
            $amount,
            $this->number_of_decimals,
            $this->decimal_separator,
            $this->thousand_separator
        );

        if ($this->currency_position === 'before') {
            return $this->currency_symbol . $formatted;
        }

        return $formatted . $this->currency_symbol;
    }
}
