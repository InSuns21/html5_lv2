import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser',timeout:30000,workers:2,
 use:{baseURL:'http://127.0.0.1:4173/',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'chromium-candidate',testMatch:/lab-(?:0[2-9]|1[0-5]|19|2[01256])\.spec\.mjs$/,use:{browserName:'chromium',baseURL:'http://127.0.0.1:4175/html5_lv2/'}}],
 webServer:[{command:'npm run preview',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:30000},{command:'npm run preview:public',url:'http://127.0.0.1:4174/html5_lv2/',reuseExistingServer:!process.env.CI,timeout:30000},{command:'npm run preview:lab-candidate',url:'http://127.0.0.1:4175/html5_lv2/',reuseExistingServer:!process.env.CI,timeout:60000}]
});
