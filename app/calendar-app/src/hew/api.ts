export class HewRequestError extends Error {
  constructor(readonly status: number) { super('HEW request failed'); }
}

export async function hewRequest<T>(path: string, data: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/hew/' + path, {
    method: 'POST', cache: 'no-store', signal,
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) throw new HewRequestError(response.status);
  return await response.json() as T;
}
