# The website's Google script

`Code.gs` receives two kinds of messages from this website:

- **Plans** from the plan builder on Education Plans. It logs them to the "Leads" tab and emails Garrett and the family.
- **Messages** from the contact form on the homepage. It logs them to the "Contact" tab and emails Garrett.

This is a copy of Hannah's plan builder script. The live Squarespace site keeps using Hannah's original, so nothing here affects it.

## One-time setup (about 10 minutes)

Do this signed in to Garrett's Google account, because the emails come from whoever sets it up.

1. Open the Google spreadsheet where the current plan builder saves responses. Confirm the **Leads** tab contains the expected plan columns. Copy the spreadsheet ID, the part of its address between `/spreadsheets/d/` and `/edit`.
2. In the [Apps Script dashboard](https://script.google.com/home), create a **New project** for the rebuilt website. Paste this folder's `Code.gs` into the new project's code editor and save. The current plan builder can keep using its existing deployment.
3. In the new project's **Project Settings**, add the script property `RESPONSE_SPREADSHEET_ID` and enter the ID from step 1. The account deploying the web app needs edit access to that spreadsheet.
4. In the function menu at the top, pick **setup** and click **Run**. Approve the permissions it asks for.
5. Click **Deploy > New deployment**. Choose the type **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Click **Deploy**.
6. Copy the **Web app URL**. It ends in `/exec`.
7. Use that URL for `google_script_url` in `_config.yml` (homepage) and `settings.endpoint` in `assets/plan-builder/plans.json` (rebuilt plan builder). Both settings can be tested in a local build before publishing.
8. To verify delivery, send one labeled test inquiry and one test plan using a test email address you control. Confirm the inquiry appears in **Contact**, the plan appears in **Leads**, and the expected emails arrive. The **Contact** tab is created on its first submission. The web app's status page only confirms that the deployment responds.

Each form runs in preview mode while its URL is empty.

## Changing the script later

Edit it in the Apps Script editor, then click **Deploy > Manage deployments**, edit the existing deployment, choose **New version**, and click **Deploy**. The URL stays the same. Copy your changes back into `Code.gs` here so the two match.
