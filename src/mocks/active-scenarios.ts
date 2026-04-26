/**
 * Active scenario selection for MSW handlers.
 * This file is written by msw-lens — do not edit manually.
 * Keys are "METHOD endpoint", values are scenario names defined in the handler.
 */
const activeScenarios: Record<string, string> = {
  'GET /api/shows': 'typical',
  'POST /api/shows': 'success',
  'PATCH /api/episodes/:id': 'slow',
};

export default activeScenarios;
