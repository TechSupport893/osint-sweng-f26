import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDkimRecords } from "./fetchDkimRecords.js";
import { fetchAllDnsRecords } from "./dnsService.js";

vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock("./fetchDkimRecords.js", () => ({
  fetchDkimRecords: vi.fn(),
}));

describe("DNS record lookups", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    axios.get.mockResolvedValue({ data: { Status: 3 } });
    vi.mocked(fetchDkimRecords).mockResolvedValue(null);
  });

  it("treats NXDOMAIN as an empty result that returns  an error message: \"Domain does not exist\"", async () => {
    const records = await fetchAllDnsRecords("example.com");

    expect(records.DMARC).toEqual({ records: [], error: "Domain does not exist"});
  });
});
