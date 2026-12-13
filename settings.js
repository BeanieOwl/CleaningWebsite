// Sample business details. Set the real contact details and rates before going live.
window.cleaningSettings = {
  phone: '03 5550 0123',
  email: 'hello@brightly.example',
  // Australian dollars for one bedroom and one bathroom, then each extra room.
  rates: {
    regular: { base: 120, bedroom: 20, bathroom: 35 },
    deep: { base: 200, bedroom: 30, bathroom: 45 },
    lease: { base: 310, bedroom: 40, bathroom: 55 },
  },
  // Discounts apply only to the regular clean, before optional extras.
  discounts: { once: 0, weekly: 15, fortnightly: 10 },
  extras: { oven: 45, fridge: 30 },
}
