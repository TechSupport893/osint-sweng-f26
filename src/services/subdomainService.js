import axios from "axios";

//retrieve subdomains for a given domain using the DNSrift API
export const fetchSubdomains = async (domain) => {
  try {
    //construct GET request URL for subdomain lookup
    const response = await axios.get(
      `https://api.dnsrift.net/subdomain-lookup`,
      {
        params: {
          domain: domain,
        },
        timeout: 10000,
      },
    );
    return response.data.subdomains || []; //return retrieved subdomains or an empty array if none are found
  } catch (error) {
    throw new Error(`Failed to fetch subdomains: ${error.message}`, {
      cause: error,
    });
  }
};
