import axios from "axios";

// Common DKIM selectors used by email providers
const commonDkimSelectors = [
    // Generic
    "default",
    "mail",
    "email",
    "dkim",
    "selector",
    "selector1",
    "selector2",
    "s1",
    "s2",
    "k1",
    "k2",
    "key1",
    "key2",

    // Google
    "google",
    "google1",
    "google2",

    // Microsoft
    "selector1",
    "selector2",

    // Email providers
    "zoho",
    "zmail",
    "mandrill",
    "mailchimp",
    "sendgrid",
    "smtp",
    "amazonses",
    "ses",
    "protonmail",
    "fastmail",
    "postmark",
    "sparkpost",
    "mailgun",
    "hubspot",
    "hs1",
    "hs2",

    // Other common selectors
    "dkim1",
    "dkim2",
    "2024",
    "2025",
    "2026"
];

// Check whether a TXT record is a DKIM public key
const isValidDkimRecord = (record) => {
    if (record.type !== 16) return false;

    const data = record.data;

    // Extract DKIM tags
    const tags = Object.fromEntries(
        data.split(";")
            .map(part => {
                const index = part.indexOf("=");

                if (index === -1) return null;

                return [
                    part.slice(0, index).trim().toLowerCase(),
                    part.slice(index + 1).trim()
                ];
            })
            .filter(Boolean)
    );

    // Require a DKIM version and public key
    return (
        tags.v?.toUpperCase() === "DKIM1" &&
        tags.p !== undefined
    );
};

export const fetchDkimRecords = async (domain) => {

    // Remove duplicate selectors
    const selectors = [...new Set(commonDkimSelectors)];

    // Query all selectors concurrently
    const requests = selectors.map(async (selector) => {
        const hostname = `${selector}._domainkey.${domain}`;

        try {
            const response = await axios.get(
                "https://dns.google/resolve",
                {
                    params: {
                        name: hostname,
                        type: 16
                    },
                    timeout: 5000
                }
            );

            // Ignore unsuccessful DNS responses
            if (response.data.Status !== 0) {
                return null;
            }

            const records = response.data.Answer || [];

            // Keep only valid DKIM records
            const validRecords = records.filter(isValidDkimRecord);

            if (validRecords.length === 0) {
                return null;
            }

            return {
                selector,
                hostname,
                records: validRecords
            };

        } catch (err) {
            console.error(
                `DKIM lookup failed for ${hostname}:`,
                err.message
            );

            return null;
        }
    });

    const results = await Promise.all(requests);

    // Remove unsuccessful selectors
    const validResults = results.filter(Boolean);

    // Return null if no valid DKIM selectors were found
    return validResults.length > 0 ? validResults : null;
};