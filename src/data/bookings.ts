import { type Booking } from '@api/schemas';

/** Unique names per run, so parallel runs on the shared public API don't collide. */
export function newBooking(overrides: Partial<Booking> = {}): Booking {
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    firstname: `Test${suffix}`,
    lastname: 'Automation',
    totalprice: 250,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
