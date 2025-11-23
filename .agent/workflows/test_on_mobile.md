---
description: How to test the app on a mobile device (iPhone/Android)
---

# Testing on Mobile

To test the app on your iPhone while running it on your MacBook:

1. **Ensure both devices are on the same Wi-Fi network.**

2. **Find your MacBook's Local IP Address:**
   Run this command in your terminal:

   ```bash
   ipconfig getifaddr en0
   ```

   (It will look something like `192.168.1.x`)

3. **Run the Development Server exposed to the network:**
   By default, Next.js only listens on `localhost`. Run this command to listen on all interfaces:

   ```bash
   npm run dev -- -H 0.0.0.0
   ```

4. **Access on iPhone:**
   Open Safari on your iPhone and visit:
   `http://YOUR_IP_ADDRESS:3000`
   (Replace `YOUR_IP_ADDRESS` with the IP you found in step 2, e.g., `http://192.168.1.45:3000`)

5. **Add to Home Screen (PWA):**
   - Tap the "Share" button in Safari.
   - Scroll down and tap "Add to Home Screen".
   - This will install it as a standalone app.

> **Note:** Some PWA features (like Service Workers) require HTTPS. For full PWA testing, you might need to use a tunneling service like `ngrok` or deploy to Vercel.
