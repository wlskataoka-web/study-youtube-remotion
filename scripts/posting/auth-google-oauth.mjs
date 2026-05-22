import crypto from 'node:crypto';
import http from 'node:http';
import {
  createOAuthAuthorizationUrl,
  exchangeOAuthCode,
  getOAuthCredentialsPath,
  getOAuthScopes,
  getOAuthTokenPath,
  readOAuthClient,
} from './posting-utils.mjs';

const listen = (server) =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address()));
  });

const getOAuthCallbackTimeoutMs = () => {
  const minutes = Number.parseInt(process.env.GOOGLE_OAUTH_CALLBACK_TIMEOUT_MINUTES ?? '15', 10);
  return (Number.isFinite(minutes) && minutes > 0 ? minutes : 15) * 60 * 1000;
};

const waitForOAuthCallback = async ({server, expectedState, redirectUri}) =>
  new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      server.close();
      reject(new Error('OAuth callback timed out.'));
    }, getOAuthCallbackTimeoutMs());

    server.on('request', async (request, response) => {
      try {
        const url = new URL(request.url ?? '/', redirectUri);
        if (url.pathname !== '/oauth2callback') {
          response.writeHead(404);
          response.end('Not found');
          return;
        }

        const state = url.searchParams.get('state');
        const code = url.searchParams.get('code');
        const error = url.searchParams.get('error');

        if (error) {
          throw new Error(`OAuth error: ${error}`);
        }
        if (!code || state !== expectedState) {
          throw new Error('Invalid OAuth callback.');
        }

        const token = await exchangeOAuthCode({code, redirectUri});
        response.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8'});
        response.end('Google OAuth authentication completed. You can close this browser tab.');
        clearTimeout(timeout);
        server.close();
        resolve(token);
      } catch (error) {
        response.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
        response.end(String(error));
        clearTimeout(timeout);
        server.close();
        reject(error);
      }
    });
  });

const main = async () => {
  const client = readOAuthClient();
  const server = http.createServer();
  const address = await listen(server);
  const redirectUri = `http://127.0.0.1:${address.port}/oauth2callback`;
  const state = crypto.randomBytes(18).toString('hex');
  const scopes = getOAuthScopes();
  const authUrl = createOAuthAuthorizationUrl({redirectUri, state, scopes});

  console.log(`Using OAuth credentials: ${getOAuthCredentialsPath()}`);
  console.log(`Token output: ${getOAuthTokenPath()}`);
  console.log(`Scopes: ${scopes.join(' ')}`);
  if (client.redirectUris.length > 0 && !client.redirectUris.includes(redirectUri)) {
    console.log('Using loopback redirect URI. For an "installed app" OAuth client this is expected.');
  }
  console.log('');
  console.log('Open this URL in your browser and approve access:');
  console.log(authUrl);
  console.log('');
  console.log('Waiting for OAuth callback...');

  await waitForOAuthCallback({server, expectedState: state, redirectUri});

  console.log('OAuth token saved.');
  console.log('No YouTube API upload was executed.');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
