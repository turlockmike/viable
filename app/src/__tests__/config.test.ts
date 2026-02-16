import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getConfig } from '../config';
import type { AppConfig } from '../config';

describe('getConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.APP_NAME;
    delete process.env.APP_PORT;
    delete process.env.VSM_TASKS_DIR;
    delete process.env.VSM_INBOX_DIR;
    delete process.env.LOG_LEVEL;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return correct defaults when no env vars are set', () => {
    const config = getConfig();
    expect(config.appName).toBe('Viable Dashboard');
    expect(config.appPort).toBe(3000);
    expect(config.vsmTasksDir).toBe('../vsm/tasks');
    expect(config.vsmInboxDir).toBe('../vsm/inbox');
    expect(config.logLevel).toBe('info');
  });

  it('should read values from environment variables when set', () => {
    process.env.APP_NAME = 'My App';
    process.env.APP_PORT = '8080';
    process.env.VSM_TASKS_DIR = '/custom/tasks';
    process.env.VSM_INBOX_DIR = '/custom/inbox';
    process.env.LOG_LEVEL = 'debug';

    const config = getConfig();
    expect(config.appName).toBe('My App');
    expect(config.appPort).toBe(8080);
    expect(config.vsmTasksDir).toBe('/custom/tasks');
    expect(config.vsmInboxDir).toBe('/custom/inbox');
    expect(config.logLevel).toBe('debug');
  });

  it('should validate that APP_PORT is a valid number', () => {
    process.env.APP_PORT = '4000';
    const config = getConfig();
    expect(config.appPort).toBe(4000);
  });

  it('should throw an error when APP_PORT is not a valid number', () => {
    process.env.APP_PORT = 'abc';
    expect(() => getConfig()).toThrow('APP_PORT must be a valid number, got: "abc"');
  });

  it('should throw an error for other non-numeric APP_PORT values', () => {
    process.env.APP_PORT = 'not-a-number';
    expect(() => getConfig()).toThrow('APP_PORT must be a valid number');
  });

  it('should use default port when APP_PORT is empty string', () => {
    process.env.APP_PORT = '';
    const config = getConfig();
    expect(config.appPort).toBe(3000);
  });

  it('should accept port 0', () => {
    process.env.APP_PORT = '0';
    const config = getConfig();
    expect(config.appPort).toBe(0);
  });

  it('should accept negative port numbers', () => {
    process.env.APP_PORT = '-1';
    const config = getConfig();
    expect(config.appPort).toBe(-1);
  });

  it('should accept non-integer port numbers', () => {
    process.env.APP_PORT = '3000.5';
    const config = getConfig();
    expect(config.appPort).toBe(3000.5);
  });

  it('should have the correct AppConfig type shape', () => {
    const config: AppConfig = getConfig();
    expect(typeof config.appName).toBe('string');
    expect(typeof config.appPort).toBe('number');
    expect(typeof config.vsmTasksDir).toBe('string');
    expect(typeof config.vsmInboxDir).toBe('string');
    expect(typeof config.logLevel).toBe('string');
  });
});
