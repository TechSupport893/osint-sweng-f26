import axios from "axios";
import { fetchDkimRecords } from "./fetchDkimRecords.js";

// Standard DNS record types
const recordTypes = ["A", "AAAA", "MX", "NS", "TXT", "CNAME"];

const fetchDnsRecords = async (domain, type) => {
  let resolvedDomain = domain;
  let resolvedType = type;

  switch (type) {
    case "DMARC":
      resolvedDomain = `_dmarc.${domain}`;
      resolvedType = 16;
      break;

    case "SPF":
      resolvedType = 16;
      break;

    default:
      break;
  }

  try {
    const response = await axios.get(
      "https://dns.google/resolve",
      {
        params: {
          name: resolvedDomain,
          type: resolvedType,
        },
        timeout: 5000,
      }
    );

    if (response.data.Status === 3) {
      return [];
    }

    if (response.data.Status !== 0) {
      throw new Error(
        `DNS lookup failed with code: ${response.data.Status}`
      );
    }

    let records = response.data.Answer || [];

    // Only return SPF TXT records
    if (type === "SPF") {
      records = records.filter(record =>
        record.data.toLowerCase().includes("v=spf1")
      );
    }

    return records;

  } catch (err) {
    console.error(`Error fetching ${type} records:`,
      err.response?.data || err.message
    );

    throw err;
  }
};

export const fetchAllDnsRecords = async (domain) => {
  const types = [
    ...recordTypes,
    "DMARC",
    "SPF"
  ];

  const results = {};

  const requests = types.map(async (type) => {
    try {
      const records = await fetchDnsRecords(domain, type,);

      return {
        type,
        records,
        error: null,
      };

    } catch (err) {
      return {
        type,
        records: [],
        error: err.message,
      };
    }
  });

  const responses = await Promise.all(requests);

  responses.forEach(({ type, records, error }) => {
    results[type] = { records, error };
  });

  // Perform DKIM discovery separately
  try {
    results.DKIM = {
      records: await fetchDkimRecords(domain),
      error: null
    };
  } catch (err) {
    results.DKIM = {
      records: null,
      error: err.message
    };
  }

  return results;
};
