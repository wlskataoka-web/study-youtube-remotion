import {runYoutubeUpload} from './youtube-upload-core.mjs';

runYoutubeUpload({dryRun: false}).catch((error) => {
  console.error(error);
  process.exit(1);
});

