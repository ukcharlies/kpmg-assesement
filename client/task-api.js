export async function requestTasks(path = "", options = {}) {
  const timeout = AbortSignal.timeout(10000);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;
  let response;
  try {
    response = await fetch(`/api/tasks${path}`, {
      ...options,
      headers: { "Content-Type": "application/json" },
      signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error("Cannot reach the API. Check that the server is running and try again.");
  }
  // DELETE succeeds without a JSON body.
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status}). Please try again.`);
    error.fields = data?.fields || {};
    throw error;
  }
  if (data === null) throw new Error("The API returned an invalid response.");
  return data;
}
