import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
};

export default function () {
  // Simplified checkout flow placeholder
  const add = http.post('http://localhost:3001/api/cart', JSON.stringify({ productId: 1, qty: 1 }), { headers: { 'Content-Type': 'application/json' } });
  check(add, { 'added': (r) => r.status === 200 });
  sleep(0.5);
}
