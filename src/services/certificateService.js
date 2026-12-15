import axios from "axios";

//retrieve SSL/TLS certificates for a given domain using the crt.sh service
export const fetchCertificates = async (domain) => {
  try {
    //construct GET request URL for certificate lookup
    const response = await axios.get(
      `https://api.ctlogs.dev/v1/subdomains/${domain}`,
      {
        timeout: 10000,
      },
    );
    return response.data || []; //return retrieved certificates or an empty array if none are found
  } catch (error) {
    throw new Error(`Failed to fetch certificates: ${error.message}`, {
      cause: error,
    });
  }
};
