// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080' , // Assure-toi que c'est correct
  refreshUrl: '/auth/refresh-token',   // <-- ton back expose /auth/refresh-token
  enableRefresh: false,
};
