import { test, expect } from '@playwright/test';
import { BookingClient } from '@api/BookingClient';
import { BookingSchema, CreatedBookingSchema } from '@api/schemas';
import { newBooking } from '@data/bookings';

test.describe('Booking API', () => {
  let api: BookingClient;
  let token: string;

  test.beforeEach(async ({ request }) => {
    api = new BookingClient(request);
    token = await api.createToken();
  });

  test('creates a booking that matches the schema @smoke', async () => {
    const booking = newBooking();
    const res = await api.create(booking);

    expect(res.status()).toBe(200);
    const body = CreatedBookingSchema.parse(await res.json());
    expect(body.booking).toEqual(booking);
  });

  test('full CRUD lifecycle: create -> read -> update -> patch -> delete', async () => {
    const created = CreatedBookingSchema.parse(await (await api.create(newBooking())).json());
    const id = created.bookingid;

    await test.step('read', async () => {
      const res = await api.get(id);
      expect(res.status()).toBe(200);
      expect(BookingSchema.parse(await res.json())).toEqual(created.booking);
    });

    await test.step('full update (PUT)', async () => {
      const updated = newBooking({ totalprice: 999, depositpaid: false });
      const res = await api.update(id, updated, token);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual(updated);
    });

    await test.step('partial update (PATCH)', async () => {
      const res = await api.patch(id, { additionalneeds: 'Late checkout' }, token);
      expect(res.status()).toBe(200);
      expect((await res.json()).additionalneeds).toBe('Late checkout');
    });

    await test.step('delete, then confirm it is gone', async () => {
      expect((await api.delete(id, token)).status()).toBe(201);
      expect((await api.get(id)).status()).toBe(404);
    });
  });

  test('filters bookings by name', async () => {
    const booking = newBooking();
    const { bookingid } = CreatedBookingSchema.parse(await (await api.create(booking)).json());

    const res = await api.list({ firstname: booking.firstname, lastname: booking.lastname });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingid);
  });

  test.describe('authorization', () => {
    let id: number;

    test.beforeEach(async () => {
      id = CreatedBookingSchema.parse(await (await api.create(newBooking())).json()).bookingid;
    });

    test('rejects update without a token', async () => {
      expect((await api.update(id, newBooking())).status()).toBe(403);
    });

    test('rejects delete with an invalid token', async () => {
      expect((await api.delete(id, 'not-a-real-token')).status()).toBe(403);
      expect((await api.get(id)).status()).toBe(200);
    });

    test('auth endpoint does not issue a token for bad credentials', async ({ request }) => {
      const res = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
      expect(await res.json()).toEqual({ reason: 'Bad credentials' });
    });
  });

  test('returns 404 for a booking that does not exist', async () => {
    expect((await api.get(999_999_999)).status()).toBe(404);
  });
});
