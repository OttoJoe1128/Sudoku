import { Config } from '@remotion/cli/config';

Config.setConcurrency(1);
Config.setTimeoutInMilliseconds(90000);
Config.setChromiumOpenGlRenderer('swangle');
Config.setChromiumMultiProcessOnLinux(false);
Config.setChromiumFlags({
  'no-sandbox': true,
  'disable-setuid-sandbox': true,
  'disable-dev-shm-usage': true,
  'disable-gpu': true,
});
