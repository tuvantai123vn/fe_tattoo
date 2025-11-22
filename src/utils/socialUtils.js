// Utility functions to get social media avatars and links

/**
 * Get Facebook profile picture from Facebook URL or Page ID
 * @param {string} facebookUrl - Facebook page URL or username
 * @param {string} pageId - Facebook Page ID (optional)
 * @returns {string} - Facebook profile picture URL
 */
export const getFacebookAvatar = (facebookUrl, pageId = '') => {
  if (!facebookUrl) return null
  
  // If pageId is provided, use it directly
  if (pageId) {
    // Try Graph API (works for public pages without token)
    return `https://graph.facebook.com/${pageId}/picture?type=large&width=200&height=200`
  }
  
  // Try to extract username or page ID from URL
  let username = ''
  
  // Extract from various Facebook URL formats
  if (facebookUrl.includes('facebook.com/')) {
    const match = facebookUrl.match(/facebook\.com\/([^/?]+)/)
    if (match) {
      username = match[1]
      // Remove query params if any
      username = username.split('?')[0].split('#')[0]
    }
  } else {
    username = facebookUrl
  }
  
  if (username) {
    // Try Graph API with username (works for public pages)
    // Format: https://graph.facebook.com/{username}/picture?type=large
    return `https://graph.facebook.com/${username}/picture?type=large&width=200&height=200`
  }
  
  return null
}

/**
 * Get Zalo avatar from phone number
 * Note: Zalo doesn't have public API for avatars, so we'll use a generated avatar
 * @param {string} zaloNumber - Zalo phone number
 * @returns {string} - Zalo avatar URL
 */
export const getZaloAvatar = (zaloNumber) => {
  if (!zaloNumber) return null
  
  // Zalo doesn't provide public API for avatars
  // Use UI Avatars to generate avatar with Zalo branding
  const cleanNumber = zaloNumber.replace(/[^0-9]/g, '')
  const lastDigits = cleanNumber.slice(-2) || 'ZL'
  return `https://ui-avatars.com/api/?name=Zalo${lastDigits}&background=0068ff&color=fff&size=128&bold=true`
}

/**
 * Get Facebook direct message link
 * @param {string} facebookUrl - Facebook page URL
 * @param {string} pageId - Facebook Page ID (optional)
 * @returns {string} - Facebook messenger link
 */
export const getFacebookMessengerLink = (facebookUrl, pageId = '') => {
  if (!facebookUrl) return null
  
  if (pageId) {
    return `https://m.me/${pageId}`
  }
  
  // Extract username from URL
  let username = ''
  if (facebookUrl.includes('facebook.com/')) {
    const match = facebookUrl.match(/facebook\.com\/([^/?]+)/)
    if (match) {
      username = match[1]
    }
  } else {
    username = facebookUrl
  }
  
  if (username) {
    return `https://m.me/${username}`
  }
  
  return facebookUrl
}

/**
 * Get Zalo direct message link
 * @param {string} zaloNumber - Zalo phone number
 * @returns {string} - Zalo chat link
 */
export const getZaloChatLink = (zaloNumber) => {
  if (!zaloNumber) return null
  
  const cleanNumber = zaloNumber.replace(/[^0-9]/g, '')
  return `https://zalo.me/${cleanNumber}`
}

