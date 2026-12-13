import { type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  abstract readonly path: string;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(protected readonly page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async goto() {
    await this.page.goto(this.path);
  }

  async openCart() {
    await this.cartLink.click();
  }
}
