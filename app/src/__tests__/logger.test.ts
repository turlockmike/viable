import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createLogger } from '../logger';
import type { Logger, LogLevel } from '../logger';

describe('createLogger', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('should return an object with info, warn, error, debug methods', () => {
    const logger = createLogger('test');
    expect(logger).toHaveProperty('info');
    expect(logger).toHaveProperty('warn');
    expect(logger).toHaveProperty('error');
    expect(logger).toHaveProperty('debug');
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.debug).toBe('function');
  });

  it('should suppress debug messages with default log level (info)', () => {
    const logger = createLogger('test');
    logger.debug('debug message');
    logger.info('info message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).not.toHaveBeenCalledWith(expect.stringContaining('debug message'));
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('info message'));
  });

  it('should enable debug messages when level is set to debug', () => {
    const logger = createLogger('test', 'debug');
    logger.debug('debug message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('debug message'));
  });

  it('should filter messages below the threshold (info level)', () => {
    const logger = createLogger('test', 'info');
    logger.debug('should not appear');
    logger.info('should appear');
    logger.warn('should appear');
    logger.error('should appear');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1); // only info
    expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it('should filter messages below the threshold (warn level)', () => {
    const logger = createLogger('test', 'warn');
    logger.debug('should not appear');
    logger.info('should not appear');
    logger.warn('should appear');
    logger.error('should appear');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it('should filter messages below the threshold (error level)', () => {
    const logger = createLogger('test', 'error');
    logger.debug('should not appear');
    logger.info('should not appear');
    logger.warn('should not appear');
    logger.error('should appear');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(0);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it('should include timestamp, level, name, and message in output format', () => {
    const logger = createLogger('myapp');
    logger.info('test message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    const output = consoleLogSpy.mock.calls[0][0];

    // Check format: [TIMESTAMP] [LEVEL] [name] message
    expect(output).toMatch(/^\[\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\] \[INFO\] \[myapp\] test message$/);
  });

  it('should include JSON-serialized data when provided', () => {
    const logger = createLogger('myapp');
    const testData = { userId: 123, action: 'login' };
    logger.info('user action', testData);

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    const output = consoleLogSpy.mock.calls[0][0];

    expect(output).toContain('user action');
    expect(output).toContain('{"userId":123,"action":"login"}');
  });

  it('should omit data portion when data is not provided', () => {
    const logger = createLogger('myapp');
    logger.info('simple message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    const output = consoleLogSpy.mock.calls[0][0];

    // Should not have trailing space or curly braces
    expect(output).toMatch(/simple message$/);
    expect(output).not.toContain('undefined');
    expect(output).not.toContain('null');
  });

  it('should use console.log for debug method', () => {
    const logger = createLogger('test', 'debug');
    logger.debug('debug message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(0);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(0);
  });

  it('should use console.log for info method', () => {
    const logger = createLogger('test', 'info');
    logger.info('info message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(0);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(0);
  });

  it('should use console.warn for warn method', () => {
    const logger = createLogger('test', 'warn');
    logger.warn('warn message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(0);
  });

  it('should use console.error for error method', () => {
    const logger = createLogger('test', 'error');
    logger.error('error message');

    expect(consoleLogSpy).toHaveBeenCalledTimes(0);
    expect(consoleWarnSpy).toHaveBeenCalledTimes(0);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it('should include logger name in output correctly', () => {
    const logger = createLogger('database-service');
    logger.info('connection established');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    const output = consoleLogSpy.mock.calls[0][0];

    expect(output).toContain('[database-service]');
  });

  it('should format all log levels correctly', () => {
    const logger = createLogger('test', 'debug');

    logger.debug('debug msg');
    logger.info('info msg');
    logger.warn('warn msg');
    logger.error('error msg');

    expect(consoleLogSpy.mock.calls[0][0]).toContain('[DEBUG]');
    expect(consoleLogSpy.mock.calls[1][0]).toContain('[INFO]');
    expect(consoleWarnSpy.mock.calls[0][0]).toContain('[WARN]');
    expect(consoleErrorSpy.mock.calls[0][0]).toContain('[ERROR]');
  });

  it('should handle complex data objects', () => {
    const logger = createLogger('test');
    const complexData = {
      nested: { value: 42 },
      array: [1, 2, 3],
      string: 'test',
      null: null,
      boolean: true,
    };

    logger.info('complex data', complexData);

    const output = consoleLogSpy.mock.calls[0][0];
    expect(output).toContain(JSON.stringify(complexData));
  });

  it('should create independent logger instances', () => {
    const logger1 = createLogger('service1', 'debug');
    const logger2 = createLogger('service2', 'error');

    logger1.debug('from service1');
    logger2.debug('from service2');

    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy.mock.calls[0][0]).toContain('[service1]');
  });
});
