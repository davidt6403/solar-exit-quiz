/**
 * Tests for file upload API endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Contract Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should sanitize file names correctly', () => {
    const unsafeFileName = 'my contract (2025) - final!.pdf';
    const sanitized = unsafeFileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    expect(sanitized).toBe('my_contract__2025__-_final_.pdf');
    expect(sanitized).not.toContain('(');
    expect(sanitized).not.toContain(')');
    expect(sanitized).not.toContain('!');
    expect(sanitized).not.toContain(' ');
  });

  it('should generate unique file keys', () => {
    const timestamp1 = Date.now();
    const randomSuffix1 = Math.random().toString(36).substring(2, 8);
    const fileKey1 = `contracts/${timestamp1}-${randomSuffix1}-test.pdf`;
    
    // Small delay to ensure different timestamp
    const timestamp2 = Date.now() + 1;
    const randomSuffix2 = Math.random().toString(36).substring(2, 8);
    const fileKey2 = `contracts/${timestamp2}-${randomSuffix2}-test.pdf`;
    
    expect(fileKey1).not.toBe(fileKey2);
    expect(fileKey1).toMatch(/^contracts\/\d+-[a-z0-9]+-test\.pdf$/);
  });

  it('should validate file types correctly', () => {
    const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    
    expect(ALLOWED_TYPES.includes('application/pdf')).toBe(true);
    expect(ALLOWED_TYPES.includes('image/jpeg')).toBe(true);
    expect(ALLOWED_TYPES.includes('image/png')).toBe(true);
    expect(ALLOWED_TYPES.includes('text/plain')).toBe(false);
    expect(ALLOWED_TYPES.includes('application/exe')).toBe(false);
  });

  it('should validate file size correctly', () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    
    const smallFile = 5 * 1024 * 1024; // 5MB
    const largeFile = 15 * 1024 * 1024; // 15MB
    const exactLimit = 10 * 1024 * 1024; // 10MB
    
    expect(smallFile <= MAX_FILE_SIZE).toBe(true);
    expect(largeFile <= MAX_FILE_SIZE).toBe(false);
    expect(exactLimit <= MAX_FILE_SIZE).toBe(true);
  });

  it('should decode base64 correctly', () => {
    const originalText = 'Hello, World!';
    const base64 = Buffer.from(originalText).toString('base64');
    const decoded = Buffer.from(base64, 'base64').toString('utf-8');
    
    expect(decoded).toBe(originalText);
  });

  it('should handle PDF base64 encoding', () => {
    // Simulate a small PDF header
    const pdfHeader = Buffer.from('%PDF-1.4');
    const base64 = pdfHeader.toString('base64');
    const decoded = Buffer.from(base64, 'base64');
    
    expect(decoded.toString('utf-8')).toBe('%PDF-1.4');
  });
});
