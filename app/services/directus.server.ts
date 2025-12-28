// Helper fetch khusus Directus agar seluruh permintaan hanya lewat server Remix.
const DIRECTUS_URL =
  process.env.DIRECTUS_URL?.replace(/\/+$/, "") ?? "http://localhost:8055";

type DirectusRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  token?: string;
  body?: unknown;
  headers?: HeadersInit;
  skipDefaultHeaders?: boolean;
};

type DirectusItemResponse<T> = {
  data: T;
};

type DirectusListResponse<T> = {
  data: T[];
};

export type DirectusUser = {
  id: string;
  email: string;
  role?: {
    id?: string;
    name?: string;
    slug?: string;
  };
};

export type DirectusPost = {
  id: string;
  title: string;
  content?: string;
  status: "draft" | "in_review" | "published";
  user_created?: string;
};

async function handleError(response: Response) {
  let message = "Gagal memproses permintaan ke Directus.";

  try {
    const errorBody = await response.json();
    if (Array.isArray(errorBody?.errors) && errorBody.errors.length > 0) {
      message = errorBody.errors[0].message ?? message;
    }
  } catch (_) {
    // Biarkan pesan default
  }

  throw Response.json({ message }, { status: response.status });
}

export async function directusRequest<T>(
  path: string,
  options: DirectusRequestOptions = {},
): Promise<T> {
  const url = new URL(path, DIRECTUS_URL);
  const headers = new Headers(
    options.skipDefaultHeaders
      ? options.headers
      : {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
  );

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body:
      options.body && headers.get("Content-Type") === "application/json"
        ? JSON.stringify(options.body)
        : (options.body as BodyInit),
    cache: "no-store",
  });

  if (!response.ok) {
    await handleError(response);
  }

  const data = (await response.json()) as T;
  return data;
}

export async function loginToDirectus(email: string, password: string) {
  const response = await directusRequest<DirectusItemResponse<{
    access_token: string;
  }>>("/auth/login", {
    method: "POST",
    body: { email, password },
    skipDefaultHeaders: false,
  });

  return response.data.access_token;
}

export async function fetchDirectusUser(token: string) {
  const response = await directusRequest<DirectusItemResponse<DirectusUser>>(
    "/users/me?fields=id,email,role.id,role.name,role.slug",
    { token },
  );

  return response.data;
}

export async function fetchPosts(token: string) {
  const response = await directusRequest<
    DirectusListResponse<DirectusPost>
  >("/items/posts?fields=id,title,status,user_created&sort=-date_created", {
    token,
  });

  return response.data;
}

export async function fetchPostById(token: string, id: string) {
  const response = await directusRequest<DirectusItemResponse<DirectusPost>>(
    `/items/posts/${id}?fields=id,title,content,status,user_created`,
    { token },
  );

  return response.data;
}

export async function createPost(
  token: string,
  payload: Pick<DirectusPost, "title" | "content" | "status">,
) {
  const response = await directusRequest<DirectusItemResponse<DirectusPost>>(
    "/items/posts",
    {
      method: "POST",
      token,
      body: payload,
    },
  );

  return response.data;
}

export async function updatePost(
  token: string,
  id: string,
  payload: Partial<Pick<DirectusPost, "title" | "content" | "status">>,
) {
  const response = await directusRequest<DirectusItemResponse<DirectusPost>>(
    `/items/posts/${id}`,
    {
      method: "PATCH",
      token,
      body: payload,
    },
  );

  return response.data;
}
