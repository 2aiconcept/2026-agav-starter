// 1. Importer defineConfig (configuration typée, avec l'autocomplétion) et devices (réglages prêts à l'emploi pour chaque navigateur).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // 2. testDir : les tests E2E vivent dans e2e/, hors de src/ où Vitest cherche ses propres specs.
  testDir: './e2e',

  // 3. fullyParallel : tous les tests tournent en parallèle, ce qui oblige chaque test à être indépendant des autres.
  fullyParallel: true,

  // 4. forbidOnly : en CI, un test.only oublié fait échouer la suite, au lieu de faire tourner ce seul test en silence.
  forbidOnly: !!process.env['CI'],

  // 5. retries : 2 relances en CI pour obtenir une trace de l'échec, 0 en local pour repérer tout de suite un test instable.
  retries: process.env['CI'] ? 2 : 0,

  // 6. reporter : rapport HTML, ouvert ensuite avec npx playwright show-report.
  reporter: 'html',

  use: {
    // 7. baseURL : adresse de l'application, pour écrire page.goto('/login') sans répéter http://localhost:4200.
    baseURL: 'http://localhost:4200',

    // 8. trace : enregistrée seulement au premier retry, pour comprendre un échec sans ralentir les tests qui passent.
    trace: 'on-first-retry',
  },

  // 9. projects : un seul projet, chromium, avec les réglages « Desktop Chrome » ; firefox et webkit viendront avec la CI de nuit.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // 10. webServer : lance ng serve avant les tests et attend que l'application réponde ; en local, réutilise un ng serve déjà démarré.
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env['CI'],
  },
});
