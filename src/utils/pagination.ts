const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

export function applyDefaults(params: {
  page?: number | string;
  limit?: number | string;
}) {
  const rawPage = Number(params.page) || 1;
  const page = Math.max(1, rawPage);
  const rawLimit =
    params.limit !== undefined ? Number(params.limit) : DEFAULT_LIMIT;
  const limit = Math.max(
    1,
    Math.min(Number.isFinite(rawLimit) ? rawLimit : DEFAULT_LIMIT, MAX_LIMIT),
  );

  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}
