import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { USERS, PASSWORD } from '@data/users';
import { AUTH_FILE } from '../playwright.config';

setup('authenticate as standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(USERS.standard, PASSWORD);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: AUTH_FILE });
});
