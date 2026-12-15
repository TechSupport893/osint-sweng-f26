import { Fragment } from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFViewer as ReactPDFViewer,
  Font,
} from "@react-pdf/renderer";
import { getReportFileName } from "../utils/reportFileName.js";

Font.registerHyphenationCallback((word) => Array.from(word));

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    paddingVertical: 40,
    paddingHorizontal: 40,
  },
  table: {
    width: "100%",
  },
  title: {
    fontSize: 26,
    padding: 8,
    paddingHorizontal: 0,
  },
  text: {
    fontSize: 11,
    padding: 8,
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: "row",
    minHeight: 35,
    alignItems: "flex-start",
  },
  registrationWarning: {
    color: "#CC1818",
    fontSize: 10,
    marginTop: 3,
  },
  recordRow: {
    minHeight: 0,
  },
  recordListStart: {
    marginTop: 4,
  },
  recordListEnd: {
    marginBottom: 4,
  },
  labelColumn: {
    width: "30%",
    flexShrink: 0,
  },
  valueColumn: {
    width: "70%",
    flexShrink: 0,
  },
  cell: {
    fontSize: 11,
  },
  header: {
    height: 35,
    position: "relative",
    marginBottom: 4,
    alignItems: "center",
  },
  headerBackground: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: -40,
    right: -40,
    backgroundColor: "#0099cb",
  },
  headerText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});

const formatValue = (value) => {
  if (value == null || value === "") {
    return "N/A";
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

const formatReportDateTime = (value) => {
  if (value == null || value === "" || value === "N/A") {
    return formatValue(value);
  }

  const timestamp = String(value).trim().replace(" ", "T");
  const utcTimestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp)
    ? timestamp
    : `${timestamp}Z`;
  const date = new Date(utcTimestamp);

  if (Number.isNaN(date.getTime())) {
    return formatValue(value);
  }

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
};

const isRegisteredInPastWeek = (registrationDate) => {
  const registrationTime = Date.parse(registrationDate);
  const age = Date.now() - registrationTime;
  const oneWeekInMilliseconds = 7 * 24 * 60 * 60 * 1000;

  return Number.isFinite(registrationTime) && age >= 0 && age <= oneWeekInMilliseconds;
};

const recordsFrom = (data) => (Array.isArray(data) ? data : []);
const MAX_DISPLAYED_RECORDS = 30;

const recordValues = (records, getValue) => {
  const values = records
    .map((record) => {
      const value = getValue(record);
      return value == null || value === ""
        ? null
        : formatValue(value);
    })
    .filter(Boolean);
  const hasHiddenRecords = values.length > MAX_DISPLAYED_RECORDS;
  const visibleValues = values.slice(0, MAX_DISPLAYED_RECORDS);
  const formattedValues =
    visibleValues.length > 1
      ? visibleValues.map((value, index) => `Record ${index + 1}: ${value}`)
      : visibleValues;

  if (hasHiddenRecords) {
    formattedValues.push("(more records hidden for readability)");
  }

  return { records: formattedValues.length ? formattedValues : ["N/A"] };
};

const parseTags = (record) =>
  String(record ?? "")
    .split(";")
    .reduce((tags, part) => {
      const separator = part.indexOf("=");
      if (separator < 0) {
        return tags;
      }

      const key = part.slice(0, separator).trim().toLowerCase();
      const value = part.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
      if (key) {
        tags[key] = value;
      }
      return tags;
    }, {});

const spfValues = (records, getValue) =>
  recordValues(records, (record) => getValue(String(record?.record ?? "")));

const spfTokens = (record) =>
  String(record ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .split(/\s+/)
    .filter(Boolean);

const spfVersion = (record) =>
  spfTokens(record).find((token) => /^v=/i.test(token)) ?? null;

const spfFailPolicy = (record) =>
  spfTokens(record).find((token) => /^[+\-~?]?all$/i.test(token)) ?? null;

const spfSenders = (record) =>
  spfTokens(record)
    .filter(
      (token) =>
        !/^v=/i.test(token) &&
        !/^[+\-~?]?all$/i.test(token) &&
        !/^(?:redirect|exp)=/i.test(token),
    )
    .join(" ") || null;

const TableRow = ({ item, value, notice }) => {
  const displayValue =
    Array.isArray(value) && value.length > MAX_DISPLAYED_RECORDS
      ? recordValues(value, (record) => record)
      : value;
  const isRecordList =
    displayValue &&
    typeof displayValue === "object" &&
    Array.isArray(displayValue.records);
  const values = isRecordList
    ? displayValue.records
    : [formatValue(displayValue)];
  const isMultiRecordList = isRecordList && values.length > 1;

  return values.map((recordValue, index) => (
    <View
      key={index}
      style={
        isMultiRecordList
          ? [
              styles.row,
              styles.recordRow,
              index === 0 && styles.recordListStart,
              index === values.length - 1 && styles.recordListEnd,
            ].filter(Boolean)
          : styles.row
      }
      wrap={isMultiRecordList ? false : undefined}
    >
      <View style={styles.labelColumn}>
        {(!isRecordList || index === 0) && (
          <Text style={[styles.cell, { fontWeight: "bold" }]}>{item}</Text>
        )}
      </View>
      <View style={styles.valueColumn}>
        <Text style={styles.cell}>{recordValue}</Text>
        {!isRecordList && notice && (
          <Text style={styles.registrationWarning}>{notice}</Text>
        )}
      </View>
    </View>
  ));
};

const TableHeader = ({ header }) => (
  <View
    style={[styles.row, styles.header]}
    wrap={false}
    minPresenceAhead={39}
  >
    <View style={styles.headerBackground} />
    <Text style={[styles.cell, styles.headerText]}>{header}</Text>
  </View>
);

export function ReportDocument({ report, lookupWarnings = {} }) {
  const domainInformation = report.domain_information ?? {};
  const dnsRecords = report.dns_records ?? {};
  const sslCertificates = recordsFrom(report.ssl_certificates);
  const nsRecords = recordsFrom(dnsRecords.NS);
  const mxRecords = recordsFrom(dnsRecords.MX);
  const dkimRecords = recordsFrom(dnsRecords.DKIM);
  const spfRecords = recordsFrom(dnsRecords.SPF);
  const dmarcRecords = recordsFrom(dnsRecords.DMARC);
  const lookupWarningText = Object.entries(lookupWarnings)
    .map(([type, message]) => `${type}: ${message}`)
    .join("; ");
  const sections = [
    {
      title: "Domain Information",
      rows: [
        { item: "Website Name", value: domainInformation.website_name },
        { item: "Expiration Date", value: domainInformation.expiration_date },
        {
          item: "Registration Date",
          value: domainInformation.registration_date,
          notice: isRegisteredInPastWeek(domainInformation.registration_date)
            ? "Domain registered in the past week"
            : null,
        },
        { item: "Status Code", value: domainInformation.statuses },
        //{ item: "Domain Information ID", value: domainInformation.domain_information_id },
        { item: "Server", value: domainInformation.name_servers },
      ],
    },
    {
      title: "NS Record",
      rows: [
        { item: "Server", value: recordValues(nsRecords, (record) => record.server) },
        { item: "TTL", value: recordValues(nsRecords, (record) => record.tts) },
      ],
    },
    {
      title: "A Record",
      rows: [
        { item: "IPv4 Address", value: recordValues(recordsFrom(dnsRecords.A), (record) => record.ipv4_address) },
        { item: "TTL", value: recordValues(recordsFrom(dnsRecords.A), (record) => record.ttl) },
      ],
    },
    {
      title: "AAAA Record",
      rows: [
        { item: "IPv6 Address", value: recordValues(recordsFrom(dnsRecords.AAAA), (record) => record.ipv6_address) },
        { item: "TTL", value: recordValues(recordsFrom(dnsRecords.AAAA), (record) => record.ttl) },
      ],
    },
    {
      title: "Registrar Information",
      rows: [
        { item: "Name", value: report.registrar_information?.name },
        { item: "IANA ID", value: report.registrar_information?.iana_id },
        { item: "Abuse Email", value: report.registrar_information?.abuse_email },
        { item: "Abuse Phone", value: report.registrar_information?.abuse_phone },
      ],
    },
    {
      title: "Latency",
      rows: [{ item: "Average Ping", value: report.latency?.average_ping }],
    },
    {
      title: "SSL Certificate",
      rows: [
        { item: "Serial Hex", value: recordValues(sslCertificates, (record) => record.serial_hex) },
        { item: "Match", value: recordValues(sslCertificates, (record) => record.match) },
        { item: "ID", value: recordValues(sslCertificates, (record) => record.id) },
        { item: "Not After", value: recordValues(sslCertificates, (record) => record.not_after) },
        { item: "Not Before", value: recordValues(sslCertificates, (record) => record.not_before) },
        { item: "Key Algorithm", value: recordValues(sslCertificates, (record) => record.key_algorithm) },
        { item: "Issuer", value: recordValues(sslCertificates, (record) => record.issuer) },
      ],
    },
    {
      title: "Subdomain",
      rows: [
        //{ item: "IP Address", value: "N/A" },
        {
          item: "Domain",
          value: recordValues(recordsFrom(report.subdomains), (subdomain) => subdomain),
        },
      ],
    },
    {
      title: "MX Record",
      rows: [
        { item: "Priority", value: recordValues(mxRecords, (record) => record.priority) },
        { item: "TTL", value: recordValues(mxRecords, (record) => record.ttl) },
        { item: "Mail Server", value: recordValues(mxRecords, (record) => record.mail_server) },
      ],
    },
    {
      title: "DKIM Record",
      rows: [
        { item: "Record", value: recordValues(dkimRecords, (record) => record.record) },
        { item: "Selector", value: "N/A" },
        { item: "Headers", value: recordValues(dkimRecords, (record) => parseTags(record.record).headers) },
        { item: "Hash", value: recordValues(dkimRecords, (record) => parseTags(record.record).h) },
        { item: "Version", value: recordValues(dkimRecords, (record) => parseTags(record.record).v) },
        { item: "Algorithm", value: recordValues(dkimRecords, (record) => parseTags(record.record).k) },
        { item: "Signature", value: recordValues(dkimRecords, (record) => parseTags(record.record).p) },
      ],
    },
    {
      title: "SPF Record",
      rows: [
        { item: "Record", value: spfValues(spfRecords, (record) => record) },
        { item: "Fail Policy", value: spfValues(spfRecords, spfFailPolicy) },
        { item: "Authorized Senders", value: spfValues(spfRecords, spfSenders) },
        { item: "Version", value: spfValues(spfRecords, spfVersion) },
      ],
    },
    {
      title: "DMARC Record",
      rows: [
        { item: "Record", value: recordValues(dmarcRecords, (record) => record.record) },
        { item: "Version", value: recordValues(dmarcRecords, (record) => parseTags(record.record).v) },
        { item: "Policy", value: recordValues(dmarcRecords, (record) => parseTags(record.record).p) },
        { item: "Percentage", value: recordValues(dmarcRecords, (record) => parseTags(record.record).pct) },
        { item: "RUA Report Email", value: recordValues(dmarcRecords, (record) => parseTags(record.record).rua) },
        { item: "Forensic Reporting Options", value: recordValues(dmarcRecords, (record) => parseTags(record.record).fo) },
        { item: "Subdomain Policy", value: recordValues(dmarcRecords, (record) => parseTags(record.record).sp) },
        { item: "ASPF Tag", value: recordValues(dmarcRecords, (record) => parseTags(record.record).aspf) },
        { item: "ADKIM Tag", value: recordValues(dmarcRecords, (record) => parseTags(record.record).adkim) },
        { item: "Report Format", value: recordValues(dmarcRecords, (record) => parseTags(record.record).rf) },
        { item: "Report Interval", value: recordValues(dmarcRecords, (record) => parseTags(record.record).ri) },
      ],
    },
  ];

  return (
    <Document
      title={getReportFileName(report).replace(/\.pdf$/i, "")}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.table}>
          <Text style={styles.title}>OSINT Tool Report</Text>
          <Text style={styles.text}>
            Domain: {formatValue(domainInformation.website_name)}
            {"\n\n"}
            Date generated: {formatReportDateTime(report.date_time_created)}
          </Text>
          {lookupWarningText && (
            <Text style={styles.text}>
              Lookup warnings: {lookupWarningText}
            </Text>
          )}

          {sections.map(({ title, rows }) => (
            <Fragment key={title}>
              <TableHeader header={title} />
              {rows.map(({ item, value, notice }, index) => (
                <TableRow
                  key={`${title}-${item}-${index}`}
                  item={item}
                  value={value}
                  notice={notice}
                />
              ))}
            </Fragment>
          ))}
        </View>
      </Page>
    </Document>
  );
}

export default function PDFGenerator({ report, lookupWarnings }) {
  return (
    <div className="w-screen md:w-full flex justify-center py-8">
      <div className="w-full lg:[@media(hover:hover)_and_(pointer:fine)]:max-w-[75vw] lg:portrait:max-w-[100vw] h-[2000px]">
        <ReactPDFViewer
          title={getReportFileName(report)}
          style={{ border: "none", width: "100%", height: "100%" }}
        >
          <ReportDocument
            report={report}
            lookupWarnings={lookupWarnings}
          />
        </ReactPDFViewer>
      </div>
    </div>
  );
}
