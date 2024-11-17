// The following object is needed to use tokens from the database.

import { google } from 'googleapis'

/**
 * To use OAuth2 authentication, we need access to a CLIENT_ID, CLIENT_SECRET, AND REDIRECT_URI
 * from the client_secret.json file. To get these credentials for your application, visit
 * https://console.cloud.google.com/apis/credentials.
 */
import { CLIENT_ID, CLIENT_SECRET, REDIRECT_URL } from '$env/static/private'

const oauth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URL
)

export default oauth2Client