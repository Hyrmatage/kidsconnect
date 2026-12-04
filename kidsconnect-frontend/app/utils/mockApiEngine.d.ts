export interface MockStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function createMockApiHandler(options?: {
  baseUrl?: string
  storage?: MockStorage | null
}): (method: string, pathWithQuery: string, body?: any) => { status: number; body: any }