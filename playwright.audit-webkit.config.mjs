import {defineConfig} from '@playwright/test';
import base from './playwright.config.mjs';
// Supplemental evidence only. Mandatory Chromium configuration stays unchanged.
export default defineConfig({
 ...base,
 testMatch:/lab-(?:candidate(?:-dom)?|public-security-(?:audit|probes|navigation))\.spec\.mjs$/,
 projects:[{name:'webkit-audit',use:{browserName:'webkit'}}]
});
