'use client';

import { useEffect } from 'react';
import { DodoPayments } from 'dodopayments-checkout';

/**
 * DodoProvider - Initializes the Dodo Payments checkout SDK
 * 
 * This provider initializes the SDK once at app startup for faster checkout experience.
 * 
 * @see https://docs.dodopayments.com/integration-guides/overlay-checkout
 */
export function DodoProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        // Initialize Dodo Payments SDK
        // Use 'test' for sandbox/development, 'live' for production
        const mode = process.env.NEXT_PUBLIC_DODO_MODE === 'live' ? 'live' : 'test';
        
        DodoPayments.Initialize({
            mode,
            onEvent: (event) => {
                console.log('🔔 [Dodo] Checkout event:', event.event_type, event.data);
                
                // Handle specific events
                switch (event.event_type) {
                    case 'checkout.payment_page_opened':
                        console.log('✅ Payment page opened');
                        break;
                    case 'checkout.closed':
                        console.log('📦 Checkout closed');
                        break;
                    case 'checkout.error':
                        console.error('❌ Checkout error:', event.data);
                        break;
                    case 'checkout.redirect':
                        console.log('🔄 Redirecting after successful payment');
                        break;
                }
            }
        });
        
        console.log(`✅ Dodo Payments SDK initialized (mode: ${mode})`);
    }, []);

    return <>{children}</>;
}
