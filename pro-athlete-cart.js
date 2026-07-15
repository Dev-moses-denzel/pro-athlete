// =================================================================
// PRO ATHLETE STORE - ISOLATED CART & WHATSAPP REDIRECTION ENGINE
// =================================================================
let cart = [];
let activePaymentMethod = 'mpesa';

// --- SYSTEM CORE ANIMATION CONTROLLERS ---
function openCart() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer) drawer.style.right = '0px';
    if (overlay) overlay.style.display = 'block';
}

function closeCart() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer) drawer.style.right = '-400px';
    if (overlay) overlay.style.display = 'none';
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) modal.style.display = 'none';
}

// --- AUTOMATED ITEM CLICK LISTENER ---
// Watches the entire page layout for catalog item interactions
document.addEventListener('click', function(event) {
    const clickTargetButton = event.target.closest('[data-id]');

    if (clickTargetButton) {
        const itemIdentifier = clickTargetButton.getAttribute('data-id');
        const itemName = clickTargetButton.getAttribute('data-name');
        const itemUnitPrice = parseFloat(clickTargetButton.getAttribute('data-price'));

        if (itemIdentifier && itemName && !isNaN(itemUnitPrice)) {
            appendItemToCartArray({ id: itemIdentifier, name: itemName, price: itemUnitPrice });
        }
    }
});

function appendItemToCartArray(productObject) {
    const matchingCartItem = cart.find(cartElement => cartElement.id === productObject.id);

    if (matchingCartItem) {
        matchingCartItem.quantity += 1;
    } else {
        cart.push({ ...productObject, quantity: 1 });
    }

    refreshCartUserInterface();
    openCart();
}

function removeProductFromCartArray(targetId) {
    cart = cart.filter(cartElement => cartElement.id !== targetId);
    refreshCartUserInterface();
}

// --- STATE SYNCHRONIZATION AND RENDER INTERFACE ENG_LOOP ---
function refreshCartUserInterface() {
    const listLayoutContainer = document.getElementById('cartDrawerItems');
    const bottomSubtotalDisplay = document.getElementById('cartSubtotal');
    const dynamicHeaderCountLabel = document.getElementById('headerCartCount');
    const headerCountLabel = document.getElementById('cartCountLabel');
    const cartTotalDisplay = document.getElementById('cartTotalDisplay');

    if (!listLayoutContainer || !bottomSubtotalDisplay || !dynamicHeaderCountLabel) return;

    listLayoutContainer.innerHTML = '';

    let rollingCalculatedSum = 0;
    let absoluteTotalUnitsCount = 0;

    // Ensure total always recalculates before rendering.
    cart.forEach(activeItem => {
        rollingCalculatedSum += activeItem.price * activeItem.quantity;
        absoluteTotalUnitsCount += activeItem.quantity;
    });

    if (cart.length === 0) {
        listLayoutContainer.innerHTML = '<p class="empty-cart-msg" style="color: #9aa4b2; text-align: center; margin: 34px 0;">Your bag is currently empty.</p>';
        bottomSubtotalDisplay.innerText = 'KES 0.00';
        if (cartTotalDisplay) cartTotalDisplay.innerText = 'KES 0.00';
        dynamicHeaderCountLabel.innerText = '0';
        if (headerCountLabel) headerCountLabel.innerText = '0';
        return;
    }

    // Dark/pro UI tweaks without touching external CSS.
    listLayoutContainer.style.cssText = 'padding: 6px 0;';

    cart.forEach(activeItem => {
        const lineTotal = activeItem.price * activeItem.quantity;

        const cartItemRow = document.createElement('div');
        cartItemRow.style.cssText = "display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08); gap: 12px;";

        cartItemRow.innerHTML = `
          <div style="flex: 1; min-width: 0; display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
              <span style="font-weight: 900; color:#e9eef6; font-size: 14px; line-height: 1.2;">${activeItem.name}</span>
              <span style="color:#e9eef6; font-weight:900; font-size: 13px; white-space:nowrap;">KES ${lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div style="display:flex; justify-content:space-between; gap:10px; align-items:center;">
              <span style="color: #9aa4b2; font-size: 12px;">KES ${activeItem.price.toLocaleString()} × ${activeItem.quantity}</span>
              <span style="color:#b9c1cc; font-size: 12px; font-weight:800;">Qty: ${activeItem.quantity}</span>
            </div>
          </div>

          <button
            type="button"
            onclick="removeProductFromCartArray('${activeItem.id}')"
            aria-label="Remove ${activeItem.name}"
            style="flex:0 0 auto; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: #ff4d4d; cursor: pointer; border-radius: 10px; padding: 10px 12px; font-weight: 900; line-height: 1;"
          >✕</button>
        `;

        listLayoutContainer.appendChild(cartItemRow);
    });

    const totalText = `KES ${rollingCalculatedSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    bottomSubtotalDisplay.innerText = totalText;
    if (cartTotalDisplay) cartTotalDisplay.innerText = totalText;

    dynamicHeaderCountLabel.innerText = absoluteTotalUnitsCount;
    if (headerCountLabel) headerCountLabel.innerText = absoluteTotalUnitsCount;
}

// --- CHECKOUT ROUTER & MODAL COMPONENT WINDOW SWITCHERS ---
function triggerCheckout() {
    if (cart.length === 0) {
        alert('Your shopping bag is currently empty!');
        return;
    }
    document.getElementById('modalTotal').innerText = document.getElementById('cartSubtotal').innerText;
    closeCart();
    document.getElementById('paymentModal').style.display = 'flex';
}

function switchPaymentTab(selectedChannel) {
    activePaymentMethod = selectedChannel;
    const mpesaViewBlock = document.getElementById('mpesaPaymentSection');
    const bankViewBlock = document.getElementById('bankPaymentSection');
    const mpesaTabControl = document.getElementById('tabMpesa');
    const bankTabControl = document.getElementById('tabBank');

    if (selectedChannel === 'mpesa') {
        mpesaViewBlock.style.display = 'block';
        bankViewBlock.style.display = 'none';

        mpesaTabControl.style.background = 'blue';
        mpesaTabControl.style.color = 'white';
        bankTabControl.style.background = 'whitesmoke';
        bankTabControl.style.color = 'black';
    } else {
        mpesaViewBlock.style.display = 'none';
        bankViewBlock.style.display = 'block';

        bankTabControl.style.background = 'blue';
        bankTabControl.style.color = 'white';
        mpesaTabControl.style.background = 'whitesmoke';
        mpesaTabControl.style.color = 'black';
    }
}

// --- INTELLIGENT AUTOMATED WHATSAPP VERIFICATION ENGINE ---
function verifyPaymentSubmission() {
    let orderDetailsText = "🛍️ *NEW ORDER - PRO ATHLETE STORE*\n\n";
    let subtotalValue = document.getElementById('modalTotal').innerText;

    cart.forEach((item, index) => {
        orderDetailsText += `${index + 1}. ${item.name} (x${item.quantity}) - KES ${(item.price * item.quantity).toLocaleString()}\n`;
    });

    orderDetailsText += `\n💰 *Total Paid:* ${subtotalValue}\n`;
    orderDetailsText += `💳 *Method:* ${activePaymentMethod === 'mpesa' ? 'M-Pesa Pochi' : 'Bank Transfer'}\n\n`;

    if (activePaymentMethod === 'mpesa') {
        const mpesaSmsText = document.getElementById('mpesaMessageInput').value.trim();
        if (!mpesaSmsText) {
            alert('Please paste your complete M-Pesa receipt message text.');
            return;
        }
        orderDetailsText += `📝 *M-Pesa Proof:*\n"${mpesaSmsText}"`;
    } else {
        const fileSelector = document.getElementById('bankReceiptInput');
        if (!fileSelector || fileSelector.files.length === 0) {
            alert('Please select and upload your payment receipt document.');
            return;
        }

        // Optional new online-bank fields (if present in HTML)
        const bankRefInput = document.getElementById('bankReferenceInput');
        const bankAccNameInput = document.getElementById('bankAccountNameInput');
        const bankAccNumberInput = document.getElementById('bankAccountNumberInput');
        const bankAmountInput = document.getElementById('bankAmountInput');

        const bankReference = bankRefInput ? bankRefInput.value.trim() : '';
        const bankAccountName = bankAccNameInput ? bankAccNameInput.value.trim() : '';
        const bankAccountNumber = bankAccNumberInput ? bankAccNumberInput.value.trim() : '';
        const bankAmount = bankAmountInput ? bankAmountInput.value.trim() : '';

        if (bankAccountName || bankAccountNumber) {
            orderDetailsText += `🏦 *Bank Account:* ${bankAccountName ? bankAccountName : ''} ${bankAccountNumber ? '(' + bankAccountNumber + ')' : ''}\n`;
        }
        if (bankReference) {
            orderDetailsText += `🧾 *Payment Reference:* ${bankReference}\n`;
        }
        if (bankAmount) {
            orderDetailsText += `💵 *Amount (customer entry):* ${bankAmount}\n`;
        }

        orderDetailsText += `📸 _[Bank receipt screenshot/document uploaded by customer]_`;
    }

    // Configured automatically to forward messages straight to your WhatsApp contact line
    const targetWhatsAppUrl = "https://wa.me" + encodeURIComponent(orderDetailsText);

    alert('Launching WhatsApp to send your order verification information...');
    window.open(targetWhatsAppUrl, '_blank');

    // Wipe cart memory arrays after clean completion redirect strings launch
    cart = [];
    refreshCartUserInterface();
    closePaymentModal();
}

