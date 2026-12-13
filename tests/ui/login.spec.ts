import { test, expect } from '@fixtures/test';
import { USERS, PASSWORD } from '@data/users';

// Login tests need a clean, logged-out browser.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  const negativeCases = [
    { name: 'locked out user', user: USERS.lockedOut, pass: PASSWORD, error: 'Sorry, this user has been locked out.' },
    { name: 'wrong password', user: USERS.standard, pass: 'wrong_password', error: 'Username and password do not match' },
    { name: 'empty username', user: '', pass: PASSWORD, error: 'Username is required' },
    { name: 'empty password', user: USERS.standard, pass: '', error: 'Password is required' },
  ];

  for (const { name, user, pass, error } of negativeCases) {
    test(`shows an error for ${name}`, async ({ loginPage, page }) => {
      await loginPage.login(user, pass);
      await expect(loginPage.error).toContainText(error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('protected pages redirect to login when logged out', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });
});
