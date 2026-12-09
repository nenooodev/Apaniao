export async function consultarHealth() {
  try {
    const res = await fetch('/api/health');
    if (res.status === 200) return 'ok';
    if (res.status === 503) return 'degraded';
    return 'error';
  } catch {
    return 'error';
  }
}
