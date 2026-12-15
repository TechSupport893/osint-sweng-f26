import axios from "axios";
import { fetchDkimRecords } from "./fetchDkimRecords.js";

// Standard DNS record types
const recordTypes = ["A", "AAAA", "MX", "NS", "TXT", "CNAME", "DMARC", "SPF"];

const fetchDnsRecords = async (domain, type) => {
  let resolvedDomain = domain;
  let resolvedType = type;

  // Adjust the domain and type for DMARC record type
  if(type === "DMARC") {
    resolvedDomain = `_dmarc.${domain}`;
    resolvedType = 16;
  }

  // Send the DNS query to the Google DNS over HTTPS API
  try {
    const response = await axios.get("https://dns.google/resolve", {
      params: {
        name: resolvedDomain,
        type: resolvedType,
      },
      timeout: 5000,
    });
    // Status code of 3 means domain does not exist
    if (response.data.Status === 3) {
      throw new Error("Domain does not exist");
    }
    // If response was not successful, throw an error with the status code
    if (response.data.Status !== 0) {
      throw new Error(`DNS lookup failed with code: ${response.data.Status}`);
    }
    // Extract the DNS records from the response and place in the records array
    let records = response.data.Answer || [];

    // Only return SPF TXT records
    if (type === "SPF") {
      records = records.filter((record) =>
        record.data.toLowerCase().includes("v=spf1"),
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
  // Initialize an empty object to store the results for each DNS record type
  const results = {};

  //Construct requests for all standard DNS record types
  const requests = recordTypes.map(async (type) => {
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
