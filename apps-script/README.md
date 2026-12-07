# The website's Google script

`Code.gs` receives two kinds of messages from this website:

- **Plans** from the plan builder on Education Plans. It logs them to the "Leads" tab and emails Garrett and the family.
- **Messages** from the contact form on the homepage. It logs them to the "Contact" tab and emails Garrett.

This is a copy of Hannah's plan builder script. The live Squarespace site keeps using Hannah's original, so nothing here affects it.

## One-time setup (about 10 minutes)

Do this signed in to Garrett's Google account, because the emails come from whoever sets it up.

1. In Google Drive, create a new Google Sheet called **RadAcad Website Leads (new site)**.
2. In the Sheet, open **Extensions > Apps Script**.
3. Delete what's there, paste in all of `Code.gs` from this folder, and click **Save**.
4. In the function menu at the top, pick **setup** and click **Run**. Approve the permissions it asks for.
5. Click **Deploy > New deployment**. Choose the type **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Click **Deploy**.
6. Copy the **Web app URL**. It ends in `/exec`.
7. Paste that URL in two places in this repository:
   - `_config.yml`, on the `google_script_url:` line
   - `assets/plan-builder/plans.json`, on the `"endpoint":` line
8. Push the change. To test, open the URL from step 6 in a browser. It should say `{"ok":true...}`.

Until step 7 is done, both forms run in preview mode and send nothing.

## Changing the script later

Edit it in the Apps Script editor, then click **Deploy > Manage deployments**, edit the existing deployment, choose **New version**, and click **Deploy**. The URL stays the same. Copy your changes back into `Code.gs` here so the two match.
