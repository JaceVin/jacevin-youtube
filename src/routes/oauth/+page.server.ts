import type { PageServerLoad } from './$types'
import type { Cookies } from '@sveltejs/kit'
import { redirect } from '@sveltejs/kit'
import oauth2Client from '$lib/oauth2Client'
import crypto from 'crypto'

export const load = (async ({ url, cookies }) => {
    const params = Object.fromEntries(url.searchParams.entries())

    if (notOAuthFlowStarted(params))
        startOAuthFlow(cookies)
    else if (params.error)
        handleOAuthError(params.error)
    else if (isValidOAuthRedirect(params.state, cookies.get('state')))
        handleSuccessfulOAuth(params.code, cookies)
}) satisfies PageServerLoad

// Helper function to check if OAuth flow hasn't been started.
const notOAuthFlowStarted = (params: Record<string, string>): boolean => {
    return Object.keys(params).length === 0
}

// Starts the OAuth flow: generates a random state and redirects to the OAuth URL.
const startOAuthFlow = (cookies: Cookies) => {
    const state = crypto.randomBytes(32).toString('hex')  // Generate a secure random state value.
    cookies.set('state', state, { path: '/' })
    redirectToOAuth(state)
}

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

// Handle errors from OAuth flow.
const handleOAuthError = (error: string): void => {
    switch (error) {
        case 'state_mismatch':
            console.error('OAuth Error: State mismatch during OAuth redirect.')
            break
        case 'state_missing':
            console.error('OAuth Error: State missing in OAuth redirect.')
            break
        default:
            console.error('An unexpected error occurred: ' + error)
            break
    }
}

// Validates if the state from the URL matches the one stored in the cookies.
const isValidOAuthRedirect = (OAuthState: string | undefined, sessionState: string | undefined) => {
    if (!OAuthState) {
        handleOAuthError('state_missing')
        return false
    }
    if (sessionState !== OAuthState) {
        handleOAuthError('state_mismatch')
        return false
    }
    return true
}

// Handles the successful OAuth redirect: fetches the tokens and logs them.
const handleSuccessfulOAuth = async (oauthCode: string, cookies: Cookies): Promise<void> => {
    cookies.delete('state', { path: '/' })
    try {
        const { tokens } = await oauth2Client.getToken(oauthCode)
        // oauth2Client.setCredentials(tokens)  // TODO: set credentials before calling the API.
        // const expiryDate = convertExpiryDateToDate(tokens.expiry_date as number)  // Assertion from type number | null | undefined
        console.log('OAuth Tokens:', tokens)
    } catch (error) {
        console.error('Error fetching OAuth tokens:', error)
    }
}

// NOTE: Using formatted expiry date.
const convertExpiryDateToDate = (expiryDate: number) => {
    if (isNaN(expiryDate)) return expiryDate
    const formattedExpiryDate = new Date(expiryDate)
    // console.log(formattedExpiryDate)
    // console.log(formattedExpiryDate.toLocaleString())
    return formattedExpiryDate
}