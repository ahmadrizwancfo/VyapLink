import { CartItem, Store, BusinessType } from './types';

export function normalizeIndianPhone(phone: string): string {
  const clean = phone.replace(/\D/g, '');
  if (clean.startsWith('91') && clean.length === 12) {
    return clean;
  }
  const last10 = clean.slice(-10);
  return `91${last10}`;
}

export function generateOrderRef(): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let ref = '';
  for (let i = 0; i < 4; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `VL-${ref}`;
}

export interface CheckoutDetails {
  customerName: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup' | 'studio' | 'home_visit';
  date?: string;
  timeSlot?: string;
  address?: string;
  landmark?: string;
  customerNote?: string;
  couponCode?: string;
  discountAmount?: number;
  deliveryFee?: number;
}

export function formatOrderReceipt(
  store: Store,
  items: CartItem[],
  details: CheckoutDetails,
  orderRef: string
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.min(subtotal, Math.max(0, details.discountAmount || 0));
  const deliveryFee = Math.max(0, details.deliveryFee || 0);
  const totalAmount = Math.max(0, subtotal - discount) + deliveryFee;
  const formattedTotal = Number(totalAmount).toLocaleString('en-IN');
  const discountLine =
    discount > 0 && details.couponCode
      ? `\n🏷️ *COUPON (${details.couponCode}):* -₹${Number(discount).toLocaleString('en-IN')}`
      : '';
  const deliveryLine =
    deliveryFee > 0 ? `\n🚚 *DELIVERY FEE:* ₹${Number(deliveryFee).toLocaleString('en-IN')}` : '';
  const type = store.business_type;

  if (type === 'food') {
    const itemLines = items
      .map((item) => {
        const dot = item.dietaryType === 'non_veg' ? '🔴' : '🟢';
        const variantStr = item.selectedVariant ? ` (${item.selectedVariant.label})` : '';
        const itemTotal = Number(item.price * item.quantity).toLocaleString('en-IN');
        return `• ${dot} ${item.quantity}x ${item.productName}${variantStr} — ₹${itemTotal}`;
      })
      .join('\n');

    const fulfillmentLabel = details.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery';

    return `🛍️ *NEW ORDER — ${store.name.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #${orderRef}
Customer: ${details.customerName} (${details.customerPhone})

📦 *ITEMS ORDERED:*
${itemLines}
━━━━━━━━━━━━━━━━━━━━${discountLine}${deliveryLine}
💰 *TOTAL ESTIMATE:* ₹${formattedTotal}

🗓️ *DELIVERY DETAILS:*
• Type: ${fulfillmentLabel}
${details.date ? `• Required Date: ${details.date}` : ''}
${details.address ? `• Address: ${details.address}` : ''}
${details.customerNote ? `• Note: ${details.customerNote}` : ''}

_Sent via VyapLink (vyaplink.in/${store.slug})_`.trim();
  }

  if (type === 'service') {
    const totalDuration = items.reduce(
      (sum, item) => sum + (item.durationMins || 0) * item.quantity,
      0
    );

    const itemLines = items
      .map((item) => {
        const durStr = item.durationMins ? ` (⏱️ ${item.durationMins} mins)` : '';
        const itemTotal = Number(item.price * item.quantity).toLocaleString('en-IN');
        return `• ${item.quantity}x ${item.productName} — ₹${itemTotal}${durStr}`;
      })
      .join('\n');

    const locationLabel = details.fulfillmentType === 'home_visit' ? 'Home Visit' : 'In-Studio';
    const slotLabelMap: Record<string, string> = {
      morning: 'Morning (10:00 AM – 01:00 PM)',
      afternoon: 'Afternoon (01:00 PM – 05:00 PM)',
      evening: 'Evening (05:00 PM – 08:00 PM)',
    };
    const slotFormatted = details.timeSlot ? slotLabelMap[details.timeSlot] || details.timeSlot : 'Flexible';

    return `📅 *APPOINTMENT REQUEST — ${store.name.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
Booking Ref: #${orderRef}
Client: ${details.customerName} (${details.customerPhone})

💅 *REQUESTED SERVICES:*
${itemLines}
━━━━━━━━━━━━━━━━━━━━${discountLine}${deliveryLine}
${totalDuration > 0 ? `⏱️ *TOTAL ESTIMATED DURATION:* ${totalDuration} mins\n` : ''}💰 *TOTAL VALUE:* ₹${formattedTotal}

🗓️ *PREFERRED TIMING:*
${details.date ? `• Date: ${details.date}` : ''}
• Time Window: ${slotFormatted}
• Location: ${locationLabel}
${details.address ? `• Address: ${details.address}` : ''}
${details.customerNote ? `• Specific Time Note: ${details.customerNote}` : ''}

_Sent via VyapLink (vyaplink.in/${store.slug})_`.trim();
  }

  if (type === 'retail') {
    const itemLines = items
      .map((item) => {
        const variantStr = item.selectedVariant ? ` (${item.selectedVariant.label})` : '';
        const itemTotal = Number(item.price * item.quantity).toLocaleString('en-IN');
        return `• ${item.quantity}x ${item.productName}${variantStr} — ₹${itemTotal}`;
      })
      .join('\n');

    const shipType = details.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Courier / Delivery';

    return `🛍️ *NEW ORDER — ${store.name.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #${orderRef}
Customer: ${details.customerName} (${details.customerPhone})

📦 *ITEMS ORDERED:*
${itemLines}
━━━━━━━━━━━━━━━━━━━━${discountLine}${deliveryLine}
💰 *TOTAL AMOUNT:* ₹${formattedTotal}

📍 *SHIPPING DETAILS:*
• Type: ${shipType}
${details.address ? `• Address: ${details.address}` : ''}
${details.landmark ? `• Landmark: ${details.landmark}` : ''}
${details.customerNote ? `• Note: ${details.customerNote}` : ''}

_Sent via VyapLink (vyaplink.in/${store.slug})_`.trim();
  }

  // General catalog default
  const itemLines = items
    .map((item) => {
      const itemTotal = Number(item.price * item.quantity).toLocaleString('en-IN');
      return `• ${item.quantity}x ${item.productName} — ₹${itemTotal}`;
    })
    .join('\n');

  const fulfillLabel = details.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery';

  return `🛍️ *NEW ORDER — ${store.name.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
Order Ref: #${orderRef}
Customer: ${details.customerName} (${details.customerPhone})

📦 *ITEMS ORDERED:*
${itemLines}
━━━━━━━━━━━━━━━━━━━━${discountLine}${deliveryLine}
💰 *TOTAL AMOUNT:* ₹${formattedTotal}

📍 *DETAILS:*
• Type: ${fulfillLabel}
${details.address ? `• Address: ${details.address}` : ''}
${details.customerNote ? `• Note: ${details.customerNote}` : ''}

_Sent via VyapLink (vyaplink.in/${store.slug})_`.trim();
}

export interface WhatsAppDispatchInfo {
  orderRef: string;
  whatsappUrl: string;
  fullReceiptText: string;
  isTooLong: boolean;
  compactReceiptText: string;
}

export function buildWhatsAppDispatch(
  store: Store,
  items: CartItem[],
  details: CheckoutDetails
): WhatsAppDispatchInfo {
  const normalizedPhone = normalizeIndianPhone(store.whatsapp_number);
  const orderRef = generateOrderRef();
  const fullReceiptText = formatOrderReceipt(store, items, details, orderRef);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.min(subtotal, Math.max(0, details.discountAmount || 0));
  const deliveryFee = Math.max(0, details.deliveryFee || 0);
  const totalAmount = Math.max(0, subtotal - discount) + deliveryFee;

  const encodedFull = encodeURIComponent(fullReceiptText);
  const isTooLong = encodedFull.length > 1800;

  // If text is too long for OS URL intent dispatch, build a compact message
  const compactReceiptText = `🛍️ *NEW ORDER — ${store.name}*
Order Ref: #${orderRef}
Total: ₹${Number(totalAmount).toLocaleString('en-IN')}
(Full itemized bill copied to clipboard — please paste below!)

_Sent via VyapLink (vyaplink.in/${store.slug})_`;

  const textToEncode = isTooLong ? compactReceiptText : fullReceiptText;
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${normalizedPhone}&text=${encodeURIComponent(
    textToEncode
  )}`;

  return {
    orderRef,
    whatsappUrl,
    fullReceiptText,
    isTooLong,
    compactReceiptText,
  };
}
