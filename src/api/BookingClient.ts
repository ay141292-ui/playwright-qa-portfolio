import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type Booking } from './schemas';

/** Thin typed wrapper over the Restful Booker API, so specs read like test steps. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async createToken(username = 'admin', password = 'password123'): Promise<string> {
    const res = await this.request.post('/auth', { data: { username, password } });
    const body = await res.json();
    return body.token;
  }

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking, headers: { Accept: 'application/json' } });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers: { Accept: 'application/json' } });
  }

  list(params: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params });
  }

  update(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.headers(token) });
  }

  patch(id: number, fields: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: fields, headers: this.headers(token) });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.headers(token) });
  }

  private headers(token?: string): Record<string, string> {
    return { Accept: 'application/json', ...(token ? { Cookie: `token=${token}` } : {}) };
  }
}
