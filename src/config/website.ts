export const config = {
  pathPrefix: '/', // Prefix for all links. If you deploy your site to example.com/portfolio your pathPrefix should be "/portfolio"

  siteTitle: 'Fantastix', // Navigation and Site Title
  siteTitleAlt: 'Fantastix', // Alternative Site title for SEO
  siteTitleShort: '/', // short_name for manifest
  siteUrl: 'https://www.fantastix.com', // Domain of your site. No trailing slash!
  siteLanguage: 'en', // Language Tag on <html> element
  siteLogo: './images/logo.png', // Used for SEO and manifest
  siteDescription: 'Playful & Colorful One-Page website with Parallax effect',

  siteFBAppID: '123456789', // Facebook App ID - Optional
  userTwitter: '@fantastix', // Twitter Username
  ogSiteName: 'Fantastix', // Facebook Site Name
  ogLanguage: 'en_US', // Facebook Language
};

export const theme = {
  fonts: {
    body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
    heading: '"Avenir Next", sans-serif',
    monospace: 'Menlo, monospace',
  },
  colors: {
    text: '#000',
    background: '#fff',
    primary: '#33e',
  },
};
