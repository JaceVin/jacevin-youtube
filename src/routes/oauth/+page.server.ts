import type { PageServerLoad } from './$types'
import { redirect } from '@sveltejs/kit'
import oauth2Client from '$lib/oauth2Client'

export const load = (async () => {
}) satisfies PageServerLoad

// Redirects to Google's OAuth page to begin authentication.
const redirectToOAuth = (state: string): void => {
    const scopes = [
        'https://www.googleapis.com/auth/youtube'
    ]
    // Generate a url that asks permissions for the Drive activity scope
    const authorizationUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',  // 'online' (default) or 'offline' (gets refresh_token)
        scope: scopes,  // Pass in the scopes array defined above.  Alternatively, if only one scope is needed, you can pass a scope URL as a string
        include_granted_scopes: true,  // Enable incremental authorization. Recommended as a best practice.
        state  // Include the state parameter to reduce the risk of CSRF attacks.
    })
    redirect(302, authorizationUrl)  // Use the generated URL to request access from Google's OAuth 2.0 server.
}