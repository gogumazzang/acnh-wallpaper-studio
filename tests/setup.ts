import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// 저장된 주민대표가 다음 테스트로 넘어가지 않게
afterEach(() => localStorage.clear());
