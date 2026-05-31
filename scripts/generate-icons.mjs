import { favicons } from 'favicons';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const src = 'public/icon.png';
const dest = 'public';

const config = {
  path: '/',
  appName: 'Progress Tracker',
  appShortName: 'Progress',
  appDescription: 'Track your progress',
  background: '#0f172a',
  theme_color: '#0f172a',
  display: 'standalone',
  icons: {
    android: true,
    appleIcon: true,
    appleStartup: false,
    favicons: true,
    windows: false,
    yandex: false,
  },
};

const response = await favicons(src, config);

for (const image of response.images) {
  writeFileSync(join(dest, image.name), image.contents);
  console.log(`Written: ${image.name}`);
}

for (const file of response.files) {
  writeFileSync(join(dest, file.name), file.contents);
  console.log(`Written: ${file.name}`);
}

console.log('\nHTML tags to add to <head>:');
for (const html of response.html) {
  console.log(html);
}
