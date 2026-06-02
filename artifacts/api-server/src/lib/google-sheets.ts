import { google, sheets_v4 } from "googleapis";

/**
 * Returns a Google Sheets API client authenticated with the Replit connector token.
 *
 * IMPORTANT: Never cache the returned client — the OAuth token expires.
 * Always call this function fresh on each request.
 *
 * This function is a placeholder. After the Google Sheets OAuth integration
 * is connected via Replit, this file will be replaced with the connector snippet.
 */
export async function getUncachableGoogleSheetsClient(): Promise<sheets_v4.Sheets> {
  const hostname = process.env["REPLIT_CONNECTORS_HOSTNAME"];
  const replIdentity = process.env["REPL_IDENTITY"];
  const renewal = process.env["WEB_REPL_RENEWAL"];

  if (!hostname || !replIdentity) {
    throw Object.assign(
      new Error(
        "NOT_CONNECTED: Google Sheets integration is not set up. " +
          "Please connect your Google account via the Replit integrations panel.",
      ),
      { code: "NOT_CONNECTED" },
    );
  }

  const tokenRes = await fetch(
    `https://${hostname}/api/v2/connection/google-sheet/token`,
    {
      headers: {
        "X-Replit-Identity": replIdentity,
        ...(renewal ? { "X-Replit-Identity-Renewal": renewal } : {}),
      },
    },
  );

  if (!tokenRes.ok) {
    throw Object.assign(
      new Error("NOT_CONNECTED: Failed to retrieve Google OAuth token from Replit connector."),
      { code: "NOT_CONNECTED" },
    );
  }

  const { access_token } = (await tokenRes.json()) as { access_token: string };

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token });
  return google.sheets({ version: "v4", auth });
}
