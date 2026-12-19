import { request } from './client';

export const loginUser = async (email, password) =>
  (await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })).json();

export const signupUser = async (name, email, password) =>
  (await request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })).json();
