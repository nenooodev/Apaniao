import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('mongoose', () => {
  const connection = {
    readyState: 1,
    db: {
      command: vi.fn().mockResolvedValue({ ok: 1 })
    }
  };
  const Schema = vi.fn().mockImplementation(function() {
    this.pre = vi.fn();
    this.methods = {};
  });
  Schema.Types = { ObjectId: String };
  return {
    default: { connection, Schema, model: vi.fn() },
    connection
  };
});

import app from '../src/app.js';
import mongoose from 'mongoose';

beforeEach(() => {
  vi.clearAllMocks();
  mongoose.connection.readyState = 1;
  mongoose.connection.db.command.mockResolvedValue({ ok: 1 });
});

describe('GET /api/health', () => {
  it('responde 200 con db up cuando MongoDB responde al ping', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('responde 503 con db down cuando MongoDB no está conectado', async () => {
    mongoose.connection.readyState = 0;

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'degraded', db: 'down' });
  });

  it('responde 503 con db down cuando el ping a MongoDB falla', async () => {
    mongoose.connection.readyState = 1;
    mongoose.connection.db.command.mockRejectedValue(new Error('ping failed'));

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'degraded', db: 'down' });
  });
});
