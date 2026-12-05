export const COMMUNITY_PRIVACY_PATH = '/community/privacy';
export const PUBLIC_PROJECT_CONTACT = 'https://www.instagram.com/unidentate7';

export const LEGAL_PAGES = {
  '/privacy': {
    title: 'Privacy Policy',
    description: 'How C Basecamp handles account, Google sign-in, profile, and community data.',
    intro: 'C Basecamp is a learning site for the C programming language. You can browse its public lessons without an account. This policy explains what information the site uses when you sign in or use Community.',
    sections: [
      ['Accounts and Google sign-in', [
        'Supabase Auth handles account information, which may include your email address, sign-in provider, account identifier, and account creation and sign-in information. C Basecamp uses this information to sign you in, maintain your session, and connect your account to your profile and Community activity.',
        'If you choose Continue with Google, Google authenticates you and Supabase handles the OAuth sign-in. Your Google email, account identifier, and basic profile information returned at sign-in may be used to identify your account. C Basecamp does not receive your Google password or request access to your Gmail or Drive. Your sign-in email and authentication identifiers are not displayed on your public profile.',
      ]],
      ['Profiles, followers, and requests', [
        'Your chosen display name, username, avatar color, and role badge can be visible in your public profile and Community areas. Your username can be used to find or link to your profile. Follower and following counts and lists can be visible through profiles; only accepted follows count. Pending requests are not part of those public lists.',
        'Use Account to edit supported profile fields. Follow settings let you choose whether learners can follow you directly or generally need your approval. You can accept or reject pending requests and unfollow accounts.',
      ]],
      ['Messages, privacy settings, and reports', [
        'Direct messages are intended to be accessible only to participants in the conversation through application and database access controls. They are not end-to-end encrypted. Community privacy settings let you limit who can start new conversations and manage supported blocks. Changing a setting does not erase messages already sent.',
        'If you report an account, the service can store the reporting and reported account identifiers, the reason, any details you choose to submit, and when the report was filed. This helps address misuse. A report does not automatically attach a copy of the conversation. Avoid entering passwords or unnecessary personal information in reports or messages.',
        'The site stores in-app notices for messages, follows, follow requests, and accepted requests so you can see and manage these events. It does not send browser push notifications.',
      ]],
      ['Service providers and browser storage', [
        'Netlify hosts and serves the website. Supabase provides authentication, the database, and backend infrastructure. Google is the identity provider only when you choose Google sign-in. These providers process information as needed to provide their respective services. Google account data received at sign-in is used for authentication and account operation, not advertising.',
        'Your browser may store sign-in and session information and local preferences. If you install the web app, its offline cache is limited to public site files and a generic offline page; the service worker does not store private Supabase responses, messages, or notifications in that cache.',
      ]],
      ['Retention and security', [
        'Accounts, relationships, messages, and reports can remain in the database while needed to operate the service or address misuse. Some older notices may be cleaned up. Blocking, unfollowing, or uninstalling the app does not by itself delete your account or message history.',
        'The service uses access controls to limit private activity to authorized users. No online service can guarantee absolute security. Use a unique password when you sign in with email and keep control of the devices where you are signed in.',
      ]],
      ['Children and changes to this policy', [
        'C Basecamp is a general educational site. Younger learners should ask a parent or guardian for guidance before creating an account or sharing personal information. A parent or guardian can use the contact below with a privacy concern.',
        'This policy may change as the site changes. The current text will be posted on this page.',
      ]],
    ],
    contact: 'For privacy questions or requests about your account information, contact the project through its public creator link. Do not send passwords or private message contents through this channel.',
    related: [{ href: COMMUNITY_PRIVACY_PATH, label: 'Community privacy settings' }, { href: '/terms', label: 'Terms of Service' }],
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'The terms for using C Basecamp lessons, accounts, and Community.',
    intro: 'These terms apply when you use C Basecamp. By continuing to use the site, you agree to the terms below. If you do not agree, please stop using the service.',
    sections: [
      ['Learning content', [
        'C Basecamp is an educational reference for C programming. Lessons, programs, and sample outputs may contain errors, and examples can behave differently on different platforms. Test code in a suitable environment before relying on it. The site does not promise grades, certification, accuracy, or a particular learning outcome.',
      ]],
      ['Accounts and submitted content', [
        'Keep your credentials secure and use only accounts you are authorized to access. You are responsible for the material you submit, including your profile, direct messages, and report details. Only submit content you have the right to share.',
        'You retain any rights you have in your content. You allow C Basecamp to store, process, and show it as needed to operate the features you use, such as delivering a message to its intended recipients or showing your chosen public profile.',
      ]],
      ['Community conduct', [
        'Use Community respectfully. Do not harass, threaten, impersonate, or spam others, share someone’s private information without permission, or use messaging or follow requests to pressure people or evade their privacy settings.',
        'Do not attempt unauthorized access to accounts or private data, bypass access controls, distribute malicious content, or interfere with the site. Use the in-app reporting controls in good faith. Do not file deceptive or retaliatory reports.',
      ]],
      ['Reporting and account restrictions', [
        'Reports can help identify abuse. The service may review reports and restrict or suspend accounts for abuse, security concerns, or breaches of these terms. A report does not guarantee an investigation, disciplinary action, or a response within a set time.',
      ]],
      ['Availability, responsibility, and changes', [
        'Features can change, be interrupted, or be discontinued. The site is provided as available. To the extent allowed by applicable law, C Basecamp is not responsible for losses caused by outages or reliance on educational examples. These terms do not limit rights that applicable law does not allow to be waived.',
        'The current terms will be posted on this page. Review them when the terms or the service change.',
      ]],
    ],
    contact: 'For questions about these terms, use the project’s existing public creator link.',
    related: [{ href: '/privacy', label: 'Privacy Policy' }],
  },
};
