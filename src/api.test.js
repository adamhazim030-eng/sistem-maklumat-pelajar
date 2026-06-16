import { expect, test } from 'vitest';
import { sahkanEmel } from './api.js';

// Kes Ujian 1: Jika e-mel kosong
test('Sistem menyekat e-mel kosong', () => {
    expect(sahkanEmel('')).toBe('E-mel tidak boleh dibiarkan kosong');
});

// Kes Ujian 2: Jika format e-mel salah
test('Sistem mengesan format e-mel salah', () => {
    expect(sahkanEmel('adam.com')).toBe('Format e-mel tidak sah');
});

// Kes Ujian 3: Jika e-mel dimasukkan dengan betul
test('Sistem menerima e-mel yang sah', () => {
    expect(sahkanEmel('eve.holt@reqres.in')).toBe(true);
});