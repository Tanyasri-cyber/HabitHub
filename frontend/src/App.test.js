import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ detail: 'Please log in' }),
  });
});

test('renders signup and login options', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: /create your account/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /sign in/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
});
