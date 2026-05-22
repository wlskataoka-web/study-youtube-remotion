import {runYoutubeUpload} from './youtube-upload-core.mjs';

runYoutubeUpload({dryRun: true}).catch((error) => {
  console.error(error);
  process.exit(1);
});

