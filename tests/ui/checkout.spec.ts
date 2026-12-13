import { test, expect } from '@fixtures/test';
import { CUSTOMER, PRODUCTS, TAX_RATE } from '@data/checkout';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('completes an order end to end @smoke', async ({ inventoryPage, cartPage, checkoutPage, page }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack.id);
    await inventoryPage.addToCart(PRODUCTS.boltTShirt.id);
    await inventoryPage.openCart();

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack.name, PRODUCTS.boltTShirt.name]);
    await cartPage.checkout();

    await checkoutPage.fillCustomer(CUSTOMER);
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.cartBadge).toBeHidden();
  });

  test('order totals add up (subtotal + 8% tax = total)', async ({ inventoryPage, cartPage, checkoutPage }) => {
    const items = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.boltTShirt];
    for (const item of items) await inventoryPage.addToCart(item.id);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(CUSTOMER);

    const expectedSubtotal = items.reduce((sum, i) => sum + i.price, 0);
    const subtotal = await checkoutPage.amount(checkoutPage.subtotal);
    const tax = await checkoutPage.amount(checkoutPage.tax);
    const total = await checkoutPage.amount(checkoutPage.total);

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(tax).toBeCloseTo(subtotal * TAX_RATE, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  const missingFields = [
    { field: 'firstName', error: 'First Name is required' },
    { field: 'lastName', error: 'Last Name is required' },
    { field: 'postalCode', error: 'Postal Code is required' },
  ] as const;

  for (const { field, error } of missingFields) {
    test(`requires ${field}`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(PRODUCTS.backpack.id);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillCustomer({ ...CUSTOMER, [field]: '' });
      await expect(checkoutPage.error).toContainText(error);
    });
  }
});
