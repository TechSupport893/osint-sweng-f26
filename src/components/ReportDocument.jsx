import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";

Font.registerHyphenationCallback((word) => {
  return Array.from(word);
});

// Styles for each component of the PDF, such as rows and cells
const styles = StyleSheet.create({
  page: {
    flexDirection: "row",
    paddingVertical: 40,
  },
  table: {
    width: "100%",
  },
  title: {
    fontSize: 26,
    padding: 8,
    paddingHorizontal: 40,
  },
  text: {
    fontSize: 11,
    padding: 8,
    paddingHorizontal: 40,
  },
  row: {
    flexDirection: "row",
    minHeight: 35,
    alignItems: "center",
  },
  cell: {
    fontSize: 11,
  },
  header: {
    backgroundColor: "#0099cb",
  },
  headerText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
    paddingHorizontal: 40,
  },
});

const TableRow = ({ item, value }) => (
  <View style={styles.row} wrap={false}>
    <Text style={[styles.cell, { paddingLeft: 40, width: "30%", fontWeight: "bold" }]}>
      {item}
    </Text>
    <Text style={[styles.cell, { paddingRight: 40, width: "70%" }]}>{value}</Text>
  </View>
);

const TableHeader = ({ header }) => (
  <View style={[styles.row, styles.header]} wrap={false}>
    <Text style={[styles.cell, styles.headerText]}>{header}</Text>
  </View>
);

// One table: a blue header plus a row per {item, value}
const Section = ({ title, rows }) => (
  <>
    <TableHeader header={title} />
    {rows.length === 0 ? (
      <TableRow item="Result" value="No results found" />
    ) : (
      rows.map((r, i) => <TableRow key={i} item={r.item} value={r.value} />)
    )}
  </>
);

export default function ReportDocument({ domain, requestedBy, date, sections }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.table}>
          <View>
            <Text style={styles.title}>OSINT Tool Report</Text>
            <Text style={styles.text}>
              Domain: {domain}{"\n"}{"\n"}
              Requested by: {requestedBy}{"\n"}{"\n"}
              Date generated: {date}{"\n"}{"\n"}
            </Text>
          </View>

          {sections.map((s) => (
            <Section key={s.title} title={s.title} rows={s.rows} />
          ))}
        </View>
      </Page>
    </Document>
  );
}