const createFallback = (fallback) =>
  typeof fallback === "function" ? fallback() : fallback;

export const fetchWithFallback = async (
  url,
  options,
  fallback,
  label = "request"
) => {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      if (response.status !== 404) {
        console.warn(
          `warning from ${label}`,
          response.status,
          response.statusText || ""
        );
      }
      return createFallback(fallback);
    }

    const data = await response
      .json()
      .catch(() => createFallback(fallback));

    return data ?? createFallback(fallback);
  } catch (error) {
    console.warn(`warning from ${label}`, error?.message || error);
    return createFallback(fallback);
  }
};
