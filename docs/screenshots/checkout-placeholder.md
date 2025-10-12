# Checkout Flow Demo GIF

## Instructions for Creating Checkout Flow GIF

1. **Start the development server:**
   ```bash
   ./scripts/dev.sh
   ```

2. **Open the storefront:**
   - Navigate to http://localhost:3000/shop
   - Or the public storefront URL

3. **Record the following sequence:**
   - Browse products
   - Add product to cart
   - View cart
   - Proceed to checkout
   - Fill out shipping information
   - Select payment method
   - Complete purchase
   - Show order confirmation

4. **Recording specifications:**
   - Duration: 30-45 seconds
   - Resolution: 1280x720 or higher
   - Frame rate: 15-30 fps
   - File size: Keep under 3MB

5. **Save as:** `docs/screenshots/checkout.gif`

## What to Show
- Smooth user experience
- Clear checkout steps
- Payment form (use test data)
- Order confirmation
- Professional checkout flow

## Test Data for Recording
Use these test values for a smooth recording:
- **Email:** test@example.com
- **Name:** Test User
- **Address:** 123 Test St, Test City, TC 12345
- **Payment:** Use Stripe test card: 4242 4242 4242 4242
- **Expiry:** Any future date
- **CVC:** Any 3 digits

## Tools for Recording
- **Mac:** QuickTime Player (File → New Screen Recording)
- **Windows:** Xbox Game Bar (Win + G)
- **Online:** Loom, Screencastify
- **Command line:** `ffmpeg` for screen recording

## Optimization
After recording, optimize the GIF:
```bash
# Using gifsicle (install with: brew install gifsicle)
gifsicle -O3 --colors 256 --lossy=80 checkout.gif -o checkout-optimized.gif
```
