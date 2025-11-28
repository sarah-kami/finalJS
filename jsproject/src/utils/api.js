const API_BASE_URL = "http://localhost:3000";

export { API_BASE_URL };

export async function apiRequest({
  endpoint,
  method = "GET",
  token,
  body,
  headers = {},
}) {
  const requestHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: requestHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      (data && data.message) || "Request failed. Please try again.",
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
