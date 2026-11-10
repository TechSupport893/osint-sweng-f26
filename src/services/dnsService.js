//retrieve DNS records for a given domain and record type using Google's DNS over HTTPS (DoH) API

import axios from "axios";

const recordTypes = ["A", "AAAA", "MX", "NS", "TXT", "CNAME", "DMARC", "DKIM", "SPF"];

const fetchDnsRecords = async (domain, type) => {
  //fetches all DNS records and stores data
  var resolvedDomain = domain;
  var resolvedType = type;
  switch(type) {
    case "DMARC":
      resolvedDomain = `_dmarc.${domain}`;
      resolvedType = 16;
      break;
    case "DKIM":
      resolvedDomain = ``;
      resolvedType = 16;
      break;
    default:
      break;
  }
  const response = await axios.get("https://dns.google/resolve", {
    //construct the GET request with query parameters and timeout
    params: {
      name: resolvedDomain,
      type: type,
    },
    timeout: 5000,
  });
  if (response.data.Status !== 0) {
    //check if the response status is not OK
    throw new Error(`DNS lookup failed with code: ${response.status}`);
  }
  //return the fetched records or an empty array if none are found
  return response.data.Answer || [];
};

const fetchDMARC = async (domain) => {
  const response = await axios.get("https://dns.google/resolve", {
    params: {
      name: `_dmarc.${domain}`,
      type: 16
    },
    timeout: 5000
  });
  if (response.data.Status !== 0) {
    //check if the response status is not OK
    throw new Error(`DNS lookup failed with code: ${response.status}`);
  }
  //return the fetched records or an empty array if none are found
  return response.data.Answer || [];
}

export const fetchAllDnsRecords = async (domain) => { //returns an object with DNS records and errors for each record type
  const results = {};
  const requests = recordTypes.map(async (type) => { //create an array of promises for each record type
    try {
      const records = await type == "DMARC" ? fetchDMARC(domain) : fetchDnsRecords(domain, type);
      return { //return the result object for this record type
        type,
        records,
        error: null,
      };
    } catch (err) {
      return { //return the result object for this record type in case of error
        type,
        records: [],
        error: err.message,
      };
    }
  });

  const responses = await Promise.all(requests); //wait for all DNS record fetches to complete

  responses.forEach(({ type, records, error }) => {
    results[type] = { records, error };
  });
  return results;
};
