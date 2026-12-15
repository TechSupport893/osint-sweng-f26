import axios from "axios";

//retrieve RDAP (Newer WHOIS) data for a given domain
export const fetchRdapData = async (domain) => {
  try {
    //construct GET request URL for RDAP lookup
    const response = await axios.get(`https://rdap.org/domain/${domain}`, {
      timeout: 10000,
    });
    return response.data || {}; //return retrieved RDAP data or an empty object if none is found
  } catch (err) {
    throw new Error(`RDAP lookup failed: ${err.message}`, { cause: err });
  }
};
